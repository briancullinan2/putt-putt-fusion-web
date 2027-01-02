import * as THREE from 'three';
import { createScientistModel, createWitchModel } from './characters';
import { disposeGroup, makeHitProxy, type BuiltScene } from './scenes';
import {
  addAmbientDust,
  addColorfulRoadRibbon,
  addPanoramicBackdrop,
  createCuteFirePortal,
  createSparklyPath,
  createTheoreticalSprite,
} from './scenery';
import type { TextureBundle } from './textures';
import type { SceneId } from './types';

interface ForkTurnDef {
  id: string;
  label: string;
  sublabel: string;
  targetScene: SceneId;
  side: -1 | 1;
  z: number;
  bandHex: number;
  glowHex: number;
  roadHex: number;
}

const MEASURE_1_TURNS: ForkTurnDef[] = [
  {
    id: 'godel_to_dim1',
    label: 'Dim 1 · Town Fork',
    sublabel: 'Earth Campus Crossroads',
    targetScene: 'TOWN_FORK',
    side: -1,
    z: 2.0,
    bandHex: 0x69f0ae,
    glowHex: 0x69f0ae,
    roadHex: 0x1a2d36,
  },
  {
    id: 'godel_to_dim2',
    label: 'Dim 2 · Skypath Fork',
    sublabel: 'New Bedrock Crossroads',
    targetScene: 'DIM2_FORK',
    side: 1,
    z: -3.0,
    bandHex: 0xffab91,
    glowHex: 0xffab91,
    roadHex: 0x2e2226,
  },
];

const MEASURE_2_TURNS: ForkTurnDef[] = [
  {
    id: 'godel_to_dim3',
    label: 'Dim 3 · Mist Crossroads',
    sublabel: 'Arcane Quantum Spire Fork',
    targetScene: 'DIM3_FORK',
    side: -1,
    z: 4.5,
    bandHex: 0xf48fb1,
    glowHex: 0xf48fb1,
    roadHex: 0x291e34,
  },
  {
    id: 'godel_to_dim4',
    label: 'Dim 4 · 5-Way Fair Hub',
    sublabel: 'Paper Fairy Crossroads',
    targetScene: 'PAPER_HUB',
    side: 1,
    z: -0.5,
    bandHex: 0xb9f6ca,
    glowHex: 0xb9f6ca,
    roadHex: 0x1d2b2e,
  },
  {
    id: 'godel_to_dim5',
    label: 'Dim 5 · Horizon T-Road',
    sublabel: 'Event Horizon Junction',
    targetScene: 'DIM5_T_ROAD',
    side: -1,
    z: -5.5,
    bandHex: 0xff8a65,
    glowHex: 0xff8a65,
    roadHex: 0x33201c,
  },
];

const MEASURE_3_TURNS: ForkTurnDef[] = [
  {
    id: 'godel_to_dim6',
    label: 'Dim 6 · Epoch Crossroads',
    sublabel: '1680 / 3099 / 100 BCE Fork',
    targetScene: 'DIM6_EPOCH_ROAD',
    side: -1,
    z: 2.0,
    bandHex: 0xffd54f,
    glowHex: 0xffd54f,
    roadHex: 0x2e2918,
  },
  {
    id: 'godel_to_dim7',
    label: 'Dim 7 · Tunnel Hub',
    sublabel: 'Timeless 7-Way Nexus',
    targetScene: 'DIM7_HUB',
    side: 1,
    z: -3.0,
    bandHex: 0x80f0ff,
    glowHex: 0x80f0ff,
    roadHex: 0x16263d,
  },
];

interface GodelSegmentConfig {
  id: 'DIM8_GODEL_PATH' | 'DIM8_GODEL_MID' | 'DIM8_GODEL_FINALE';
  turns: ForkTurnDef[];
  backId: string;
  backLabel: string;
  backSublabel: string;
  backTarget: SceneId;
  forwardId: string;
  forwardLabel: string;
  forwardSublabel: string;
  forwardTarget: SceneId;
  withChordConsole?: boolean;
  withCounterpointRings?: boolean;
  withEndCharacters?: boolean;
  skyColor: number;
  fogColor: number;
  leftBandHex: number;
  rightBandHex: number;
}

function buildGodelSegment(config: GodelSegmentConfig, textures: TextureBundle): BuiltScene {
  const root = new THREE.Group();

  addPanoramicBackdrop(root, textures, './assets/aistudio/dim8_godel_backdrop.jpg', {
    width: 126,
    height: 56,
    y: 22,
    z: -46,
    opacity: 0.99,
  });

  const voidFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(110, 86),
    new THREE.MeshStandardMaterial({
      color: 0x0b122c,
      roughness: 0.42,
      metalness: 0.55,
    }),
  );
  voidFloor.rotation.x = -Math.PI / 2;
  voidFloor.position.set(0, -0.42, -4);
  voidFloor.receiveShadow = true;
  root.add(voidFloor);

  // Straight progression highway down the exact center!
  addColorfulRoadRibbon(root, 0, 14, 0, -18.5, {
    width: 5.8,
    roadHex: 0x141d3c,
    leftBandHex: config.leftBandHex,
    rightBandHex: config.rightBandHex,
    stripeHex: 0xfff8e1,
    glowHex: config.leftBandHex,
  });
  const centerSparkles = createSparklyPath(root, 0, 11.5, 0, -16.5, 3.8);

  // Glowing piano-key tiles along the central straight road
  const whiteKeys: THREE.MeshStandardMaterial[] = [];
  const whiteKeyMeshes: THREE.Mesh[] = [];
  const blackKeyMat = new THREE.MeshStandardMaterial({
    color: 0x14182a,
    emissive: 0x26325e,
    emissiveIntensity: 0.35,
    roughness: 0.28,
    metalness: 0.72,
  });
  for (let i = 0; i < 18; i++) {
    const z = 10.5 - i * 1.5;
    const wMat = new THREE.MeshStandardMaterial({
      color: 0xfff8eb,
      emissive: i % 2 === 0 ? config.leftBandHex : config.rightBandHex,
      emissiveIntensity: 0.14,
      roughness: 0.26,
      metalness: 0.22,
    });
    whiteKeys.push(wMat);
    const key = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.16, 1.15), wMat);
    key.position.set(0, 0.04, z);
    key.receiveShadow = true;
    root.add(key);
    whiteKeyMeshes.push(key);

    if (i % 7 !== 2 && i % 7 !== 6) {
      [-1.35, 1.35].forEach((bx) => {
        const bk = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.28, 0.55), blackKeyMat);
        bk.position.set(bx, 0.14, z + 0.55);
        root.add(bk);
      });
    }
  }

  // Side fork road ribbons (2, then 3, then 2!)
  const pylonOrbs: THREE.Mesh[] = [];
  config.turns.forEach((turn) => {
    const targetX = turn.side * 10.8;
    addColorfulRoadRibbon(root, 0, turn.z, targetX, turn.z - 0.5, {
      width: 3.1,
      roadHex: turn.roadHex,
      leftBandHex: turn.bandHex,
      rightBandHex: 0xffffff,
      stripeHex: turn.bandHex,
      glowHex: turn.glowHex,
    });

    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.42, 2.2, 12),
      new THREE.MeshStandardMaterial({
        color: 0x1e2c52,
        roughness: 0.3,
        metalness: 0.78,
      }),
    );
    pillar.position.set(turn.side * 4.3, 1.1, turn.z);
    root.add(pillar);

    const orb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.52, 0),
      new THREE.MeshStandardMaterial({
        color: turn.bandHex,
        emissive: turn.glowHex,
        emissiveIntensity: 0.9,
        metalness: 0.3,
        roughness: 0.2,
      }),
    );
    orb.position.set(turn.side * 4.3, 2.55, turn.z);
    root.add(orb);
    pylonOrbs.push(orb);
  });

  // Musical stave arches framing the straight road
  const arches: THREE.Mesh[] = [];
  [5.5, -2.5, -10.5, -16.0].forEach((az, i) => {
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(6.8 + i * 0.35, 0.2, 12, 56, Math.PI),
      new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? config.leftBandHex : config.rightBandHex,
        emissive: i % 2 === 0 ? config.leftBandHex : config.rightBandHex,
        emissiveIntensity: 0.6,
        metalness: 0.85,
        roughness: 0.2,
      }),
    );
    arch.position.set(0, 1.6, az);
    root.add(arch);
    arches.push(arch);
  });

  // Drifting geometric note polyhedra
  const noteMeshes: THREE.Mesh[] = [];
  for (let n = 0; n < 12; n++) {
    const nx = (n % 2 === 0 ? -1 : 1) * (5.2 + (n % 3) * 2.3);
    const nz = 7.5 - n * 2.0;
    const note = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.36, 0),
      new THREE.MeshStandardMaterial({
        color: n % 3 === 0 ? 0xffe082 : n % 3 === 1 ? 0x80f0ff : 0xf48fb1,
        emissive: n % 3 === 0 ? 0xffb300 : n % 3 === 1 ? 0x00e5ff : 0xff4081,
        emissiveIntensity: 0.85,
      }),
    );
    note.position.set(nx, 3.3 + (n % 3) * 1.4, nz);
    root.add(note);
    noteMeshes.push(note);
  }

  const hotspots: BuiltScene['hotspots'] = [];

  // Optional Segment 1 interactive Gödel Chord Console
  let chordHalo: THREE.Mesh | null = null;
  if (config.withChordConsole) {
    chordHalo = new THREE.Mesh(
      new THREE.TorusGeometry(1.65, 0.14, 12, 36),
      new THREE.MeshStandardMaterial({
        color: 0xffd54f,
        emissive: 0xffb300,
        emissiveIntensity: 0.9,
        metalness: 0.8,
      }),
    );
    chordHalo.rotation.x = Math.PI / 2;
    chordHalo.position.set(0, 0.35, -1.2);
    root.add(chordHalo);
    const chordHit = makeHitProxy(4.0, 2.8, 3.0, 0, 1.5, -1.2, root);
    hotspots.push({
      id: 'godel_piano_chord',
      label: 'Play Gödel-Bach Chord',
      anchor: new THREE.Vector3(0, 2.4, -1.2),
      hitObject: chordHit,
      accent: '#FFE082',
      isCompleted: (p) => p.godelChordPlayed,
    });
  }

  // Optional Segment 2 spinning Twin-Canon Möbius Rings in mid-air
  let mobiusRingA: THREE.Mesh | null = null;
  let mobiusRingB: THREE.Mesh | null = null;
  if (config.withCounterpointRings) {
    mobiusRingA = new THREE.Mesh(
      new THREE.TorusGeometry(2.8, 0.16, 12, 42),
      new THREE.MeshStandardMaterial({
        color: 0xf48fb1,
        emissive: 0xff4081,
        emissiveIntensity: 0.85,
        metalness: 0.8,
      }),
    );
    mobiusRingA.position.set(0, 6.2, -9.0);
    mobiusRingB = new THREE.Mesh(
      new THREE.TorusGeometry(2.0, 0.12, 10, 36),
      new THREE.MeshStandardMaterial({
        color: 0xb9f6ca,
        emissive: 0x69f0ae,
        emissiveIntensity: 0.85,
        metalness: 0.78,
      }),
    );
    mobiusRingB.position.set(0, 6.2, -9.0);
    root.add(mobiusRingA, mobiusRingB);
    const echoHit = makeHitProxy(5.0, 5.0, 3.0, 0, 6.2, -9.0, root);
    hotspots.push({
      id: 'godel_canon_echo',
      label: 'Resonate Ascending Canon',
      anchor: new THREE.Vector3(0, 6.2, -9.0),
      hitObject: echoHit,
      accent: '#F48FB1',
    });
  }

  // Segment 3 end-of-road: Astrid + Dr. Petrov beside the Dimension 9 portal!
  let witch: ReturnType<typeof createWitchModel> | null = null;
  let petrov: ReturnType<typeof createScientistModel> | null = null;
  let endPortal: ReturnType<typeof createCuteFirePortal> | null = null;
  if (config.withEndCharacters) {
    witch = createWitchModel(textures);
    witch.group.position.set(-2.9, 0, -15.4);
    witch.group.rotation.y = 0.42;
    root.add(witch.group);
    const witchHit = makeHitProxy(2.6, 3.8, 2.6, -2.9, 1.8, -15.4, root);

    petrov = createScientistModel(textures);
    petrov.group.position.set(2.9, 0, -15.4);
    petrov.group.rotation.y = -0.42;
    root.add(petrov.group);
    const petrovHit = makeHitProxy(2.4, 3.6, 2.4, 2.9, 1.8, -15.4, root);

    endPortal = createCuteFirePortal(root, 0, 4.1, -17.8, 1.55);
    const portalHit = makeHitProxy(4.4, 5.2, 3.0, 0, 3.8, -17.5, root);

    hotspots.push(
      {
        id: 'dim8_witch',
        label: 'Astrid · Canon Guide',
        anchor: new THREE.Vector3(-2.9, 3.8, -15.4),
        hitObject: witchHit,
        accent: '#FFE082',
      },
      {
        id: 'dim8_petrov',
        label: 'Dr. Petrov · End of Road',
        anchor: new THREE.Vector3(2.9, 3.8, -15.4),
        hitObject: petrovHit,
        accent: '#69F0AE',
      },
      {
        id: 'dim8_portal_dim9',
        label: 'Harmonic Gate → Dim 9',
        anchor: new THREE.Vector3(0, 4.1, -17.8),
        hitObject: portalHit,
        accent: '#80F0FF',
      },
    );
  } else {
    // Glowing straight-ahead archway gate leading cleanly to the next Measure of Dim 8
    endPortal = createCuteFirePortal(root, 0, 3.8, -17.4, 1.18);
  }

  const dust = addAmbientDust(root, 72, config.leftBandHex, 36, 16);

  const sideArrows = config.turns.map((turn) => ({
    id: turn.id,
    label: turn.label,
    sublabel: turn.sublabel,
    direction: turn.side < 0 ? ('left' as const) : ('right' as const),
    targetScene: turn.targetScene,
    anchor: new THREE.Vector3(turn.side * 9.4, 2.0, turn.z - 0.2),
    drivePath: [
      new THREE.Vector3(0, 0, turn.z),
      new THREE.Vector3(turn.side * 10.4, 0, turn.z - 0.3),
    ],
  }));

  return {
    id: config.id,
    root,
    skyColor: config.skyColor,
    fogColor: config.fogColor,
    fogNear: 28,
    fogFar: 88,
    hemiSky: 0x80f0ff,
    hemiGround: 0x1a143a,
    hemiIntensity: 1.65,
    keyColor: 0xfff3d6,
    keyIntensity: 2.15,
    keyPos: new THREE.Vector3(10, 24, 18),
    cameraPos: new THREE.Vector3(0, 9.6, 21.8),
    cameraLookAt: new THREE.Vector3(0, 2.6, -7.8),
    carSpawn: new THREE.Vector3(0, 0, 9.8),
    carSpawnYaw: Math.PI,
    carBaseScale: 0.94,
    arrows: [
      {
        id: config.backId,
        label: config.backLabel,
        sublabel: config.backSublabel,
        direction: 'down',
        targetScene: config.backTarget,
        anchor: new THREE.Vector3(0, 1.0, 12.6),
        drivePath: [new THREE.Vector3(0, 0, 13.4)],
      },
      ...sideArrows,
      {
        id: config.forwardId,
        label: config.forwardLabel,
        sublabel: config.forwardSublabel,
        direction: 'up',
        targetScene: config.forwardTarget,
        anchor: new THREE.Vector3(0, config.withEndCharacters ? 6.0 : 4.2, -16.8),
        drivePath: [new THREE.Vector3(0, 0, -13.5), new THREE.Vector3(0, 0, -17.4)],
      },
    ],
    hotspots,
    update: (dt, elapsed, state) => {
      const lit = state.puzzle.godelChordPlayed;
      whiteKeyMeshes.forEach((key, idx) => {
        const wave = Math.sin(elapsed * (lit ? 4.2 : 1.8) - idx * 0.45);
        key.position.y = 0.04 + (lit ? Math.max(0, wave) * 0.14 : Math.max(0, wave) * 0.04);
        whiteKeys[idx].emissiveIntensity = (lit ? 0.52 : 0.16) + Math.max(0, wave) * (lit ? 0.55 : 0.2);
      });
      pylonOrbs.forEach((orb, idx) => {
        orb.rotation.y += dt * 1.4;
        orb.position.y = 2.55 + Math.sin(elapsed * 2.2 + idx * 0.7) * 0.18;
      });
      arches.forEach((arch, idx) => {
        arch.scale.setScalar(1 + Math.sin(elapsed * 1.2 + idx) * 0.03);
      });
      noteMeshes.forEach((note, idx) => {
        note.rotation.y += dt * 1.5;
        note.position.y = 3.3 + (idx % 3) * 1.4 + Math.sin(elapsed * 2.0 + idx) * 0.42;
      });
      if (chordHalo) chordHalo.rotation.z += dt * (lit ? 2.4 : 0.8);
      if (mobiusRingA && mobiusRingB) {
        mobiusRingA.rotation.z += dt * 0.9;
        mobiusRingB.rotation.y += dt * 1.3;
      }
      if (witch) witch.update(dt, elapsed, 'idle', 1);
      if (petrov) {
        petrov.waveArm.rotation.z = -0.35 + Math.sin(elapsed * 3.1) * 0.35;
        petrov.head.rotation.y = Math.sin(elapsed * 1.4) * 0.2;
      }
      centerSparkles.update(dt, elapsed);
      endPortal?.update(dt, true, elapsed);
      dust.rotation.y = elapsed * 0.035;
    },
    dispose: () => disposeGroup(root),
  };
}

/**
 * Builds Dimension 8 (split into 3 straight-progression road segments: 2 + 3 + 2 side forks)
 * and Dimension 9 (Beyond the Gödel Horizon).
 */
export function buildDim8And9Scene(id: string, textures: TextureBundle): BuiltScene | null {
  if (id === 'DIM8_GODEL_PATH') {
    return buildGodelSegment(
      {
        id: 'DIM8_GODEL_PATH',
        turns: MEASURE_1_TURNS,
        backId: 'godel_back_dim7_lib',
        backLabel: 'Chrono Library (Dim 7)',
        backSublabel: 'Back to Center Portal',
        backTarget: 'DIM7_CHRONO_LIBRARY',
        forwardId: 'godel_to_mid',
        forwardLabel: 'Straight → Measure II',
        forwardSublabel: 'Continue Down Gödel Path (Dim 3–5)',
        forwardTarget: 'DIM8_GODEL_MID',
        withChordConsole: true,
        skyColor: 0x0a1330,
        fogColor: 0x101d48,
        leftBandHex: 0xffd54f,
        rightBandHex: 0x80f0ff,
      },
      textures,
    );
  }

  if (id === 'DIM8_GODEL_MID') {
    return buildGodelSegment(
      {
        id: 'DIM8_GODEL_MID',
        turns: MEASURE_2_TURNS,
        backId: 'godel_mid_back',
        backLabel: 'Measure I (Dim 1–2)',
        backSublabel: 'Back to Previous Stretch',
        backTarget: 'DIM8_GODEL_PATH',
        forwardId: 'godel_to_finale',
        forwardLabel: 'Straight → Final Cadence',
        forwardSublabel: 'Dim 6–7 Forks, Astrid & Petrov',
        forwardTarget: 'DIM8_GODEL_FINALE',
        withCounterpointRings: true,
        skyColor: 0x11153a,
        fogColor: 0x1c1d52,
        leftBandHex: 0xf48fb1,
        rightBandHex: 0xb9f6ca,
      },
      textures,
    );
  }

  if (id === 'DIM8_GODEL_FINALE') {
    return buildGodelSegment(
      {
        id: 'DIM8_GODEL_FINALE',
        turns: MEASURE_3_TURNS,
        backId: 'godel_finale_back',
        backLabel: 'Measure II (Dim 3–5)',
        backSublabel: 'Back to Middle Stretch',
        backTarget: 'DIM8_GODEL_MID',
        forwardId: 'dim8_to_dim9',
        forwardLabel: 'Dimension 9 Portal',
        forwardSublabel: 'Astrid & Dr. Petrov Ahead',
        forwardTarget: 'DIM9_THRESHOLD',
        withEndCharacters: true,
        skyColor: 0x141840,
        fogColor: 0x1f2559,
        leftBandHex: 0xffe082,
        rightBandHex: 0x64ffda,
      },
      textures,
    );
  }

  // =========================================================================
  // DIM9_THRESHOLD: Beyond the Gödel Horizon (Astrid & Dr. Petrov Finale)
  // =========================================================================
  if (id === 'DIM9_THRESHOLD') {
    const root = new THREE.Group();

    addPanoramicBackdrop(root, textures, './assets/aistudio/dim9_horizon_backdrop.jpg', {
      width: 120,
      height: 54,
      y: 20,
      z: -42,
      opacity: 0.99,
    });

    const mirrorSea = new THREE.Mesh(
      new THREE.CylinderGeometry(24, 24, 0.5, 64),
      new THREE.MeshStandardMaterial({
        color: 0xe3e8ff,
        emissive: 0x3b4d8a,
        emissiveIntensity: 0.28,
        roughness: 0.08,
        metalness: 0.88,
      }),
    );
    mirrorSea.position.y = -0.25;
    mirrorSea.receiveShadow = true;
    root.add(mirrorSea);

    const ringA = new THREE.Mesh(
      new THREE.TorusGeometry(6.2, 0.22, 14, 64),
      new THREE.MeshStandardMaterial({
        color: 0xffe082,
        emissive: 0xffb300,
        emissiveIntensity: 0.85,
        metalness: 0.85,
        roughness: 0.15,
      }),
    );
    ringA.position.set(0, 5.4, -7.2);
    const ringB = new THREE.Mesh(
      new THREE.TorusGeometry(4.6, 0.16, 12, 48),
      new THREE.MeshStandardMaterial({
        color: 0xf48fb1,
        emissive: 0x80f0ff,
        emissiveIntensity: 0.78,
        metalness: 0.8,
        roughness: 0.18,
      }),
    );
    ringB.position.set(0, 5.4, -7.2);
    root.add(ringA, ringB);

    const witch = createWitchModel(textures);
    witch.group.position.set(-2.6, 0, -3.6);
    witch.group.rotation.y = 0.35;
    root.add(witch.group);
    const witchHit = makeHitProxy(2.6, 3.8, 2.6, -2.6, 1.8, -3.6, root);

    const petrov = createScientistModel(textures);
    petrov.group.position.set(2.6, 0, -3.6);
    petrov.group.rotation.y = -0.35;
    root.add(petrov.group);
    const petrovHit = makeHitProxy(2.4, 3.6, 2.4, 2.6, 1.8, -3.6, root);

    const spHe = createTheoreticalSprite(root, textures, './assets/aistudio/sprite_helium3.jpg', -6.8, 4.6, -6.5, 1.8, 0xffe082);
    const spEnt = createTheoreticalSprite(root, textures, './assets/aistudio/sprite_entanglement_key.jpg', 6.8, 4.6, -6.5, 1.8, 0xff80ab);
    const spQc = createTheoreticalSprite(root, textures, './assets/aistudio/sprite_quantum_computer.jpg', -4.2, 8.2, -9.2, 1.9, 0x80f0ff);
    const spAnt = createTheoreticalSprite(root, textures, './assets/aistudio/sprite_antikythera.jpg', 4.2, 8.2, -9.2, 1.9, 0xffd54f);

    const centerSpark = createSparklyPath(root, 0, 8.5, 0, -3.2, 3.4);
    // Glowing right-side pathway past the Gödel Horizon leading directly to Dimension 10 Hyperverse Lab
    addColorfulRoadRibbon(root, 0, 0.2, 10.6, -2.0, {
      width: 3.6,
      roadHex: 0x162447,
      leftBandHex: 0x80f0ff,
      rightBandHex: 0xffe082,
      stripeHex: 0xff80ab,
      glowHex: 0x69f0ae,
    });
    const rightSpark = createSparklyPath(root, 1.4, 0.1, 10.0, -2.0, 2.2);
    const dim10Portal = createCuteFirePortal(root, 10.4, 3.4, -2.8, 1.25);
    const dim10PortalHit = makeHitProxy(3.6, 4.6, 3.0, 10.4, 3.2, -2.8, root);
    const dust = addAmbientDust(root, 80, 0xffe082, 32, 16);

    return {
      id: 'DIM9_THRESHOLD',
      root,
      skyColor: 0x202854,
      fogColor: 0x3b447a,
      fogNear: 26,
      fogFar: 86,
      hemiSky: 0xffe0b2,
      hemiGround: 0x394575,
      hemiIntensity: 1.75,
      keyColor: 0xfff6e5,
      keyIntensity: 2.15,
      keyPos: new THREE.Vector3(10, 22, 16),
      cameraPos: new THREE.Vector3(0, 5.6, 14.2),
      cameraLookAt: new THREE.Vector3(0, 3.0, -5.2),
      carSpawn: new THREE.Vector3(0, 0, 5.2),
      carSpawnYaw: Math.PI,
      carBaseScale: 0.96,
      arrows: [
        {
          id: 'dim9_back_godel',
          label: 'Gödel Path · Cadence (Dim 8)',
          sublabel: 'Back to Final Cadence Stretch',
          direction: 'down',
          targetScene: 'DIM8_GODEL_FINALE',
          anchor: new THREE.Vector3(0, 1.1, 8.2),
          drivePath: [new THREE.Vector3(0, 0, 9.0)],
        },
        {
          id: 'dim9_to_dim7_hub',
          label: 'Tunnel Hub (Dim 7)',
          sublabel: 'Jump to Any Dimension',
          direction: 'left',
          targetScene: 'DIM7_HUB',
          anchor: new THREE.Vector3(-8.4, 2.2, -1.6),
          drivePath: [new THREE.Vector3(-4.0, 0, 1.0), new THREE.Vector3(-8.8, 0, -1.8)],
        },
        {
          id: 'dim9_to_dim10',
          label: 'Hyperverse Lab → Dim 10',
          sublabel: 'Right path past Gödel Horizon',
          direction: 'right',
          targetScene: 'DIM10_LAB',
          anchor: new THREE.Vector3(8.6, 2.2, -1.6),
          drivePath: [new THREE.Vector3(4.0, 0, 0.2), new THREE.Vector3(9.6, 0, -2.0)],
        },
      ],
      hotspots: [
        {
          id: 'dim9_witch',
          label: 'Astrid · Beyond the Horizon',
          anchor: new THREE.Vector3(-2.6, 3.8, -3.6),
          hitObject: witchHit,
          accent: '#FFE082',
        },
        {
          id: 'dim9_petrov',
          label: 'Dr. Petrov · Welcome to Dim 9',
          anchor: new THREE.Vector3(2.6, 3.8, -3.6),
          hitObject: petrovHit,
          accent: '#69F0AE',
        },
        {
          id: 'dim9_portal_dim10',
          label: 'Hyperverse Gate → Dim 10',
          anchor: new THREE.Vector3(10.4, 4.8, -2.8),
          hitObject: dim10PortalHit,
          accent: '#80F0FF',
        },
      ],
      update: (dt, elapsed) => {
        ringA.rotation.z += dt * 0.45;
        ringB.rotation.y += dt * 0.72;
        ringB.rotation.x += dt * 0.28;
        witch.update(dt, elapsed, 'idle', 1);
        petrov.waveArm.rotation.z = -0.35 + Math.sin(elapsed * 3.0) * 0.35;
        petrov.head.rotation.y = Math.sin(elapsed * 1.2) * 0.2;
        spHe.update(elapsed, true);
        spEnt.update(elapsed, true);
        spQc.update(elapsed, true);
        spAnt.update(elapsed, true);
        centerSpark.update(dt, elapsed);
        rightSpark.update(dt, elapsed);
        dim10Portal.update(dt, true, elapsed);
        dust.rotation.y = elapsed * 0.03;
      },
      dispose: () => disposeGroup(root),
    };
  }

  return null;
}
