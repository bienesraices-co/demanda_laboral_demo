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
      className="draft-preview-card fixed right-3 bottom-3 z-50 max-h-[50dvh] overflow-hidden rounded-xl border border-slate-200 bg-[#F8FAFC] shadow-2xl"
      style={{ width: 'min(17rem, calc(100vw - 1.5rem))' }}
      role="dialog"
      aria-modal="false"
      aria-labelledby="draft-modal-title"
    >
      <div className="flex max-h-[50dvh] w-full flex-col overflow-hidden">
        <div className="flex flex-col items-stretch gap-2 border-b border-slate-200 bg-white px-3 py-2 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-blue-600 text-white">
              <FileText className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 id="draft-modal-title" className="truncate text-xs font-semibold text-slate-900">
                {doc.docTitle}
              </h2>
              <p className="truncate text-[10px] text-slate-500">{doc.fileName}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex min-h-8 items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-[10px] font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
            >
              <Download className="h-3 w-3" aria-hidden="true" />
              Descargar
            </button>

            {!isApproved ? (
              <button
                type="button"
                onClick={onApprove}
                className="inline-flex min-h-8 items-center gap-1 rounded-md bg-blue-900 px-2 py-1 text-[10px] font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap"
              >
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Aprobar
              </button>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-800 whitespace-nowrap">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Aprobado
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

        <div className="draft-preview-body max-h-[16dvh] overflow-y-auto p-2">
          <article className="mx-auto max-w-2xl rounded-sm border border-slate-200 bg-white px-3 py-3 shadow-sm">
            <header className="border-b border-slate-200 pb-2">
              <p className="font-display text-xs font-semibold text-blue-950">{doc.firmName}</p>
              <p className="mt-1 text-[10px] text-slate-500">{doc.caseReference}</p>
              <p className="mt-0.5 text-[10px] text-slate-600">{doc.parties}</p>
            </header>

            <p className="mt-3 text-xs font-bold tracking-wide text-slate-900">{doc.courtHeader}</p>

            <div className="mt-3 space-y-3">
              {doc.sections.slice(0, 1).map((section) => (
                <section key={section.heading}>
                  <h3 className="text-xs font-bold text-slate-900">{section.heading}</h3>
                  <div className="mt-2 space-y-2">
                    {section.paragraphs.slice(0, 1).map((p, i) => (
                      <p
                        key={i}
                        className="max-h-12 overflow-hidden text-[10px] leading-relaxed text-slate-800"
                      >
                        {p}
                      </p>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            <footer className="mt-4 border-t border-slate-200 pt-3">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="text-[10px] text-slate-500">Validación jurídica final</p>
                  <p className="mt-1 break-words text-xs font-semibold text-slate-900">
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

        <div className="flex shrink-0 items-center gap-2 border-t border-slate-200 bg-white px-3 py-2 text-[10px] text-slate-600">
          <Scale className="h-3.5 w-3.5 shrink-0 text-blue-900" aria-hidden="true" />
          <span>La revisión final y aprobación corresponden al abogado.</span>
        </div>
      </div>
    </div>
  );
}
