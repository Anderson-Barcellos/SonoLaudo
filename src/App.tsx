import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  FileText,
  RotateCcw,
  Settings,
  Zap,
  Eye,
  Mic,
  MicOff,
  Keyboard,
  ClipboardCheck,
  ListChecks,
  Sparkles,
  Contrast,
} from 'lucide-react';
import {
  AI_MODEL_OPTIONS,
  EXAM_MODALITIES,
  ExamModality,
  ExamOrganStates,
  VERBOSITY_OPTIONS,
  VerbosityLevel,
  calculateExamProgress,
  createInitialOrganStates,
  findFindingDefinition,
  needsGallbladderConfirmation,
  buildStandardizedPromptPayload,
  resolveModelSelection,
  synthesizeDeterministicReport,
  parseVoiceCommand,
  buildLiveDraftPreview,
} from './utils/ultrasoundEngine';
import { ULTRASOUND_SYSTEM_PROMPT } from './utils/systemPrompt';
import { OrganIcon } from './components/OrganIcon';
import { MarkdownReportViewer } from './components/MarkdownReportViewer';
import { GallbladderPromptModal } from './components/GallbladderPromptModal';
import { SettingsModal, ThemeMode } from './components/SettingsModal';
import { ObservationsSttBox } from './components/ObservationsSttBox';

const STORAGE_KEY = 'sonolaudo_reactive_state_v1';

type MobileTab = 'guided' | 'summary' | 'a4';

function triggerHaptic(durationMs = 15) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(durationMs);
    }
  } catch {
    // Ignore on unsupported devices
  }
}

export default function App() {
  // Load persisted reactive device state if available
  const persistedState = useMemo(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }, []);

  // Visual theme mode: 'gradient' (Navy-to-Black) or 'high_contrast' (Pure Black #000000 / White #FFFFFF)
  const [themeMode, setThemeMode] = useState<ThemeMode>(
    () =>
      persistedState?.themeMode === 'high_contrast' ? 'high_contrast' : 'gradient'
  );
  const isHighContrast = themeMode === 'high_contrast';

  // Active exam modality (defaults to Abdome Total as in the reference screenshot)
  const [selectedExamId, setSelectedExamId] = useState<string>(
    () => persistedState?.selectedExamId || 'abdome_total'
  );

  const currentExam: ExamModality = useMemo(
    () => EXAM_MODALITIES.find((m) => m.id === selectedExamId) || EXAM_MODALITIES[0],
    [selectedExamId]
  );

  // Per-exam organ states map
  const [allExamStates, setAllExamStates] = useState<Record<string, ExamOrganStates>>(() => {
    const map: Record<string, ExamOrganStates> = {};
    for (const mod of EXAM_MODALITIES) {
      map[mod.id] =
        persistedState?.allExamStates?.[mod.id] || createInitialOrganStates(mod);
    }
    return map;
  });

  // Active organ tab ID (defaults to 'vesicula' on Abdome Total)
  const [activeOrganId, setActiveOrganId] = useState<string>('vesicula');

  // Gemini AI Model & Verbosity states
  const [primaryModel, setPrimaryModel] = useState<string>(
    () => persistedState?.primaryModel || 'gemini-4-argon'
  );
  const [verbosity, setVerbosity] = useState<VerbosityLevel>(
    () => persistedState?.verbosity || 'padrao'
  );

  const selectedModelOption = useMemo(
    () => resolveModelSelection(primaryModel),
    [primaryModel]
  );

  const selectedVerbosityOption = useMemo(
    () => VERBOSITY_OPTIONS.find((v) => v.id === verbosity) || VERBOSITY_OPTIONS[1],
    [verbosity]
  );

  // System prompt state (initialized with user's exact prompt)
  const [systemPrompt, setSystemPrompt] = useState<string>(ULTRASOUND_SYSTEM_PROMPT);

  // Report generation & modal states
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedMarkdown, setGeneratedMarkdown] = useState<string>('');
  const [engineUsed, setEngineUsed] = useState<string>('');
  const [isGuidedCollapsed, setIsGuidedCollapsed] = useState<boolean>(false);
  const [showGallbladderModal, setShowGallbladderModal] = useState<boolean>(false);
  const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);

  // Reactive device states: Mobile active tab, Voice recognition, Shortcuts popover, Feedback toast
  const [mobileTab, setMobileTab] = useState<MobileTab>('guided');
  const [isListeningVoice, setIsListeningVoice] = useState<boolean>(false);
  const [showVoiceDrawer, setShowVoiceDrawer] = useState<boolean>(false);
  const [showShortcutsPopover, setShowShortcutsPopover] = useState<boolean>(false);
  const [customVoiceInput, setCustomVoiceInput] = useState<string>('');
  const [reactiveToast, setReactiveToast] = useState<string>('');

  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const recognitionRef = useRef<any>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showReactiveFeedback = useCallback((message: string) => {
    setReactiveToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setReactiveToast('');
    }, 3200);
  }, []);

  // Persist exam state and themeMode reactively to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          selectedExamId,
          allExamStates,
          primaryModel,
          verbosity,
          themeMode,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [selectedExamId, allExamStates, primaryModel, verbosity, themeMode]);

  const currentOrganStates =
    allExamStates[currentExam.id] || createInitialOrganStates(currentExam);

  const activeOrgan = useMemo(
    () =>
      currentExam.organs.find((o) => o.id === activeOrganId) ||
      currentExam.organs[1] ||
      currentExam.organs[0],
    [currentExam, activeOrganId]
  );

  const activeOrganState = currentOrganStates[activeOrgan.id] || {
    isNormal: false,
    selectedFindingIds: [],
    findingMeasurements: {},
    organNotes: '',
  };

  // Flat list of findings in the active organ for numeric keyboard shortcuts [1] - [9]
  const flatActiveOrganFindings = useMemo(() => {
    const list: Array<{ id: string; label: string }> = [];
    for (const cat of activeOrgan.categories) {
      for (const f of cat.findings) {
        list.push({ id: f.id, label: f.label });
      }
    }
    return list;
  }, [activeOrgan]);

  const progress = useMemo(
    () => calculateExamProgress(currentExam, currentOrganStates, activeOrgan.id),
    [currentExam, currentOrganStates, activeOrgan.id]
  );

  const liveDraftItems = useMemo(
    () => buildLiveDraftPreview(currentExam, currentOrganStates),
    [currentExam, currentOrganStates]
  );

  const livePromptPayload = useMemo(
    () =>
      buildStandardizedPromptPayload(
        currentExam,
        currentOrganStates,
        undefined,
        verbosity
      ),
    [currentExam, currentOrganStates, verbosity]
  );

  const handleToggleThemeMode = useCallback(
    (nextMode?: ThemeMode) => {
      triggerHaptic(15);
      setThemeMode((prev) => {
        const resolved =
          nextMode || (prev === 'high_contrast' ? 'gradient' : 'high_contrast');
        showReactiveFeedback(
          resolved === 'high_contrast'
            ? 'Modo Alto Contraste ativado (Preto Puro / Texto Branco)'
            : 'Tema Gradiente Azul Marinho ativado'
        );
        return resolved;
      });
    },
    [showReactiveFeedback]
  );

  const handleSelectExam = (newExamId: string) => {
    const targetExam = EXAM_MODALITIES.find((m) => m.id === newExamId);
    if (!targetExam) return;
    triggerHaptic(15);
    setSelectedExamId(newExamId);
    if (newExamId === 'abdome_total') {
      setActiveOrganId('vesicula');
    } else {
      setActiveOrganId(targetExam.organs[0].id);
    }
    setGeneratedMarkdown('');
    setIsGuidedCollapsed(false);
    setMobileTab('guided');
  };

  const updateCurrentOrganState = useCallback(
    (
      organId: string,
      updater: (prev: ExamOrganStates[string]) => ExamOrganStates[string]
    ) => {
      setGeneratedMarkdown('');
      setAllExamStates((prevAll) => {
        const examMap = prevAll[currentExam.id] || createInitialOrganStates(currentExam);
        const prevOrgan = examMap[organId] || {
          isNormal: false,
          selectedFindingIds: [],
          findingMeasurements: {},
          organNotes: '',
        };
        return {
          ...prevAll,
          [currentExam.id]: {
            ...examMap,
            [organId]: updater(prevOrgan),
          },
        };
      });
    },
    [currentExam]
  );

  const handleToggleNormal = useCallback(
    (organId: string, checked?: boolean) => {
      triggerHaptic(12);
      updateCurrentOrganState(organId, (prev) => {
        const nextNormal = typeof checked === 'boolean' ? checked : !prev.isNormal;
        return {
          ...prev,
          isNormal: nextNormal,
          selectedFindingIds: nextNormal ? [] : prev.selectedFindingIds,
        };
      });
    },
    [updateCurrentOrganState]
  );

  const handleToggleFinding = useCallback(
    (organId: string, findingId: string) => {
      triggerHaptic(15);
      updateCurrentOrganState(organId, (prev) => {
        const exists = prev.selectedFindingIds.includes(findingId);
        const nextIds = exists
          ? prev.selectedFindingIds.filter((id) => id !== findingId)
          : [...prev.selectedFindingIds, findingId];
        return {
          ...prev,
          isNormal: false,
          selectedFindingIds: nextIds,
        };
      });
    },
    [updateCurrentOrganState]
  );

  const handleMeasurementChange = (organId: string, findingId: string, value: string) => {
    updateCurrentOrganState(organId, (prev) => ({
      ...prev,
      findingMeasurements: {
        ...prev.findingMeasurements,
        [findingId]: value,
      },
    }));
  };

  const handleOrganNotesChange = (organId: string, value: string) => {
    updateCurrentOrganState(organId, (prev) => ({
      ...prev,
      isNormal: value.trim().length > 0 ? false : prev.isNormal,
      organNotes: value,
    }));
  };

  const handleMarkNormalAndNext = useCallback(() => {
    triggerHaptic(20);
    setGeneratedMarkdown('');
    const updatedExamMap: ExamOrganStates = {
      ...currentOrganStates,
      [activeOrgan.id]: {
        ...activeOrganState,
        isNormal: true,
        selectedFindingIds: [],
      },
    };
    setAllExamStates((prev) => ({
      ...prev,
      [currentExam.id]: updatedExamMap,
    }));

    const nextMetrics = calculateExamProgress(currentExam, updatedExamMap, activeOrgan.id);
    if (nextMetrics.nextPendingOrgan) {
      setActiveOrganId(nextMetrics.nextPendingOrgan.id);
      showReactiveFeedback(
        `${activeOrgan.name} normal → ${nextMetrics.nextPendingOrgan.name}`
      );
    } else {
      const currentIdx = currentExam.organs.findIndex((o) => o.id === activeOrgan.id);
      const nextIdx = (currentIdx + 1) % currentExam.organs.length;
      setActiveOrganId(currentExam.organs[nextIdx].id);
      showReactiveFeedback(`${activeOrgan.name} marcado como normal`);
    }
  }, [
    currentOrganStates,
    activeOrgan,
    activeOrganState,
    currentExam,
    showReactiveFeedback,
  ]);

  const handleNextOrgan = useCallback(() => {
    triggerHaptic(10);
    if (progress.nextPendingOrgan) {
      setActiveOrganId(progress.nextPendingOrgan.id);
    } else {
      const currentIdx = currentExam.organs.findIndex((o) => o.id === activeOrgan.id);
      const nextIdx = (currentIdx + 1) % currentExam.organs.length;
      setActiveOrganId(currentExam.organs[nextIdx].id);
    }
  }, [progress.nextPendingOrgan, currentExam.organs, activeOrgan.id]);

  const handlePrevOrgan = useCallback(() => {
    triggerHaptic(10);
    const currentIdx = currentExam.organs.findIndex((o) => o.id === activeOrgan.id);
    const prevIdx =
      (currentIdx - 1 + currentExam.organs.length) % currentExam.organs.length;
    setActiveOrganId(currentExam.organs[prevIdx].id);
  }, [currentExam.organs, activeOrgan.id]);

  const handleMarkAllNormal = useCallback(() => {
    triggerHaptic(25);
    setGeneratedMarkdown('');
    setAllExamStates((prev) => {
      const currentMap = prev[currentExam.id] || createInitialOrganStates(currentExam);
      const nextMap: ExamOrganStates = {};
      for (const organ of currentExam.organs) {
        const existing = currentMap[organ.id];
        const hasFindings =
          existing &&
          (existing.selectedFindingIds.length > 0 || existing.organNotes.trim().length > 0);
        nextMap[organ.id] = hasFindings
          ? existing
          : {
              isNormal: true,
              selectedFindingIds: [],
              findingMeasurements: {},
              organNotes: '',
            };
      }
      return {
        ...prev,
        [currentExam.id]: nextMap,
      };
    });
    showReactiveFeedback('Todos os órgãos pendentes marcados como normais');
  }, [currentExam, showReactiveFeedback]);

  const handleResetExam = useCallback(() => {
    triggerHaptic(20);
    setAllExamStates((prev) => ({
      ...prev,
      [currentExam.id]: createInitialOrganStates(currentExam),
    }));
    setGeneratedMarkdown('');
    setIsGuidedCollapsed(false);
    setMobileTab('guided');
    showReactiveFeedback('Exame reiniciado');
  }, [currentExam, showReactiveFeedback]);

  const executeReportGeneration = useCallback(
    async (statesToUse: ExamOrganStates) => {
      triggerHaptic(30);
      const payload = buildStandardizedPromptPayload(
        currentExam,
        statesToUse,
        undefined,
        verbosity
      );
      const deterministicReport = synthesizeDeterministicReport(currentExam, statesToUse);
      const modelOption = resolveModelSelection(primaryModel);

      // Always start with an empty A4 sheet and stream the report as chunks arrive
      setGeneratedMarkdown('');
      setEngineUsed(
        `${modelOption.label} · Verbosidade: ${selectedVerbosityOption.shortLabel}`
      );
      setIsGuidedCollapsed(true);
      setMobileTab('a4');
      setIsGenerating(true);

      try {
        const response = await fetch('/api/generate-report', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            promptPayload: payload,
            fallbackReport: deterministicReport,
            customSystemPrompt: systemPrompt,
            modelId: modelOption.id,
            modelLabel: modelOption.label,
          }),
        });

        if (!response.ok || !response.body) {
          throw new Error('Streaming indisponível');
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split('\n\n');
          buffer = events.pop() || '';

          for (const evt of events) {
            const line = evt.trim();
            if (!line.startsWith('data:')) continue;
            const jsonStr = line.replace(/^data:\s*/, '');
            try {
              const parsed = JSON.parse(jsonStr);
              if (parsed.type === 'meta' && parsed.engine) {
                setEngineUsed(
                  `${parsed.engine} · Verbosidade: ${selectedVerbosityOption.shortLabel}`
                );
              } else if (parsed.type === 'chunk' && typeof parsed.text === 'string') {
                setGeneratedMarkdown((prev) => prev + parsed.text);
              }
            } catch {
              // Ignore malformed SSE event
            }
          }
        }
        triggerHaptic(40);
      } catch {
        const tokens = deterministicReport.match(/(\S+|\s+)/g) || [deterministicReport];
        const step = 5;
        for (let i = 0; i < tokens.length; i += step) {
          const piece = tokens.slice(i, i + step).join('');
          setGeneratedMarkdown((prev) => prev + piece);
          await new Promise((resolve) => setTimeout(resolve, 16));
        }
        triggerHaptic(40);
      } finally {
        setIsGenerating(false);
      }
    },
    [currentExam, verbosity, primaryModel, selectedVerbosityOption.shortLabel, systemPrompt]
  );

  const handleGenerateClick = useCallback(() => {
    if (needsGallbladderConfirmation(currentExam.id, currentOrganStates)) {
      setShowGallbladderModal(true);
      return;
    }
    executeReportGeneration(currentOrganStates);
  }, [currentExam.id, currentOrganStates, executeReportGeneration]);

  // Execute parsed voice command reactively
  const executeVoiceTranscript = useCallback(
    (transcript: string) => {
      const action = parseVoiceCommand(transcript, currentExam, activeOrgan.id);
      switch (action.type) {
        case 'MARK_ORGAN_NORMAL':
          handleToggleNormal(action.organId, true);
          setActiveOrganId(action.organId);
          showReactiveFeedback(`Voz: "${transcript}" → ${action.organName} normal`);
          break;
        case 'TOGGLE_FINDING':
          setActiveOrganId(action.organId);
          handleToggleFinding(action.organId, action.findingId);
          showReactiveFeedback(
            `Voz: "${transcript}" → ${action.findingLabel} (${action.organName})`
          );
          break;
        case 'SELECT_ORGAN':
          setActiveOrganId(action.organId);
          setIsGuidedCollapsed(false);
          setMobileTab('guided');
          showReactiveFeedback(`Voz: Abrindo ${action.organName}`);
          break;
        case 'MARK_NORMAL_AND_NEXT':
          handleMarkNormalAndNext();
          break;
        case 'NEXT_ORGAN':
          handleNextOrgan();
          showReactiveFeedback('Voz: Próximo órgão');
          break;
        case 'PREV_ORGAN':
          handlePrevOrgan();
          showReactiveFeedback('Voz: Órgão anterior');
          break;
        case 'MARK_ALL_NORMAL':
          handleMarkAllNormal();
          break;
        case 'GENERATE_REPORT':
          handleGenerateClick();
          showReactiveFeedback('Voz: Gerando laudo via streaming...');
          break;
        case 'RESET_EXAM':
          handleResetExam();
          break;
        case 'VIEW_A4':
          setIsGuidedCollapsed(true);
          setMobileTab('a4');
          showReactiveFeedback('Voz: Visualizando Folha A4');
          break;
        default:
          showReactiveFeedback(`Comando não reconhecido: "${transcript}"`);
          break;
      }
    },
    [
      currentExam,
      activeOrgan.id,
      handleToggleNormal,
      handleToggleFinding,
      handleMarkNormalAndNext,
      handleNextOrgan,
      handlePrevOrgan,
      handleMarkAllNormal,
      handleGenerateClick,
      handleResetExam,
      showReactiveFeedback,
    ]
  );

  // Toggle Web Speech API Microphone or Voice Command Drawer
  const handleToggleVoiceRecognition = () => {
    const SpeechRecognitionAPI =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      setShowVoiceDrawer((prev) => !prev);
      return;
    }

    if (isListeningVoice && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListeningVoice(false);
      return;
    }

    try {
      const recognition = new SpeechRecognitionAPI();
      recognition.lang = 'pt-BR';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsListeningVoice(true);
        showReactiveFeedback('Ouvindo comando de voz (ex: "Fígado normal")...');
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results?.[0]?.[0]?.transcript;
        if (transcript) {
          executeVoiceTranscript(transcript);
        }
      };

      recognition.onerror = () => {
        setIsListeningVoice(false);
        setShowVoiceDrawer(true);
      };

      recognition.onend = () => {
        setIsListeningVoice(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setShowVoiceDrawer((prev) => !prev);
    }
  };

  // Global Keyboard & Foot-Pedal Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing inside an input, textarea, or select
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (showSettingsModal || showGallbladderModal) return;

      // 'c' or 'C' -> Toggle High Contrast vs Gradient
      if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        handleToggleThemeMode();
        return;
      }

      // Ctrl+Enter or 'g'/'G' -> Generate Report
      if ((e.ctrlKey && e.key === 'Enter') || e.key === 'g' || e.key === 'G') {
        e.preventDefault();
        showReactiveFeedback('Atalho [G]: Gerando Laudo...');
        handleGenerateClick();
        return;
      }

      // 'n' or 'N' -> Normal e próximo
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        handleMarkNormalAndNext();
        return;
      }

      // 't' or 'T' -> Todos Normais
      if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        handleMarkAllNormal();
        return;
      }

      // 'v' or 'V' -> Alternar Folha A4 / Preenchimento Guiado
      if (e.key === 'v' || e.key === 'V') {
        e.preventDefault();
        setIsGuidedCollapsed((prev) => {
          const next = !prev;
          setMobileTab(next ? 'a4' : 'guided');
          showReactiveFeedback(
            next ? 'Atalho [V]: Folha A4' : 'Atalho [V]: Preenchimento Guiado'
          );
          return next;
        });
        return;
      }

      // ArrowRight -> Próximo órgão
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextOrgan();
        return;
      }

      // ArrowLeft -> Órgão anterior
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevOrgan();
        return;
      }

      // Number keys 1-9 -> Toggle finding #1-#9 in active organ
      if (/^[1-9]$/.test(e.key)) {
        const index = parseInt(e.key, 10) - 1;
        const targetFinding = flatActiveOrganFindings[index];
        if (targetFinding) {
          e.preventDefault();
          handleToggleFinding(activeOrgan.id, targetFinding.id);
          showReactiveFeedback(
            `Atalho [${e.key}]: ${targetFinding.label} (${activeOrgan.name})`
          );
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    showSettingsModal,
    showGallbladderModal,
    handleToggleThemeMode,
    handleGenerateClick,
    handleMarkNormalAndNext,
    handleMarkAllNormal,
    handleNextOrgan,
    handlePrevOrgan,
    flatActiveOrganFindings,
    activeOrgan,
    handleToggleFinding,
    showReactiveFeedback,
  ]);

  // Touch Swipe Gesture Handlers for Tablet/Smartphone
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    const deltaY = e.changedTouches[0].clientY - touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;

    // Require clear horizontal swipe (> 65px and horizontal > vertical)
    if (Math.abs(deltaX) > 65 && Math.abs(deltaX) > Math.abs(deltaY) * 1.4) {
      if (deltaX < 0) {
        handleNextOrgan();
        showReactiveFeedback('Swipe ← : Próximo órgão');
      } else {
        handlePrevOrgan();
        showReactiveFeedback('Swipe → : Órgão anterior');
      }
    }
  };

  const handleConfirmColecistectomia = () => {
    setShowGallbladderModal(false);
    const updatedStates: ExamOrganStates = {
      ...currentOrganStates,
      vesicula: {
        isNormal: false,
        selectedFindingIds: ['colecistectomia'],
        findingMeasurements: {},
        organNotes: '',
      },
    };
    setAllExamStates((prev) => ({
      ...prev,
      [currentExam.id]: updatedStates,
    }));
    executeReportGeneration(updatedStates);
  };

  const handleConfirmNormalGallbladder = () => {
    setShowGallbladderModal(false);
    const updatedStates: ExamOrganStates = {
      ...currentOrganStates,
      vesicula: {
        isNormal: true,
        selectedFindingIds: [],
        findingMeasurements: {},
        organNotes: '',
      },
    };
    setAllExamStates((prev) => ({
      ...prev,
      [currentExam.id]: updatedStates,
    }));
    executeReportGeneration(updatedStates);
  };

  // Helper for circular SVG ring
  const ringRadius = 22;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (progress.percentage / 100) * ringCircumference;

  // Separate organs with findings vs normal organs for the compact right sidebar
  const organsWithFindings = useMemo(() => {
    return currentExam.organs
      .map((organ) => {
        const st = currentOrganStates[organ.id];
        if (!st) return null;
        const hasFindings = st.selectedFindingIds.length > 0 || st.organNotes.trim().length > 0;
        if (!hasFindings) return null;
        return { organ, state: st };
      })
      .filter(Boolean) as Array<{
      organ: ExamModality['organs'][number];
      state: ExamOrganStates[string];
    }>;
  }, [currentExam, currentOrganStates]);

  const normalOrgans = useMemo(() => {
    return currentExam.organs.filter((organ) => {
      const st = currentOrganStates[organ.id];
      if (!st) return false;
      const hasFindings = st.selectedFindingIds.length > 0 || st.organNotes.trim().length > 0;
      return st.isNormal && !hasFindings;
    });
  }, [currentExam, currentOrganStates]);

  const currentOrganStatusLabel = useMemo(() => {
    if (activeOrganState.selectedFindingIds.length > 0) {
      return `${activeOrganState.selectedFindingIds.length} achado(s) selecionado(s) em ${activeOrgan.name}`;
    }
    if (activeOrganState.isNormal) {
      return `${activeOrgan.name} marcado como dentro da normalidade`;
    }
    return 'Sem achados selecionados';
  }, [activeOrgan, activeOrganState]);

  // Quick preset voice commands for 1-click hands-free testing or mic assistance
  const quickVoicePresets = [
    { label: 'Fígado normal', cmd: 'Fígado normal' },
    { label: 'Colelitíase', cmd: 'Colelitíase' },
    { label: 'Esteatose Moderada', cmd: 'Esteatose Hepática Grau II' },
    { label: 'Normal e próximo', cmd: 'Normal e próximo' },
    { label: 'Todos normais', cmd: 'Todos normais' },
    { label: 'Gerar laudo', cmd: 'Gerar laudo' },
  ];

  // Map finding ID to its 1-based shortcut index in the active organ
  const findingShortcutIndexMap = useMemo(() => {
    const map: Record<string, number> = {};
    flatActiveOrganFindings.forEach((f, idx) => {
      if (idx < 9) {
        map[f.id] = idx + 1;
      }
    });
    return map;
  }, [flatActiveOrganFindings]);

  return (
    <div
      data-testid="app-root"
      data-theme-mode={themeMode}
      className={`min-h-screen pb-20 lg:pb-0 flex flex-col transition-colors ${
        isHighContrast
          ? 'bg-black text-white'
          : 'bg-gradient-to-br from-[#061229] via-[#030916] to-[#010206] text-slate-100'
      }`}
    >
      {/* Top Header Bar */}
      <header
        className={`min-h-16 px-3 sm:px-6 py-2 border-b flex flex-wrap items-center justify-between gap-2.5 shrink-0 sticky top-0 z-30 ${
          isHighContrast
            ? 'bg-black border-white/80'
            : 'border-[#14264A] bg-gradient-to-r from-[#07132B]/95 via-[#050D1E]/95 to-[#02050C]/95 backdrop-blur-md'
        }`}
      >
        <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
          <button
            type="button"
            onClick={() => {
              if (isGuidedCollapsed) {
                setIsGuidedCollapsed(false);
                setMobileTab('guided');
              } else {
                handleResetExam();
              }
            }}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              isHighContrast
                ? 'bg-black hover:bg-white/15 border-white text-white'
                : 'bg-[#0C1A36] hover:bg-[#12254A] border-[#1E3666] text-slate-200'
            }`}
          >
            <ArrowLeft
              className={`w-3.5 h-3.5 ${
                isHighContrast ? 'text-white' : 'text-slate-400'
              }`}
            />
            <span className="hidden sm:inline">Voltar</span>
          </button>

          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full border flex items-center justify-center text-[#2DD4BF] shrink-0 ${
                isHighContrast
                  ? 'bg-black border-2 border-white'
                  : 'bg-[#0C253D] border-[#1A496B]'
              }`}
            >
              <OrganIcon name="probe" className="w-4 h-4" />
            </div>
            <div className="min-w-0 hidden md:block">
              <h1 className="text-sm font-bold text-white leading-tight truncate">
                {currentExam.shortTitle}
              </h1>
              <p
                className={`text-[11px] leading-tight truncate ${
                  isHighContrast ? 'text-white/90' : 'text-slate-400'
                }`}
              >
                {currentExam.fullTitle}
              </p>
            </div>
          </div>

          {/* Exam Modality Dropdown Selector */}
          <div className="relative">
            <select
              aria-label="Selecionar Modalidade de Exame"
              value={selectedExamId}
              onChange={(e) => handleSelectExam(e.target.value)}
              className={`appearance-none border text-xs font-medium rounded-lg pl-3 pr-8 py-1.5 sm:py-2 focus:outline-none focus:border-teal-400 transition-colors cursor-pointer ${
                isHighContrast
                  ? 'bg-black hover:bg-white/10 border-white text-white'
                  : 'bg-[#0B1833] hover:bg-[#102244] border-[#1D3563] text-slate-200'
              }`}
            >
              {EXAM_MODALITIES.map((mod) => (
                <option key={mod.id} value={mod.id} className="bg-black text-white">
                  {mod.shortTitle}
                </option>
              ))}
            </select>
            <ChevronDown
              className={`w-3.5 h-3.5 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 ${
                isHighContrast ? 'text-white' : 'text-slate-400'
              }`}
            />
          </div>
        </div>

        {/* Center/Right Reactive Feedback Toast + Visual Theme Switcher + Controls */}
        <div className="flex items-center gap-2">
          {reactiveToast && (
            <div
              data-testid="reactive-feedback-toast"
              className={`hidden xl:flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-medium animate-fade-in ${
                isHighContrast
                  ? 'bg-black border-2 border-[#2DD4BF] text-white'
                  : 'bg-teal-950/90 border-teal-500/40 text-teal-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#2DD4BF] shrink-0" />
              <span className="truncate max-w-xs">{reactiveToast}</span>
            </div>
          )}

          {/* Visual Theme Selector: Gradiente vs Alto Contraste (Sala de Laudo) */}
          <div
            data-testid="theme-mode-selector"
            role="group"
            aria-label="Seletor de Tema Visual e Alto Contraste"
            className={`flex items-center p-0.5 rounded-lg border ${
              isHighContrast
                ? 'bg-black border-white'
                : 'bg-[#071126] border-[#1D3563]'
            }`}
          >
            <button
              type="button"
              data-testid="theme-btn-gradient"
              onClick={() => handleToggleThemeMode('gradient')}
              title="Tema Gradiente Azul Marinho e Preto"
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                !isHighContrast
                  ? 'bg-[#0D9488] text-white shadow-xs'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              Gradiente
            </button>

            <button
              type="button"
              data-testid="theme-btn-high-contrast"
              onClick={() => handleToggleThemeMode('high_contrast')}
              title="Modo de Alto Contraste (Fundo Preto Puro #000000 / Texto Branco #FFFFFF)"
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                isHighContrast
                  ? 'bg-white text-black shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Contrast className="w-3 h-3 shrink-0" />
              <span>Alto Contraste</span>
            </button>
          </div>

          {/* Voice Dictation / Hands-Free Command Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowVoiceDrawer((prev) => !prev)}
              aria-label="Comandos de Voz"
              title="Ditado e Comandos de Voz Mãos-Livres"
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                isListeningVoice || showVoiceDrawer
                  ? 'bg-teal-900/70 border-teal-400 text-white'
                  : isHighContrast
                    ? 'bg-black hover:bg-white/15 border-white text-white'
                    : 'bg-[#0B1833] hover:bg-[#12254A] border-[#1D3563] text-slate-200'
              }`}
            >
              {isListeningVoice ? (
                <Mic className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
              ) : (
                <Mic className="w-3.5 h-3.5 text-[#2DD4BF]" />
              )}
              <span className="hidden sm:inline">Voz</span>
            </button>

            {/* Reactive Voice Command Drawer / Popover */}
            {showVoiceDrawer && (
              <div
                data-testid="voice-command-popover"
                className={`absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl shadow-2xl p-4 z-50 space-y-3 ${
                  isHighContrast
                    ? 'bg-black border-2 border-white text-white'
                    : 'bg-[#07142B] border border-[#1E3A6E]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Mic className="w-4 h-4 text-[#2DD4BF]" />
                    <span className="text-xs font-bold text-white">
                      Comando de Voz Reativo (Mãos-Livres)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleVoiceRecognition}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1.5 cursor-pointer ${
                      isListeningVoice
                        ? 'bg-rose-600 text-white'
                        : 'bg-[#0D9488] hover:bg-[#0F766E] text-white'
                    }`}
                  >
                    {isListeningVoice ? (
                      <>
                        <MicOff className="w-3 h-3" />
                        <span>Parar Escuta</span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-3 h-3" />
                        <span>Ativar Microfone</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="text-[11px] text-white/90 leading-relaxed">
                  Diga ou selecione um comando rápido para marcar órgãos e gerar o laudo sem
                  soltar o transdutor:
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {quickVoicePresets.map((preset) => (
                    <button
                      key={preset.cmd}
                      type="button"
                      onClick={() => executeVoiceTranscript(preset.cmd)}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer ${
                        isHighContrast
                          ? 'bg-black hover:bg-white/15 border-white text-white'
                          : 'bg-[#0E2144] hover:bg-[#163060] border-[#234380] text-teal-200'
                      }`}
                    >
                      “{preset.label}”
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!customVoiceInput.trim()) return;
                    executeVoiceTranscript(customVoiceInput.trim());
                    setCustomVoiceInput('');
                  }}
                  className="flex gap-1.5 pt-1"
                >
                  <input
                    type="text"
                    value={customVoiceInput}
                    onChange={(e) => setCustomVoiceInput(e.target.value)}
                    placeholder='Ex: "Vesícula colelitíase" ou "Rins normal"'
                    className={`flex-1 px-3 py-1.5 rounded-lg border text-xs text-white focus:outline-none focus:border-teal-400 ${
                      isHighContrast
                        ? 'bg-black border-white placeholder:text-neutral-400'
                        : 'bg-[#040B18] border-[#1D3563] placeholder:text-slate-500'
                    }`}
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold cursor-pointer"
                  >
                    Enviar
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Keyboard / Foot-Pedal Shortcuts Button */}
          <div className="relative hidden md:block">
            <button
              type="button"
              onClick={() => setShowShortcutsPopover((prev) => !prev)}
              aria-label="Atalhos de Teclado e Pedal"
              title="Atalhos Rápidos de Teclado / Pedal USB"
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                showShortcutsPopover
                  ? 'bg-teal-900/70 border-teal-400 text-white'
                  : isHighContrast
                    ? 'bg-black hover:bg-white/15 border-white text-white'
                    : 'bg-[#0B1833] hover:bg-[#12254A] border-[#1D3563] text-slate-200'
              }`}
            >
              <Keyboard className="w-3.5 h-3.5 text-[#2DD4BF]" />
              <span className="hidden lg:inline">Atalhos</span>
            </button>

            {showShortcutsPopover && (
              <div
                data-testid="shortcuts-popover"
                className={`absolute right-0 mt-2 w-72 rounded-2xl shadow-2xl p-4 z-50 space-y-2.5 text-xs ${
                  isHighContrast
                    ? 'bg-black border-2 border-white text-white'
                    : 'bg-[#07142B] border border-[#1E3A6E]'
                }`}
              >
                <div className="font-bold text-white flex items-center justify-between border-b border-white/30 pb-2">
                  <span>Atalhos Rápidos (1 Mão / Pedal)</span>
                  <button
                    type="button"
                    onClick={() => setShowShortcutsPopover(false)}
                    className="text-white/80 hover:text-white text-[11px]"
                  >
                    Fechar
                  </button>
                </div>
                <div className="space-y-1.5 text-[11px] text-white">
                  <div className="flex justify-between">
                    <span>Normal e próximo órgão</span>
                    <kbd className="px-1.5 py-0.5 rounded bg-[#0E2144] border border-white/50 font-mono text-teal-300">
                      N
                    </kbd>
                  </div>
                  <div className="flex justify-between">
                    <span>Navegar entre órgãos</span>
                    <kbd className="px-1.5 py-0.5 rounded bg-[#0E2144] border border-white/50 font-mono text-teal-300">
                      ← / →
                    </kbd>
                  </div>
                  <div className="flex justify-between">
                    <span>Marcar achado do órgão</span>
                    <kbd className="px-1.5 py-0.5 rounded bg-[#0E2144] border border-white/50 font-mono text-teal-300">
                      1 a 9
                    </kbd>
                  </div>
                  <div className="flex justify-between">
                    <span>Todos os órgãos normais</span>
                    <kbd className="px-1.5 py-0.5 rounded bg-[#0E2144] border border-white/50 font-mono text-teal-300">
                      T
                    </kbd>
                  </div>
                  <div className="flex justify-between">
                    <span>Alternar Alto Contraste</span>
                    <kbd className="px-1.5 py-0.5 rounded bg-[#0E2144] border border-white/50 font-mono text-teal-300">
                      C
                    </kbd>
                  </div>
                  <div className="flex justify-between">
                    <span>Alternar Folha A4 / Guiado</span>
                    <kbd className="px-1.5 py-0.5 rounded bg-[#0E2144] border border-white/50 font-mono text-teal-300">
                      V
                    </kbd>
                  </div>
                  <div className="flex justify-between">
                    <span>Gerar Laudo via Streaming</span>
                    <kbd className="px-1.5 py-0.5 rounded bg-[#0E2144] border border-white/50 font-mono text-teal-300">
                      G
                    </kbd>
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setIsGuidedCollapsed((prev) => {
                const next = !prev;
                setMobileTab(next ? 'a4' : 'guided');
                return next;
              });
            }}
            className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              isHighContrast
                ? 'bg-black hover:bg-white/15 border-white text-white'
                : 'bg-[#0B1833] hover:bg-[#12254A] border-[#1D3563] text-slate-200'
            }`}
          >
            <Eye className="w-3.5 h-3.5 text-[#2DD4BF]" />
            <span>{isGuidedCollapsed ? 'Abrir Preenchimento Guiado' : 'Ver Folha A4'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSettingsModal(true)}
            aria-label="Configurações do Sistema"
            title="Configurações de Prompt, Verbosidade e Contraste"
            className={`p-2 rounded-lg border transition-colors cursor-pointer ${
              isHighContrast
                ? 'bg-black hover:bg-white/15 border-white text-white'
                : 'bg-[#0B1833] hover:bg-[#12254A] border-[#1D3563] text-slate-200 hover:text-teal-300'
            }`}
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Mobile / Tablet Reactive Toast Banner */}
      {reactiveToast && (
        <div
          className={`xl:hidden px-4 py-1.5 border-b text-xs font-medium flex items-center justify-center gap-1.5 ${
            isHighContrast
              ? 'bg-black border-white text-white'
              : 'bg-teal-950/90 border-teal-500/30 text-teal-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-[#2DD4BF] shrink-0" />
          <span className="truncate">{reactiveToast}</span>
        </div>
      )}

      {/* Main 3-Column Responsive Workspace */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-3 sm:px-5 py-4 sm:py-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: Progress & Active Exam (Visible on Desktop) */}
        <aside className="hidden lg:block lg:col-span-2 space-y-5 w-full">
          {/* PROGRESSO Card */}
          <div
            className={`rounded-2xl p-4 flex items-center gap-3.5 shadow-xl ${
              isHighContrast
                ? 'bg-black border-2 border-white text-white'
                : 'bg-gradient-to-b from-[#0A1730]/95 to-[#040A17]/95 border border-[#172B52]'
            }`}
          >
            <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
              <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
                <circle
                  cx="28"
                  cy="28"
                  r={ringRadius}
                  fill="none"
                  stroke={isHighContrast ? '#333333' : '#132342'}
                  strokeWidth="4.5"
                />
                <circle
                  cx="28"
                  cy="28"
                  r={ringRadius}
                  fill="none"
                  stroke="#14B8A6"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="transition-all duration-300"
                />
              </svg>
              <span
                data-testid="progress-percentage"
                className={`absolute text-[11px] font-bold tabular-nums ${
                  isHighContrast ? 'text-white' : 'text-teal-400'
                }`}
              >
                {progress.percentage}%
              </span>
            </div>

            <div className="space-y-1 min-w-0">
              <div
                className={`text-[11px] font-bold tracking-wider ${
                  isHighContrast ? 'text-white' : 'text-slate-400'
                }`}
              >
                PROGRESSO
              </div>
              <div
                className={`flex items-center gap-1.5 text-xs ${
                  isHighContrast ? 'text-white font-semibold' : 'text-slate-300'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
                <span className="truncate tabular-nums">
                  {progress.withFindingsCount} com achados
                </span>
              </div>
              <div
                className={`flex items-center gap-1.5 text-xs ${
                  isHighContrast ? 'text-white font-semibold' : 'text-slate-300'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                <span className="truncate tabular-nums">
                  {progress.normalCount} normais
                </span>
              </div>
            </div>
          </div>

          {/* EXAME Card Section */}
          <div className="space-y-2.5">
            <div
              className={`text-[11px] font-bold tracking-wider px-1 ${
                isHighContrast ? 'text-white' : 'text-slate-400'
              }`}
            >
              EXAME
            </div>

            <button
              type="button"
              onClick={() => {
                setIsGuidedCollapsed(false);
                setMobileTab('guided');
              }}
              className={`w-full text-left rounded-xl p-3.5 flex items-center gap-3 transition-all cursor-pointer ${
                isHighContrast
                  ? 'bg-black border-2 border-[#2DD4BF] text-white'
                  : 'bg-gradient-to-r from-[#0C2438] to-[#071629] border-2 border-[#14B8A6]/80 shadow-lg shadow-teal-950/40'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 text-[#2DD4BF] ${
                  isHighContrast
                    ? 'bg-black border border-white'
                    : 'bg-[#0D9488]/25 border border-[#14B8A6]/40'
                }`}
              >
                <OrganIcon name="probe" className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">
                  {currentExam.shortTitle}
                </div>
                <div
                  className={`text-[10px] truncate ${
                    isHighContrast ? 'text-white/90' : 'text-slate-300'
                  }`}
                >
                  {currentExam.fullTitle}
                </div>
              </div>
            </button>
          </div>
        </aside>

        {/* CENTER COLUMN: Guided Filling Card + Layered Folha A4 Sheet */}
        <section
          className={`lg:col-span-7 relative min-h-[640px] lg:min-h-[720px] items-stretch ${
            mobileTab === 'summary' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {isGuidedCollapsed || mobileTab === 'a4' ? (
            <div className="w-full z-20">
              <MarkdownReportViewer
                markdown={generatedMarkdown}
                examTitle={currentExam.reportHeader}
                liveDraftItems={liveDraftItems}
                engineUsed={
                  engineUsed ||
                  `${selectedModelOption.label} · Verbosidade: ${selectedVerbosityOption.shortLabel}`
                }
                isStreaming={isGenerating}
                isGuidedCollapsed={isGuidedCollapsed}
                onExpandGuided={() => {
                  setIsGuidedCollapsed(false);
                  setMobileTab('guided');
                }}
                onGenerateReport={handleGenerateClick}
                onSelectOrgan={(organId) => {
                  setActiveOrganId(organId);
                  setIsGuidedCollapsed(false);
                  setMobileTab('guided');
                }}
                highContrast={isHighContrast}
              />
            </div>
          ) : (
            <div
              onClick={() => {
                setIsGuidedCollapsed(true);
                setMobileTab('a4');
              }}
              title="Clique para visualizar a Folha A4 de Laudo"
              className={`hidden lg:flex lg:w-[92%] lg:ml-auto my-2 rounded-2xl shadow-xl flex-col overflow-hidden cursor-pointer ${
                isHighContrast
                  ? 'bg-black border-2 border-white/60'
                  : 'bg-slate-100 border border-slate-300'
              }`}
            >
              <div
                className={`h-14 border-b px-6 flex items-center justify-end ${
                  isHighContrast
                    ? 'bg-black border-white/50'
                    : 'bg-white/90 border-slate-200/90'
                }`}
              >
                <div
                  className={`w-10 h-1.5 rounded-full ${
                    isHighContrast ? 'bg-white/70' : 'bg-slate-200'
                  }`}
                />
              </div>
              <div className={`flex-1 p-5 ${isHighContrast ? 'bg-black' : 'bg-slate-100/90'}`}>
                <div
                  className={`h-full w-full rounded-xl border ${
                    isHighContrast
                      ? 'bg-black border-white/60'
                      : 'bg-white border-slate-200/80 shadow-xs'
                  }`}
                />
              </div>
            </div>
          )}

          {/* Foreground Guided Filling Card (PREENCHIMENTO GUIADO) */}
          {!isGuidedCollapsed && mobileTab !== 'a4' && (
            <div
              data-testid="guided-filling-card"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className={`w-full lg:w-[91%] lg:absolute lg:inset-y-0 lg:left-0 z-10 rounded-2xl shadow-2xl flex flex-col overflow-hidden transition-colors ${
                isHighContrast
                  ? 'bg-black text-white border-2 border-white'
                  : 'bg-white text-slate-900 border border-slate-200'
              }`}
            >
              {/* Top Control Header */}
              <div
                className={`px-4 sm:px-6 pt-4 sm:pt-5 pb-3.5 sm:pb-4 border-b ${
                  isHighContrast ? 'border-white/60 bg-black' : 'border-slate-100'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[11px] font-bold tracking-wider uppercase ${
                          isHighContrast ? 'text-white' : 'text-slate-400'
                        }`}
                      >
                        PREENCHIMENTO GUIADO
                      </span>
                      <span
                        className={`hidden sm:inline-block text-[10px] font-medium px-2 py-0.5 rounded-md border ${
                          isHighContrast
                            ? 'bg-black text-[#2DD4BF] border-white'
                            : 'bg-teal-50 text-teal-700 border-teal-200'
                        }`}
                      >
                        Tecla [N] Normal · [1-9] Achados · [C] Contraste
                      </span>
                    </div>
                    <div
                      className={`flex items-center gap-2 mt-1 text-xs ${
                        isHighContrast ? 'text-white font-medium' : 'text-slate-500'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          activeOrganState.selectedFindingIds.length > 0
                            ? 'bg-amber-400'
                            : activeOrganState.isNormal
                              ? 'bg-emerald-400'
                              : isHighContrast
                                ? 'bg-white'
                                : 'bg-slate-300'
                        }`}
                      />
                      <span>{currentOrganStatusLabel}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setIsGuidedCollapsed(true);
                      setMobileTab('a4');
                    }}
                    aria-label="Recolher painel guiado e visualizar laudo"
                    title="Visualizar Folha A4 de laudo"
                    className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                      isHighContrast
                        ? 'border-white bg-black hover:bg-white/15 text-white'
                        : 'border-slate-200 hover:bg-slate-100 text-slate-500'
                    }`}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>

                {/* Primary Navigation Buttons: Normal e próximo | Próximo -> */}
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3 mt-3.5">
                  <button
                    type="button"
                    onClick={handleMarkNormalAndNext}
                    className={`py-2.5 px-3 sm:px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 sm:gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                      isHighContrast
                        ? 'bg-black hover:bg-emerald-950 border-2 border-emerald-400 text-white'
                        : 'bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#6EE7B7] text-[#047857]'
                    }`}
                  >
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${
                        isHighContrast ? 'text-emerald-400' : 'text-[#059669]'
                      }`}
                    />
                    <span>Normal e próximo</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNextOrgan}
                    className={`py-2.5 px-3 sm:px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 sm:gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                      isHighContrast
                        ? 'bg-black hover:bg-white/15 border-2 border-white text-white'
                        : 'bg-white hover:bg-slate-50 border border-slate-200 text-slate-700'
                    }`}
                  >
                    <span>Próximo</span>
                    <ArrowRight
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isHighContrast ? 'text-white' : 'text-slate-500'
                      }`}
                    />
                  </button>
                </div>

                {/* Next Pending Subtitle */}
                <div
                  className={`mt-2.5 flex items-center justify-between text-xs ${
                    isHighContrast ? 'text-white' : 'text-slate-500'
                  }`}
                >
                  <span>
                    Próximo pendente:{' '}
                    <strong
                      className={`font-bold ${
                        isHighContrast ? 'text-[#2DD4BF]' : 'text-slate-800'
                      }`}
                    >
                      {progress.nextPendingOrgan ? progress.nextPendingOrgan.name : 'Nenhum'}
                    </strong>
                  </span>
                  <span
                    className={`lg:hidden text-[11px] ${
                      isHighContrast ? 'text-white/90' : 'text-slate-400'
                    }`}
                  >
                    Deslize ←/→ para trocar órgão
                  </span>
                </div>

                {/* Organ Navigation Tabs */}
                <div
                  role="tablist"
                  aria-label="Órgãos e estruturas do exame"
                  className="flex flex-wrap gap-1.5 sm:gap-2 mt-3"
                >
                  {currentExam.organs.map((organ) => {
                    const isCurrent = organ.id === activeOrgan.id;
                    const st = currentOrganStates[organ.id];
                    const hasFindings =
                      st &&
                      (st.selectedFindingIds.length > 0 || st.organNotes.trim().length > 0);
                    const isNormal = st && st.isNormal;

                    let tabStyle = isHighContrast
                      ? 'bg-black border border-white/60 text-white hover:border-white'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300';

                    if (isCurrent) {
                      tabStyle = isHighContrast
                        ? 'bg-white text-black border-2 border-[#2DD4BF] font-extrabold'
                        : 'bg-[#E6FFFA] border-2 border-[#14B8A6] text-[#0F766E] font-bold shadow-xs';
                    } else if (hasFindings) {
                      tabStyle = isHighContrast
                        ? 'bg-black border-2 border-amber-400 text-amber-300 font-bold'
                        : 'bg-amber-50 border border-amber-300 text-amber-900 font-semibold';
                    } else if (isNormal) {
                      tabStyle = isHighContrast
                        ? 'bg-black border-2 border-emerald-400 text-emerald-300 font-bold'
                        : 'bg-emerald-50 border border-emerald-300 text-emerald-800 font-medium';
                    }

                    return (
                      <button
                        key={organ.id}
                        type="button"
                        role="tab"
                        aria-selected={isCurrent}
                        onClick={() => setActiveOrganId(organ.id)}
                        className={`px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs flex items-center gap-1.5 sm:gap-2 transition-all cursor-pointer whitespace-nowrap ${tabStyle}`}
                      >
                        <OrganIcon
                          name={organ.iconName}
                          className={`w-4 h-4 shrink-0 ${
                            isCurrent
                              ? isHighContrast
                                ? 'text-black'
                                : 'text-[#0D9488]'
                              : hasFindings
                                ? isHighContrast
                                  ? 'text-amber-300'
                                  : 'text-amber-600'
                                : isNormal
                                  ? isHighContrast
                                    ? 'text-emerald-300'
                                    : 'text-emerald-600'
                                  : isHighContrast
                                    ? 'text-white'
                                    : 'text-slate-400'
                          }`}
                        />
                        <span>{organ.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Organ Header Bar */}
              <div
                className={`px-4 sm:px-6 py-3 sm:py-3.5 text-white shrink-0 flex items-center justify-between ${
                  isHighContrast
                    ? 'bg-black border-b-2 border-white'
                    : 'bg-[#0D8A7B]'
                }`}
              >
                <div>
                  <h2 className="text-base font-bold leading-snug text-white">
                    {activeOrgan.name}
                  </h2>
                  <p
                    className={`text-xs leading-snug ${
                      isHighContrast ? 'text-[#2DD4BF] font-semibold' : 'text-teal-100/90'
                    }`}
                  >
                    Achados ultrassonográficos
                  </p>
                </div>
                <span
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-lg ${
                    isHighContrast
                      ? 'bg-black border border-white text-white'
                      : 'bg-black/20 text-teal-50'
                  }`}
                >
                  {progress.coveredOrgans}/{progress.totalOrgans} órgãos
                </span>
              </div>

              {/* Scrollable Findings Checklist Body */}
              <div
                className={`p-4 sm:p-6 space-y-5 sm:space-y-6 flex-1 overflow-y-auto ${
                  isHighContrast ? 'bg-black text-white' : ''
                }`}
              >
                {/* Dentro da normalidade Checkbox Card */}
                <label
                  className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border max-w-xs cursor-pointer transition-colors ${
                    isHighContrast
                      ? activeOrganState.isNormal
                        ? 'bg-black border-2 border-emerald-400 text-white'
                        : 'bg-black border border-white hover:bg-white/10 text-white'
                      : 'bg-[#F8FAFC] hover:bg-slate-100/80 border-slate-200/80 text-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={activeOrganState.isNormal}
                      onChange={(e) => handleToggleNormal(activeOrgan.id, e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-[#0D9488] focus:ring-[#0D9488]"
                    />
                    <span
                      className={`text-xs font-bold ${
                        isHighContrast ? 'text-white' : 'text-slate-800'
                      }`}
                    >
                      Dentro da normalidade
                    </span>
                  </div>
                  <kbd
                    className={`hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono border rounded ${
                      isHighContrast
                        ? 'bg-black border-white text-white'
                        : 'bg-white border-slate-200 text-slate-400'
                    }`}
                  >
                    N
                  </kbd>
                </label>

                {/* Finding Categories */}
                {activeOrgan.categories.map((category) => (
                  <div key={category.id} className="space-y-3.5">
                    <h3
                      className={`text-xs font-bold pb-2 border-b ${
                        isHighContrast
                          ? 'text-[#2DD4BF] border-white/60 uppercase tracking-wide'
                          : 'text-slate-800 border-slate-200'
                      }`}
                    >
                      {category.title}
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                      {category.findings.map((finding) => {
                        const isChecked = activeOrganState.selectedFindingIds.includes(
                          finding.id
                        );
                        const measureValue =
                          activeOrganState.findingMeasurements[finding.id] || '';
                        const shortcutNum = findingShortcutIndexMap[finding.id];

                        return (
                          <div
                            key={finding.id}
                            className={`rounded-xl p-2.5 -m-2.5 transition-colors ${
                              isChecked
                                ? isHighContrast
                                  ? 'bg-black border-2 border-[#2DD4BF]'
                                  : 'bg-teal-50/60 border border-teal-200/80'
                                : ''
                            }`}
                          >
                            <label className="flex items-start justify-between gap-3 cursor-pointer">
                              <div className="flex items-start gap-3 min-w-0">
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() =>
                                    handleToggleFinding(activeOrgan.id, finding.id)
                                  }
                                  className="mt-0.5 w-4 h-4 rounded border-slate-300 text-[#0D9488] focus:ring-[#0D9488] shrink-0"
                                />
                                <div className="min-w-0">
                                  <div
                                    className={`text-xs font-bold leading-snug ${
                                      isHighContrast ? 'text-white' : 'text-slate-800'
                                    }`}
                                  >
                                    {finding.label}
                                  </div>
                                  <div
                                    className={`text-[11px] leading-snug mt-0.5 ${
                                      isHighContrast ? 'text-white/90' : 'text-slate-500'
                                    }`}
                                  >
                                    {finding.subtitle}
                                  </div>
                                </div>
                              </div>

                              {shortcutNum && (
                                <kbd
                                  className={`hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono border rounded shrink-0 ${
                                    isHighContrast
                                      ? 'bg-black border-white/70 text-white'
                                      : 'bg-slate-100 border-slate-200 text-slate-400'
                                  }`}
                                >
                                  {shortcutNum}
                                </kbd>
                              )}
                            </label>

                            {isChecked && finding.measurementPlaceholder && (
                              <div className="mt-2.5 pl-7">
                                <input
                                  type="text"
                                  aria-label={
                                    finding.measurementLabel ||
                                    `Medida para ${finding.label}`
                                  }
                                  placeholder={finding.measurementPlaceholder}
                                  value={measureValue}
                                  onChange={(e) =>
                                    handleMeasurementChange(
                                      activeOrgan.id,
                                      finding.id,
                                      e.target.value
                                    )
                                  }
                                  className={`w-full px-3 py-1.5 rounded-lg border text-xs focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                                    isHighContrast
                                      ? 'border-white bg-black text-white placeholder:text-neutral-400'
                                      : 'border-teal-300 bg-white text-slate-800 placeholder:text-slate-400'
                                  }`}
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {/* Speech-to-Text (STT) Clinical Observations & Dictation Box */}
                <ObservationsSttBox
                  organId={activeOrgan.id}
                  organName={activeOrgan.name}
                  value={activeOrganState.organNotes}
                  onChange={(nextValue) =>
                    handleOrganNotesChange(activeOrgan.id, nextValue)
                  }
                  onFeedback={showReactiveFeedback}
                  highContrast={isHighContrast}
                />
              </div>
            </div>
          )}
        </section>

        {/* RIGHT COLUMN: Compact Unified Clinical Summary, Gemini Selector & Quick Actions */}
        <aside
          className={`lg:col-span-3 w-full ${
            mobileTab === 'summary' ? 'block' : 'hidden lg:block'
          }`}
        >
          <div
            className={`rounded-2xl p-4 space-y-3.5 shadow-xl ${
              isHighContrast
                ? 'bg-black border-2 border-white text-white'
                : 'bg-gradient-to-b from-[#0A1730]/95 to-[#040915]/95 border border-[#172B52]'
            }`}
          >
            {/* Compact Header + Coverage Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#2DD4BF] shrink-0" />
                  <h2 className="text-xs font-bold text-white">
                    Achados Selecionados
                  </h2>
                </div>
                <div
                  className={`flex items-center gap-1.5 text-[11px] font-medium tabular-nums ${
                    isHighContrast ? 'text-white' : 'text-slate-400'
                  }`}
                >
                  <span data-testid="records-count-badge">{progress.totalRecords} reg.</span>
                  <span>·</span>
                  <strong
                    data-testid="covered-organs-ratio"
                    className="text-white font-bold"
                  >
                    {progress.coveredOrgans}/{progress.totalOrgans}
                  </strong>
                </div>
              </div>

              <div
                className={`h-1.5 w-full rounded-full overflow-hidden ${
                  isHighContrast ? 'bg-neutral-800 border border-white/40' : 'bg-[#101F3E]'
                }`}
              >
                <div
                  className="h-full bg-[#14B8A6] transition-all duration-300"
                  style={{ width: `${progress.percentage}%` }}
                />
              </div>

              {/* Compact 3-Metric Strip */}
              <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                <div
                  className={`rounded-lg px-2.5 py-1.5 flex items-center justify-between ${
                    isHighContrast
                      ? 'bg-black border border-amber-400'
                      : 'bg-[#1F1A14]/90 border border-amber-500/30'
                  }`}
                >
                  <span className="text-[10px] font-bold text-amber-300">Achados</span>
                  <span
                    data-testid="count-achados"
                    className="text-xs font-bold text-white tabular-nums"
                  >
                    {progress.withFindingsCount}
                  </span>
                </div>

                <div
                  className={`rounded-lg px-2.5 py-1.5 flex items-center justify-between ${
                    isHighContrast
                      ? 'bg-black border border-emerald-400'
                      : 'bg-[#0B2324]/90 border border-emerald-500/30'
                  }`}
                >
                  <span className="text-[10px] font-bold text-emerald-300">Normais</span>
                  <span
                    data-testid="count-normais"
                    className="text-xs font-bold text-white tabular-nums"
                  >
                    {progress.normalCount}
                  </span>
                </div>

                <div
                  className={`rounded-lg px-2.5 py-1.5 flex items-center justify-between ${
                    isHighContrast
                      ? 'bg-black border border-white/70'
                      : 'bg-[#0E1B36]/90 border border-[#1E3563]'
                  }`}
                >
                  <span
                    className={`text-[10px] font-bold ${
                      isHighContrast ? 'text-white' : 'text-slate-400'
                    }`}
                  >
                    Pend.
                  </span>
                  <span
                    data-testid="count-pendentes"
                    className="text-xs font-bold text-white tabular-nums"
                  >
                    {progress.pendingCount}
                  </span>
                </div>
              </div>
            </div>

            {/* Compact Selected Findings & Normal Chips */}
            {progress.coveredOrgans === 0 ? (
              <div
                className={`border border-dashed rounded-xl p-4 text-center space-y-1 ${
                  isHighContrast
                    ? 'border-white/70 bg-black text-white'
                    : 'border-[#1E3563] bg-[#071124]/70'
                }`}
              >
                <div className="text-xs font-semibold text-white">
                  Nenhum dado clínico selecionado
                </div>
                <p
                  className={`text-[11px] leading-snug ${
                    isHighContrast ? 'text-white/90' : 'text-slate-400'
                  }`}
                >
                  Marque órgãos como normais ou selecione achados para liberar a geração.
                </p>
              </div>
            ) : (
              <div
                data-testid="selected-findings-list"
                className="max-h-56 overflow-y-auto space-y-2 pr-0.5"
              >
                {/* Organs with Pathological / Surgical Findings */}
                {organsWithFindings.map(({ organ, state }) => (
                  <div
                    key={organ.id}
                    onClick={() => {
                      setActiveOrganId(organ.id);
                      setIsGuidedCollapsed(false);
                      setMobileTab('guided');
                    }}
                    className={`p-2.5 rounded-xl border cursor-pointer transition-colors ${
                      isHighContrast
                        ? 'bg-black hover:bg-neutral-900 border-amber-400'
                        : 'bg-[#0D1C38] hover:bg-[#13264A] border-amber-500/35'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white">{organ.name}</span>
                      <span className="text-[10px] font-bold text-amber-300 tabular-nums">
                        {state.selectedFindingIds.length} achado(s)
                      </span>
                    </div>
                    <div className="mt-1 space-y-0.5">
                      {state.selectedFindingIds.map((fid) => {
                        const def = findFindingDefinition(organ, fid);
                        if (!def) return null;
                        const m = state.findingMeasurements[fid];
                        return (
                          <div
                            key={fid}
                            className="text-[11px] text-white leading-snug truncate"
                          >
                            • <strong className="text-[#2DD4BF]">{def.label}</strong>
                            {m ? ` (${m})` : ''}
                          </div>
                        );
                      })}
                      {state.organNotes.trim() && (
                        <div className="text-[11px] text-white truncate">
                          • Obs: {state.organNotes.trim()}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {/* Compact Grouped Chips for Normal Organs */}
                {normalOrgans.length > 0 && (
                  <div
                    className={`p-2.5 rounded-xl border space-y-1.5 ${
                      isHighContrast
                        ? 'bg-black border-emerald-400'
                        : 'bg-[#081A24]/90 border-emerald-500/25'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-bold text-emerald-300">
                      <span>Órgãos Normais</span>
                      <span className="tabular-nums">{normalOrgans.length}</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {normalOrgans.map((organ) => (
                        <button
                          key={organ.id}
                          type="button"
                          onClick={() => {
                            setActiveOrganId(organ.id);
                            setIsGuidedCollapsed(false);
                            setMobileTab('guided');
                          }}
                          className={`px-2 py-0.5 rounded-md border text-[10px] font-semibold transition-colors cursor-pointer ${
                            isHighContrast
                              ? 'bg-black hover:bg-neutral-900 border-white text-white'
                              : 'bg-emerald-950/70 hover:bg-emerald-900/70 border-emerald-500/30 text-emerald-200'
                          }`}
                        >
                          ✓ {organ.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Gemini Model Selector (Flash Lite Low, Flash Low, Argon Medium) */}
            <div
              className={`pt-2.5 border-t space-y-2 ${
                isHighContrast ? 'border-white/60' : 'border-[#16294D]'
              }`}
            >
              <div className="flex items-center justify-between">
                <label
                  htmlFor="primary-ai-model"
                  className="text-[11px] font-bold text-white"
                >
                  Modelo Gemini:
                </label>
                <button
                  type="button"
                  onClick={() => setShowSettingsModal(true)}
                  className="text-[10px] font-bold text-[#2DD4BF] hover:underline transition-colors cursor-pointer"
                >
                  Verbosidade: {selectedVerbosityOption.shortLabel}
                </button>
              </div>

              <div className="relative">
                <select
                  id="primary-ai-model"
                  value={primaryModel}
                  onChange={(e) => setPrimaryModel(e.target.value)}
                  className={`w-full appearance-none text-xs font-bold rounded-lg pl-3 pr-8 py-2 focus:outline-none cursor-pointer transition-colors ${
                    isHighContrast
                      ? 'bg-black hover:bg-neutral-900 border-2 border-white text-white'
                      : 'bg-[#0D8A7B] hover:bg-[#0F766E] border border-[#14B8A6] text-white'
                  }`}
                >
                  {AI_MODEL_OPTIONS.map((option) => (
                    <option
                      key={option.id}
                      value={option.id}
                      className="bg-black text-white"
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-white pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
              </div>

              <button
                type="button"
                disabled={isGenerating}
                onClick={handleGenerateClick}
                className={`w-full py-2.5 px-4 rounded-lg disabled:opacity-60 font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-colors cursor-pointer whitespace-nowrap ${
                  isHighContrast
                    ? 'bg-white hover:bg-neutral-200 text-black border-2 border-[#2DD4BF]'
                    : 'bg-[#129486] hover:bg-[#0D7A6E] text-white shadow-teal-950/50'
                }`}
              >
                <Zap className="w-3.5 h-3.5 fill-current" />
                <span>{isGenerating ? 'Gerando via Streaming...' : 'Gerar Laudo'}</span>
              </button>
            </div>

            {/* Compact 2-Column Quick Actions Footer */}
            <div
              className={`pt-2.5 border-t space-y-2 ${
                isHighContrast ? 'border-white/60' : 'border-[#16294D]'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] text-white">
                <span className="font-bold flex items-center gap-1">
                  <Zap className="w-3 h-3 text-[#2DD4BF]" />
                  Ações Rápidas
                </span>
                <span className="tabular-nums">{progress.percentage}% concluído</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleMarkAllNormal}
                  className={`py-2 px-2.5 rounded-lg font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    isHighContrast
                      ? 'bg-black hover:bg-neutral-900 border-2 border-emerald-400 text-white'
                      : 'bg-[#0A252A] hover:bg-[#10343B] border border-[#14B8A6]/40 text-[#2DD4BF]'
                  }`}
                >
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>Todos Normais</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetExam}
                  className={`py-2 px-2.5 rounded-lg font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    isHighContrast
                      ? 'bg-black hover:bg-neutral-900 border-2 border-amber-400 text-white'
                      : 'bg-[#241B15] hover:bg-[#32251C] border border-amber-500/40 text-amber-400'
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  <span>Resetar</span>
                </button>
              </div>
            </div>
          </div>
        </aside>
      </main>

      {/* Mobile & Tablet Bottom Navigation Bar (Reactive Device Layout < 1024px) */}
      <nav
        data-testid="mobile-bottom-nav"
        aria-label="Navegação Mobile"
        className={`lg:hidden fixed bottom-0 inset-x-0 z-40 h-16 border-t px-3 flex items-center justify-between gap-2 ${
          isHighContrast
            ? 'bg-black border-white'
            : 'bg-[#040B1A]/95 backdrop-blur-md border-[#18305E]'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            setIsGuidedCollapsed(false);
            setMobileTab('guided');
          }}
          className={`flex-1 py-2 px-2 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
            mobileTab === 'guided' && !isGuidedCollapsed
              ? isHighContrast
                ? 'bg-white text-black font-bold'
                : 'bg-[#0D9488]/20 text-teal-300 border border-teal-500/40'
              : 'text-white/80 hover:text-white'
          }`}
        >
          <ClipboardCheck className="w-4 h-4" />
          <span>Checklist</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileTab('summary')}
          className={`flex-1 py-2 px-2 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
            mobileTab === 'summary'
              ? isHighContrast
                ? 'bg-white text-black font-bold'
                : 'bg-[#0D9488]/20 text-teal-300 border border-teal-500/40'
              : 'text-white/80 hover:text-white'
          }`}
        >
          <ListChecks className="w-4 h-4" />
          <span>
            Resumo ({progress.coveredOrgans}/{progress.totalOrgans})
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setIsGuidedCollapsed(true);
            setMobileTab('a4');
          }}
          className={`flex-1 py-2 px-2 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
            mobileTab === 'a4' || isGuidedCollapsed
              ? isHighContrast
                ? 'bg-white text-black font-bold'
                : 'bg-[#0D9488]/20 text-teal-300 border border-teal-500/40'
              : 'text-white/80 hover:text-white'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Folha A4</span>
        </button>

        <button
          type="button"
          disabled={isGenerating}
          onClick={handleGenerateClick}
          className={`py-2.5 px-3.5 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-lg cursor-pointer shrink-0 ${
            isHighContrast
              ? 'bg-white text-black border-2 border-[#2DD4BF]'
              : 'bg-[#0D9488] hover:bg-[#0F766E] text-white'
          }`}
        >
          <Zap className="w-3.5 h-3.5 fill-current" />
          <span>Gerar</span>
        </button>
      </nav>

      {/* Mandatory Gallbladder Clinical Confirmation Modal */}
      <GallbladderPromptModal
        isOpen={showGallbladderModal}
        onConfirmColecistectomia={handleConfirmColecistectomia}
        onConfirmNormalGallbladder={handleConfirmNormalGallbladder}
        onClose={() => setShowGallbladderModal(false)}
      />

      {/* Settings Modal (System Prompt, Verbosity & Visual Theme) */}
      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        primaryModel={primaryModel}
        onChangePrimaryModel={setPrimaryModel}
        verbosity={verbosity}
        onChangeVerbosity={setVerbosity}
        systemPrompt={systemPrompt}
        onChangeSystemPrompt={setSystemPrompt}
        promptPayload={livePromptPayload}
        themeMode={themeMode}
        onChangeThemeMode={(mode) => handleToggleThemeMode(mode)}
      />
    </div>
  );
}
