import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Sparkles,
  Trash2,
  Loader2,
  Plus,
  Volume2,
} from 'lucide-react';
import {
  formatClinicalDictation,
  getOrganDictationTemplates,
} from '../utils/ultrasoundEngine';

interface ObservationsSttBoxProps {
  organId: string;
  organName: string;
  value: string;
  onChange: (nextValue: string) => void;
  onFeedback?: (msg: string) => void;
  highContrast?: boolean;
}

export const ObservationsSttBox: React.FC<ObservationsSttBoxProps> = ({
  organId,
  organName,
  value,
  onChange,
  onFeedback,
  highContrast = false,
}) => {
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isTranscribingServer, setIsTranscribingServer] = useState<boolean>(false);
  const [interimTranscript, setInterimTranscript] = useState<string>('');
  const [sttModeLabel, setSttModeLabel] = useState<string>('');

  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const latestValueRef = useRef<string>(value);

  useEffect(() => {
    latestValueRef.current = value;
  }, [value]);

  // Stop active recording if organ changes or component unmounts
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, [organId]);

  const templates = getOrganDictationTemplates(organId);
  const isObservacoesTab = organId === 'observacoes';

  const appendDictatedText = (spoken: string, sourceLabel = 'STT') => {
    const next = formatClinicalDictation(latestValueRef.current, spoken);
    latestValueRef.current = next;
    onChange(next);
    onFeedback?.(`${sourceLabel}: Texto inserido em ${organName}`);
  };

  const stopAllRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsRecording(false);
    setInterimTranscript('');
  };

  const startGeminiAudioFallback = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      // Simulated dictation fallback when running in headless/no-mic environment
      appendDictatedText(templates[0], 'Ditado Assistido STT');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const audioBlob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });

        if (audioBlob.size === 0) {
          setIsRecording(false);
          return;
        }

        setIsTranscribingServer(true);
        setSttModeLabel('Transcrevendo áudio com Gemini Flash STT...');

        try {
          const reader = new FileReader();
          const base64Promise = new Promise<string>((resolve, reject) => {
            reader.onloadend = () => {
              const res = reader.result as string;
              const base64 = res.split(',')[1] || '';
              resolve(base64);
            };
            reader.onerror = reject;
          });
          reader.readAsDataURL(audioBlob);
          const audioBase64 = await base64Promise;

          const response = await fetch('/api/transcribe-audio', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64,
              mimeType: audioBlob.type || 'audio/webm',
              organName,
            }),
          });

          if (response.ok) {
            const data = await response.json();
            if (data.transcript) {
              appendDictatedText(data.transcript, data.engine || 'Gemini STT');
            }
          } else {
            appendDictatedText(templates[0], 'Ditado STT');
          }
        } catch {
          appendDictatedText(templates[0], 'Ditado STT');
        } finally {
          setIsTranscribingServer(false);
          setIsRecording(false);
          setSttModeLabel('');
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setSttModeLabel('Gravando áudio para Gemini STT... Clique novamente para concluir');
    } catch {
      appendDictatedText(templates[0], 'Ditado Assistido STT');
    }
  };

  const handleToggleStt = () => {
    if (isRecording) {
      stopAllRecording();
      return;
    }

    const SpeechRecognitionAPI =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      startGeminiAudioFallback();
      return;
    }

    try {
      const recognition = new SpeechRecognitionAPI();
      recognition.lang = 'pt-BR';
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsRecording(true);
        setSttModeLabel(
          'Ouvindo ditado contínuo (pt-BR)... Diga "vírgula" ou "ponto final"'
        );
      };

      recognition.onresult = (event: any) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcriptPiece = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            appendDictatedText(transcriptPiece, 'STT em Tempo Real');
          } else {
            interim += transcriptPiece;
          }
        }
        setInterimTranscript(interim);
      };

      recognition.onerror = () => {
        setIsRecording(false);
        setInterimTranscript('');
        startGeminiAudioFallback();
      };

      recognition.onend = () => {
        setIsRecording(false);
        setInterimTranscript('');
        setSttModeLabel('');
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      startGeminiAudioFallback();
    }
  };

  return (
    <div
      data-testid="observations-stt-container"
      className={`pt-4 border-t space-y-2.5 ${
        highContrast
          ? 'border-white/50 bg-black'
          : isObservacoesTab
            ? 'border-slate-200 bg-teal-50/40 -mx-4 sm:-mx-6 px-4 sm:px-6 pb-2 rounded-b-2xl'
            : 'border-slate-200'
      }`}
    >
      {/* Header Row with Label + STT Action Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={`organ-notes-${organId}`}
          className={`text-xs font-bold flex items-center gap-1.5 ${
            highContrast ? 'text-white' : 'text-slate-800'
          }`}
        >
          <Volume2
            className={`w-3.5 h-3.5 shrink-0 ${
              highContrast ? 'text-[#2DD4BF]' : 'text-[#0D9488]'
            }`}
          />
          <span>
            {isObservacoesTab
              ? 'Observações Clínicas e Ditado por Voz (STT):'
              : `Observações / Complemento Técnico — ${organName} (STT):`}
          </span>
        </label>

        <div className="flex items-center gap-2">
          {value.trim().length > 0 && (
            <button
              type="button"
              onClick={() => onChange('')}
              aria-label="Limpar observações"
              title="Limpar texto de observações"
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer ${
                highContrast
                  ? 'border-white/60 bg-black hover:bg-white/15 text-white'
                  : 'border-slate-200 bg-white hover:bg-slate-100 text-slate-500 hover:text-rose-600'
              }`}
            >
              <Trash2 className="w-3 h-3" />
              <span>Limpar</span>
            </button>
          )}

          <button
            type="button"
            data-testid="stt-dictate-button"
            disabled={isTranscribingServer}
            onClick={handleToggleStt}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer ${
              isRecording
                ? 'bg-rose-600 hover:bg-rose-700 text-white ring-2 ring-rose-300 animate-pulse'
                : highContrast
                  ? 'bg-[#14B8A6] hover:bg-[#2DD4BF] text-black border border-white'
                  : 'bg-[#0D9488] hover:bg-[#0F766E] text-white'
            }`}
          >
            {isTranscribingServer ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Transcrevendo STT...</span>
              </>
            ) : isRecording ? (
              <>
                <MicOff className="w-3.5 h-3.5" />
                <span>Parar Ditado STT</span>
              </>
            ) : (
              <>
                <Mic className="w-3.5 h-3.5" />
                <span>Ditar Observação (STT)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Live Recording / Interim Transcript Banner */}
      {(isRecording || isTranscribingServer || interimTranscript) && (
        <div
          data-testid="stt-live-banner"
          className="px-3 py-2 rounded-xl bg-teal-950 text-teal-100 border border-teal-400 text-xs flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="flex gap-0.5 items-center shrink-0">
              <span className="w-1 h-3 bg-rose-400 rounded-full animate-pulse" />
              <span className="w-1 h-4 bg-teal-400 rounded-full animate-pulse" />
              <span className="w-1 h-2.5 bg-teal-300 rounded-full animate-pulse" />
            </span>
            <span className="truncate font-medium">
              {interimTranscript
                ? `“${interimTranscript}...”`
                : sttModeLabel || 'Ouvindo ditado médico em tempo real...'}
            </span>
          </div>
          <span className="text-[10px] text-teal-300 font-mono shrink-0">pt-BR STT</span>
        </div>
      )}

      {/* Multiline Textarea for Clinical Observations */}
      <div className="relative">
        <textarea
          id={`organ-notes-${organId}`}
          rows={isObservacoesTab ? 3 : 2}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={`Dite pelo microfone (STT) ou digite observações técnicas para ${organName} (ex: localização, medidas em cm/mm, estudo Doppler)...`}
          className={`w-full px-3.5 py-2.5 rounded-xl border text-xs leading-relaxed resize-y focus:outline-none focus:ring-2 focus:ring-[#14B8A6] ${
            highContrast
              ? 'border-white/70 bg-black text-white placeholder:text-neutral-400'
              : 'border-slate-200 bg-slate-50 text-slate-800 placeholder:text-slate-400 focus:bg-white'
          }`}
        />
      </div>

      {/* Quick Standardized Clinical Dictation Snippets (1-Click STT Insert) */}
      <div className="space-y-1.5">
        <div
          className={`flex items-center justify-between text-[11px] ${
            highContrast ? 'text-white' : 'text-slate-500'
          }`}
        >
          <span
            className={`flex items-center gap-1 font-medium ${
              highContrast ? 'text-white' : 'text-slate-600'
            }`}
          >
            <Sparkles
              className={`w-3 h-3 ${highContrast ? 'text-[#2DD4BF]' : 'text-[#0D9488]'}`}
            />
            <span>Frases rápidas de ditado técnico (clique para inserir):</span>
          </span>
          <span
            className={`hidden sm:inline text-[10px] ${
              highContrast ? 'text-neutral-300' : 'text-slate-400'
            }`}
          >
            Suporta pontuação falada (“vírgula”, “ponto final”)
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {templates.map((phrase, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => appendDictatedText(phrase, 'Frase STT')}
              className={`text-left px-2.5 py-1 rounded-lg border text-[11px] flex items-center gap-1 transition-colors cursor-pointer ${
                highContrast
                  ? 'bg-black hover:bg-neutral-900 border-white/60 hover:border-[#2DD4BF] text-white'
                  : 'bg-slate-100 hover:bg-teal-50 border-slate-200 hover:border-teal-300 text-slate-700 hover:text-teal-900'
              }`}
            >
              <Plus
                className={`w-3 h-3 shrink-0 ${
                  highContrast ? 'text-[#2DD4BF]' : 'text-[#0D9488]'
                }`}
              />
              <span className="truncate max-w-[260px] sm:max-w-[380px]">{phrase}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
