import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Mail,
  MessageSquare,
  Paperclip,
  Scale,
} from 'lucide-react';
import { formatMinutesSaved, type LegalCaseScenario, type ModuleId } from '../data/cases';

interface WorkflowSidePanelProps {
  scenario: LegalCaseScenario;
  activeStepIndex: number;
  simulationPhase: 'idle' | 'traveling' | 'working' | 'completed';
  isApproved: boolean;
  onSelectStep: (index: number, moduleId: ModuleId) => void;
  onOpenDraft: () => void;
  onApproveCase: () => void;
}

export function WorkflowSidePanel({
  scenario,
  activeStepIndex,
  simulationPhase,
  isApproved,
  onSelectStep,
  onOpenDraft,
  onApproveCase,
}: WorkflowSidePanelProps) {
  const currentStep = scenario.steps[activeStepIndex];
  const isCompleted = simulationPhase === 'completed';
  const showClosingArtifact =
    isCompleted ||
    (simulationPhase !== 'idle' && activeStepIndex === 4 && simulationPhase === 'working');

  // Illustrative operational time saved counter
  const minutesSaved =
    simulationPhase === 'idle'
      ? 0
      : simulationPhase === 'completed'
        ? scenario.steps[scenario.steps.length - 1].cumulativeMinutesSaved
        : simulationPhase === 'working'
          ? currentStep.cumulativeMinutesSaved
          : activeStepIndex > 0
            ? scenario.steps[activeStepIndex - 1].cumulativeMinutesSaved
            : 0;

  return (
    <aside
      aria-label="Resumen sincronizado del caso"
      className="flex h-full w-full flex-col border-l border-slate-200 bg-white text-slate-900"
    >
      {/* Header: Case Title + Time Saved Counter + 5-Step Rail */}
      <div className="border-b border-slate-200 px-5 py-4">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>{scenario.practiceArea}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{scenario.clientName}</span>
        </div>
        <h2 className="font-display mt-0.5 text-lg font-semibold leading-snug text-slate-900">
          {scenario.title}
        </h2>

        {/* Illustrative Time-Saved Counter */}
        <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <Clock className="h-4 w-4 shrink-0 text-blue-900" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-800 truncate">
                Tiempo ahorrado en tareas operativas
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                Estimación ilustrativa · Maqueta de flujo
              </p>
            </div>
          </div>
          <span className="tabular-nums shrink-0 text-base font-bold text-blue-900">
            {formatMinutesSaved(minutesSaved)}
          </span>
        </div>

        {/* 5-Step Interactive Progress Rail */}
        <div className="mt-3 grid grid-cols-5 gap-1.5" role="tablist" aria-label="Puestos del bufete">
          {scenario.steps.map((step, idx) => {
            const isCurrent = idx === activeStepIndex;
            const isPast =
              isCompleted || (simulationPhase !== 'idle' && idx < activeStepIndex);

            return (
              <button
                key={step.moduleId}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                onClick={() => onSelectStep(idx, step.moduleId)}
                className={`rounded-md border px-2 py-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 ${
                  isCurrent
                    ? 'border-blue-800 bg-blue-50 text-blue-900'
                    : isPast
                      ? 'border-emerald-200 bg-emerald-50/60 text-emerald-900 hover:border-emerald-300'
                      : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-800'
                }`}
              >
                <span className="tabular-nums block truncate text-[11px] font-semibold">
                  {step.stepNumber}.{' '}
                  {step.moduleId === 'socio'
                    ? 'Socio'
                    : step.moduleId === 'biblioteca'
                      ? 'Biblio.'
                      : step.moduleId === 'redaccion'
                        ? 'Redac.'
                        : step.moduleId === 'archivo'
                          ? 'Archivo'
                          : 'Recep.'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Streamlined Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {/* Compact Incoming WhatsApp + PDF Strip on Step 1 / Idle */}
        {(activeStepIndex === 0 || simulationPhase === 'idle') && (
          <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3">
            <div className="flex items-center justify-between text-xs font-semibold text-emerald-950">
              <span className="inline-flex items-center gap-1.5">
                <MessageSquare className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                WhatsApp entrante · {scenario.whatsapp.senderName}
              </span>
              <span className="tabular-nums font-normal text-emerald-800">
                {scenario.whatsapp.timestamp}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-800">
              “{scenario.whatsapp.messageText}”
            </p>
            <div className="mt-2 inline-flex items-center gap-2 rounded border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-900">
              <Paperclip className="h-3.5 w-3.5 text-red-700" aria-hidden="true" />
              <span className="truncate">{scenario.whatsapp.attachmentName}</span>
              <span className="font-normal text-slate-500">· {scenario.whatsapp.attachmentMeta}</span>
            </div>
          </div>
        )}

        {/* Current Step & Short Action */}
        <div className="border-b border-slate-200 pb-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>{currentStep.moduleTitle}</span>
            <span className="tabular-nums font-semibold text-blue-900">
              Paso {currentStep.stepNumber} de 5
            </span>
          </div>
          <h3 className="mt-0.5 text-base font-semibold text-slate-900">
            {currentStep.agentRole}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
            {currentStep.actionSummary}
          </p>
        </div>

        {/* Handoff & Deliverables */}
        <div className="py-4">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-semibold text-slate-500">Entregado al siguiente puesto</h4>
          </div>
          <p className="mt-0.5 text-sm font-semibold text-blue-900">{currentStep.handoffTitle}</p>

          <dl className="mt-2.5 divide-y divide-slate-100 border-t border-b border-slate-200">
            {currentStep.deliverables.map((item) => (
              <div key={item.label} className="flex items-baseline justify-between gap-4 py-2 text-xs">
                <dt className="shrink-0 text-slate-500">{item.label}</dt>
                <dd className="tabular-nums text-right font-medium text-slate-900">{item.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-600">
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-blue-800" aria-hidden="true" />
            <span>
              Reporta a: <strong className="font-semibold text-slate-900">{currentStep.nextRecipient}</strong>
            </span>
          </div>
        </div>

        {/* Closing Document + Email Block */}
        {showClosingArtifact && (
          <div className="border-t border-slate-200 pt-4">
            <div className="rounded-lg border border-blue-200 bg-blue-50/60 p-3.5">
              <div className="flex items-start gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-blue-700 text-white">
                  <FileText className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold text-blue-900">Google Docs generado</p>
                  <h4 className="text-sm font-semibold text-slate-900">
                    {scenario.draftDocument.docTitle}
                  </h4>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenDraft}
                  className="inline-flex items-center gap-1.5 rounded-md bg-blue-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  Ver borrador completo
                </button>

                {!isApproved ? (
                  <button
                    type="button"
                    onClick={onApproveCase}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                    Aprobar y notificar
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    Aprobado por Abogado Titular
                  </span>
                )}
              </div>

              <div className="mt-2.5 flex items-center gap-2 border-t border-blue-200/70 pt-2 text-xs text-slate-700">
                <Mail className="h-3.5 w-3.5 shrink-0 text-blue-800" aria-hidden="true" />
                <span className="truncate">
                  Correo enviado a <strong>{scenario.emailNotification.to}</strong>
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Pinned Honest Notice + Mockup Reminder */}
      <div className="border-t border-slate-200 bg-slate-50 px-5 py-3">
        <div className="flex items-start gap-2.5">
          <Scale className="mt-0.5 h-4 w-4 shrink-0 text-blue-900" aria-hidden="true" />
          <p className="text-xs leading-relaxed text-slate-700">
            <strong className="font-semibold text-slate-900">Maqueta demostrativa de flujo: </strong>
            la IA prepara el borrador y resume información, pero el criterio jurídico y la
            aprobación final siempre son del abogado humano.
          </p>
        </div>
      </div>
    </aside>
  );
}
