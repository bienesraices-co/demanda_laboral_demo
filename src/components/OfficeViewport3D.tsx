import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { ModuleId, WorkflowStep } from '../data/cases';
import { buildOfficeScene, type BuiltOfficeScene } from '../scene/officeBuilder';

export type CameraPreset = 'overview' | ModuleId;

export interface OfficeViewport3DProps {
  steps: WorkflowStep[];
  activeStepIndex: number;
  activeModuleId: ModuleId | null;
  simulationPhase: 'idle' | 'traveling' | 'working' | 'completed';
  fromModuleId: ModuleId | null;
  toModuleId: ModuleId | null;
  travelProgress: number;
  isApproved: boolean;
  cameraPreset: CameraPreset;
  onSelectModule: (id: ModuleId) => void;
  onUserCameraInteract?: () => void;
}

// Pre-allocated math helpers outside render loop (zero per-frame GC)
const _vecA = new THREE.Vector3();
const _projVec = new THREE.Vector3();
const _tangent = new THREE.Vector3();
const _dimTint = new THREE.Color(0x9aa4b2);
const _fullTint = new THREE.Color(0xffffff);
const _overviewCamPos = new THREE.Vector3(0.4, 12.2, 16.4);
const _overviewTarget = new THREE.Vector3(0.1, 0.7, -0.4);

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function OfficeViewport3D({
  steps,
  activeStepIndex,
  activeModuleId,
  simulationPhase,
  fromModuleId,
  toModuleId,
  travelProgress,
  isApproved,
  cameraPreset,
  onSelectModule,
  onUserCameraInteract,
}: OfficeViewport3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stationDomRefs = useRef<Record<ModuleId, HTMLButtonElement | null>>({
    recepcion: null,
    archivo: null,
    biblioteca: null,
    redaccion: null,
    socio: null,
  });
  const dossierDomRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  const stateRef = useRef({
    activeStepIndex,
    activeModuleId,
    simulationPhase,
    fromModuleId,
    toModuleId,
    travelProgress,
    cameraPreset,
    hoveredModuleId: null as ModuleId | null,
    cameraTransitionActive: false,
    desiredCamPos: _overviewCamPos.clone(),
    desiredCamTarget: _overviewTarget.clone(),
    lastAppliedDossierStage: -1,
    onSelectModule,
    onUserCameraInteract,
  });

  useEffect(() => {
    const prevPreset = stateRef.current.cameraPreset;
    stateRef.current.activeStepIndex = activeStepIndex;
    stateRef.current.activeModuleId = activeModuleId;
    stateRef.current.simulationPhase = simulationPhase;
    stateRef.current.fromModuleId = fromModuleId;
    stateRef.current.toModuleId = toModuleId;
    stateRef.current.travelProgress = travelProgress;
    stateRef.current.cameraPreset = cameraPreset;
    stateRef.current.onSelectModule = onSelectModule;
    stateRef.current.onUserCameraInteract = onUserCameraInteract;

    if (prevPreset !== cameraPreset) {
      stateRef.current.cameraTransitionActive = true;
    }
  }, [
    activeStepIndex,
    activeModuleId,
    simulationPhase,
    fromModuleId,
    toModuleId,
    travelProgress,
    cameraPreset,
    onSelectModule,
    onUserCameraInteract,
  ]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('No se pudo inicializar la vista 3D WebGL en este navegador.');
      return;
    }

    let viewportW = Math.max(container.clientWidth, 320);
    let viewportH = Math.max(container.clientHeight, 240);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    const isCompactViewport = window.matchMedia('(max-width: 767px)').matches;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, isCompactViewport ? 1.5 : 2),
    );
    renderer.setSize(viewportW, viewportH);
    renderer.shadowMap.enabled = !isSoftwareGl && !isCompactViewport;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('Se perdió el contexto gráfico 3D temporalmente.');
    };
    const handleContextRestored = () => {
      setWebglError(null);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#EEF2F6');
    scene.fog = new THREE.Fog('#EEF2F6', 25, 56);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, viewportW / viewportH, 0.1, 100);
    camera.position.copy(_overviewCamPos);

    const controls = new OrbitControls(camera, canvas);
    controls.target.copy(_overviewTarget);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = Math.PI / 2 - 0.08;
    controls.minDistance = 6.5;
    controls.maxDistance = 27;
    controls.enablePan = true;
    controls.update();

    controls.addEventListener('start', () => {
      stateRef.current.cameraTransitionActive = false;
      stateRef.current.onUserCameraInteract?.();
    });

    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0xe5cfaf, 0.68);
    hemiLight.position.set(0, 18, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.38);
    keyLight.position.set(-10, 15, 11);
    keyLight.castShadow = !isSoftwareGl && !isCompactViewport;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 42;
    const d = 14;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe0f2fe, 0.5);
    rimLight.position.set(11, 9, -10);
    scene.add(rimLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const builtOffice: BuiltOfficeScene = buildOfficeScene(scene, maxAniso, isSoftwareGl);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointerNdc = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };
    let lastHoverCheck = 0;

    const updateNdc = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 50) return;
      lastHoverCheck = now;

      updateNdc(e);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(builtOffice.hitboxes, false);
      if (hits.length > 0) {
        const modId = hits[0].object.userData.moduleId as ModuleId | undefined;
        stateRef.current.hoveredModuleId = modId ?? null;
        canvas.style.cursor = 'pointer';
      } else {
        stateRef.current.hoveredModuleId = null;
        canvas.style.cursor = 'grab';
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (dx * dx + dy * dy > 36) return;

      updateNdc(e);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(builtOffice.hitboxes, false);
      if (hits.length > 0) {
        const modId = hits[0].object.userData.moduleId as ModuleId | undefined;
        if (modId) {
          stateRef.current.cameraTransitionActive = true;
          stateRef.current.onSelectModule(modId);
        }
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        viewportW = Math.max(entry.contentRect.width, 1);
        viewportH = Math.max(entry.contentRect.height, 1);
        camera.aspect = viewportW / viewportH;
        camera.updateProjectionMatrix();
        renderer.setSize(viewportW, viewportH);
      }
    });
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const projectWorldToDom = (worldPos: THREE.Vector3, el: HTMLElement | null, yOffsetPx = 0) => {
      if (!el) return;
      _projVec.copy(worldPos).project(camera);
      if (_projVec.z > 1) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        return;
      }
      let x = (_projVec.x * 0.5 + 0.5) * viewportW;
      let y = (-_projVec.y * 0.5 + 0.5) * viewportH + yOffsetPx;
      if (viewportW < 768) {
        const halfLabelWidth = el.offsetWidth / 2;
        x = THREE.MathUtils.clamp(
          x,
          Math.min(halfLabelWidth + 8, viewportW / 2),
          Math.max(viewportW - halfLabelWidth - 8, viewportW / 2),
        );
        y = THREE.MathUtils.clamp(y, el.offsetHeight + 8, viewportH * 0.42);
      }
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
      el.style.opacity = '1';
    };

    const updateSceneState = (delta: number, elapsed: number) => {
      const st = stateRef.current;

      // 1. Camera Preset Smooth Damping
      if (st.cameraTransitionActive) {
        if (st.cameraPreset === 'overview') {
          st.desiredCamPos.copy(_overviewCamPos);
          st.desiredCamTarget.copy(_overviewTarget);
        } else {
          const mod = builtOffice.stations[st.cameraPreset];
          st.desiredCamPos.copy(mod.cameraPosition);
          st.desiredCamTarget.copy(mod.cameraTarget);
        }

        const dampFactor = 4.8;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, st.desiredCamPos.x, dampFactor, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, st.desiredCamPos.y, dampFactor, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, st.desiredCamPos.z, dampFactor, delta);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, st.desiredCamTarget.x, dampFactor, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, st.desiredCamTarget.y, dampFactor, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, st.desiredCamTarget.z, dampFactor, delta);

        if (
          camera.position.distanceToSquared(st.desiredCamPos) < 0.002 &&
          controls.target.distanceToSquared(st.desiredCamTarget) < 0.002
        ) {
          st.cameraTransitionActive = false;
        }
      }
      controls.update();

      // 2. Evolving 3D Dossier Stage & Path
      const dossier = builtOffice.dossier;
      const isSimActive = st.simulationPhase !== 'idle';

      // Determine which visual stage the dossier should display (0..4)
      const visualStage =
        st.simulationPhase === 'traveling'
          ? Math.max(0, st.activeStepIndex - 1)
          : st.activeStepIndex;

      if (st.lastAppliedDossierStage !== visualStage) {
        st.lastAppliedDossierStage = visualStage;
        builtOffice.dossierCoverMat.map = builtOffice.dossierStageTextures[visualStage];
        builtOffice.dossierCoverMat.needsUpdate = true;

        builtOffice.dossierParts.whatsappBadge.visible = visualStage === 0;
        builtOffice.dossierParts.summarySheet.visible = visualStage >= 1 && visualStage < 3;
        builtOffice.dossierParts.citationsTabs.visible = visualStage >= 2;
        builtOffice.dossierParts.draftBundle.visible = visualStage >= 3;
      }

      if (!isSimActive) {
        dossier.visible = false;
        if (dossierDomRef.current) dossierDomRef.current.style.opacity = '0';
      } else {
        dossier.visible = true;
        let curveT = 0;

        if (st.simulationPhase === 'traveling' && st.toModuleId) {
          const startT = st.fromModuleId ? builtOffice.stationCurveT[st.fromModuleId] : 0;
          const endT = builtOffice.stationCurveT[st.toModuleId];
          const p = THREE.MathUtils.clamp(st.travelProgress, 0, 1);
          const eased = p * p * (3 - 2 * p);
          curveT = THREE.MathUtils.lerp(startT, endT, eased);
        } else if (st.toModuleId) {
          curveT = builtOffice.stationCurveT[st.toModuleId];
        } else if (st.activeModuleId) {
          curveT = builtOffice.stationCurveT[st.activeModuleId];
        }

        builtOffice.pathCurve.getPointAt(THREE.MathUtils.clamp(curveT, 0, 1), _vecA);
        builtOffice.pathCurve.getTangentAt(THREE.MathUtils.clamp(curveT, 0, 1), _tangent);

        const floatY =
          st.simulationPhase === 'traveling'
            ? Math.sin(st.travelProgress * Math.PI) * 0.18
            : Math.sin(elapsed * 2.6) * 0.025;

        dossier.position.set(_vecA.x, _vecA.y + floatY, _vecA.z);

        if (st.simulationPhase === 'traveling') {
          const heading = Math.atan2(_tangent.x, _tangent.z);
          dossier.rotation.y = THREE.MathUtils.damp(dossier.rotation.y, heading, 8, delta);
          dossier.rotation.z = THREE.MathUtils.damp(dossier.rotation.z, -0.09, 8, delta);
        } else {
          dossier.rotation.y = THREE.MathUtils.damp(dossier.rotation.y, 0.25, 6, delta);
          dossier.rotation.z = THREE.MathUtils.damp(dossier.rotation.z, 0, 6, delta);
        }

        builtOffice.dossierHaloMat.opacity = 0.45 + Math.sin(elapsed * 4.2) * 0.14;

        // Project floating dossier stage tag slightly above the 3D folder
        if (st.simulationPhase !== 'completed') {
          _vecA.set(dossier.position.x, dossier.position.y + 0.42, dossier.position.z);
          projectWorldToDom(_vecA, dossierDomRef.current, -6);
        } else if (dossierDomRef.current) {
          dossierDomRef.current.style.opacity = '0';
        }
      }

      // 3. Executive Closure Card (Google Docs + Email badge over Socio's desk)
      const execCard = builtOffice.executiveClosureCard;
      if (st.simulationPhase === 'completed') {
        execCard.visible = true;
        const targetS = THREE.MathUtils.damp(execCard.scale.x, 1, 7, delta);
        execCard.scale.setScalar(targetS);
        execCard.position.y =
          builtOffice.stations.socio.dropPadWorld.y + 0.68 + Math.sin(elapsed * 2.2) * 0.025;
      } else {
        execCard.visible = false;
        execCard.scale.setScalar(0.05);
      }

      // 4. Active Spotlight & Station Dimming / Highlights + Avatar Animations
      const focusTargetId: ModuleId | null =
        st.simulationPhase === 'idle'
          ? st.hoveredModuleId ?? st.activeModuleId
          : st.simulationPhase === 'completed'
            ? 'socio'
            : st.activeModuleId;

      const isFocusMode = st.simulationPhase === 'traveling' || st.simulationPhase === 'working' || st.simulationPhase === 'completed';

      if (isFocusMode && focusTargetId) {
        const targetMod = builtOffice.stations[focusTargetId];
        builtOffice.activeSpotLight.position.x = THREE.MathUtils.damp(
          builtOffice.activeSpotLight.position.x,
          targetMod.position.x,
          6,
          delta,
        );
        builtOffice.activeSpotLight.position.z = THREE.MathUtils.damp(
          builtOffice.activeSpotLight.position.z,
          targetMod.position.z + 0.6,
          6,
          delta,
        );
        builtOffice.activeSpotLight.target.position.x = THREE.MathUtils.damp(
          builtOffice.activeSpotLight.target.position.x,
          targetMod.position.x,
          6,
          delta,
        );
        builtOffice.activeSpotLight.target.position.z = THREE.MathUtils.damp(
          builtOffice.activeSpotLight.target.position.z,
          targetMod.position.z + 0.1,
          6,
          delta,
        );
        builtOffice.activeSpotLight.intensity = THREE.MathUtils.damp(
          builtOffice.activeSpotLight.intensity,
          18,
          6,
          delta,
        );
      } else {
        builtOffice.activeSpotLight.intensity = THREE.MathUtils.damp(
          builtOffice.activeSpotLight.intensity,
          0,
          6,
          delta,
        );
      }

      builtOffice.stationList.forEach((station, idx) => {
        const isActive = focusTargetId === station.id;
        const isHovered = st.hoveredModuleId === station.id;
        const isWorkingHere =
          st.activeModuleId === station.id &&
          (st.simulationPhase === 'working' || st.simulationPhase === 'completed');

        // Highlight active vs softly dim inactive desks
        const ringMat = station.ringMesh.material as THREE.MeshBasicMaterial;
        const outerRingMat = station.outerRingMesh.material as THREE.MeshBasicMaterial;
        const targetRingOpacity = isActive ? 0.85 : isHovered ? 0.42 : isFocusMode ? 0.04 : 0.14;
        const targetOuterOpacity = isActive && isFocusMode ? 0.36 : 0;

        ringMat.opacity = THREE.MathUtils.damp(ringMat.opacity, targetRingOpacity, 7, delta);
        outerRingMat.opacity = THREE.MathUtils.damp(outerRingMat.opacity, targetOuterOpacity, 7, delta);

        const targetScale = isActive ? 1.05 : 1.0;
        const s = THREE.MathUtils.damp(station.ringMesh.scale.x, targetScale, 7, delta);
        station.ringMesh.scale.set(s, s, 1);
        station.outerRingMesh.scale.set(s, s, 1);

        const targetBulb = isActive ? 2.1 : isFocusMode ? 0.05 : 0.25;
        station.lampBulbMat.emissiveIntensity = THREE.MathUtils.damp(
          station.lampBulbMat.emissiveIntensity,
          targetBulb,
          7,
          delta,
        );

        const targetDeskTint = !isFocusMode || isActive || isHovered ? _fullTint : _dimTint;
        station.deskTopMat.color.lerp(targetDeskTint, Math.min(1, delta * 6));

        const targetScreenEmissive = isActive ? 0.72 : isFocusMode ? 0.12 : 0.38;
        station.monitorScreenMat.emissiveIntensity = THREE.MathUtils.damp(
          station.monitorScreenMat.emissiveIntensity,
          targetScreenEmissive,
          6,
          delta,
        );

        // Project crisp DOM station label above each desk
        const domEl = stationDomRefs.current[station.id];
        projectWorldToDom(station.labelAnchorWorld, domEl, -6);

        // Clear, recognizable specialist animations
        const av = station.avatar;
        if (isWorkingHere) {
          if (station.id === 'recepcion') {
            av.torso.rotation.x = THREE.MathUtils.damp(av.torso.rotation.x, 0.14, 6, delta);
            av.head.rotation.x = Math.sin(elapsed * 5) * 0.1;
            av.head.rotation.y = Math.sin(elapsed * 2.8) * 0.18;
            av.rightArm.rotation.x = -0.35 + Math.sin(elapsed * 10) * 0.22;
            av.leftArm.rotation.x = -0.15 + Math.cos(elapsed * 8) * 0.12;
          } else if (station.id === 'archivo') {
            av.torso.rotation.x = THREE.MathUtils.damp(av.torso.rotation.x, 0.12, 6, delta);
            av.head.rotation.y = Math.sin(elapsed * 3.8) * 0.34;
            av.leftArm.rotation.x = -0.45 + Math.sin(elapsed * 4) * 0.14; // Lifting sheet
            av.rightArm.rotation.x = -0.25 + Math.sin(elapsed * 11) * 0.2; // Annotating
          } else if (station.id === 'biblioteca') {
            av.torso.rotation.y = Math.sin(elapsed * 2.2) * 0.38;
            av.head.rotation.y = Math.sin(elapsed * 2.8) * 0.3;
            av.rightArm.rotation.x = -0.5 + Math.sin(elapsed * 5.2) * 0.28; // Consulting law volume
            av.leftArm.rotation.x = -0.2;
          } else if (station.id === 'redaccion') {
            av.torso.rotation.x = THREE.MathUtils.damp(av.torso.rotation.x, 0.16, 6, delta);
            av.head.rotation.x = 0.1 + Math.sin(elapsed * 3.5) * 0.05;
            av.leftArm.rotation.x = -0.2 + Math.sin(elapsed * 15) * 0.24;
            av.rightArm.rotation.x = -0.2 + Math.sin(elapsed * 15 + Math.PI) * 0.24;
          } else if (station.id === 'socio') {
            const signLift = st.simulationPhase === 'completed' ? -0.42 : -0.18;
            av.torso.rotation.x = THREE.MathUtils.damp(av.torso.rotation.x, 0.1, 5, delta);
            av.head.rotation.x = 0.06 + Math.sin(elapsed * 2.8) * 0.08;
            av.rightArm.rotation.x = THREE.MathUtils.damp(
              av.rightArm.rotation.x,
              signLift + Math.sin(elapsed * 4.5) * 0.09,
              6,
              delta,
            );
          }
        } else {
          const breath = Math.sin(elapsed * 1.5 + idx * 1.3);
          av.torso.rotation.x = THREE.MathUtils.damp(av.torso.rotation.x, 0.02 + breath * 0.015, 5, delta);
          av.torso.rotation.y = THREE.MathUtils.damp(av.torso.rotation.y, 0, 5, delta);
          av.head.rotation.x = THREE.MathUtils.damp(av.head.rotation.x, breath * 0.03, 5, delta);
          av.head.rotation.y = THREE.MathUtils.damp(av.head.rotation.y, Math.sin(elapsed * 0.7 + idx) * 0.06, 5, delta);
          av.leftArm.rotation.x = THREE.MathUtils.damp(av.leftArm.rotation.x, 0, 5, delta);
          av.rightArm.rotation.x = THREE.MathUtils.damp(av.rightArm.rotation.x, 0, 5, delta);
        }
      });
    };

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();
      updateSceneState(delta, elapsed);
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();
      builtOffice.dispose();
      envTex.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  if (webglError) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#EEF2F6] p-8 text-center">
        <div className="max-w-md rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Vista 3D no disponible temporalmente
          </h2>
          <p className="mt-2 text-sm text-slate-600">{webglError}</p>
        </div>
      </div>
    );
  }

  const currentDossierStep =
    simulationPhase === 'traveling'
      ? steps[Math.max(0, activeStepIndex - 1)]
      : steps[activeStepIndex];

  return (
    <div className="relative h-full w-full select-none overflow-hidden">
      <div ref={mountRef} className="h-full w-full" aria-label="Oficina Jurídica 3D Interactiva" />

      {/* Projected 3D Station Status Labels & Short Real-Time Action Balloons */}
      <div className="phone-landscape-labels pointer-events-none absolute inset-0 overflow-hidden max-sm:hidden">
        {steps.map((step, idx) => {
          const isCurrent =
            simulationPhase !== 'idle' &&
            simulationPhase !== 'completed' &&
            idx === activeStepIndex;
          const isDone =
            simulationPhase === 'completed' ||
            (simulationPhase !== 'idle' && idx < activeStepIndex);
          const isWorking = isCurrent && simulationPhase === 'working';
          const isReceiving = isCurrent && simulationPhase === 'traveling';

          const statusText = isWorking
            ? 'Trabajando'
            : isReceiving
              ? 'Recibiendo'
              : isDone
                ? 'Listo'
                : 'En espera';

          const shortBubble = isWorking
            ? step.workingLabel
            : isDone
              ? step.moduleId === 'socio' && isApproved
                ? 'Aprobado por Abogado Titular'
                : step.deliveredLabel
              : null;

          return (
            <button
              key={step.moduleId}
              ref={(el) => {
                stationDomRefs.current[step.moduleId] = el;
              }}
              type="button"
              onClick={() => onSelectModule(step.moduleId)}
              style={{ opacity: 0 }}
              className={`pointer-events-auto absolute top-0 left-0 z-10 flex flex-col items-center text-center transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-blue-800 ${
                isCurrent ? 'z-20' : ''
              }`}
            >
              {/* Short 1-line floating balloon when working or completed (<= 7 words) */}
              {shortBubble && (
                <div
                  className={`mb-1.5 max-w-[240px] rounded-md px-2.5 py-1 text-[11px] font-semibold leading-tight shadow-md ${
                    isWorking
                      ? 'bg-blue-900 text-white'
                      : 'border border-emerald-200 bg-emerald-50 text-emerald-900'
                  }`}
                >
                  {shortBubble}
                </div>
              )}

              {/* Clean Station Header Card (Number · Role · State) */}
              <div
                className={`rounded-md border px-2.5 py-1 shadow-sm ${
                  isCurrent
                    ? 'border-blue-800 bg-white text-slate-900 ring-2 ring-blue-900/15'
                    : isDone
                      ? 'border-emerald-300 bg-white/95 text-slate-800'
                      : 'border-slate-200 bg-white/90 text-slate-600'
                }`}
              >
                <div className="flex items-center gap-1.5 text-[11px] whitespace-nowrap">
                  <span className="tabular-nums font-bold text-blue-950">
                    {step.stepNumber}. {step.shortModuleName}
                  </span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span
                    className={`font-semibold ${
                      isWorking || isReceiving
                        ? 'text-blue-800'
                        : isDone
                          ? 'text-emerald-700'
                          : 'text-slate-500'
                    }`}
                  >
                    {statusText}
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 whitespace-nowrap">
                  {step.agentRole}
                </div>
              </div>
            </button>
          );
        })}

        {/* Floating Stage Pill above Moving 3D Dossier */}
        <div
          ref={dossierDomRef}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute top-0 left-0 z-20 rounded-md border border-blue-700 bg-blue-950 px-2.5 py-1 text-[11px] font-semibold text-white shadow-md whitespace-nowrap"
        >
          {currentDossierStep?.dossierStageLabel}
        </div>
      </div>
    </div>
  );
}
