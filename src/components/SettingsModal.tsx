import React, { useState } from 'react';
import {
  CheckCircle2,
  Contrast,
  Cpu,
  FileCode2,
  RotateCcw,
  Settings,
  Sliders,
  X,
} from 'lucide-react';
import {
  AI_MODEL_OPTIONS,
  VERBOSITY_OPTIONS,
  VerbosityLevel,
} from '../utils/ultrasoundEngine';
import { ULTRASOUND_SYSTEM_PROMPT } from '../utils/systemPrompt';

export type ThemeMode = 'gradient' | 'high_contrast';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  primaryModel: string;
  onChangePrimaryModel: (modelId: string) => void;
  verbosity: VerbosityLevel;
  onChangeVerbosity: (v: VerbosityLevel) => void;
  systemPrompt: string;
  onChangeSystemPrompt: (val: string) => void;
  promptPayload: string;
  themeMode: ThemeMode;
  onChangeThemeMode: (mode: ThemeMode) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  primaryModel,
  onChangePrimaryModel,
  verbosity,
  onChangeVerbosity,
  systemPrompt,
  onChangeSystemPrompt,
  promptPayload,
  themeMode,
  onChangeThemeMode,
}) => {
  const [activeTab, setActiveTab] = useState<'models' | 'prompt' | 'payload'>('models');

  if (!isOpen) return null;

  const isHighContrast = themeMode === 'high_contrast';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div
        className={`w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl text-white shadow-2xl overflow-hidden ${
          isHighContrast
            ? 'bg-black border-2 border-white'
            : 'bg-gradient-to-b from-[#0A162E] to-[#040812] border border-[#1B315E]'
        }`}
      >
        {/* Modal Header */}
        <div
          className={`px-6 py-4 border-b flex items-center justify-between gap-4 shrink-0 ${
            isHighContrast
              ? 'bg-black border-white/60'
              : 'bg-[#071126] border-[#182B52]'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                isHighContrast
                  ? 'bg-black border-2 border-white text-[#2DD4BF]'
                  : 'bg-teal-500/15 border border-teal-400/30 text-teal-300'
              }`}
            >
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h2 id="settings-modal-title" className="text-sm font-bold text-white">
                Configurações do Motor Clínico & Interface
              </h2>
              <p className={`text-xs ${isHighContrast ? 'text-white/90' : 'text-slate-400'}`}>
                Contraste de sala de laudo, verbosidade da redação, raciocínio Gemini e prompt do sistema
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar configurações"
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Navigation Tabs */}
        <div
          className={`px-6 pt-3 border-b flex items-center gap-2 shrink-0 ${
            isHighContrast
              ? 'bg-black border-white/50'
              : 'bg-[#071126]/60 border-[#162749]'
          }`}
        >
          <button
            type="button"
            onClick={() => setActiveTab('models')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'models'
                ? 'border-teal-400 text-teal-300 bg-teal-500/10 rounded-t-lg'
                : 'border-transparent text-slate-300 hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Contraste, Verbosidade & Gemini</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('prompt')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'prompt'
                ? 'border-teal-400 text-teal-300 bg-teal-500/10 rounded-t-lg'
                : 'border-transparent text-slate-300 hover:text-white'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Prompt de Instrução</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('payload')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'payload'
                ? 'border-teal-400 text-teal-300 bg-teal-500/10 rounded-t-lg'
                : 'border-transparent text-slate-300 hover:text-white'
            }`}
          >
            <FileCode2 className="w-3.5 h-3.5" />
            <span>Payload Técnico Padronizado</span>
          </button>
        </div>

        {/* Modal Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {activeTab === 'models' && (
            <>
              {/* Visual Theme / High Contrast Section */}
              <div className="space-y-3">
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Contrast className="w-3.5 h-3.5 text-[#2DD4BF]" />
                    <span>Tema Visual da Sala de Laudo (Luminosidade & Contraste)</span>
                  </h3>
                  <p className={`text-xs mt-0.5 ${isHighContrast ? 'text-white/90' : 'text-slate-400'}`}>
                    Alterne entre o tema gradiente azul-marinho e o modo de Alto Contraste (fundo preto puro #000000 e texto branco #FFFFFF) para salas com muita luminosidade.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => onChangeThemeMode('gradient')}
                    className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-1.5 ${
                      themeMode === 'gradient'
                        ? 'bg-teal-950/60 border-2 border-teal-400 shadow-md'
                        : isHighContrast
                          ? 'bg-black border border-white/60 hover:border-white'
                          : 'bg-[#0B1730]/70 border-[#1A2E56] hover:border-[#28457E]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">
                        Tema Gradiente (Azul Marinho & Preto)
                      </span>
                      {themeMode === 'gradient' && (
                        <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      Ambiente padrão em degradê azul-marinho profundo com cartão de preenchimento claro.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => onChangeThemeMode('high_contrast')}
                    className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-1.5 ${
                      themeMode === 'high_contrast'
                        ? 'bg-black border-2 border-white shadow-md'
                        : 'bg-[#0B1730]/70 border-[#1A2E56] hover:border-[#28457E]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">
                        Modo Alto Contraste (Preto Puro / Texto Branco)
                      </span>
                      {themeMode === 'high_contrast' && (
                        <CheckCircle2 className="w-4 h-4 text-[#2DD4BF] shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-white/90 leading-relaxed">
                      Fundo #000000 puro, bordas brancas nítidas e tipografia #FFFFFF para máxima legibilidade sob forte iluminação.
                    </p>
                  </button>
                </div>
              </div>

              {/* Verbosity Section */}
              <div
                className={`space-y-3 pt-4 border-t ${
                  isHighContrast ? 'border-white/50' : 'border-[#162749]'
                }`}
              >
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                    Nível de Verbosidade dos Laudos
                  </h3>
                  <p className={`text-xs mt-0.5 ${isHighContrast ? 'text-white/90' : 'text-slate-400'}`}>
                    Define a extensão e o detalhamento narrativo dos parágrafos em Achados Sonográficos e Impressão Diagnóstica.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {VERBOSITY_OPTIONS.map((opt) => {
                    const isSelected = verbosity === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onChangeVerbosity(opt.id)}
                        className={`text-left p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                          isSelected
                            ? isHighContrast
                              ? 'bg-black border-2 border-[#2DD4BF]'
                              : 'bg-teal-950/50 border-teal-400 shadow-md shadow-teal-950/50'
                            : isHighContrast
                              ? 'bg-black border border-white/60 hover:border-white'
                              : 'bg-[#0B1730]/70 border-[#1A2E56] hover:border-[#28457E]'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-white">
                              {opt.shortLabel}
                            </span>
                            {isSelected && (
                              <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                            )}
                          </div>
                          <p className="text-[11px] text-white/90 leading-relaxed">
                            {opt.description}
                          </p>
                        </div>
                        <div className="text-[10px] font-medium text-teal-300 pt-1">
                          {opt.label}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Gemini Models & Reasoning Profile */}
              <div
                className={`space-y-3 pt-4 border-t ${
                  isHighContrast ? 'border-white/50' : 'border-[#162749]'
                }`}
              >
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                    Modelo Gemini & Perfil de Raciocínio (Thinking Level)
                  </h3>
                  <p className={`text-xs mt-0.5 ${isHighContrast ? 'text-white/90' : 'text-slate-400'}`}>
                    Flash Lite e Flash operam com raciocínio Low para máxima velocidade de streaming; Argon utiliza raciocínio Medium para correlações clínicas complexas.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {AI_MODEL_OPTIONS.map((model) => {
                    const isSelected = primaryModel === model.id;
                    return (
                      <button
                        key={model.id}
                        type="button"
                        onClick={() => onChangePrimaryModel(model.id)}
                        className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
                          isSelected
                            ? isHighContrast
                              ? 'bg-black border-2 border-[#2DD4BF]'
                              : 'bg-teal-950/50 border-teal-400 shadow-md shadow-teal-950/50'
                            : isHighContrast
                              ? 'bg-black border border-white/60 hover:border-white'
                              : 'bg-[#0B1730]/70 border-[#1A2E56] hover:border-[#28457E]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-white">
                            {model.label}
                          </span>
                          {isSelected && (
                            <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                          )}
                        </div>
                        <div className="text-[11px] font-mono text-white/80">
                          {model.sdkModel}
                        </div>
                        <div className="text-[11px] font-semibold text-teal-300">
                          {model.reasoningBadge}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {activeTab === 'prompt' && (
            <div className="space-y-3 flex flex-col h-full">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <label
                    htmlFor="modal-system-prompt-textarea"
                    className="block text-xs font-bold text-white"
                  >
                    Prompt de Instrução do Sistema (CoT + ToT + ReAct + Regras Markdown)
                  </label>
                  <p className="text-[11px] text-slate-300">
                    Enviado como instrução mestre em todas as requisições de geração por streaming.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onChangeSystemPrompt(ULTRASOUND_SYSTEM_PROMPT)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#102042] hover:bg-[#172D5A] border border-white/40 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restaurar Prompt Padrão</span>
                </button>
              </div>

              <textarea
                id="modal-system-prompt-textarea"
                value={systemPrompt}
                onChange={(e) => onChangeSystemPrompt(e.target.value)}
                rows={16}
                className={`w-full p-4 rounded-xl border text-white font-mono text-xs leading-relaxed focus:outline-none focus:border-teal-400 ${
                  isHighContrast
                    ? 'bg-black border-white/70'
                    : 'bg-[#050C1A] border-[#1E3666]'
                }`}
              />
            </div>
          )}

          {activeTab === 'payload' && (
            <div className="space-y-2.5">
              <div>
                <h3 className="text-xs font-bold text-white">
                  Payload de Achados com Padrão Terminológico Técnico
                </h3>
                <p className="text-[11px] text-slate-300">
                  Visualização exata dos dados técnicos padronizados por órgão que serão enviados ao modelo junto com o prompt.
                </p>
              </div>
              <pre
                className={`p-4 rounded-xl border text-white font-mono text-xs leading-relaxed overflow-x-auto whitespace-pre-wrap ${
                  isHighContrast
                    ? 'bg-black border-white/70'
                    : 'bg-[#040914] border-[#1A2E56]'
                }`}
              >
                {promptPayload}
              </pre>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div
          className={`px-6 py-3.5 border-t flex items-center justify-between shrink-0 ${
            isHighContrast
              ? 'bg-black border-white/60'
              : 'bg-[#071126] border-[#182B52]'
          }`}
        >
          <div className="text-xs text-slate-300">
            Ativo:{' '}
            <strong className="text-teal-300">
              {VERBOSITY_OPTIONS.find((v) => v.id === verbosity)?.label}
            </strong>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold transition-colors cursor-pointer"
          >
            Concluir
          </button>
        </div>
      </div>
    </div>
  );
};

