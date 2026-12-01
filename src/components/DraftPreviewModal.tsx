import { CheckCircle2, Download, FileText, Scale, X } from 'lucide-react';
import type { LegalCaseScenario } from '../data/cases';

interface DraftPreviewModalProps {
  scenario: LegalCaseScenario;
  isOpen: boolean;
  isApproved: boolean;
  onClose: () => void;
  onApprove: () => void;
}

export function DraftPreviewModal({
  scenario,
  isOpen,
  isApproved,
  onClose,
  onApprove,
}: DraftPreviewModalProps) {
  if (!isOpen) return null;

  const doc = scenario.draftDocument;

  const handleDownloadTxt = () => {
    const lines = [
      doc.firmName.toUpperCase(),
      doc.docTitle,
      doc.caseReference,
      doc.parties,
      '',
      doc.courtHeader,
      '',
      ...doc.sections.flatMap((s) => [s.heading, ...s.paragraphs, '']),
      isApproved
        ? 'APROBADO Y VALIDADO POR: Dr. Alejandro Vega · Abogado Titular'
        : doc.signatureLine,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${doc.fileName.replace('.gdoc', '')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-2 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="draft-modal-title"
    >
      <div className="flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-[#F8FAFC] shadow-2xl">
        {/* Google Docs Style Top Header */}
        <div className="flex flex-col items-stretch gap-3 border-b border-slate-200 bg-white px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5 sm:py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-blue-600 text-white">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="draft-modal-title"
                className="truncate text-sm font-semibold text-slate-900 sm:text-base"
              >
                {doc.docTitle}
              </h2>
              <p className="truncate text-xs text-slate-500">
                {doc.fileName} · {doc.firmName}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap sm:px-3"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Descargar texto
            </button>

            {!isApproved ? (
              <button
                type="button"
                onClick={onApprove}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-md bg-blue-900 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap"
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Aprobar y autorizar envío
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 whitespace-nowrap">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Aprobado por Abogado Titular
              </span>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar vista previa del borrador"
              className="flex h-10 w-10 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Simulated Google Docs Toolbar Strip */}
        <div className="flex items-center justify-between gap-4 overflow-x-auto border-b border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 sm:px-5">
          <div className="flex shrink-0 items-center gap-4">
            <span>Archivo</span>
            <span>Editar</span>
            <span>Ver</span>
            <span>Formato</span>
          </div>
          <span className="font-medium text-blue-900">
            {isApproved ? 'Documento aprobado para firma' : 'Modo revisión del Abogado Titular'}
          </span>
        </div>

        {/* Paper Document Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8">
          <article className="mx-auto max-w-2xl rounded-sm border border-slate-200 bg-white px-5 py-6 shadow-sm sm:px-12 sm:py-12">
            <header className="border-b border-slate-200 pb-5">
              <p className="font-display text-base font-semibold text-blue-950">{doc.firmName}</p>
              <p className="mt-1 text-xs text-slate-500">{doc.caseReference}</p>
              <p className="mt-0.5 text-xs text-slate-600">{doc.parties}</p>
            </header>

            <p className="mt-6 text-sm font-bold tracking-wide text-slate-900">{doc.courtHeader}</p>

            <div className="mt-6 space-y-6">
              {doc.sections.map((section) => (
                <section key={section.heading}>
                  <h3 className="text-sm font-bold text-slate-900">{section.heading}</h3>
                  <div className="mt-2.5 space-y-3">
                    {section.paragraphs.map((p, i) => (
                      <p key={i} className="text-sm leading-relaxed text-slate-800">
                        {p}
                      </p>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            <footer className="mt-10 border-t border-slate-200 pt-6">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs text-slate-500">Validación jurídica final</p>
                  <p className="mt-2 text-sm font-semibold text-slate-900">
                    {isApproved
                      ? 'Aprobado por Dr. Alejandro Vega · Abogado Titular'
                      : doc.signatureLine}
                  </p>
                </div>
                {isApproved && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    Autorizado para envío
                  </span>
                )}
              </div>
            </footer>
          </article>
        </div>

        {/* Bottom Honest Notice */}
        <div className="flex items-center gap-2 border-t border-slate-200 bg-white px-5 py-3 text-xs text-slate-600">
          <Scale className="h-4 w-4 shrink-0 text-blue-900" aria-hidden="true" />
          <span>
            La IA prepara el borrador y resume información; el criterio jurídico y la aprobación
            final siempre son del abogado humano.
          </span>
        </div>
      </div>
    </div>
  );
}
