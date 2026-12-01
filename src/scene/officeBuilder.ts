import * as THREE from 'three';
import type { ModuleId } from '../data/cases';
import { FIRM_BRAND } from '../data/cases';
import {
  createContactShadowTexture,
  createDeskWoodTexture,
  createDossierStageTextures,
  createExecutiveClosureTexture,
  createFirmSignTexture,
  createMonitorTexture,
  createOakFloorTexture,
  createZonePlaqueTexture,
  type ScreenKind,
} from './textures';

export interface AvatarRig {
  root: THREE.Group;
  head: THREE.Group;
  torso: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  chair: THREE.Group;
  propMesh?: THREE.Mesh;
}

export interface ModuleStation3D {
  id: ModuleId;
  position: THREE.Vector3;
  dropPadWorld: THREE.Vector3;
  labelAnchorWorld: THREE.Vector3;
  cameraPosition: THREE.Vector3;
  cameraTarget: THREE.Vector3;
  ringMesh: THREE.Mesh;
  outerRingMesh: THREE.Mesh;
  lampBulbMat: THREE.MeshStandardMaterial;
  deskTopMat: THREE.MeshStandardMaterial;
  monitorScreenMat: THREE.MeshStandardMaterial;
  avatar: AvatarRig;
  hitbox: THREE.Mesh;
}

export interface DossierStageParts {
  whatsappBadge: THREE.Group;
  summarySheet: THREE.Mesh;
  citationsTabs: THREE.Group;
  draftBundle: THREE.Group;
}

export interface BuiltOfficeScene {
  stations: Record<ModuleId, ModuleStation3D>;
  stationList: ModuleStation3D[];
  dossier: THREE.Group;
  dossierCoverMat: THREE.MeshStandardMaterial;
  dossierStageTextures: THREE.CanvasTexture[];
  dossierParts: DossierStageParts;
  dossierHaloMat: THREE.MeshBasicMaterial;
  executiveClosureCard: THREE.Group;
  activeSpotLight: THREE.SpotLight;
  pathCurve: THREE.CatmullRomCurve3;
  stationCurveT: Record<ModuleId, number>;
  hitboxes: THREE.Mesh[];
  dispose: () => void;
}

interface ModuleConfig {
  id: ModuleId;
  stepLabel: string;
  title: string;
  agentLabel: string;
  screenKind: ScreenKind;
  pos: [number, number, number];
  rotY: number;
  camOffset: [number, number, number];
  suitColor: number;
  accentColor: number;
  hairColor: number;
  skinColor: number;
  isExecutive?: boolean;
}

const MODULE_CONFIGS: ModuleConfig[] = [
  {
    id: 'recepcion',
    stepLabel: 'Módulo 1',
    title: 'Recepción',
    agentLabel: 'Agente Recepcionista',
    screenKind: 'recepcion',
    pos: [-7.4, 0, 3.3],
    rotY: 0.42,
    camOffset: [-1.8, 4.4, 6.2],
    suitColor: 0x1e3a8a,
    accentColor: 0xe2e8f0,
    hairColor: 0x2c1e16,
    skinColor: 0xe7bfa0,
  },
  {
    id: 'archivo',
    stepLabel: 'Módulo 2',
    title: 'Archivo y Documentos',
    agentLabel: 'Agente Paralegal',
    screenKind: 'archivo',
    pos: [-4.1, 0, -2.1],
    rotY: 0.2,
    camOffset: [-0.8, 4.3, 5.8],
    suitColor: 0x334155,
    accentColor: 0x93c5fd,
    hairColor: 0x1e1b18,
    skinColor: 0xdab08c,
  },
  {
    id: 'biblioteca',
    stepLabel: 'Módulo 3',
    title: 'Biblioteca Jurídica',
    agentLabel: 'Agente Investigador',
    screenKind: 'biblioteca',
    pos: [0.3, 0, -4.1],
    rotY: 0,
    camOffset: [0, 4.5, 6.2],
    suitColor: 0x1f2937,
    accentColor: 0x991b1b,
    hairColor: 0x5c3a21,
    skinColor: 0xefd0b6,
  },
  {
    id: 'redaccion',
    stepLabel: 'Módulo 4',
    title: 'Redacción',
    agentLabel: 'Agente Redactor',
    screenKind: 'redaccion',
    pos: [4.6, 0, -1.9],
    rotY: -0.25,
    camOffset: [1.0, 4.3, 5.8],
    suitColor: 0x1e293b,
    accentColor: 0x3b82f6,
    hairColor: 0x1c1917,
    skinColor: 0xe3b996,
  },
  {
    id: 'socio',
    stepLabel: 'Módulo 5',
    title: 'Abogado Titular',
    agentLabel: 'Socio / Jefe del Despacho',
    screenKind: 'socio',
    pos: [7.6, 0, 3.2],
    rotY: -0.45,
    camOffset: [2.2, 4.8, 6.4],
    suitColor: 0x0f172a,
    accentColor: 0xb45309,
    hairColor: 0x475569,
    skinColor: 0xe5bd9a,
    isExecutive: true,
  },
];

export function buildOfficeScene(
  scene: THREE.Scene,
  anisotropy: number,
  isSoftwareGl: boolean,
): BuiltOfficeScene {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Shared PBR Materials
  const floorTex = track(createOakFloorTexture(anisotropy));
  const deskTex = track(createDeskWoodTexture(anisotropy));
  const contactShadowTex = track(createContactShadowTexture());

  const floorMat = track(
    new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.72,
      metalness: 0.02,
    }),
  );

  const plinthMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.85,
      metalness: 0.05,
    }),
  );

  const wallMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.9,
      metalness: 0.0,
    }),
  );

  const oakMat = track(
    new THREE.MeshStandardMaterial({
      map: deskTex,
      roughness: 0.58,
      metalness: 0.04,
    }),
  );

  const navyMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e3a8a,
      roughness: 0.48,
      metalness: 0.12,
    }),
  );

  const brushedSteelMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.26,
      metalness: 0.85,
    }),
  );

  const darkMetalMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.35,
      metalness: 0.75,
    }),
  );

  const brassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd4a853,
      roughness: 0.24,
      metalness: 0.88,
    }),
  );

  const quartzMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.22,
      metalness: 0.05,
    }),
  );

  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      roughness: 0.08,
      metalness: 0.0,
      transmission: isSoftwareGl ? 0 : 0.78,
      transparent: true,
      opacity: isSoftwareGl ? 0.32 : 1.0,
      ior: 1.5,
      thickness: 0.15,
      depthWrite: false,
    }),
  );

  // 1. Floor & Architectural Base
  const floorGroup = new THREE.Group();
  const floorMesh = new THREE.Mesh(track(new THREE.BoxGeometry(24, 0.2, 16)), floorMat);
  floorMesh.position.set(0, -0.1, 0);
  floorMesh.receiveShadow = true;
  floorGroup.add(floorMesh);

  const plinthMesh = new THREE.Mesh(track(new THREE.BoxGeometry(24.6, 0.35, 16.6)), plinthMat);
  plinthMesh.position.set(0, -0.38, 0);
  plinthMesh.receiveShadow = true;
  floorGroup.add(plinthMesh);

  const groundExtend = new THREE.Mesh(
    track(new THREE.PlaneGeometry(140, 140)),
    track(
      new THREE.MeshStandardMaterial({
        color: 0xeef2f6,
        roughness: 0.95,
        metalness: 0,
      }),
    ),
  );
  groundExtend.rotation.x = -Math.PI / 2;
  groundExtend.position.y = -0.56;
  groundExtend.receiveShadow = true;
  floorGroup.add(groundExtend);

  scene.add(floorGroup);

  // 2. Back & Left Architectural Walls
  const archGroup = new THREE.Group();

  const backWallLeft = new THREE.Mesh(track(new THREE.BoxGeometry(8.5, 4.2, 0.25)), wallMat);
  backWallLeft.position.set(-7.75, 2.1, -7.85);
  backWallLeft.receiveShadow = true;
  backWallLeft.castShadow = true;
  archGroup.add(backWallLeft);

  const backWallCenter = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 4.2, 0.25)), wallMat);
  backWallCenter.position.set(0.1, 2.1, -7.85);
  backWallCenter.receiveShadow = true;
  backWallCenter.castShadow = true;
  archGroup.add(backWallCenter);

  const backWallRight = new THREE.Mesh(track(new THREE.BoxGeometry(8.5, 4.2, 0.25)), wallMat);
  backWallRight.position.set(7.75, 2.1, -7.85);
  backWallRight.receiveShadow = true;
  backWallRight.castShadow = true;
  archGroup.add(backWallRight);

  const topLintel = new THREE.Mesh(track(new THREE.BoxGeometry(24, 0.45, 0.28)), wallMat);
  topLintel.position.set(0, 4.0, -7.85);
  archGroup.add(topLintel);

  const navyTrim = new THREE.Mesh(track(new THREE.BoxGeometry(24, 0.14, 0.28)), navyMat);
  navyTrim.position.set(0, 0.07, -7.84);
  archGroup.add(navyTrim);

  const leftSill = new THREE.Mesh(track(new THREE.BoxGeometry(0.25, 0.9, 16)), wallMat);
  leftSill.position.set(-11.85, 0.45, 0);
  leftSill.receiveShadow = true;
  archGroup.add(leftSill);

  const leftTopBeam = new THREE.Mesh(track(new THREE.BoxGeometry(0.25, 0.45, 16)), wallMat);
  leftTopBeam.position.set(-11.85, 4.0, 0);
  archGroup.add(leftTopBeam);

  for (let z = -7.5; z <= 7.5; z += 3.0) {
    const mullion = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 3.0, 0.14)), darkMetalMat);
    mullion.position.set(-11.85, 2.4, z);
    mullion.castShadow = true;
    archGroup.add(mullion);
  }
  const leftWindowGlass = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 2.9, 15.6)), glassMat);
  leftWindowGlass.position.set(-11.85, 2.35, 0);
  archGroup.add(leftWindowGlass);

  const signTex = track(createFirmSignTexture(anisotropy, FIRM_BRAND.name));
  const signBoard = new THREE.Mesh(
    track(new THREE.BoxGeometry(5.6, 1.2, 0.08)),
    track(
      new THREE.MeshStandardMaterial({
        map: signTex,
        roughness: 0.35,
        metalness: 0.15,
      }),
    ),
  );
  signBoard.position.set(0.2, 3.05, -7.68);
  signBoard.castShadow = true;
  archGroup.add(signBoard);

  const createGlassPartition = (x: number, z: number, width: number, rotY: number) => {
    const pGroup = new THREE.Group();
    pGroup.position.set(x, 0, z);
    pGroup.rotation.y = rotY;

    const base = new THREE.Mesh(track(new THREE.BoxGeometry(width, 0.36, 0.08)), oakMat);
    base.position.y = 0.18;
    base.castShadow = true;
    base.receiveShadow = true;
    pGroup.add(base);

    const frameTop = new THREE.Mesh(track(new THREE.BoxGeometry(width, 0.05, 0.06)), navyMat);
    frameTop.position.y = 1.48;
    pGroup.add(frameTop);

    const postL = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 1.5, 0.08)), navyMat);
    postL.position.set(-width / 2, 0.75, 0);
    pGroup.add(postL);

    const postR = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 1.5, 0.08)), navyMat);
    postR.position.set(width / 2, 0.75, 0);
    pGroup.add(postR);

    const pane = new THREE.Mesh(track(new THREE.BoxGeometry(width - 0.08, 1.08, 0.03)), glassMat);
    pane.position.y = 0.92;
    pane.renderOrder = 2;
    pGroup.add(pane);

    archGroup.add(pGroup);
  };

  createGlassPartition(-6.4, 0.4, 3.0, 0.18);
  createGlassPartition(-1.9, -3.5, 2.5, Math.PI / 2 - 0.2);
  createGlassPartition(2.5, -3.5, 2.5, Math.PI / 2 + 0.2);
  createGlassPartition(5.5, 1.1, 3.6, -0.2);

  const createIndoorPlant = (x: number, z: number, scale = 1) => {
    const plant = new THREE.Group();
    plant.position.set(x, 0, z);
    plant.scale.setScalar(scale);

    const pot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.24, 0.56, 16)), quartzMat);
    pot.position.y = 0.28;
    pot.castShadow = true;
    pot.receiveShadow = true;
    plant.add(pot);

    const soil = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.28, 0.28, 0.05, 16)),
      track(new THREE.MeshStandardMaterial({ color: 0x3e2723, roughness: 0.95 })),
    );
    soil.position.y = 0.54;
    plant.add(soil);

    const stemMat = track(new THREE.MeshStandardMaterial({ color: 0x6d4c41, roughness: 0.85 }));
    const leafMat = track(new THREE.MeshStandardMaterial({ color: 0x2e6f40, roughness: 0.55 }));

    for (let i = 0; i < 3; i++) {
      const stem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.035, 0.9, 8)), stemMat);
      stem.position.set(Math.cos(i * 2.1) * 0.07, 0.92, Math.sin(i * 2.1) * 0.07);
      stem.rotation.z = (i - 1) * 0.12;
      stem.castShadow = true;
      plant.add(stem);

      const canopy = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.28 - i * 0.03, 1)), leafMat);
      canopy.position.set(Math.cos(i * 2.1) * 0.14, 1.32 + i * 0.14, Math.sin(i * 2.1) * 0.14);
      canopy.scale.set(1.1, 0.78, 1.1);
      canopy.castShadow = true;
      plant.add(canopy);
    }

    archGroup.add(plant);
  };

  createIndoorPlant(-10.4, 5.8, 1.05);
  createIndoorPlant(-10.4, -6.4, 1.15);
  createIndoorPlant(10.6, -6.2, 1.1);
  createIndoorPlant(10.7, 5.8, 1.0);

  const createBookshelf = (x: number, z: number, rotY: number, width: number, height: number) => {
    const shelf = new THREE.Group();
    shelf.position.set(x, 0, z);
    shelf.rotation.y = rotY;

    const back = new THREE.Mesh(track(new THREE.BoxGeometry(width, height, 0.06)), navyMat);
    back.position.set(0, height / 2, -0.18);
    back.castShadow = true;
    back.receiveShadow = true;
    shelf.add(back);

    const sideL = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, height, 0.4)), oakMat);
    sideL.position.set(-width / 2 + 0.03, height / 2, 0);
    sideL.castShadow = true;
    shelf.add(sideL);

    const sideR = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, height, 0.4)), oakMat);
    sideR.position.set(width / 2 - 0.03, height / 2, 0);
    sideR.castShadow = true;
    shelf.add(sideR);

    const levels = height > 1.8 ? 4 : 2;
    const bookColors = [0x1e3a8a, 0x7f1d1d, 0x14532d, 0x334155, 0x92400e, 0x1e293b];
    const bookMats = bookColors.map((c) =>
      track(new THREE.MeshStandardMaterial({ color: c, roughness: 0.65, metalness: 0.05 })),
    );

    for (let lvl = 0; lvl <= levels; lvl++) {
      const sy = 0.14 + lvl * ((height - 0.24) / levels);
      const plank = new THREE.Mesh(track(new THREE.BoxGeometry(width - 0.06, 0.045, 0.38)), oakMat);
      plank.position.set(0, sy, 0);
      plank.castShadow = true;
      plank.receiveShadow = true;
      shelf.add(plank);

      if (lvl < levels) {
        let bx = -width / 2 + 0.14;
        let idx = lvl * 7;
        while (bx < width / 2 - 0.16) {
          const bw = 0.065 + ((idx * 13) % 3) * 0.015;
          const bh = 0.28 + ((idx * 17) % 4) * 0.035;
          const book = new THREE.Mesh(
            track(new THREE.BoxGeometry(bw, bh, 0.24)),
            bookMats[idx % bookMats.length],
          );
          book.position.set(bx, sy + 0.02 + bh / 2, 0.02);
          book.castShadow = true;
          shelf.add(book);
          bx += bw + 0.018;
          idx++;
        }
      }
    }

    archGroup.add(shelf);
  };

  createBookshelf(-1.3, -6.8, 0, 2.3, 2.35);
  createBookshelf(1.9, -6.8, 0, 2.3, 2.35);
  createBookshelf(9.7, 0.8, -Math.PI / 2, 2.1, 1.15);

  scene.add(archGroup);

  // 3. Helper to build composite stylized avatar
  const createAvatar = (cfg: ModuleConfig): AvatarRig => {
    const root = new THREE.Group();

    const chair = new THREE.Group();
    const baseHub = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.32, 0.05, 16)), darkMetalMat);
    baseHub.position.y = 0.03;
    chair.add(baseHub);

    const stem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.04, 0.42, 10)), brushedSteelMat);
    stem.position.y = 0.24;
    chair.add(stem);

    const seatMat = track(
      new THREE.MeshStandardMaterial({
        color: cfg.isExecutive ? 0x1e293b : 0x475569,
        roughness: 0.65,
      }),
    );
    const seat = new THREE.Mesh(track(new THREE.BoxGeometry(0.52, 0.08, 0.5)), seatMat);
    seat.position.y = 0.46;
    seat.castShadow = true;
    chair.add(seat);

    const backrest = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.48, cfg.isExecutive ? 0.72 : 0.56, 0.07)),
      seatMat,
    );
    backrest.position.set(0, cfg.isExecutive ? 0.84 : 0.76, -0.22);
    backrest.castShadow = true;
    chair.add(backrest);

    root.add(chair);

    const suitMat = track(new THREE.MeshStandardMaterial({ color: cfg.suitColor, roughness: 0.6 }));
    const shirtMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.75 }));
    const accentMat = track(new THREE.MeshStandardMaterial({ color: cfg.accentColor, roughness: 0.5 }));
    const skinMat = track(new THREE.MeshStandardMaterial({ color: cfg.skinColor, roughness: 0.62 }));
    const hairMat = track(new THREE.MeshStandardMaterial({ color: cfg.hairColor, roughness: 0.78 }));

    const pelvis = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.14, 0.28)), suitMat);
    pelvis.position.set(0, 0.55, 0.02);
    root.add(pelvis);

    [-0.1, 0.1].forEach((lx) => {
      const thigh = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.065, 0.24, 4, 8)), suitMat);
      thigh.rotation.x = Math.PI / 2;
      thigh.position.set(lx, 0.54, 0.2);
      root.add(thigh);

      const shin = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.055, 0.28, 4, 8)), suitMat);
      shin.position.set(lx, 0.3, 0.34);
      root.add(shin);
    });

    const torso = new THREE.Group();
    torso.position.set(0, 0.62, 0);

    const chest = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.46, 0.24)), suitMat);
    chest.position.y = 0.24;
    chest.castShadow = true;
    torso.add(chest);

    const shirtV = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.32, 0.02)), shirtMat);
    shirtV.position.set(0, 0.29, 0.122);
    torso.add(shirtV);

    const tieOrScarf = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, 0.26, 0.025)), accentMat);
    tieOrScarf.position.set(0, 0.27, 0.13);
    torso.add(tieOrScarf);

    const head = new THREE.Group();
    head.position.set(0, 0.52, 0.02);

    const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.065, 0.1, 10)), skinMat);
    neck.position.y = 0.02;
    head.add(neck);

    const skull = new THREE.Mesh(track(new THREE.SphereGeometry(0.145, 18, 16)), skinMat);
    skull.position.y = 0.17;
    skull.castShadow = true;
    head.add(skull);

    const hair = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.153, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58)),
      hairMat,
    );
    hair.position.set(0, 0.19, -0.015);
    hair.rotation.x = -0.22;
    head.add(hair);

    const glasses = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.032, 0.03)), darkMetalMat);
    glasses.position.set(0, 0.18, 0.135);
    head.add(glasses);

    torso.add(head);

    const buildArm = (side: -1 | 1) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.23, 0.42, 0.02);

      const upper = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.05, 0.2, 4, 8)), suitMat);
      upper.position.set(0, -0.1, 0.06);
      upper.rotation.x = -0.55;
      upper.castShadow = true;
      armPivot.add(upper);

      const forearm = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.044, 0.2, 4, 8)), suitMat);
      forearm.position.set(0, -0.18, 0.24);
      forearm.rotation.x = -1.35;
      forearm.castShadow = true;
      armPivot.add(forearm);

      const hand = new THREE.Mesh(track(new THREE.SphereGeometry(0.045, 10, 10)), skinMat);
      hand.position.set(0, -0.17, 0.38);
      armPivot.add(hand);

      return armPivot;
    };

    const leftArm = buildArm(-1);
    const rightArm = buildArm(1);

    // Recognizable hand props per role
    let propMesh: THREE.Mesh | undefined;
    if (cfg.id === 'archivo') {
      propMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.015, 0.24)), quartzMat);
      propMesh.position.set(0, -0.14, 0.41);
      leftArm.add(propMesh);
    } else if (cfg.id === 'biblioteca') {
      propMesh = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.2, 0.04, 0.26)),
        track(new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.6 })),
      );
      propMesh.position.set(0, -0.14, 0.42);
      rightArm.add(propMesh);
    } else if (cfg.isExecutive) {
      propMesh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.01, 0.01, 0.18, 8)), brassMat);
      propMesh.rotation.x = Math.PI / 3;
      propMesh.position.set(0, -0.15, 0.42);
      rightArm.add(propMesh);
    }

    torso.add(leftArm);
    torso.add(rightArm);
    root.add(torso);

    return {
      root,
      head,
      torso,
      leftArm,
      rightArm,
      chair,
      propMesh,
    };
  };

  // 4. Build all 5 Work Modules
  const stations = {} as Record<ModuleId, ModuleStation3D>;
  const stationList: ModuleStation3D[] = [];
  const hitboxes: THREE.Mesh[] = [];

  for (const cfg of MODULE_CONFIGS) {
    const modGroup = new THREE.Group();
    modGroup.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
    modGroup.rotation.y = cfg.rotY;

    const deskWidth = cfg.isExecutive ? 2.5 : cfg.id === 'recepcion' ? 2.3 : 1.95;
    const deskDepth = cfg.isExecutive ? 1.15 : 0.95;
    const deskHeight = cfg.id === 'recepcion' ? 0.92 : 0.76;

    const shadowPlane = new THREE.Mesh(
      track(new THREE.PlaneGeometry(3.4, 3.0)),
      track(
        new THREE.MeshBasicMaterial({
          map: contactShadowTex,
          transparent: true,
          opacity: 0.45,
          depthWrite: false,
        }),
      ),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0, 0.008, 0.05);
    modGroup.add(shadowPlane);

    if (cfg.isExecutive) {
      const rug = new THREE.Mesh(
        track(new THREE.BoxGeometry(3.9, 0.02, 3.2)),
        track(new THREE.MeshStandardMaterial({ color: 0xdbe4f0, roughness: 0.92 })),
      );
      rug.position.set(0, 0.012, -0.1);
      rug.receiveShadow = true;
      modGroup.add(rug);
    }

    // Inner & Outer Active Perimeter Highlight Rings
    const ringMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x1e3a8a,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    );
    const ringMesh = new THREE.Mesh(track(new THREE.RingGeometry(1.62, 1.84, 48)), ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.set(0, 0.025, 0.05);
    modGroup.add(ringMesh);

    const outerRingMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x2563eb,
        transparent: true,
        opacity: 0.0,
        side: THREE.DoubleSide,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    );
    const outerRingMesh = new THREE.Mesh(track(new THREE.RingGeometry(1.92, 2.04, 48)), outerRingMat);
    outerRingMesh.rotation.x = -Math.PI / 2;
    outerRingMesh.position.set(0, 0.026, 0.05);
    modGroup.add(outerRingMesh);

    // Per-station deskTopMat so inactive desks can subtly dim during active focus
    const deskTopMat = track(
      cfg.id === 'recepcion'
        ? new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.05 })
        : new THREE.MeshStandardMaterial({ map: deskTex, roughness: 0.58, metalness: 0.04 }),
    );
    const deskTop = new THREE.Mesh(track(new THREE.BoxGeometry(deskWidth, 0.06, deskDepth)), deskTopMat);
    deskTop.position.set(0, deskHeight, 0.25);
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    modGroup.add(deskTop);

    const frontPanelHeight = cfg.id === 'recepcion' ? 0.9 : 0.48;
    const frontPanel = new THREE.Mesh(
      track(new THREE.BoxGeometry(deskWidth - 0.1, frontPanelHeight, 0.06)),
      cfg.id === 'recepcion' ? oakMat : navyMat,
    );
    frontPanel.position.set(0, deskHeight - frontPanelHeight / 2 - 0.02, 0.25 + deskDepth / 2 - 0.06);
    frontPanel.castShadow = true;
    frontPanel.receiveShadow = true;
    modGroup.add(frontPanel);

    if (cfg.id === 'recepcion') {
      const counterRiser = new THREE.Mesh(track(new THREE.BoxGeometry(deskWidth * 0.72, 0.2, 0.26)), navyMat);
      counterRiser.position.set(0, deskHeight + 0.11, 0.56);
      counterRiser.castShadow = true;
      modGroup.add(counterRiser);
    }

    const legGeo = track(new THREE.BoxGeometry(0.06, deskHeight - 0.03, 0.06));
    [
      [-deskWidth / 2 + 0.1, 0.25 - deskDepth / 2 + 0.1],
      [deskWidth / 2 - 0.1, 0.25 - deskDepth / 2 + 0.1],
      [-deskWidth / 2 + 0.1, 0.25 + deskDepth / 2 - 0.1],
      [deskWidth / 2 - 0.1, 0.25 + deskDepth / 2 - 0.1],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, brushedSteelMat);
      leg.position.set(lx, (deskHeight - 0.03) / 2, lz);
      leg.castShadow = true;
      modGroup.add(leg);
    });

    if (cfg.isExecutive) {
      const pad = new THREE.Mesh(track(new THREE.BoxGeometry(0.84, 0.015, 0.48)), navyMat);
      pad.position.set(0, deskHeight + 0.038, 0.18);
      modGroup.add(pad);
    }

    const screenTex = track(createMonitorTexture(anisotropy, cfg.screenKind));
    const monitorGroup = new THREE.Group();
    monitorGroup.position.set(cfg.isExecutive ? -0.52 : -0.34, deskHeight + 0.03, 0.42);
    monitorGroup.rotation.y = cfg.isExecutive ? 0.28 : 0.18;

    const standBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.02, 0.18)), brushedSteelMat);
    monitorGroup.add(standBase);
    const standNeck = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.2, 0.04)), brushedSteelMat);
    standNeck.position.set(0, 0.1, -0.04);
    monitorGroup.add(standNeck);

    const frame = new THREE.Mesh(track(new THREE.BoxGeometry(0.74, 0.46, 0.03)), darkMetalMat);
    frame.position.set(0, 0.34, 0);
    frame.castShadow = true;
    monitorGroup.add(frame);

    const monitorScreenMat = track(
      new THREE.MeshStandardMaterial({
        map: screenTex,
        emissiveMap: screenTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.4,
        roughness: 0.2,
      }),
    );
    const screen = new THREE.Mesh(track(new THREE.PlaneGeometry(0.68, 0.4)), monitorScreenMat);
    screen.position.set(0, 0.34, -0.017);
    screen.rotation.y = Math.PI;
    monitorGroup.add(screen);
    modGroup.add(monitorGroup);

    const keyboard = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.015, 0.14)), darkMetalMat);
    keyboard.position.set(0, deskHeight + 0.038, 0.12);
    modGroup.add(keyboard);

    if (cfg.id === 'archivo') {
      const cab = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 1.32, 0.6)), navyMat);
      cab.position.set(-1.35, 0.66, 0.1);
      cab.castShadow = true;
      cab.receiveShadow = true;
      modGroup.add(cab);

      for (let d = 0; d < 3; d++) {
        const handle = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.025, 0.04)), brassMat);
        handle.position.set(-1.35, 0.32 + d * 0.38, 0.41);
        modGroup.add(handle);
      }

      const stack = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.08, 0.3)), quartzMat);
      stack.position.set(0.58, deskHeight + 0.07, 0.26);
      stack.castShadow = true;
      modGroup.add(stack);
    }

    if (cfg.id === 'biblioteca') {
      const bookCover = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.02, 0.26)), navyMat);
      bookCover.position.set(0.52, deskHeight + 0.04, 0.25);
      modGroup.add(bookCover);
      const bookPages = new THREE.Mesh(track(new THREE.BoxGeometry(0.33, 0.03, 0.23)), quartzMat);
      bookPages.position.set(0.52, deskHeight + 0.055, 0.25);
      modGroup.add(bookPages);
    }

    if (cfg.isExecutive) {
      const baseScale = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.1, 0.04, 16)), brassMat);
      baseScale.position.set(0.86, deskHeight + 0.05, 0.45);
      modGroup.add(baseScale);
      const pillar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.02, 0.34, 10)), brassMat);
      pillar.position.set(0.86, deskHeight + 0.22, 0.45);
      modGroup.add(pillar);
      const beam = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.018, 0.018)), brassMat);
      beam.position.set(0.86, deskHeight + 0.36, 0.45);
      modGroup.add(beam);
    }

    const lampGroup = new THREE.Group();
    lampGroup.position.set(deskWidth / 2 - 0.24, deskHeight + 0.03, 0.46);
    const lampBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.09, 0.1, 0.03, 14)), brassMat);
    lampGroup.add(lampBase);
    const lampArm = new THREE.Mesh(track(new THREE.CylinderGeometry(0.014, 0.014, 0.34, 8)), brassMat);
    lampArm.position.set(0, 0.17, 0);
    lampGroup.add(lampArm);
    const lampShade = new THREE.Mesh(
      track(new THREE.ConeGeometry(0.13, 0.12, 16, 1, true)),
      cfg.isExecutive ? brassMat : navyMat,
    );
    lampShade.position.set(-0.04, 0.34, -0.02);
    lampShade.rotation.z = 0.25;
    lampGroup.add(lampShade);
    const lampBulbMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        emissive: new THREE.Color(0xfbbf24),
        emissiveIntensity: 0.25,
        roughness: 0.3,
      }),
    );
    const lampBulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.045, 10, 10)), lampBulbMat);
    lampBulb.position.set(-0.04, 0.3, -0.02);
    lampGroup.add(lampBulb);
    modGroup.add(lampGroup);

    const plaqueTex = track(createZonePlaqueTexture(anisotropy, cfg.stepLabel, cfg.title, cfg.agentLabel));
    const plaque = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.55, 0.48)),
      track(
        new THREE.MeshStandardMaterial({
          map: plaqueTex,
          roughness: 0.5,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        }),
      ),
    );
    plaque.rotation.x = -Math.PI / 2;
    plaque.position.set(0, 0.028, 1.38);
    modGroup.add(plaque);

    const avatar = createAvatar(cfg);
    avatar.root.position.set(0, 0, -0.34);
    modGroup.add(avatar.root);

    const hitbox = new THREE.Mesh(
      track(new THREE.BoxGeometry(3.2, 2.2, 2.8)),
      track(new THREE.MeshBasicMaterial({ visible: false })),
    );
    hitbox.position.set(0, 1.1, 0.15);
    hitbox.layers.set(1);
    hitbox.userData.moduleId = cfg.id;
    modGroup.add(hitbox);
    hitboxes.push(hitbox);

    scene.add(modGroup);

    modGroup.updateMatrixWorld(true);
    const dropPadWorld = new THREE.Vector3(0.32, deskHeight + 0.16, 0.25).applyMatrix4(modGroup.matrixWorld);
    const labelAnchorWorld = new THREE.Vector3(0, 2.18, -0.15).applyMatrix4(modGroup.matrixWorld);

    const worldPos = new THREE.Vector3(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
    const camPos = new THREE.Vector3(
      cfg.pos[0] + cfg.camOffset[0],
      cfg.camOffset[1],
      cfg.pos[2] + cfg.camOffset[2],
    );
    const camTarget = new THREE.Vector3(cfg.pos[0], 1.0, cfg.pos[2] + 0.1);

    const stationObj: ModuleStation3D = {
      id: cfg.id,
      position: worldPos,
      dropPadWorld,
      labelAnchorWorld,
      cameraPosition: camPos,
      cameraTarget: camTarget,
      ringMesh,
      outerRingMesh,
      lampBulbMat,
      deskTopMat,
      monitorScreenMat,
      avatar,
      hitbox,
    };

    stations[cfg.id] = stationObj;
    stationList.push(stationObj);
  }

  // 5. Movable Spotlight to highlight the active module cleanly
  const activeSpotLight = new THREE.SpotLight(0xfffbeb, 0, 16, Math.PI / 5, 0.55, 1.4);
  activeSpotLight.position.set(0, 6.5, 0);
  scene.add(activeSpotLight);
  scene.add(activeSpotLight.target);

  // 6. Build Dossier Curve & Inlaid Floor Guide Ribbon
  const rDrop = stations.recepcion.dropPadWorld;
  const aDrop = stations.archivo.dropPadWorld;
  const bDrop = stations.biblioteca.dropPadWorld;
  const wDrop = stations.redaccion.dropPadWorld;
  const sDrop = stations.socio.dropPadWorld;

  const entryPoint = new THREE.Vector3(-10.2, 1.45, 5.1);
  const mid = (p1: THREE.Vector3, p2: THREE.Vector3, lift = 1.95) =>
    new THREE.Vector3((p1.x + p2.x) * 0.5, lift, (p1.z + p2.z) * 0.5);

  const curvePoints = [
    entryPoint,
    rDrop.clone(),
    mid(rDrop, aDrop, 1.9),
    aDrop.clone(),
    mid(aDrop, bDrop, 1.9),
    bDrop.clone(),
    mid(bDrop, wDrop, 1.9),
    wDrop.clone(),
    mid(wDrop, sDrop, 2.05),
    sDrop.clone(),
  ];

  const pathCurve = new THREE.CatmullRomCurve3(curvePoints, false, 'catmullrom', 0.35);

  const findNearestT = (target: THREE.Vector3): number => {
    let bestT = 0;
    let bestDist = Infinity;
    const samples = 400;
    const probe = new THREE.Vector3();
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      pathCurve.getPointAt(t, probe);
      const d = probe.distanceToSquared(target);
      if (d < bestDist) {
        bestDist = d;
        bestT = t;
      }
    }
    return bestT;
  };

  const stationCurveT: Record<ModuleId, number> = {
    recepcion: findNearestT(rDrop),
    archivo: findNearestT(aDrop),
    biblioteca: findNearestT(bDrop),
    redaccion: findNearestT(wDrop),
    socio: 1.0,
  };

  const floorPathPts = [
    new THREE.Vector3(rDrop.x, 0.022, rDrop.z),
    new THREE.Vector3(aDrop.x, 0.022, aDrop.z),
    new THREE.Vector3(bDrop.x, 0.022, bDrop.z),
    new THREE.Vector3(wDrop.x, 0.022, wDrop.z),
    new THREE.Vector3(sDrop.x, 0.022, sDrop.z),
  ];
  const floorGuideCurve = new THREE.CatmullRomCurve3(floorPathPts, false, 'catmullrom', 0.45);
  const floorTube = new THREE.Mesh(
    track(new THREE.TubeGeometry(floorGuideCurve, 80, 0.032, 8, false)),
    track(
      new THREE.MeshStandardMaterial({
        color: 0x1e3a8a,
        roughness: 0.4,
        metalness: 0.25,
        transparent: true,
        opacity: 0.45,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    ),
  );
  floorTube.scale.y = 0.25;
  scene.add(floorTube);

  // 7. Evolving 3D Dossier Object (morphs visually across the 5 stages!)
  const dossier = new THREE.Group();
  const dossierStageTextures = createDossierStageTextures(anisotropy).map((t) => track(t));

  const dossierCoverMat = track(
    new THREE.MeshStandardMaterial({
      map: dossierStageTextures[0],
      roughness: 0.32,
      metalness: 0.08,
      emissive: new THREE.Color(0x1d4ed8),
      emissiveIntensity: 0.2,
    }),
  );

  const folderCover = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 0.055, 0.64)), dossierCoverMat);
  folderCover.castShadow = true;
  dossier.add(folderCover);

  const innerSheet = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 0.03, 0.58)), quartzMat);
  innerSheet.position.set(0.02, 0.025, 0.01);
  innerSheet.rotation.y = 0.06;
  dossier.add(innerSheet);

  const spine = new THREE.Mesh(track(new THREE.BoxGeometry(0.045, 0.072, 0.65)), navyMat);
  spine.position.x = -0.24;
  dossier.add(spine);

  const clasp = new THREE.Mesh(track(new THREE.BoxGeometry(0.075, 0.074, 0.12)), brassMat);
  clasp.position.set(0.24, 0, 0);
  dossier.add(clasp);

  // Stage-specific physical attachments on the dossier:
  // A) Stage 0 (Recepción): WhatsApp green bubble + Red PDF badge
  const whatsappBadge = new THREE.Group();
  const waBubble = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.24, 0.05, 0.16)),
    track(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.35 })),
  );
  waBubble.position.set(-0.1, 0.06, -0.14);
  whatsappBadge.add(waBubble);
  const pdfChip = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.18, 0.05, 0.14)),
    track(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 })),
  );
  pdfChip.position.set(0.14, 0.06, -0.14);
  whatsappBadge.add(pdfChip);
  dossier.add(whatsappBadge);

  // B) Stage 1 (Archivo): Ficha resumida amarilla/azul pegada encima
  const summarySheet = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.36, 0.025, 0.42)),
    track(new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.45 })),
  );
  summarySheet.position.set(0.04, 0.055, 0.03);
  summarySheet.rotation.y = -0.08;
  summarySheet.visible = false;
  dossier.add(summarySheet);

  // C) Stage 2 (Biblioteca): Citas legales (pestañas burdeos y sello dorado)
  const citationsTabs = new THREE.Group();
  citationsTabs.visible = false;
  [0xffb703, 0x991b1b, 0x1e3a8a].forEach((tabCol, idx) => {
    const tab = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.1, 0.04, 0.12)),
      track(new THREE.MeshStandardMaterial({ color: tabCol, roughness: 0.4 })),
    );
    tab.position.set(0.26, 0.04, -0.16 + idx * 0.15);
    citationsTabs.add(tab);
  });
  dossier.add(citationsTabs);

  // D) Stage 3 & 4 (Redacción / Socio): Paquete grueso encuadernado con lomo Google Docs
  const draftBundle = new THREE.Group();
  draftBundle.visible = false;
  const thickPages = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.09, 0.6)), quartzMat);
  thickPages.position.set(0, 0.07, 0);
  draftBundle.add(thickPages);
  const docsRibbon = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.47, 0.025, 0.12)),
    track(new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.3, emissive: 0x1d4ed8, emissiveIntensity: 0.35 })),
  );
  docsRibbon.position.set(0, 0.118, -0.18);
  draftBundle.add(docsRibbon);
  dossier.add(draftBundle);

  const dossierHaloMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x2563eb,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  const haloRing = new THREE.Mesh(track(new THREE.RingGeometry(0.44, 0.52, 36)), dossierHaloMat);
  haloRing.rotation.x = -Math.PI / 2;
  haloRing.position.y = -0.02;
  dossier.add(haloRing);

  dossier.visible = false;
  dossier.position.copy(entryPoint);
  scene.add(dossier);

  // 8. Executive Closure 3D Standing Card (Google Docs + Email badge over Socio's desk when completed)
  const executiveClosureCard = new THREE.Group();
  const closureTex = track(createExecutiveClosureTexture(anisotropy));
  const closureBoard = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.15, 0.76, 0.04)),
    track(
      new THREE.MeshStandardMaterial({
        map: closureTex,
        emissiveMap: closureTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.32,
        roughness: 0.25,
      }),
    ),
  );
  closureBoard.castShadow = true;
  executiveClosureCard.add(closureBoard);

  // Stand pedestal
  const closureStand = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.04, 0.18)), brassMat);
  closureStand.position.y = -0.4;
  executiveClosureCard.add(closureStand);

  executiveClosureCard.position.set(sDrop.x + 0.1, sDrop.y + 0.65, sDrop.z - 0.1);
  executiveClosureCard.rotation.y = -0.45;
  executiveClosureCard.visible = false;
  scene.add(executiveClosureCard);

  const dispose = () => {
    for (const d of disposables) {
      d.dispose();
    }
  };

  return {
    stations,
    stationList,
    dossier,
    dossierCoverMat,
    dossierStageTextures,
    dossierParts: {
      whatsappBadge,
      summarySheet,
      citationsTabs,
      draftBundle,
    },
    dossierHaloMat,
    executiveClosureCard,
    activeSpotLight,
    pathCurve,
    stationCurveT,
    hitboxes,
    dispose,
  };
}
