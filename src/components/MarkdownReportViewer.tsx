import React, { useState } from 'react';
import {
  Check,
  Copy,
  FileText,
  Printer,
  Sparkles,
  ChevronRight,
  Loader2,
  Zap,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { LiveDraftOrganPreview } from '../utils/ultrasoundEngine';

interface MarkdownReportViewerProps {
  markdown: string;
  examTitle: string;
  liveDraftItems: LiveDraftOrganPreview[];
  engineUsed: string;
  isStreaming: boolean;
  isGuidedCollapsed: boolean;
  onExpandGuided: () => void;
  onGenerateReport: () => void;
  onSelectOrgan?: (organId: string) => void;
  highContrast?: boolean;
}

export const MarkdownReportViewer: React.FC<MarkdownReportViewerProps> = ({
  markdown,
  examTitle,
  liveDraftItems,
  engineUsed,
  isStreaming,
  isGuidedCollapsed,
  onExpandGuided,
  onGenerateReport,
  onSelectOrgan,
  highContrast = false,
}) => {
  const [copied, setCopied] = useState<boolean>(false);

  const hasContent = markdown.trim().length > 0;
  const hasDraft = liveDraftItems.length > 0;

  const handleCopyText = async () => {
    if (!hasContent) return;
    const textToCopy = markdown
      .replace(/^###\s+/gm, '')
      .replace(/\*\*(.*?)\*\*/g, '$1');
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback copy
    }
  };

  const handlePrint = () => {
    if (!hasContent) return;
    window.print();
  };

  const renderFormattedMarkdown = (raw: string) => {
    const lines = raw.split('\n');
    return lines.map((line, index) => {
      const isLastLine = index === lines.length - 1;
      const trimmed = line.trim();
      if (!trimmed) {
        return <div key={index} className="h-3" />;
      }
      if (trimmed === '---') {
        return (
          <hr
            key={index}
            className={`my-4 ${highContrast ? 'border-white/50' : 'border-slate-200'}`}
          />
        );
      }
      if (trimmed.startsWith('### ')) {
        const headingText = trimmed.replace(/^###\s+/, '').replace(/\*\*/g, '');
        return (
          <h3
            key={index}
            className={`text-base sm:text-lg font-bold tracking-tight border-b pb-2.5 mb-3 ${
              highContrast
                ? 'text-white border-white/60'
                : 'text-slate-900 border-slate-200'
            }`}
          >
            {headingText}
            {isStreaming && isLastLine && (
              <span className="inline-block w-2 h-4 ml-1 align-middle bg-teal-500 animate-pulse" />
            )}
          </h3>
        );
      }

      // Render inline **bold** segments
      const parts = line.split(/(\*\*.*?\*\*)/g);
      return (
        <p
          key={index}
          className={`text-[13px] sm:text-[14px] leading-relaxed ${
            highContrast ? 'text-white' : 'text-slate-800'
          }`}
        >
          {parts.map((part, pIdx) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return (
                <strong
                  key={pIdx}
                  className={`font-bold ${
                    highContrast ? 'text-[#2DD4BF]' : 'text-slate-950'
                  }`}
                >
                  {part.slice(2, -2)}
                </strong>
              );
            }
            return <React.Fragment key={pIdx}>{part}</React.Fragment>;
          })}
          {isStreaming && isLastLine && (
            <span className="inline-block w-2 h-4 ml-1 align-middle bg-teal-500 animate-pulse" />
          )}
        </p>
      );
    });
  };

  return (
    <div
      className={`flex flex-col h-full rounded-2xl shadow-xl overflow-hidden ${
        highContrast
          ? 'bg-black border-2 border-white text-white'
          : 'bg-slate-100 border border-slate-200 text-slate-900'
      }`}
    >
      {/* Document Toolbar */}
      <div
        className={`px-4 sm:px-5 py-3 border-b flex flex-wrap items-center justify-between gap-2.5 shrink-0 ${
          highContrast
            ? 'bg-black border-white/60'
            : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex items-center gap-2">
          {isGuidedCollapsed && (
            <button
              type="button"
              onClick={onExpandGuided}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                highContrast
                  ? 'bg-black text-white border-white hover:bg-white/15'
                  : 'bg-teal-50 text-teal-800 border-teal-200 hover:bg-teal-100'
              }`}
            >
              <span>Preenchimento Guiado</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
          <div
            className={`flex items-center gap-1.5 text-xs font-bold px-1.5 ${
              highContrast ? 'text-white' : 'text-slate-700'
            }`}
          >
            <FileText
              className={`w-4 h-4 shrink-0 ${
                highContrast ? 'text-[#2DD4BF]' : 'text-teal-600'
              }`}
            />
            <span>Folha A4 de Laudo</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isStreaming && (
            <span
              data-testid="streaming-status-indicator"
              className={`flex items-center gap-1.5 text-xs font-semibold mr-1 ${
                highContrast ? 'text-[#2DD4BF]' : 'text-teal-700'
              }`}
            >
              <Loader2 className="w-3.5 h-3.5 animate-spin text-teal-500" />
              <span className="hidden sm:inline">Redigindo via streaming...</span>
              <span className="sm:hidden">Streaming...</span>
            </span>
          )}

          {!hasContent && !isStreaming && hasDraft && (
            <button
              type="button"
              onClick={onGenerateReport}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                highContrast
                  ? 'bg-[#14B8A6] hover:bg-[#2DD4BF] text-black border border-white'
                  : 'bg-[#0D9488] hover:bg-[#0F766E] text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>Gerar Laudo</span>
            </button>
          )}

          <button
            type="button"
            disabled={!hasContent}
            onClick={handleCopyText}
            className={`flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-lg disabled:opacity-40 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:cursor-not-allowed ${
              highContrast
                ? 'bg-[#14B8A6] hover:bg-[#2DD4BF] text-black border border-white'
                : 'bg-[#0D9488] hover:bg-[#0F766E] text-white'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copiado</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copiar Laudo</span>
              </>
            )}
          </button>

          <button
            type="button"
            disabled={!hasContent}
            onClick={handlePrint}
            aria-label="Imprimir Laudo"
            className={`p-1.5 rounded-lg border disabled:opacity-40 transition-colors cursor-pointer disabled:cursor-not-allowed ${
              highContrast
                ? 'border-white bg-black hover:bg-white/15 text-white'
                : 'border-slate-300 bg-white hover:bg-slate-50 text-slate-600'
            }`}
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Document Content Area (Desk Canvas + Folha A4) */}
      <div
        className={`flex-1 overflow-y-auto p-3 sm:p-6 md:p-8 ${
          highContrast ? 'bg-black' : 'bg-slate-100'
        }`}
      >
        <div className="max-w-[794px] mx-auto">
          {engineUsed && hasContent && (
            <div
              className={`mb-3 flex flex-wrap items-center justify-between gap-2 text-xs px-1 ${
                highContrast ? 'text-white' : 'text-slate-500'
              }`}
            >
              <span
                className={`flex items-center gap-1.5 font-semibold ${
                  highContrast ? 'text-[#2DD4BF]' : 'text-teal-800'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>{engineUsed}</span>
              </span>
              <span className="text-[11px]">Formato Folha A4 · Padrão CBR / ACR</span>
            </div>
          )}

          {/* Folha A4 Sheet */}
          <article
            data-testid="a4-report-sheet"
            className={`w-full min-h-[560px] sm:min-h-[760px] rounded-sm px-5 py-6 sm:px-12 sm:py-10 md:px-14 md:py-12 transition-all ${
              highContrast
                ? 'bg-black text-white border-2 border-white'
                : 'bg-white text-slate-900 border border-slate-200/90 shadow-[0_8px_30px_rgb(15,23,42,0.07)]'
            }`}
          >
            {!hasContent && !isStreaming && !hasDraft ? (
              <div
                data-testid="a4-empty-state"
                className="h-[460px] sm:h-[640px] flex flex-col items-center justify-center text-center select-none"
              >
                <div
                  className={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-3 ${
                    highContrast
                      ? 'bg-black border-white/60 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-300'
                  }`}
                >
                  <FileText className="w-6 h-6" />
                </div>
                <p
                  className={`text-sm font-semibold ${
                    highContrast ? 'text-white' : 'text-slate-400'
                  }`}
                >
                  Folha A4 de Laudo Vazia
                </p>
                <p
                  className={`text-xs max-w-sm mt-1 leading-relaxed ${
                    highContrast ? 'text-white/90' : 'text-slate-400'
                  }`}
                >
                  Selecione os achados ou marque os órgãos como normais e clique em{' '}
                  <strong
                    className={`font-semibold ${
                      highContrast ? 'text-[#2DD4BF]' : 'text-slate-500'
                    }`}
                  >
                    Gerar Laudo
                  </strong>{' '}
                  para preencher esta folha em tempo real via streaming.
                </p>
              </div>
            ) : !hasContent && !isStreaming && hasDraft ? (
              /* Reactive Live Structure Draft (Pre-Streaming Watermark) */
              <div
                data-testid="a4-reactive-draft"
                className="space-y-5 select-none"
              >
                <div
                  className={`flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-dashed ${
                    highContrast ? 'border-white/50' : 'border-slate-200'
                  }`}
                >
                  <div>
                    <span
                      className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md border ${
                        highContrast
                          ? 'bg-black text-[#2DD4BF] border-white'
                          : 'bg-teal-50 text-teal-700 border-teal-200'
                      }`}
                    >
                      Esboço Reativo em Tempo Real (Pré-Streaming)
                    </span>
                    <h3
                      className={`text-base sm:text-lg font-bold mt-2 ${
                        highContrast ? 'text-white' : 'text-slate-400'
                      }`}
                    >
                      {examTitle}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={onGenerateReport}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer ${
                      highContrast
                        ? 'bg-[#14B8A6] hover:bg-[#2DD4BF] text-black border border-white'
                        : 'bg-[#0D9488] hover:bg-[#0F766E] text-white'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5 fill-current" />
                    <span>Redigir Laudo via Streaming</span>
                  </button>
                </div>

                <p
                  className={`text-xs leading-relaxed ${
                    highContrast ? 'text-white/90' : 'text-slate-400'
                  }`}
                >
                  Os tópicos abaixo refletem reativamente os órgãos já avaliados no dispositivo.
                  Clique em{' '}
                  <strong className={highContrast ? 'text-white' : 'text-slate-600'}>
                    Gerar Laudo
                  </strong>{' '}
                  (ou pressione{' '}
                  <kbd
                    className={`px-1.5 py-0.5 rounded border text-[10px] font-mono ${
                      highContrast
                        ? 'bg-black border-white text-white'
                        : 'bg-slate-100 border-slate-300 text-slate-600'
                    }`}
                  >
                    G
                  </kbd>
                  ) para redigir o laudo completo via streaming:
                </p>

                <div className="space-y-2.5">
                  {liveDraftItems.map((item) => (
                    <div
                      key={item.organId}
                      onClick={() => onSelectOrgan?.(item.organId)}
                      className={`p-3 rounded-xl border transition-colors cursor-pointer ${
                        highContrast
                          ? item.status === 'findings'
                            ? 'bg-black border-2 border-amber-400 text-white'
                            : 'bg-black border border-white/70 text-white'
                          : item.status === 'findings'
                            ? 'bg-amber-50/50 border-amber-200/80 hover:bg-amber-50'
                            : 'bg-slate-50/70 border-slate-200/70 hover:bg-slate-100/70'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-xs font-bold flex items-center gap-1.5 ${
                            highContrast ? 'text-white' : 'text-slate-700'
                          }`}
                        >
                          {item.status === 'findings' ? (
                            <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          )}
                          {item.organTitle}:
                        </span>
                        <span
                          className={`text-[10px] font-semibold ${
                            highContrast
                              ? item.status === 'findings'
                                ? 'text-amber-300'
                                : 'text-emerald-300'
                              : item.status === 'findings'
                                ? 'text-amber-700'
                                : 'text-emerald-700'
                          }`}
                        >
                          {item.status === 'findings' ? 'Achado registrado' : 'Normal'}
                        </span>
                      </div>
                      <p
                        className={`text-xs mt-1 pl-5 leading-relaxed ${
                          highContrast ? 'text-white' : 'text-slate-600'
                        }`}
                      >
                        {item.summaryText}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : !hasContent && isStreaming ? (
              <div className="space-y-3 pt-2">
                <div
                  className={`flex items-center gap-2 text-xs font-medium ${
                    highContrast ? 'text-[#2DD4BF]' : 'text-teal-700'
                  }`}
                >
                  <span className="inline-block w-2 h-4 bg-teal-500 animate-pulse" />
                  <span>Iniciando transmissão do laudo ultrassonográfico...</span>
                </div>
              </div>
            ) : (
              <div className="space-y-1">{renderFormattedMarkdown(markdown)}</div>
            )}
          </article>
        </div>
      </div>
    </div>
  );
};

