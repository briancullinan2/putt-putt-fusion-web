import * as THREE from 'three';
import { createScientistModel, createWitchModel } from './characters';
import {
  buildConcreteTardigrade,
  createSteamSystem,
  disposeGroup,
  makeHitProxy,
  type BuiltScene,
} from './scenes';
import {
  addAmbientDust,
  addColorfulRoadRibbon,
  addPanoramicBackdrop,
  createCuteFirePortal,
  createPickupPedestal,
  createSparklyPath,
} from './scenery';
import type { TextureBundle } from './textures';

/**
 * Procedural 3D Vampire aristocrat echoing Countess Carmilla.
 */
function createVampireModel() {
  const g = new THREE.Group();
  const capeMat = new THREE.MeshStandardMaterial({
    color: 0x5c0f1c,
    roughness: 0.45,
    metalness: 0.18,
  });
  const suitMat = new THREE.MeshStandardMaterial({ color: 0x1a1521, roughness: 0.5 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1e6ea, roughness: 0.55 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xffd54f,
    emissive: 0xb28704,
    emissiveIntensity: 0.35,
    metalness: 0.85,
  });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.72, 2.0, 12), suitMat);
  body.position.y = 1.05;
  g.add(body);

  const cape = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.15, 12), capeMat);
  cape.position.set(0, 1.15, -0.22);
  g.add(cape);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.36, 0.45, 10, 1, true), capeMat);
  collar.position.set(0, 2.22, -0.08);
  g.add(collar);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 14), skinMat);
  head.position.y = 2.42;
  g.add(head);

  const medallion = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), goldMat);
  medallion.position.set(0, 1.88, 0.44);
  g.add(medallion);

  [-0.1, 0.1].forEach((ex) => {
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xff5252 }),
    );
    eye.position.set(ex, 2.45, 0.29);
    g.add(eye);
  });

  const update = (elapsed: number) => {
    g.position.y = Math.sin(elapsed * 2.1) * 0.08;
    head.rotation.y = Math.sin(elapsed * 1.1) * 0.2;
    medallion.rotation.y = elapsed * 2.0;
  };
  return { group: g, update };
}

/**
 * Friendly Zombie Archivist holding a glowing scroll of preserved stories.
 */
function createZombieModel() {
  const g = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: 0x4b535e, roughness: 0.78 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0x99b88b, roughness: 0.72 });
  const scrollMat = new THREE.MeshStandardMaterial({
    color: 0xfff3c4,
    emissive: 0xffd54f,
    emissiveIntensity: 0.55,
    roughness: 0.4,
  });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.32, 0.52), coatMat);
  torso.position.y = 1.25;
  torso.rotation.z = 0.08;
  g.add(torso);

  [-0.24, 0.24].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.75, 8), coatMat);
    leg.position.set(lx, 0.38, 0);
    g.add(leg);
  });

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.58, 0.54), skinMat);
  head.position.set(0.06, 2.24, 0.04);
  head.rotation.z = -0.1;
  g.add(head);

  [-0.14, 0.14].forEach((ex) => {
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffe082 }),
    );
    eye.position.set(ex + 0.06, 2.26, 0.31);
    g.add(eye);
  });

  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.75, 8), skinMat);
  arm.position.set(0.58, 1.56, 0.34);
  arm.rotation.x = -1.1;
  g.add(arm);

  const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.68, 10), scrollMat);
  scroll.position.set(0.62, 1.72, 0.66);
  scroll.rotation.z = Math.PI / 2;
  g.add(scroll);

  const update = (elapsed: number) => {
    g.rotation.z = Math.sin(elapsed * 1.4) * 0.045;
    head.rotation.y = Math.sin(elapsed * 0.9) * 0.18;
    scroll.rotation.x = elapsed * 0.8;
  };
  return { group: g, update };
}

/**
 * Rounded chrome Robot Engineer (Unit-42) with glowing cyan visor and antenna.
 */
function createRobotEngineerModel() {
  const g = new THREE.Group();
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xdce7f2,
    metalness: 0.88,
    roughness: 0.2,
  });
  const cyanMat = new THREE.MeshStandardMaterial({
    color: 0x80f0ff,
    emissive: 0x00e5ff,
    emissiveIntensity: 1.15,
    roughness: 0.15,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.62, 0.7, 14), chromeMat);
  base.position.y = 0.35;
  g.add(base);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.45, 1.15, 16), chromeMat);
  torso.position.y = 1.28;
  g.add(torso);

  const core = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 8, 18), cyanMat);
  core.position.set(0, 1.35, 0.5);
  g.add(core);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.56, 0.68), chromeMat);
  head.position.y = 2.18;
  g.add(head);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.18, 0.1), cyanMat);
  visor.position.set(0, 2.2, 0.34);
  g.add(visor);

  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.56, 8), chromeMat);
  ant.position.set(0, 2.72, 0);
  g.add(ant);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), cyanMat);
  bulb.position.set(0, 3.04, 0);
  g.add(bulb);

  const update = (dt: number, elapsed: number) => {
    core.rotation.z += dt * 2.2;
    head.rotation.y = Math.sin(elapsed * 1.6) * 0.25;
    bulb.scale.setScalar(1 + Math.sin(elapsed * 5.2) * 0.15);
  };
  return { group: g, update };
}

/**
 * Floating obsidian Computer Daemon with spinning magenta terminal rings.
 */
function createComputerDaemonModel() {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x1e1633,
    emissive: 0x4a148c,
    emissiveIntensity: 0.45,
    metalness: 0.78,
    roughness: 0.18,
  });
  const neonMat = new THREE.MeshStandardMaterial({
    color: 0xff80ab,
    emissive: 0xff4081,
    emissiveIntensity: 1.2,
    roughness: 0.2,
  });

  const prism = new THREE.Mesh(new THREE.OctahedronGeometry(0.76, 0), bodyMat);
  prism.position.y = 2.0;
  g.add(prism);

  const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.055, 8, 32), neonMat);
  ringA.position.y = 2.0;
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.04, 8, 32), new THREE.MeshStandardMaterial({
    color: 0x80f0ff,
    emissive: 0x00e5ff,
    emissiveIntensity: 0.9,
  }));
  ringB.position.y = 2.0;
  g.add(ringA, ringB);

  const eye = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.16), new THREE.MeshBasicMaterial({ color: 0x69f0ae }));
  eye.position.set(0, 2.04, 0.72);
  g.add(eye);

  const update = (dt: number, elapsed: number) => {
    prism.position.y = 2.0 + Math.sin(elapsed * 2.5) * 0.18;
    prism.rotation.y += dt * 0.9;
    ringA.rotation.x += dt * 1.6;
    ringA.rotation.z += dt * 0.8;
    ringB.rotation.y -= dt * 1.4;
    ringB.rotation.x = Math.sin(elapsed * 1.5) * 0.5;
    eye.position.y = 2.04 + Math.sin(elapsed * 2.5) * 0.18;
  };
  return { group: g, update };
}

/**
 * Builds all 7 interconnected scenes of Dimension 10:
 * Hyperverse Lab, Crossroads, Multi-Planet Orrery, Daemon Court,
 * Kerr Black Hole (Penrose + Dyson Vacuum), Orion Neutrino Detector, and 200T Digital Earth.
 */
export function buildDim10Scene(id: string, textures: TextureBundle): BuiltScene | null {
  // =========================================================================
  // DIM10_LAB: Hyperverse Tardigrade Lab (Ship Choice + Core Assembly)
  // =========================================================================
  if (id === 'DIM10_LAB') {
    const root = new THREE.Group();
    addPanoramicBackdrop(root, textures, './assets/aistudio/dim9_horizon_backdrop.jpg', {
      width: 118,
      height: 52,
      y: 20,
      z: -40,
      opacity: 0.72,
    });

    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(20, 20, 0.5, 48),
      new THREE.MeshStandardMaterial({
        map: textures.labFloorMap,
        color: 0x223357,
        roughness: 0.35,
        metalness: 0.55,
      }),
    );
    floor.position.y = -0.25;
    floor.receiveShadow = true;
    root.add(floor);

    // Concrete arch shell framing the fusion-ship lab
    for (let i = -2; i <= 2; i++) {
      const rib = new THREE.Mesh(
        new THREE.TorusGeometry(11.5, 0.55, 10, 32, Math.PI),
        new THREE.MeshStandardMaterial({
          map: textures.concreteMap,
          color: 0x60708a,
          roughness: 0.6,
          metalness: 0.25,
        }),
      );
      rib.position.set(0, 0, i * 4.2 - 3.0);
      root.add(rib);
    }

    // Central Hyperverse Core Reactor
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x80f0ff,
      emissive: 0x00e5ff,
      emissiveIntensity: 0.7,
      roughness: 0.14,
      metalness: 0.35,
    });
    const coreSphere = new THREE.Mesh(new THREE.OctahedronGeometry(1.75, 2), coreMat);
    coreSphere.position.set(0, 4.0, -5.8);
    root.add(coreSphere);

    const ringT = new THREE.Mesh(
      new THREE.TorusGeometry(2.6, 0.14, 12, 48),
      new THREE.MeshStandardMaterial({ color: 0xffe082, emissive: 0xffb300, emissiveIntensity: 0.7 }),
    );
    ringT.position.copy(coreSphere.position);
    const ringS = new THREE.Mesh(
      new THREE.TorusGeometry(3.2, 0.12, 12, 48),
      new THREE.MeshStandardMaterial({ color: 0x80f0ff, emissive: 0x00e5ff, emissiveIntensity: 0.7 }),
    );
    ringS.position.copy(coreSphere.position);
    const ringL = new THREE.Mesh(
      new THREE.TorusGeometry(3.8, 0.12, 12, 48),
      new THREE.MeshStandardMaterial({ color: 0xff80ab, emissive: 0xff4081, emissiveIntensity: 0.7 }),
    );
    ringL.position.copy(coreSphere.position);
    root.add(ringT, ringS, ringL);

    const coreHit = makeHitProxy(4.8, 5.2, 4.0, 0, 4.0, -5.8, root);

    // 3 Foam-Capable Ship Selector Plinths (Phone / Star Grid / Psychopomp)
    const shipDefs: Array<{
      id: 'phone' | 'star_grid' | 'psychopomp';
      hotspotId: string;
      label: string;
      x: number;
      z: number;
      hex: number;
    }> = [
      { id: 'phone', hotspotId: 'choose_ship_phone', label: 'Ship: Quantum Phone', x: -5.6, z: -2.2, hex: 0x69f0ae },
      { id: 'star_grid', hotspotId: 'choose_ship_star_grid', label: 'Ship: Star Grid', x: -2.8, z: -1.4, hex: 0x80f0ff },
      { id: 'psychopomp', hotspotId: 'choose_ship_psychopomp', label: 'Ship: Psychopomp', x: 5.6, z: -2.2, hex: 0xff80ab },
    ];
    const shipMeshes: Array<{ id: 'phone' | 'star_grid' | 'psychopomp'; mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial }> = [];
    shipDefs.forEach((s) => {
      const ped = new THREE.Mesh(
        new THREE.CylinderGeometry(0.9, 1.1, 1.1, 12),
        new THREE.MeshStandardMaterial({ color: 0x263552, metalness: 0.75, roughness: 0.3 }),
      );
      ped.position.set(s.x, 0.55, s.z);
      root.add(ped);

      const geo =
        s.id === 'phone'
          ? new THREE.BoxGeometry(0.75, 1.32, 0.18)
          : s.id === 'star_grid'
            ? new THREE.IcosahedronGeometry(0.72, 0)
            : new THREE.ConeGeometry(0.62, 1.35, 6);
      const mat = new THREE.MeshStandardMaterial({
        color: s.hex,
        emissive: s.hex,
        emissiveIntensity: 0.55,
        metalness: 0.5,
        roughness: 0.2,
        wireframe: s.id === 'star_grid',
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(s.x, 2.0, s.z);
      root.add(mesh);
      shipMeshes.push({ id: s.id, mesh, mat });
    });

    const petrov = createScientistModel(textures);
    petrov.group.position.set(3.2, 0, -4.4);
    petrov.group.rotation.y = -0.45;
    root.add(petrov.group);
    const petrovHit = makeHitProxy(2.2, 3.4, 2.2, 3.2, 1.7, -4.4, root);

    const witch = createWitchModel(textures);
    witch.group.position.set(-3.2, 0, -4.4);
    witch.group.rotation.y = 0.45;
    root.add(witch.group);
    const witchHit = makeHitProxy(2.4, 3.6, 2.4, -3.2, 1.8, -4.4, root);

    const earthPortal = createCuteFirePortal(root, 0, 5.0, -10.5, 1.45);
    const dust = addAmbientDust(root, 72, 0xffe082, 30, 14);

    return {
      id: 'DIM10_LAB',
      root,
      skyColor: 0x0b1530,
      fogColor: 0x101e45,
      fogNear: 24,
      fogFar: 82,
      hemiSky: 0x80f0ff,
      hemiGround: 0x1a1e3b,
      hemiIntensity: 1.65,
      keyColor: 0xfff5e0,
      keyIntensity: 2.1,
      keyPos: new THREE.Vector3(10, 20, 14),
      cameraPos: new THREE.Vector3(0, 6.2, 15.8),
      cameraLookAt: new THREE.Vector3(0, 2.9, -4.8),
      carSpawn: new THREE.Vector3(0, 0, 5.2),
      carSpawnYaw: Math.PI,
      carBaseScale: 0.94,
      arrows: [
        {
          id: 'dim10_lab_back_dim9',
          label: 'Gödel Horizon (Dim 9)',
          sublabel: 'Back to Astrid & Petrov',
          direction: 'left',
          targetScene: 'DIM9_THRESHOLD',
          anchor: new THREE.Vector3(-8.4, 2.0, 2.6),
          drivePath: [new THREE.Vector3(-4.5, 0, 3.6), new THREE.Vector3(-8.8, 0, 2.6)],
        },
        {
          id: 'dim10_to_crossroads',
          label: 'Hyperverse Crossroads',
          sublabel: 'Orrery · Daemons · Kerr Hole',
          direction: 'right',
          targetScene: 'DIM10_CROSSROADS',
          anchor: new THREE.Vector3(8.4, 2.0, 2.6),
          drivePath: [new THREE.Vector3(4.5, 0, 3.6), new THREE.Vector3(8.8, 0, 2.6)],
        },
        {
          id: 'dim10_lab_to_digital_earth',
          label: '200T Digital Earth!',
          sublabel: 'Return to Original Dimension',
          direction: 'up',
          targetScene: 'DIM10_DIGITAL_EARTH',
          anchor: new THREE.Vector3(0, 6.6, -9.8),
          drivePath: [new THREE.Vector3(0, 0, -4.0), new THREE.Vector3(0, 0, -9.6)],
        },
      ],
      hotspots: [
        {
          id: 'dim10_petrov',
          label: 'Dr. Petrov · Earth Is a Ship',
          anchor: new THREE.Vector3(3.2, 3.6, -4.4),
          hitObject: petrovHit,
          accent: '#69F0AE',
        },
        {
          id: 'dim10_witch',
          label: 'Astrid · Hyperverse Plan',
          anchor: new THREE.Vector3(-3.2, 3.8, -4.4),
          hitObject: witchHit,
          accent: '#FFE082',
        },
        {
          id: 'assemble_hyperverse',
          label: 'Assemble Hyperverse Core',
          anchor: new THREE.Vector3(0, 5.4, -5.8),
          hitObject: coreHit,
          accent: '#80F0FF',
          isCompleted: (p) => p.hyperverseAssembled,
        },
        ...shipDefs.map((s) => ({
          id: s.hotspotId,
          label: s.label,
          anchor: new THREE.Vector3(s.x, 3.25, s.z),
          hitObject: makeHitProxy(2.1, 2.6, 2.1, s.x, 1.8, s.z, root),
          accent: `#${s.hex.toString(16).padStart(6, '0')}`,
          isCompleted: (p: { chosenShip: string }) => p.chosenShip === s.id,
        })),
      ],
      update: (dt, elapsed, state) => {
        const ready = state.puzzle.hyperverseAssembled;
        coreSphere.rotation.y += dt * (ready ? 2.4 : 0.7);
        coreMat.emissiveIntensity = ready ? 1.55 : 0.65;
        ringT.rotation.x += dt * (ready ? 2.1 : 0.7);
        ringS.rotation.y += dt * (ready ? 1.8 : 0.5);
        ringL.rotation.z += dt * (ready ? 1.6 : 0.4);
        shipMeshes.forEach((s, idx) => {
          const picked = state.puzzle.chosenShip === s.id;
          s.mesh.rotation.y += dt * (picked ? 2.6 : 0.9);
          s.mesh.position.y = 2.0 + Math.sin(elapsed * 2.6 + idx) * (picked ? 0.24 : 0.1);
          s.mat.emissiveIntensity = picked ? 1.55 : 0.45;
        });
        petrov.waveArm.rotation.z = -0.35 + Math.sin(elapsed * 2.8) * 0.35;
        witch.update(dt, elapsed, 'idle', 1);
        earthPortal.group.visible = state.puzzle.neutrinoBurstDone;
        earthPortal.update(dt, state.puzzle.neutrinoBurstDone, elapsed);
        dust.rotation.y = elapsed * 0.03;
      },
      dispose: () => disposeGroup(root),
    };
  }

  // =========================================================================
  // DIM10_CROSSROADS: Galactic Junction linking all Dim 10 destinations
  // =========================================================================
  if (id === 'DIM10_CROSSROADS') {
    const root = new THREE.Group();
    addPanoramicBackdrop(root, textures, './assets/aistudio/dim10_orion_backdrop.jpg', {
      width: 126,
      height: 56,
      y: 22,
      z: -44,
      opacity: 0.78,
    });

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(110, 86),
      new THREE.MeshStandardMaterial({ color: 0x0d1736, roughness: 0.4, metalness: 0.55 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.35;
    root.add(floor);

    addColorfulRoadRibbon(root, 0, 12, 0, -16, { width: 5.4, roadHex: 0x162447, leftBandHex: 0x80f0ff, rightBandHex: 0xffe082, stripeHex: 0xffffff, glowHex: 0x80f0ff });
    addColorfulRoadRibbon(root, 0, 0, -12, -2, { width: 3.8, roadHex: 0x1d2948, leftBandHex: 0xffd54f, rightBandHex: 0x80f0ff, stripeHex: 0xffe082, glowHex: 0xffd54f });
    addColorfulRoadRibbon(root, 0, 0, 12, -2, { width: 3.8, roadHex: 0x261d40, leftBandHex: 0xff80ab, rightBandHex: 0x69f0ae, stripeHex: 0xff80ab, glowHex: 0xff80ab });
    addColorfulRoadRibbon(root, 0, -4, -9, -14, { width: 3.4, roadHex: 0x23172e, leftBandHex: 0xff7043, rightBandHex: 0xffd54f, stripeHex: 0xffab91, glowHex: 0xff7043 });
    addColorfulRoadRibbon(root, 0, -4, 9, -14, { width: 3.4, roadHex: 0x122645, leftBandHex: 0x80f0ff, rightBandHex: 0x69f0ae, stripeHex: 0x80f0ff, glowHex: 0x69f0ae });

    const spark = createSparklyPath(root, 0, 10, 0, -14, 3.6);
    const dust = addAmbientDust(root, 80, 0x80f0ff, 38, 16);

    return {
      id: 'DIM10_CROSSROADS',
      root,
      skyColor: 0x091129,
      fogColor: 0x121d47,
      fogNear: 28,
      fogFar: 92,
      hemiSky: 0x80f0ff,
      hemiGround: 0x1a153a,
      hemiIntensity: 1.7,
      keyColor: 0xfff5e0,
      keyIntensity: 2.1,
      keyPos: new THREE.Vector3(10, 24, 18),
      cameraPos: new THREE.Vector3(0, 9.2, 20.4),
      cameraLookAt: new THREE.Vector3(0, 2.2, -6.5),
      carSpawn: new THREE.Vector3(0, 0, 8.8),
      carSpawnYaw: Math.PI,
      carBaseScale: 0.94,
      arrows: [
        {
          id: 'd10_hub_to_lab',
          label: 'Hyperverse Lab',
          sublabel: 'Pick Ship & Assemble Core',
          direction: 'down',
          targetScene: 'DIM10_LAB',
          anchor: new THREE.Vector3(0, 1.1, 11.4),
          drivePath: [new THREE.Vector3(0, 0, 12.2)],
        },
        {
          id: 'd10_hub_to_orrery',
          label: 'Multi-Planet Orrery',
          sublabel: 'Orrery · Time · Substrate',
          direction: 'left',
          targetScene: 'DIM10_ORRERY_PLANETS',
          anchor: new THREE.Vector3(-10.2, 2.2, -1.5),
          drivePath: [new THREE.Vector3(-4.5, 0, 0), new THREE.Vector3(-10.8, 0, -1.8)],
        },
        {
          id: 'd10_hub_to_daemons',
          label: 'Daemon Court Plaza',
          sublabel: 'Logos · Dyson Vacuum',
          direction: 'right',
          targetScene: 'DIM10_DAEMON_COURT',
          anchor: new THREE.Vector3(10.2, 2.2, -1.5),
          drivePath: [new THREE.Vector3(4.5, 0, 0), new THREE.Vector3(10.8, 0, -1.8)],
        },
        {
          id: 'd10_hub_to_kerr',
          label: 'Kerr Black Hole',
          sublabel: 'Dyson Clean → Penrose Sling',
          direction: 'up-left',
          targetScene: 'DIM10_KERR_HORIZON',
          anchor: new THREE.Vector3(-7.6, 3.0, -11.5),
          drivePath: [new THREE.Vector3(-3.6, 0, -6.5), new THREE.Vector3(-7.8, 0, -12.0)],
        },
        {
          id: 'd10_hub_to_orion',
          label: 'Orion Neutrino Array',
          sublabel: '200 Trillion Simulations',
          direction: 'up-right',
          targetScene: 'DIM10_ORION_ARRAY',
          anchor: new THREE.Vector3(7.6, 3.0, -11.5),
          drivePath: [new THREE.Vector3(3.6, 0, -6.5), new THREE.Vector3(7.8, 0, -12.0)],
        },
        {
          id: 'dim10_to_digital_earth',
          label: '200T Digital Earth!',
          sublabel: 'Original Dimension Reborn',
          direction: 'up',
          targetScene: 'DIM10_DIGITAL_EARTH',
          anchor: new THREE.Vector3(0, 4.4, -14.8),
          drivePath: [new THREE.Vector3(0, 0, -14.8)],
        },
      ],
      hotspots: [],
      update: (dt, elapsed) => {
        spark.update(dt, elapsed);
        dust.rotation.y = elapsed * 0.03;
      },
      dispose: () => disposeGroup(root),
    };
  }

  // =========================================================================
  // DIM10_ORRERY_PLANETS: Multi-Planet Harmonic Orrery + Time & Substrate
  // =========================================================================
  if (id === 'DIM10_ORRERY_PLANETS') {
    const root = new THREE.Group();
    addPanoramicBackdrop(root, textures, './assets/aistudio/dim10_orion_backdrop.jpg', {
      width: 120,
      height: 54,
      y: 20,
      z: -42,
      opacity: 0.72,
    });

    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(20, 20, 0.5, 48),
      new THREE.MeshStandardMaterial({ color: 0x1a2642, roughness: 0.38, metalness: 0.6 }),
    );
    floor.position.y = -0.25;
    root.add(floor);

    // Grand multi-planet spinning brass orrery
    const orreryGroup = new THREE.Group();
    orreryGroup.position.set(0, 4.0, -5.8);
    root.add(orreryGroup);

    const sun = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 20, 16),
      new THREE.MeshStandardMaterial({ color: 0xffe082, emissive: 0xffb300, emissiveIntensity: 1.3 }),
    );
    orreryGroup.add(sun);

    const planets: Array<{ pivot: THREE.Group; speed: number }> = [];
    [
      { r: 2.3, size: 0.36, hex: 0x80f0ff, speed: 1.1 },
      { r: 3.4, size: 0.48, hex: 0x69f0ae, speed: 0.75 },
      { r: 4.5, size: 0.42, hex: 0xff80ab, speed: 0.52 },
    ].forEach((pl) => {
      const orbit = new THREE.Mesh(
        new THREE.TorusGeometry(pl.r, 0.045, 8, 48),
        new THREE.MeshStandardMaterial({ color: 0xffd54f, metalness: 0.85, roughness: 0.25 }),
      );
      orbit.rotation.x = Math.PI / 2;
      orreryGroup.add(orbit);

      const pivot = new THREE.Group();
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(pl.size, 14, 12),
        new THREE.MeshStandardMaterial({ color: pl.hex, emissive: pl.hex, emissiveIntensity: 0.5 }),
      );
      sphere.position.x = pl.r;
      pivot.add(sphere);
      orreryGroup.add(pivot);
      planets.push({ pivot, speed: pl.speed });
    });

    const pedOrrery = createPickupPedestal(root, textures, 0, -2.0, 0xffd54f, 1.0);
    const pedTime = createPickupPedestal(root, textures, -5.2, -1.6, 0xffe082, 1.0);
    const pedSub = createPickupPedestal(root, textures, 5.2, -1.6, 0x80f0ff, 1.0);

    const robot = createRobotEngineerModel();
    robot.group.position.set(-7.6, 0, -4.4);
    robot.group.rotation.y = 0.45;
    root.add(robot.group);

    const vamp = createVampireModel();
    vamp.group.position.set(7.6, 0, -4.4);
    vamp.group.rotation.y = -0.45;
    root.add(vamp.group);

    const dust = addAmbientDust(root, 64, 0xffe082, 30, 14);

    return {
      id: 'DIM10_ORRERY_PLANETS',
      root,
      skyColor: 0x0a1430,
      fogColor: 0x16244f,
      fogNear: 26,
      fogFar: 86,
      hemiSky: 0xffe0b2,
      hemiGround: 0x1a264f,
      hemiIntensity: 1.75,
      keyColor: 0xfff5e0,
      keyIntensity: 2.1,
      keyPos: new THREE.Vector3(10, 22, 16),
      cameraPos: new THREE.Vector3(0, 6.2, 15.8),
      cameraLookAt: new THREE.Vector3(0, 2.8, -4.2),
      carSpawn: new THREE.Vector3(0, 0, 5.6),
      carSpawnYaw: Math.PI,
      carBaseScale: 0.94,
      arrows: [
        {
          id: 'orrery_back_hub',
          label: 'Hyperverse Crossroads',
          sublabel: 'Back to Galactic Junction',
          direction: 'down',
          targetScene: 'DIM10_CROSSROADS',
          anchor: new THREE.Vector3(0, 1.1, 8.6),
          drivePath: [new THREE.Vector3(0, 0, 9.2)],
        },
      ],
      hotspots: [
        {
          id: 'collect_orrery',
          label: 'Collect Multi-Planet Orrery',
          anchor: new THREE.Vector3(0, 2.9, -2.0),
          hitObject: makeHitProxy(2.6, 3.0, 2.6, 0, 1.8, -2.0, root),
          accent: '#FFD54F',
          isCompleted: (p) => p.orreryCollected,
        },
        {
          id: 'collect_constant_time',
          label: 'Constant: Time',
          anchor: new THREE.Vector3(-5.2, 2.9, -1.6),
          hitObject: makeHitProxy(2.4, 3.0, 2.4, -5.2, 1.8, -1.6, root),
          accent: '#FFE082',
          isCompleted: (p) => p.constantTimeCollected,
        },
        {
          id: 'collect_constant_substrate',
          label: 'Constant: Substrate',
          anchor: new THREE.Vector3(5.2, 2.9, -1.6),
          hitObject: makeHitProxy(2.4, 3.0, 2.4, 5.2, 1.8, -1.6, root),
          accent: '#80F0FF',
          isCompleted: (p) => p.constantSubstrateCollected,
        },
      ],
      update: (dt, elapsed, state) => {
        planets.forEach((pl) => {
          pl.pivot.rotation.y += dt * pl.speed;
        });
        orreryGroup.rotation.z = Math.sin(elapsed * 0.4) * 0.08;
        pedOrrery.update(true, state.puzzle.orreryCollected, elapsed);
        pedTime.update(true, state.puzzle.constantTimeCollected, elapsed);
        pedSub.update(true, state.puzzle.constantSubstrateCollected, elapsed);
        robot.update(dt, elapsed);
        vamp.update(elapsed);
        dust.rotation.y = elapsed * 0.03;
      },
      dispose: () => disposeGroup(root),
    };
  }

  // =========================================================================
  // DIM10_DAEMON_COURT: Vampires, Zombies, Robots & Computer Daemons Plaza
  // =========================================================================
  if (id === 'DIM10_DAEMON_COURT') {
    const root = new THREE.Group();
    addPanoramicBackdrop(root, textures, './assets/aistudio/dim10_orion_backdrop.jpg', {
      width: 120,
      height: 54,
      y: 20,
      z: -42,
      opacity: 0.72,
    });

    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(22, 22, 0.5, 48),
      new THREE.MeshStandardMaterial({ color: 0x1d1638, roughness: 0.36, metalness: 0.58 }),
    );
    floor.position.y = -0.25;
    root.add(floor);

    const vamp = createVampireModel();
    vamp.group.position.set(-7.2, 0, -4.4);
    vamp.group.rotation.y = 0.42;
    root.add(vamp.group);

    const zombie = createZombieModel();
    zombie.group.position.set(-2.6, 0, -5.2);
    zombie.group.rotation.y = 0.16;
    root.add(zombie.group);

    const robot = createRobotEngineerModel();
    robot.group.position.set(2.6, 0, -5.2);
    robot.group.rotation.y = -0.16;
    root.add(robot.group);

    const daemon = createComputerDaemonModel();
    daemon.group.position.set(7.2, 0, -4.4);
    root.add(daemon.group);

    const pedLogos = createPickupPedestal(root, textures, -3.4, -0.8, 0xff80ab, 1.0);
    const pedDyson = createPickupPedestal(root, textures, 3.4, -0.8, 0x69f0ae, 1.0);

    const dust = addAmbientDust(root, 72, 0xff80ab, 32, 14);

    return {
      id: 'DIM10_DAEMON_COURT',
      root,
      skyColor: 0x140d2b,
      fogColor: 0x221647,
      fogNear: 26,
      fogFar: 86,
      hemiSky: 0xff80ab,
      hemiGround: 0x181330,
      hemiIntensity: 1.75,
      keyColor: 0xffeef8,
      keyIntensity: 2.1,
      keyPos: new THREE.Vector3(10, 22, 16),
      cameraPos: new THREE.Vector3(0, 6.0, 16.0),
      cameraLookAt: new THREE.Vector3(0, 2.4, -4.4),
      carSpawn: new THREE.Vector3(0, 0, 5.8),
      carSpawnYaw: Math.PI,
      carBaseScale: 0.94,
      arrows: [
        {
          id: 'daemon_back_hub',
          label: 'Hyperverse Crossroads',
          sublabel: 'Back to Galactic Junction',
          direction: 'down',
          targetScene: 'DIM10_CROSSROADS',
          anchor: new THREE.Vector3(0, 1.1, 8.8),
          drivePath: [new THREE.Vector3(0, 0, 9.4)],
        },
      ],
      hotspots: [
        {
          id: 'dim10_vampire',
          label: 'Vampire Storykeeper',
          anchor: new THREE.Vector3(-7.2, 3.3, -4.4),
          hitObject: makeHitProxy(2.2, 3.4, 2.2, -7.2, 1.7, -4.4, root),
          accent: '#EF9A9A',
        },
        {
          id: 'dim10_zombie',
          label: 'Zombie Archivist',
          anchor: new THREE.Vector3(-2.6, 3.3, -5.2),
          hitObject: makeHitProxy(2.2, 3.4, 2.2, -2.6, 1.7, -5.2, root),
          accent: '#AED581',
        },
        {
          id: 'dim10_robot',
          label: 'Unit-42 Robot Engineer',
          anchor: new THREE.Vector3(2.6, 3.6, -5.2),
          hitObject: makeHitProxy(2.2, 3.6, 2.2, 2.6, 1.8, -5.2, root),
          accent: '#80F0FF',
        },
        {
          id: 'dim10_daemon',
          label: 'Computer Daemon // PID-∞',
          anchor: new THREE.Vector3(7.2, 3.8, -4.4),
          hitObject: makeHitProxy(2.6, 3.8, 2.6, 7.2, 2.0, -4.4, root),
          accent: '#FF80AB',
        },
        {
          id: 'collect_constant_logos',
          label: 'Constant: Logos',
          anchor: new THREE.Vector3(-3.4, 2.8, -0.8),
          hitObject: makeHitProxy(2.4, 3.0, 2.4, -3.4, 1.8, -0.8, root),
          accent: '#FF80AB',
          isCompleted: (p) => p.constantLogosCollected,
        },
        {
          id: 'collect_dyson_vacuum',
          label: 'Dyson Hawking Vacuum',
          anchor: new THREE.Vector3(3.4, 2.8, -0.8),
          hitObject: makeHitProxy(2.4, 3.0, 2.4, 3.4, 1.8, -0.8, root),
          accent: '#69F0AE',
          isCompleted: (p) => p.dysonVacuumCollected,
        },
      ],
      update: (dt, elapsed, state) => {
        vamp.update(elapsed);
        zombie.update(elapsed);
        robot.update(dt, elapsed);
        daemon.update(dt, elapsed);
        pedLogos.update(true, state.puzzle.constantLogosCollected, elapsed);
        pedDyson.update(true, state.puzzle.dysonVacuumCollected, elapsed);
        dust.rotation.y = elapsed * 0.03;
      },
      dispose: () => disposeGroup(root),
    };
  }

  // =========================================================================
  // DIM10_KERR_HORIZON: Kerr Black Hole, Dyson Vacuum & Penrose Maneuver
  // =========================================================================
  if (id === 'DIM10_KERR_HORIZON') {
    const root = new THREE.Group();
    addPanoramicBackdrop(root, textures, './assets/aistudio/dim10_kerr_backdrop.jpg', {
      width: 126,
      height: 56,
      y: 20,
      z: -42,
      opacity: 0.98,
    });

    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(20, 20, 0.5, 48),
      new THREE.MeshStandardMaterial({ color: 0x161224, roughness: 0.45, metalness: 0.6 }),
    );
    floor.position.y = -0.25;
    root.add(floor);

    const blackHole = new THREE.Mesh(
      new THREE.SphereGeometry(2.8, 32, 24),
      new THREE.MeshBasicMaterial({ color: 0x020208 }),
    );
    blackHole.position.set(0, 5.2, -10.5);
    root.add(blackHole);

    const diskMat = new THREE.MeshStandardMaterial({
      color: 0xffb74d,
      emissive: 0xff7043,
      emissiveIntensity: 1.35,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    });
    const disk = new THREE.Mesh(new THREE.RingGeometry(3.2, 6.2, 64), diskMat);
    disk.position.copy(blackHole.position);
    disk.rotation.x = Math.PI * 0.38;
    root.add(disk);

    const ergoMat = new THREE.MeshBasicMaterial({
      color: 0x80f0ff,
      wireframe: true,
      transparent: true,
      opacity: 0.32,
    });
    const ergosphere = new THREE.Mesh(new THREE.SphereGeometry(4.1, 20, 14), ergoMat);
    ergosphere.position.copy(blackHole.position);
    root.add(ergosphere);

    // Drifting Hawking radiation particles (vanish once Dyson Vacuum clears them!)
    const hawkingDust = addAmbientDust(root, 90, 0xffab91, 20, 10);
    const dust = addAmbientDust(root, 50, 0x80f0ff, 34, 15);

    return {
      id: 'DIM10_KERR_HORIZON',
      root,
      skyColor: 0x070614,
      fogColor: 0x160f2c,
      fogNear: 28,
      fogFar: 88,
      hemiSky: 0xffb74d,
      hemiGround: 0x140f26,
      hemiIntensity: 1.65,
      keyColor: 0xffe0b2,
      keyIntensity: 2.1,
      keyPos: new THREE.Vector3(10, 22, 16),
      cameraPos: new THREE.Vector3(0, 6.2, 16.4),
      cameraLookAt: new THREE.Vector3(0, 3.8, -8.5),
      carSpawn: new THREE.Vector3(0, 0, 6.0),
      carSpawnYaw: Math.PI,
      carBaseScale: 0.94,
      arrows: [
        {
          id: 'kerr_back_hub',
          label: 'Hyperverse Crossroads',
          sublabel: 'Back to Galactic Junction',
          direction: 'down',
          targetScene: 'DIM10_CROSSROADS',
          anchor: new THREE.Vector3(0, 1.1, 8.8),
          drivePath: [new THREE.Vector3(0, 0, 9.4)],
        },
        {
          id: 'kerr_to_orion',
          label: 'Orion Neutrino Array →',
          sublabel: 'Accelerate Past Lightspeed',
          direction: 'up-right',
          targetScene: 'DIM10_ORION_ARRAY',
          anchor: new THREE.Vector3(8.2, 3.2, -5.2),
          drivePath: [new THREE.Vector3(5.0, 0, -2.0), new THREE.Vector3(8.6, 0, -5.6)],
        },
      ],
      hotspots: [
        {
          id: 'vacuum_hawking_radiation',
          label: 'Clean Hawking Radiation (Dyson)',
          anchor: new THREE.Vector3(-4.8, 3.8, -4.8),
          hitObject: makeHitProxy(3.6, 3.8, 3.6, -4.8, 3.0, -4.8, root),
          accent: '#69F0AE',
          isCompleted: (p) => p.hawkingVacuumed,
        },
        {
          id: 'penrose_maneuver',
          label: 'Execute Penrose Maneuver → FTL Neutrino',
          anchor: new THREE.Vector3(0, 6.2, -9.2),
          hitObject: makeHitProxy(5.8, 5.8, 4.0, 0, 5.0, -9.5, root),
          accent: '#FFE082',
          isCompleted: (p) => p.penroseLaunched,
        },
      ],
      update: (dt, elapsed, state) => {
        disk.rotation.z += dt * (state.puzzle.penroseLaunched ? 2.8 : 0.9);
        ergosphere.rotation.y += dt * 0.5;
        ergosphere.rotation.x = Math.sin(elapsed * 0.6) * 0.15;
        hawkingDust.visible = !state.puzzle.hawkingVacuumed;
        hawkingDust.rotation.y = elapsed * 0.45;
        dust.rotation.y = elapsed * 0.03;
      },
      dispose: () => disposeGroup(root),
    };
  }

  // =========================================================================
  // DIM10_ORION_ARRAY: Orion Neutrino Detector (200 Trillion Dimensions!)
  // =========================================================================
  if (id === 'DIM10_ORION_ARRAY') {
    const root = new THREE.Group();
    addPanoramicBackdrop(root, textures, './assets/aistudio/dim10_orion_backdrop.jpg', {
      width: 126,
      height: 56,
      y: 22,
      z: -42,
      opacity: 0.98,
    });

    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(20, 20, 0.5, 48),
      new THREE.MeshStandardMaterial({ color: 0x0f2447, roughness: 0.28, metalness: 0.68 }),
    );
    floor.position.y = -0.25;
    root.add(floor);

    const detectorMat = new THREE.MeshStandardMaterial({
      color: 0x80f0ff,
      emissive: 0x00b0ff,
      emissiveIntensity: 0.85,
      wireframe: true,
    });
    const detectorShell = new THREE.Mesh(new THREE.IcosahedronGeometry(4.2, 2), detectorMat);
    detectorShell.position.set(0, 5.2, -9.2);
    root.add(detectorShell);

    const innerCoreMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x69f0ae,
      emissiveIntensity: 1.1,
      roughness: 0.1,
    });
    const innerCore = new THREE.Mesh(new THREE.SphereGeometry(1.65, 24, 18), innerCoreMat);
    innerCore.position.copy(detectorShell.position);
    root.add(innerCore);

    const earthGate = createCuteFirePortal(root, 0, 5.2, -13.6, 1.5);
    const dust = addAmbientDust(root, 96, 0x80f0ff, 34, 16);

    return {
      id: 'DIM10_ORION_ARRAY',
      root,
      skyColor: 0x061430,
      fogColor: 0x0e2859,
      fogNear: 28,
      fogFar: 90,
      hemiSky: 0x80f0ff,
      hemiGround: 0x0d2144,
      hemiIntensity: 1.75,
      keyColor: 0xe0f7fa,
      keyIntensity: 2.15,
      keyPos: new THREE.Vector3(10, 24, 16),
      cameraPos: new THREE.Vector3(0, 6.2, 16.0),
      cameraLookAt: new THREE.Vector3(0, 3.8, -8.5),
      carSpawn: new THREE.Vector3(0, 0, 5.8),
      carSpawnYaw: Math.PI,
      carBaseScale: 0.94,
      arrows: [
        {
          id: 'orion_back_hub',
          label: 'Hyperverse Crossroads',
          sublabel: 'Back to Galactic Junction',
          direction: 'down',
          targetScene: 'DIM10_CROSSROADS',
          anchor: new THREE.Vector3(0, 1.1, 8.8),
          drivePath: [new THREE.Vector3(0, 0, 9.4)],
        },
        {
          id: 'orion_to_digital_earth',
          label: 'Enter 200T Digital Earth!',
          sublabel: 'Original Dimension Reborn',
          direction: 'up',
          targetScene: 'DIM10_DIGITAL_EARTH',
          anchor: new THREE.Vector3(0, 6.6, -12.6),
          drivePath: [new THREE.Vector3(0, 0, -5.0), new THREE.Vector3(0, 0, -12.4)],
        },
      ],
      hotspots: [
        {
          id: 'trigger_orion_neutrino',
          label: 'Trigger 200 Trillion-Dim Neutrino Burst',
          anchor: new THREE.Vector3(0, 6.0, -8.2),
          hitObject: makeHitProxy(6.2, 6.2, 5.0, 0, 5.2, -9.2, root),
          accent: '#69F0AE',
          isCompleted: (p) => p.neutrinoBurstDone,
        },
      ],
      update: (dt, elapsed, state) => {
        const done = state.puzzle.neutrinoBurstDone;
        detectorShell.rotation.y += dt * (done ? 1.8 : 0.45);
        detectorShell.rotation.x += dt * (done ? 0.9 : 0.22);
        innerCore.scale.setScalar(done ? 1.18 + Math.sin(elapsed * 7) * 0.16 : 0.95 + Math.sin(elapsed * 2.5) * 0.06);
        innerCoreMat.emissiveIntensity = done ? 2.1 : 0.95;
        earthGate.group.visible = done;
        earthGate.update(dt, done, elapsed);
        dust.rotation.y = elapsed * (done ? 0.14 : 0.03);
      },
      dispose: () => disposeGroup(root),
    };
  }

  // =========================================================================
  // DIM10_DIGITAL_EARTH: Original Dimension Reborn (200T Digital Residents!)
  // =========================================================================
  if (id === 'DIM10_DIGITAL_EARTH') {
    const root = new THREE.Group();
    addPanoramicBackdrop(root, textures, './assets/aistudio/dim10_earth_reborn.jpg', {
      width: 126,
      height: 56,
      y: 22,
      z: -42,
      opacity: 0.99,
    });

    const lawn = new THREE.Mesh(
      new THREE.CylinderGeometry(28, 28, 0.5, 48),
      new THREE.MeshStandardMaterial({
        map: textures.grassMap,
        color: 0x7bd98c,
        roughness: 0.85,
      }),
    );
    lawn.position.y = -0.25;
    lawn.receiveShadow = true;
    root.add(lawn);

    const tardigrade = buildConcreteTardigrade(textures, { withSteam: true, scale: 0.92 });
    tardigrade.group.position.set(0, 0, -10.2);
    root.add(tardigrade.group);
    const steam = createSteamSystem(
      root,
      textures.steamTex,
      [
        { origin: new THREE.Vector3(-4.6, 3.6, -9.2), dir: new THREE.Vector3(-0.7, 0.8, 0.1), spread: 0.6 },
        { origin: new THREE.Vector3(4.6, 3.6, -9.2), dir: new THREE.Vector3(0.7, 0.8, 0.1), spread: 0.6 },
      ],
      8,
      0xe8f6ff,
    );

    // Glowing floating digital resident lanterns representing 200 trillion peaceful citizens
    const lanternColors = [0xffe082, 0x80f0ff, 0xff80ab, 0x69f0ae, 0xffffff];
    const lanterns: THREE.Mesh[] = [];
    for (let i = 0; i < 36; i++) {
      const ang = (i / 36) * Math.PI * 2;
      const rad = 8 + (i % 4) * 3.2;
      const lantern = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.32, 0),
        new THREE.MeshBasicMaterial({ color: lanternColors[i % lanternColors.length] }),
      );
      lantern.position.set(Math.cos(ang) * rad, 3.2 + (i % 5) * 1.6, -4 + Math.sin(ang) * rad * 0.55);
      root.add(lantern);
      lanterns.push(lantern);
    }

    const petrov = createScientistModel(textures);
    petrov.group.position.set(3.2, 0, -2.6);
    petrov.group.rotation.y = -0.35;
    root.add(petrov.group);

    const witch = createWitchModel(textures);
    witch.group.position.set(-3.2, 0, -2.6);
    witch.group.rotation.y = 0.35;
    root.add(witch.group);

    const sparkles = createSparklyPath(root, 0, 8.2, 0, -5.0, 3.6);
    const dust = addAmbientDust(root, 110, 0xffe082, 38, 18);

    return {
      id: 'DIM10_DIGITAL_EARTH',
      root,
      skyColor: 0x6ec3f5,
      fogColor: 0x9bd7f7,
      fogNear: 30,
      fogFar: 94,
      hemiSky: 0xffffff,
      hemiGround: 0x5aa369,
      hemiIntensity: 1.85,
      keyColor: 0xfff8e1,
      keyIntensity: 2.2,
      keyPos: new THREE.Vector3(14, 24, 18),
      cameraPos: new THREE.Vector3(0, 6.2, 16.0),
      cameraLookAt: new THREE.Vector3(0, 3.2, -7.2),
      carSpawn: new THREE.Vector3(0, 0, 5.2),
      carSpawnYaw: Math.PI,
      carBaseScale: 0.96,
      arrows: [
        {
          id: 'earth_back_dim10_lab',
          label: 'Hyperverse Lab (Dim 10)',
          sublabel: 'Back to Ship & Core Bay',
          direction: 'left',
          targetScene: 'DIM10_LAB',
          anchor: new THREE.Vector3(-8.4, 2.0, 2.2),
          drivePath: [new THREE.Vector3(-4.5, 0, 3.2), new THREE.Vector3(-8.8, 0, 2.2)],
        },
        {
          id: 'earth_to_dim1_origin',
          label: 'Original ZPE Courtyard (Dim 1)',
          sublabel: 'Where Sparky’s Story Began',
          direction: 'right',
          targetScene: 'ZPE_EXTERIOR',
          anchor: new THREE.Vector3(8.4, 2.0, 2.2),
          drivePath: [new THREE.Vector3(4.5, 0, 3.2), new THREE.Vector3(8.8, 0, 2.2)],
        },
      ],
      hotspots: [
        {
          id: 'dim10_earth_petrov',
          label: 'Dr. Petrov · 200T Residents!',
          anchor: new THREE.Vector3(3.2, 3.6, -2.6),
          hitObject: makeHitProxy(2.2, 3.4, 2.2, 3.2, 1.7, -2.6, root),
          accent: '#69F0AE',
        },
        {
          id: 'dim10_earth_witch',
          label: 'Astrid · Eternal Hyperverse',
          anchor: new THREE.Vector3(-3.2, 3.8, -2.6),
          hitObject: makeHitProxy(2.4, 3.6, 2.4, -3.2, 1.8, -2.6, root),
          accent: '#FFE082',
        },
      ],
      update: (dt, elapsed) => {
        steam.update(dt, 0.35);
        petrov.waveArm.rotation.z = -0.35 + Math.sin(elapsed * 3.2) * 0.4;
        witch.update(dt, elapsed, 'idle', 1);
        lanterns.forEach((l, i) => {
          l.rotation.y += dt * 1.1;
          l.position.y = 3.2 + (i % 5) * 1.6 + Math.sin(elapsed * 1.8 + i * 0.7) * 0.55;
        });
        sparkles.update(dt, elapsed);
        dust.rotation.y = elapsed * 0.03;
      },
      dispose: () => {
        steam.dispose();
        disposeGroup(root);
      },
    };
  }

  return null;
}
