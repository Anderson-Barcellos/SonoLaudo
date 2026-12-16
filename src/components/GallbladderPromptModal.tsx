import React from 'react';
import { AlertCircle, CheckCircle2, Scissors, X } from 'lucide-react';

interface GallbladderPromptModalProps {
  isOpen: boolean;
  onConfirmColecistectomia: () => void;
  onConfirmNormalGallbladder: () => void;
  onClose: () => void;
}

export const GallbladderPromptModal: React.FC<GallbladderPromptModalProps> = ({
  isOpen,
  onConfirmColecistectomia,
  onConfirmNormalGallbladder,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gallbladder-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white text-slate-900 shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-[#0D9488] px-6 py-4 flex items-center justify-between text-white">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <h2 id="gallbladder-modal-title" className="text-base font-bold">
              Verificação Clínica Obrigatória — Vesícula Biliar
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela de verificação"
            className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm text-slate-700 leading-relaxed font-medium">
            Para completar o laudo adequadamente, preciso saber: o paciente foi submetido a colecistectomia? (Sim/Não)
          </p>
          <p className="text-xs text-slate-500 leading-relaxed">
            Protocolo de Abdome Total: a vesícula biliar ainda encontra-se pendente de marcação. Selecione uma opção abaixo para documentar automaticamente nos Achados Sonográficos e na Impressão Diagnóstica e gerar o laudo.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={onConfirmColecistectomia}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 font-semibold text-sm transition-colors whitespace-nowrap"
            >
              <Scissors className="w-4 h-4 text-amber-700 shrink-0" />
              <span>Sim (Colecistectomia)</span>
            </button>

            <button
              type="button"
              onClick={onConfirmNormalGallbladder}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 font-semibold text-sm transition-colors whitespace-nowrap"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>Não (Vesícula Normal)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
