import { Mail, X } from 'lucide-react';
import type { EmailNotificationData } from '../data/cases';

interface EmailNotificationToastProps {
  email: EmailNotificationData;
  visible: boolean;
  onDismiss: () => void;
}

export function EmailNotificationToast({
  email,
  visible,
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
          <span>Notificación enviada · Abogado Titular</span>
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

      <p className="mt-3 border-t border-slate-100 pt-2 text-[11px] font-medium text-emerald-700">
        El Abogado Titular recibió la notificación de aprobación.
      </p>
    </div>
  );
}
