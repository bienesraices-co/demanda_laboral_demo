import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  PanelRightClose,
  PanelRightOpen,
  Play,
  RotateCcw,
  Video,
} from 'lucide-react';
import { DraftPreviewModal } from './components/DraftPreviewModal';
import { EmailNotificationToast } from './components/EmailNotificationToast';
import { OfficeViewport3D, type CameraPreset } from './components/OfficeViewport3D';
import { WorkflowSidePanel } from './components/WorkflowSidePanel';
import { FIRM_BRAND, LEGAL_CASES, type CaseId, type ModuleId } from './data/cases';

type SimulationPhase = 'idle' | 'traveling' | 'working' | 'completed';

const CAMERA_BUTTONS: { id: CameraPreset; label: string }[] = [
  { id: 'overview', label: 'Vista general' },
  { id: 'recepcion', label: '1. Recepción' },
  { id: 'archivo', label: '2. Archivo' },
  { id: 'biblioteca', label: '3. Biblioteca' },
  { id: 'redaccion', label: '4. Redacción' },
  { id: 'socio', label: '5. Socio' },
];

const COMPACT_LAYOUT_QUERY = '(max-width: 767px), (max-width: 1023px) and (max-height: 480px)';

export default function App() {
  const [caseId, setCaseId] = useState<CaseId>('laboral');
  const scenario = LEGAL_CASES[caseId];

  const [simulationPhase, setSimulationPhase] = useState<SimulationPhase>('idle');
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [fromModuleId, setFromModuleId] = useState<ModuleId | null>(null);
  const [toModuleId, setToModuleId] = useState<ModuleId | null>(null);
  const [travelProgress, setTravelProgress] = useState<number>(0);
  const [arrivalNoticeModuleId, setArrivalNoticeModuleId] = useState<ModuleId | null>(null);

  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('overview');
  const [followDossierCamera, setFollowDossierCamera] = useState<boolean>(false);
  const [speedMultiplier, setSpeedMultiplier] = useState<1 | 1.5>(1);

  const [isDraftModalOpen, setIsDraftModalOpen] = useState<boolean>(false);
  const [isEmailToastVisible, setIsEmailToastVisible] = useState<boolean>(false);
  const [isApproved, setIsApproved] = useState<boolean>(false);
  const [isCompactViewport, setIsCompactViewport] = useState<boolean>(() =>
    window.matchMedia(COMPACT_LAYOUT_QUERY).matches,
  );
  const [isDockCollapsed, setIsDockCollapsed] = useState<boolean>(() =>
    window.matchMedia(COMPACT_LAYOUT_QUERY).matches,
  );
  const [isMobilePanelOpen, setIsMobilePanelOpen] = useState<boolean>(true);

  const rafRef = useRef<number>(0);
  const modalDelayRef = useRef<number>(0);
  const arrivalNoticeTimeoutRef = useRef<number>(0);

  const resetSimulation = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    clearTimeout(modalDelayRef.current);
    clearTimeout(arrivalNoticeTimeoutRef.current);
    setSimulationPhase('idle');
    setActiveStepIndex(0);
    setFromModuleId(null);
    setToModuleId(null);
    setTravelProgress(0);
    setArrivalNoticeModuleId(null);
    setIsDraftModalOpen(false);
    setIsEmailToastVisible(false);
    setIsApproved(false);
    setCameraPreset('overview');
  }, []);

  const handleChangeCase = (nextCaseId: CaseId) => {
    if (nextCaseId === caseId) return;
    resetSimulation();
    setCaseId(nextCaseId);
  };

  useEffect(() => {
    if (simulationPhase !== 'traveling' && simulationPhase !== 'working') {
      return;
    }

    const currentStep = scenario.steps[activeStepIndex];
    const startTime = performance.now();

    if (simulationPhase === 'traveling') {
      const travelDurationMs = (activeStepIndex === 0 ? 1100 : 1400) / speedMultiplier;

      const stepTravel = (now: number) => {
        const elapsed = now - startTime;
        const p = Math.min(elapsed / travelDurationMs, 1);
        setTravelProgress(p);

        if (p < 1) {
          rafRef.current = requestAnimationFrame(stepTravel);
        } else {
          clearTimeout(arrivalNoticeTimeoutRef.current);
          setArrivalNoticeModuleId(currentStep.moduleId);
          arrivalNoticeTimeoutRef.current = window.setTimeout(() => {
            setArrivalNoticeModuleId((current) =>
              current === currentStep.moduleId ? null : current,
            );
          }, 2000);
          setSimulationPhase('working');
          if (followDossierCamera) {
            setCameraPreset(currentStep.moduleId);
          }
        }
      };

      rafRef.current = requestAnimationFrame(stepTravel);
      return () => cancelAnimationFrame(rafRef.current);
    }

    if (simulationPhase === 'working') {
      const workDurationMs = (currentStep.workDurationSec * 1000) / speedMultiplier;

      const stepWork = (now: number) => {
        const elapsed = now - startTime;
        if (elapsed < workDurationMs) {
          rafRef.current = requestAnimationFrame(stepWork);
        } else {
          const nextIdx = activeStepIndex + 1;
          if (nextIdx < scenario.steps.length) {
            const prevMod = currentStep.moduleId;
            const nextStep = scenario.steps[nextIdx];
            setFromModuleId(prevMod);
            setToModuleId(nextStep.moduleId);
            setActiveStepIndex(nextIdx);
            setTravelProgress(0);
            setSimulationPhase('traveling');
            if (followDossierCamera) {
              setCameraPreset(nextStep.moduleId);
            }
          } else {
            // Reached & finished at Abogado Titular
            setSimulationPhase('completed');
            clearTimeout(modalDelayRef.current);
            if (window.matchMedia(COMPACT_LAYOUT_QUERY).matches) {
              setIsEmailToastVisible(false);
              setIsDraftModalOpen(false);
            } else {
              setIsEmailToastVisible(true);
              modalDelayRef.current = window.setTimeout(() => {
                setIsDraftModalOpen(true);
              }, 900);
            }
          }
        }
      };

      rafRef.current = requestAnimationFrame(stepWork);
      return () => cancelAnimationFrame(rafRef.current);
    }
  }, [simulationPhase, activeStepIndex, scenario, speedMultiplier, followDossierCamera]);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current);
      clearTimeout(modalDelayRef.current);
      clearTimeout(arrivalNoticeTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    const compactLayout = window.matchMedia(COMPACT_LAYOUT_QUERY);
    const syncDockState = () => {
      setIsCompactViewport(compactLayout.matches);
      setIsDockCollapsed(compactLayout.matches);
    };
    compactLayout.addEventListener('change', syncDockState);
    return () => compactLayout.removeEventListener('change', syncDockState);
  }, []);

  const startSimulation = () => {
    cancelAnimationFrame(rafRef.current);
    clearTimeout(modalDelayRef.current);
    clearTimeout(arrivalNoticeTimeoutRef.current);
    setIsApproved(false);
    setIsDraftModalOpen(false);
    setIsEmailToastVisible(false);
    setArrivalNoticeModuleId(null);
    setActiveStepIndex(0);
    setFromModuleId(null);
    setToModuleId('recepcion');
    setTravelProgress(0);
    setSimulationPhase('traveling');
    if (followDossierCamera) {
      setCameraPreset('recepcion');
    } else {
      setCameraPreset('overview');
    }
  };

  const handleSelectModule3D = useCallback(
    (modId: ModuleId) => {
      const idx = scenario.steps.findIndex((s) => s.moduleId === modId);
      if (idx !== -1 && (simulationPhase === 'idle' || simulationPhase === 'completed')) {
        setActiveStepIndex(idx);
      }
      setCameraPreset(modId);
    },
    [scenario.steps, simulationPhase],
  );

  const handleSelectStepFromPanel = (idx: number, modId: ModuleId) => {
    setActiveStepIndex(idx);
    setCameraPreset(modId);
    if (simulationPhase === 'idle') {
      setToModuleId(modId);
    }
  };

  const handleApproveCase = () => {
    setIsApproved(true);
    setIsEmailToastVisible(false);
  };

  const activeModuleId: ModuleId | null =
    simulationPhase === 'idle'
      ? cameraPreset === 'overview'
        ? scenario.steps[activeStepIndex].moduleId
        : cameraPreset
      : scenario.steps[activeStepIndex].moduleId;

  const isRunning = simulationPhase === 'traveling' || simulationPhase === 'working';

  return (
    <div className="flex h-screen h-[100dvh] w-full flex-col overflow-hidden bg-[#EEF2F6] text-slate-900">
      {/* Clean 3-Zone Top Bar */}
      <header className="flex shrink-0 flex-col items-stretch gap-2 border-b border-slate-200 bg-white px-3 py-2 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-5 sm:py-3">
        <div className="flex min-w-0 items-center gap-3">
          <h1 className="font-display truncate text-sm font-semibold tracking-tight text-slate-900 sm:text-base lg:text-lg whitespace-nowrap sm:shrink-0">
            {FIRM_BRAND.name}
          </h1>
        </div>

        <nav
          aria-label="Seleccionar caso de ejemplo"
          className="hidden shrink-0 items-center gap-1 rounded-lg bg-slate-100 p-1 md:flex"
        >
          {(Object.keys(LEGAL_CASES) as CaseId[]).map((id) => {
            const active = caseId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleChangeCase(id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {LEGAL_CASES[id].shortLabel}
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setIsMobilePanelOpen((v) => !v)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-2 text-[11px] font-medium text-slate-700 hover:bg-slate-50 lg:hidden whitespace-nowrap sm:min-h-0 sm:px-3 sm:text-xs"
          >
            {isMobilePanelOpen ? (
              <>
                <PanelRightClose className="h-4 w-4" aria-hidden="true" />
                Ocultar panel
              </>
            ) : (
              <>
                <PanelRightOpen className="h-4 w-4" aria-hidden="true" />
                Ver flujo
              </>
            )}
          </button>

          <button
            type="button"
            onClick={isRunning ? resetSimulation : startSimulation}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-900 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900 whitespace-nowrap shrink-0 sm:min-h-0 sm:px-4"
          >
            {isRunning ? (
              <>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reiniciar
              </>
            ) : simulationPhase === 'completed' ? (
              <>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Simular de nuevo
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                Simular caso
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="phone-landscape-main relative flex min-h-0 flex-1 flex-col lg:flex-row">
        <section
          aria-label="Escena 3D del Bufete Digital"
          className="phone-landscape-scene relative min-h-[120px] flex-1 overflow-hidden sm:min-h-[140px] lg:min-h-[340px]"
        >
          <OfficeViewport3D
            steps={scenario.steps}
            activeStepIndex={activeStepIndex}
            activeModuleId={activeModuleId}
            simulationPhase={simulationPhase}
            fromModuleId={fromModuleId}
            toModuleId={toModuleId}
            travelProgress={travelProgress}
            arrivalNoticeModuleId={arrivalNoticeModuleId}
            isApproved={isApproved}
            cameraPreset={cameraPreset}
            onSelectModule={handleSelectModule3D}
            onUserCameraInteract={() => setFollowDossierCamera(false)}
          />

          <div className="pointer-events-none absolute top-4 left-4 hidden sm:block">
            <div className="rounded-md border border-slate-200 bg-white/95 px-3 py-1.5 text-xs text-slate-600 shadow-xs">
              Arrastra para rotar · Rueda para zoom · Clic en un puesto para enfocar
            </div>
          </div>

          <div className="absolute top-3 left-3 flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 shadow-xs md:hidden">
            {(Object.keys(LEGAL_CASES) as CaseId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => handleChangeCase(id)}
                className={`min-h-10 rounded px-2.5 py-2 text-[11px] font-medium whitespace-nowrap ${
                  caseId === id ? 'bg-blue-900 text-white' : 'text-slate-600'
                }`}
              >
                {id === 'laboral' ? 'Laboral' : 'Contrato'}
              </button>
            ))}
          </div>

          {!isCompactViewport && (
            <div className="pointer-events-none absolute top-4 right-4 z-30">
              <EmailNotificationToast
                email={scenario.emailNotification}
                visible={isEmailToastVisible}
                onOpenDraft={() => setIsDraftModalOpen(true)}
                onDismiss={() => setIsEmailToastVisible(false)}
              />
            </div>
          )}

          <div className="pointer-events-none absolute right-4 bottom-4 left-4 z-20 flex flex-col items-center">
            <button
              type="button"
              onClick={() => setIsDockCollapsed((v) => !v)}
              className="pointer-events-auto mb-1.5 inline-flex min-h-10 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-2 text-[11px] font-medium text-slate-600 shadow-xs hover:text-slate-900"
            >
              {isDockCollapsed ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  Mostrar controles
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  Ocultar controles
                </>
              )}
            </button>

            {!isDockCollapsed && (
              <div className="pointer-events-auto flex w-full max-w-full flex-col items-stretch justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2 py-2 shadow-md sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-2 sm:px-3">
                <div className="flex w-full min-w-0 items-center gap-1 overflow-x-auto overscroll-x-contain pb-1 sm:w-auto sm:flex-wrap sm:overflow-visible sm:pb-0">
                  {CAMERA_BUTTONS.map((btn) => {
                    const isCamActive = cameraPreset === btn.id;
                    return (
                      <button
                        key={btn.id}
                        type="button"
                        onClick={() => {
                          setFollowDossierCamera(false);
                          setCameraPreset(btn.id);
                          if (btn.id !== 'overview') {
                            const idx = scenario.steps.findIndex((s) => s.moduleId === btn.id);
                            if (idx !== -1 && !isRunning) setActiveStepIndex(idx);
                          }
                        }}
                        className={`min-h-10 shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap sm:min-h-0 sm:px-2.5 ${
                          isCamActive
                            ? 'bg-blue-900 text-white'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                        }`}
                      >
                        {btn.label}
                      </button>
                    );
                  })}
                </div>

                <div className="hidden h-5 w-px bg-slate-200 sm:block" aria-hidden="true" />

                <div className="flex flex-wrap items-center justify-center gap-1.5 sm:justify-start">
                  <button
                    type="button"
                    onClick={() => setFollowDossierCamera((v) => !v)}
                    aria-pressed={followDossierCamera}
                    className={`inline-flex min-h-10 items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap sm:min-h-0 ${
                      followDossierCamera
                        ? 'border-blue-800 bg-blue-50 text-blue-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Video className="h-3.5 w-3.5" aria-hidden="true" />
                    Seguir expediente
                  </button>

                  <button
                    type="button"
                    onClick={() => setSpeedMultiplier((s) => (s === 1 ? 1.5 : 1))}
                    className="tabular-nums min-h-10 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap sm:min-h-0"
                  >
                    Velocidad {speedMultiplier}x
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        <div
          className={`phone-landscape-panel ${
            isMobilePanelOpen ? 'flex' : 'hidden'
          } h-[52dvh] w-full shrink-0 lg:flex lg:h-full lg:w-[400px] xl:w-[430px]`}
        >
          <WorkflowSidePanel
            scenario={scenario}
            activeStepIndex={activeStepIndex}
            simulationPhase={simulationPhase}
            isApproved={isApproved}
            isCompactViewport={isCompactViewport}
            onSelectStep={handleSelectStepFromPanel}
            onOpenDraft={() => setIsDraftModalOpen(true)}
            onApproveCase={handleApproveCase}
          />
        </div>
      </main>

      {!isCompactViewport && (
        <DraftPreviewModal
          scenario={scenario}
          isOpen={isDraftModalOpen}
          isApproved={isApproved}
          onClose={() => setIsDraftModalOpen(false)}
          onApprove={handleApproveCase}
        />
      )}
    </div>
  );
}
