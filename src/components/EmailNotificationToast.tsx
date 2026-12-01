import { Mail, FileText, X } from 'lucide-react';
import type { EmailNotificationData } from '../data/cases';

interface EmailNotificationToastProps {
  email: EmailNotificationData;
  visible: boolean;
  onOpenDraft: () => void;
  onDismiss: () => void;
}

export function EmailNotificationToast({
  email,
  visible,
  onOpenDraft,
  onDismiss,
}: EmailNotificationToastProps) {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-auto w-80 max-w-[calc(100vw-2rem)] rounded-lg border border-slate-200 bg-white p-4 shadow-lg sm:w-96"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-blue-900">
          <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Correo entrante · Abogado Titular</span>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Cerrar notificación de correo"
          className="rounded p-0.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <p className="mt-1.5 text-sm font-semibold text-slate-900">{email.subject}</p>
      <p className="mt-0.5 text-[11px] text-slate-500">
        De: {email.from} · {email.receivedAt}
      </p>
      <p className="mt-2 text-xs leading-relaxed text-slate-600">{email.previewText}</p>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenDraft}
          className="inline-flex items-center gap-1.5 rounded-md bg-blue-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap"
        >
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          Abrir borrador
        </button>
        <button
          type="button"
          onClick={onDismiss}
          className="rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 whitespace-nowrap"
        >
          Cerrar
        </button>
      </div>
    </div>
  );
}
