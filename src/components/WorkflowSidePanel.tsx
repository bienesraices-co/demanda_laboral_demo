import { useEffect, useState } from 'react';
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
  isCompactViewport: boolean;
  onSelectStep: (index: number, moduleId: ModuleId) => void;
  onOpenDraft: () => void;
  onApproveCase: () => void;
}

export function WorkflowSidePanel({
  scenario,
  activeStepIndex,
  simulationPhase,
  isApproved,
  isCompactViewport,
  onSelectStep,
  onOpenDraft,
  onApproveCase,
}: WorkflowSidePanelProps) {
  const currentStep = scenario.steps[activeStepIndex];
  const intakeStep = scenario.steps[0];
  const intakeReference = intakeStep.deliverables.find((item) => item.label === 'Expediente');
  const intakeMatter = intakeStep.deliverables.find((item) => item.label === 'Materia');
  const isCompleted = simulationPhase === 'completed';
  const showClosingArtifact = isCompleted;
  const [isInlineDraftExpanded, setIsInlineDraftExpanded] = useState(false);

  useEffect(() => {
    if (!showClosingArtifact) setIsInlineDraftExpanded(false);
  }, [showClosingArtifact]);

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
      className="flex h-full min-h-0 w-full flex-col overflow-y-auto border-l border-slate-200 bg-white text-slate-900 max-sm:overflow-hidden lg:overflow-hidden"
    >
      {/* Header: Case Title + Time Saved Counter + 5-Step Rail */}
      <div className="shrink-0 border-b border-slate-200 px-3 py-2 sm:px-5 sm:py-4">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>{scenario.practiceArea}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{scenario.clientName}</span>
        </div>
        <h2 className="font-display mt-0.5 text-base font-semibold leading-snug text-slate-900 sm:text-lg">
          {scenario.title}
        </h2>

        {/* Illustrative Time-Saved Counter */}
        <div className="mobile-compact-hide mt-3 hidden items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 sm:flex">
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
        <div className="mt-2 grid grid-cols-5 gap-1 sm:mt-3 sm:gap-1.5" role="tablist" aria-label="Puestos del bufete">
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
                className={`min-h-10 rounded-md border px-1 py-1 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 sm:px-2 sm:py-1.5 ${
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
      <div className="flex-none overflow-visible px-3 py-2 sm:px-5 sm:py-4 max-sm:min-h-0 max-sm:flex-1 max-sm:overflow-y-auto lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
        {/* Compact Incoming WhatsApp + PDF Strip on Step 1 / Idle */}
        {(activeStepIndex === 0 || simulationPhase === 'idle') && (
          <div className="mobile-compact-hide mb-4 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 max-sm:hidden">
            <div className="flex items-center justify-between text-xs font-semibold text-emerald-950">
              <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
                <MessageSquare className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                WhatsApp entrante · {scenario.whatsapp.senderName}
              </span>
              <span className="tabular-nums shrink-0 font-normal text-emerald-800">
                {scenario.whatsapp.timestamp}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-800">
              “{scenario.whatsapp.messageText}”
            </p>
            <div className="mt-2 inline-flex max-w-full items-center gap-2 rounded border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-900">
              <Paperclip className="h-3.5 w-3.5 text-red-700" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">{scenario.whatsapp.attachmentName}</span>
              <span className="shrink-0 font-normal text-slate-500">
                · {scenario.whatsapp.attachmentMeta}
              </span>
            </div>
          </div>
        )}

        {activeStepIndex === 0 && (
          <section
            aria-label="Previsualización de la ficha inicial"
            className="mobile-intake-preview mb-2 rounded-lg border border-blue-200 bg-blue-50/50 p-1.5 sm:mb-4 sm:p-3"
          >
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-950">
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                Ficha inicial · Recepción
              </span>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                Recibida
              </span>
            </div>
            <div className="mobile-intake-card rounded border border-slate-200 bg-white px-2.5 py-2 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-1.5 text-[9px] font-bold tracking-wide text-slate-500 max-sm:hidden">
                <span>VEGA &amp; ASOCIADOS</span>
                <span>REGISTRO DE CASO</span>
              </div>
              <div className="mobile-intake-fields mt-1 grid grid-cols-3 gap-x-2 gap-y-1 sm:mt-1.5 sm:grid-cols-2 sm:gap-x-3 sm:gap-y-1.5">
                <div className="min-w-0">
                  <p className="text-[9px] uppercase tracking-wide text-slate-500">Expediente</p>
                  <p className="truncate text-[11px] font-semibold text-slate-900">
                    {intakeReference?.value}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-[9px] uppercase tracking-wide text-slate-500">Cliente</p>
                  <p className="truncate text-[11px] font-semibold text-slate-900">
                    {scenario.clientName}
                  </p>
                </div>
                <div className="mobile-intake-matter min-w-0 max-sm:hidden">
                  <p className="text-[9px] uppercase tracking-wide text-slate-500">Materia</p>
                  <p className="truncate text-[11px] font-semibold text-slate-900">
                    {intakeMatter?.value ?? scenario.title}
                  </p>
                </div>
              </div>
              <div className="mt-1 flex min-w-0 items-center gap-1.5 border-t border-slate-100 pt-1 text-[10px] text-slate-600 sm:mt-1.5 sm:pt-1.5">
                <Paperclip className="h-3 w-3 shrink-0 text-red-700" aria-hidden="true" />
                <span className="min-w-0 truncate">{scenario.whatsapp.attachmentName}</span>
                <span className="shrink-0">· PDF</span>
              </div>
            </div>
          </section>
        )}

        {/* Current Step & Short Action */}
        <div className="mobile-action-summary border-b border-slate-200 pb-2 sm:pb-4">
          <div className="mobile-compact-hide hidden items-center justify-between text-xs text-slate-500 sm:flex">
            <span>{currentStep.moduleTitle}</span>
            <span className="tabular-nums font-semibold text-blue-900">
              Paso {currentStep.stepNumber} de 5
            </span>
          </div>
          <h3 className="mobile-compact-hide mt-0.5 hidden text-base font-semibold text-slate-900 sm:block">
            {currentStep.agentRole}
          </h3>
          <p className="mobile-action-copy mt-1 text-xs leading-relaxed text-slate-700 sm:mt-1.5 sm:text-sm max-sm:line-clamp-2">
            {currentStep.actionSummary}
          </p>
        </div>

        {/* Handoff & Deliverables */}
        <div className={`mobile-intake-handoff ${activeStepIndex === 0 ? 'max-sm:hidden' : ''} py-2 sm:py-4`}>
          <div className="flex items-center justify-between gap-2 max-sm:hidden">
            <h4 className="text-xs font-semibold text-slate-500">Entregado al siguiente puesto</h4>
          </div>
          <p className="mt-0.5 text-[10px] font-medium leading-snug text-slate-500 sm:text-sm sm:font-semibold sm:text-blue-900">
            {currentStep.handoffTitle}
          </p>

          <dl className="mt-2.5 divide-y divide-slate-100 border-t border-b border-slate-200 max-sm:hidden">
            {currentStep.deliverables.map((item) => (
              <div key={item.label} className="flex items-baseline justify-between gap-4 py-2 text-xs">
                <dt className="shrink-0 text-slate-500">{item.label}</dt>
                <dd className="tabular-nums text-right font-medium text-slate-900">{item.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-2.5 hidden items-center gap-1.5 text-xs text-slate-600 sm:flex">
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

              {isCompactViewport && (
                <div className="mt-2 rounded-md border border-slate-200 bg-white p-2">
                  <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-500">
                    Vista previa
                  </p>
                  {!isInlineDraftExpanded && (
                    <p className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-slate-700">
                      {scenario.draftDocument.sections[0]?.paragraphs[0] ??
                        scenario.draftDocument.courtHeader}
                    </p>
                  )}
                  {isInlineDraftExpanded && (
                    <div className="mt-1 max-h-[45dvh] overflow-y-auto">
                      <article className="rounded border border-slate-100 p-2">
                        <header className="border-b border-slate-100 pb-2">
                          <p className="text-[10px] font-semibold text-blue-950">
                            {scenario.draftDocument.firmName}
                          </p>
                          <p className="mt-1 text-[9px] text-slate-500">
                            {scenario.draftDocument.caseReference}
                          </p>
                          <p className="mt-0.5 text-[9px] text-slate-600">
                            {scenario.draftDocument.parties}
                          </p>
                        </header>
                        <p className="mt-2 text-[10px] font-semibold text-slate-900">
                          {scenario.draftDocument.courtHeader}
                        </p>
                        <div className="mt-2 space-y-3">
                          {scenario.draftDocument.sections.map((section) => (
                            <section key={section.heading}>
                              <h5 className="text-[10px] font-semibold text-slate-900">
                                {section.heading}
                              </h5>
                              <div className="mt-1 space-y-2">
                                {section.paragraphs.map((paragraph, index) => (
                                  <p
                                    key={index}
                                    className="text-[10px] leading-relaxed text-slate-700"
                                  >
                                    {paragraph}
                                  </p>
                                ))}
                              </div>
                            </section>
                          ))}
                        </div>
                        <p className="mt-3 border-t border-slate-100 pt-2 text-[10px] font-medium text-slate-800">
                          {isApproved
                            ? 'Aprobado por Dr. Alejandro Vega · Abogado Titular'
                            : scenario.draftDocument.signatureLine}
                        </p>
                      </article>
                    </div>
                  )}
                </div>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!isCompleted || !isApproved) return;
                    if (isCompactViewport) {
                      setIsInlineDraftExpanded((expanded) => !expanded);
                    } else {
                      onOpenDraft();
                    }
                  }}
                  disabled={!isCompleted || !isApproved}
                  aria-expanded={isCompactViewport ? isInlineDraftExpanded : undefined}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    isCompleted && isApproved
                      ? 'neon-preview-cta'
                      : 'cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  {isCompactViewport
                    ? isInlineDraftExpanded
                      ? 'Contraer Vista Previa'
                      : 'Ampliar Vista Previa'
                    : 'Ampliar Vista Previa'}
                </button>

                {!isApproved ? (
                  <button
                    type="button"
                    onClick={onApproveCase}
                    disabled={!isCompleted}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      isCompleted
                        ? 'cta-click-prompt border border-blue-900 bg-blue-900 text-white hover:bg-blue-800'
                        : 'cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                    Aprobar y Notificar
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    Aprobado y notificado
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
      <div className="mobile-compact-hide shrink-0 border-t border-slate-200 bg-slate-50 px-4 py-3 sm:px-5 max-sm:hidden">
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
