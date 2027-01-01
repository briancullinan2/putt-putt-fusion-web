import * as THREE from 'three';
import {
  createScientistModel,
  createWitchModel,
  type ScientistRig,
} from './characters';
import {
  buildConcreteTardigrade,
  disposeGroup,
  makeHitProxy,
  type BuiltScene,
} from './scenes';
import {
  addAmbientDust,
  addFloorConduit,
  addSciFiConsolePillar,
  createCuteFirePortal,
  createDetailedLever,
  createPickupPedestal,
} from './scenery';
import type { TextureBundle } from './textures';

/** Helper: Capt. Weir with scar & glowing empty eye sockets aboard cute Event Horizon */
function createScarredCaptain(textures: TextureBundle) {
  const g = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: 0x263238, roughness: 0.45, metalness: 0.35 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd7b89c, roughness: 0.65 });
  const scarMat = new THREE.MeshBasicMaterial({ color: 0xff5252 });
  const voidEyeMat = new THREE.MeshBasicMaterial({ color: 0x090b10 });

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.5),
    new THREE.MeshBasicMaterial({ map: textures.shadowTex, transparent: true, opacity: 0.45, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  g.add(shadow);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 1.85, 14), coatMat);
  torso.position.y = 1.05;
  g.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 14), skinMat);
  head.position.y = 2.3;
  g.add(head);

  // Cute friendly smile + scarred missing eye sockets (lighthearted Event Horizon nod!)
  [-0.12, 0.12].forEach((ex) => {
    const socket = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), voidEyeMat);
    socket.position.set(ex, 2.34, 0.3);
    g.add(socket);
  });
  const scar = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.38, 0.05), scarMat);
  scar.position.set(0.14, 2.28, 0.32);
  scar.rotation.z = 0.45;
  g.add(scar);
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 6, 12, Math.PI), scarMat);
  smile.position.set(0, 2.18, 0.31);
  smile.rotation.z = Math.PI;
  g.add(smile);

  return g;
}

/** Helper: Zeta Grey Alien Archivist */
function createGreyAlien(textures: TextureBundle) {
  const g = new THREE.Group();
  const greyMat = new THREE.MeshStandardMaterial({ color: 0xb0bec5, roughness: 0.38, metalness: 0.15 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0b0e14, roughness: 0.08, metalness: 0.7 });

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.3, 1.3),
    new THREE.MeshBasicMaterial({ map: textures.shadowTex, transparent: true, opacity: 0.4, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  g.add(shadow);

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 1.45, 12), greyMat);
  body.position.y = 0.8;
  g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 14), greyMat);
  head.scale.set(1.0, 1.25, 0.92);
  head.position.y = 1.9;
  g.add(head);

  [-0.17, 0.17].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), eyeMat);
    eye.scale.set(1.15, 0.75, 0.5);
    eye.rotation.z = ex > 0 ? 0.35 : -0.35;
    eye.position.set(ex, 1.92, 0.33);
    g.add(eye);
  });

  return g;
}

/** Helper: Gothic Aristocratic Vampire for Epoch 1680 */
function createVampireModel(textures: TextureBundle) {
  const g = new THREE.Group();
  const capeMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.55 });
  const suitMat = new THREE.MeshStandardMaterial({ color: 0x181820, roughness: 0.5 });
  const paleMat = new THREE.MeshStandardMaterial({ color: 0xf3eaf4, roughness: 0.6 });

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.5),
    new THREE.MeshBasicMaterial({ map: textures.shadowTex, transparent: true, opacity: 0.45, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  g.add(shadow);

  const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.8, 2.0, 14), capeMat);
  cloak.position.y = 1.0;
  g.add(cloak);
  const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 1.1, 12), suitMat);
  vest.position.set(0, 1.35, 0.15);
  g.add(vest);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 14), paleMat);
  head.position.y = 2.24;
  g.add(head);
  [-0.08, 0.08].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff5252 }));
    eye.position.set(ex, 2.28, 0.28);
    g.add(eye);
  });
  return g;
}

/** Helper: Chrome Android Chef for Epoch 3099 Ramen City */
function createAndroidChef(textures: TextureBundle) {
  const g = new THREE.Group();
  const chromeMat = new THREE.MeshPhysicalMaterial({ color: 0xdbe9f4, metalness: 0.88, roughness: 0.15, clearcoat: 0.8 });
  const neonMat = new THREE.MeshBasicMaterial({ color: 0x40c4ff });

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.5),
    new THREE.MeshBasicMaterial({ map: textures.shadowTex, transparent: true, opacity: 0.45, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  g.add(shadow);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.4, 0.52), chromeMat);
  torso.position.y = 1.1;
  g.add(torso);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 0.52), chromeMat);
  head.position.y = 2.2;
  g.add(head);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.12), neonMat);
  visor.position.set(0, 2.22, 0.26);
  g.add(visor);
  return g;
}

/**
 * Builds Dimension 5 (Cute Event Horizon + Restored Tardigrade Lab) & Dimension 6 (Zero-Point Time Machine across shifting epochs).
 */
export function buildDim5And6Scene(id: string, textures: TextureBundle): BuiltScene | null {
  // =========================================================================
  // DIM5_LAB: Concrete Tardigrade Lab Restored beside Cute Portal of Fire!
  // =========================================================================
  if (id === 'DIM5_LAB') {
    const root = new THREE.Group();
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(42, 34),
      new THREE.MeshStandardMaterial({ map: textures.labFloorMap, color: 0x3b2a34, roughness: 0.42, metalness: 0.35 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    root.add(floor);

    // Concrete Tardigrade miniature sanctuary shell arching overhead + mural backdrop
    const tardigrade = buildConcreteTardigrade(textures, { withSteam: true });
    tardigrade.group.position.set(0, 0, -13.5);
    tardigrade.group.scale.setScalar(0.88);
    root.add(tardigrade.group);

    const portalArt = textures.loadArtTexture('./assets/aistudio/angel_transformer_portal.jpg');
    const wallScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(11.5, 6.2),
      new THREE.MeshBasicMaterial({ map: portalArt }),
    );
    wallScreen.position.set(-8.6, 4.4, -8.8);
    wallScreen.rotation.y = 0.42;
    root.add(wallScreen);

    // Restored Zero-Point Reactor + Cute Fire Portal in the center!
    const cutePortal = createCuteFirePortal(root, 0, 3.6, -5.0, 1.18);

    const petrov: ScientistRig = createScientistModel(textures);
    petrov.group.position.set(5.4, 0, -2.2);
    petrov.group.rotation.y = -0.58;
    root.add(petrov.group);
    const petrovHit = makeHitProxy(2.2, 3.4, 2.2, 5.4, 1.7, -2.2, root);
    const portalHit = makeHitProxy(4.6, 5.0, 2.4, 0, 3.6, -5.0, root);

    addSciFiConsolePillar(root, textures, -7.2, -3.6, 0.4, 0xff8a65);
    addSciFiConsolePillar(root, textures, 7.2, -3.6, -0.4, 0x80f0ff);
    addFloorConduit(root, -7.0, -3.6, 0, -5.0, 0xff7043);
    addFloorConduit(root, 7.0, -3.6, 0, -5.0, 0xb2ff59);
    addAmbientDust(root, 48, 0xffab91, 24, 9);

    return {
      id: 'DIM5_LAB',
      root,
      skyColor: 0x26171d,
      fogColor: 0x2a1b22,
      fogNear: 20,
      fogFar: 52,
      hemiSky: 0xffab91,
      hemiGround: 0x261c24,
      hemiIntensity: 1.35,
      keyColor: 0xffe0c2,
      keyIntensity: 1.8,
      keyPos: new THREE.Vector3(6, 14, 10),
      cameraPos: new THREE.Vector3(0, 6.0, 17.6),
      cameraLookAt: new THREE.Vector3(0, 2.2, -4.4),
      carSpawn: new THREE.Vector3(-2.4, 0, 3.2),
      carSpawnYaw: 2.35,
      carBaseScale: 0.94,
      arrows: [
        {
          id: 'dim5_to_event_horizon',
          label: 'USS Event Horizon',
          sublabel: 'Dark Energy Refill & Captain',
          direction: 'left',
          targetScene: 'EVENT_HORIZON_SHIP',
          anchor: new THREE.Vector3(-9.5, 1.8, -1.6),
          drivePath: [new THREE.Vector3(-5.0, 0, 1.0), new THREE.Vector3(-9.5, 0, -2.0)],
        },
        {
          id: 'dim5_to_greys',
          label: 'Zeta Greys Saucer',
          sublabel: 'Harvest Pure Quantum Foam',
          direction: 'right',
          targetScene: 'GREYS_OBSERVATORY',
          anchor: new THREE.Vector3(9.5, 1.8, -1.6),
          drivePath: [new THREE.Vector3(5.0, 0, 1.0), new THREE.Vector3(9.5, 0, -2.0)],
        },
        {
          id: 'dim5_to_spaghetti',
          label: 'Spaghettification Funnel',
          sublabel: 'Return Home to Time Machine',
          direction: 'up',
          targetScene: 'SPAGHETTI_VORTEX',
          anchor: new THREE.Vector3(0, 6.5, -5.2),
          drivePath: [new THREE.Vector3(0, 0, -1.5), new THREE.Vector3(0, 0, -5.0)],
        },
      ],
      hotspots: [
        {
          id: 'dim5_petrov',
          label: 'Dr. Marina Petrov',
          anchor: new THREE.Vector3(5.4, 3.6, -2.2),
          hitObject: petrovHit,
          accent: '#69F0AE',
        },
        {
          id: 'dim5_fire_portal',
          label: 'Cute Fire Portal Core',
          anchor: new THREE.Vector3(0, 6.0, -5.0),
          hitObject: portalHit,
          accent: '#FF8A65',
          isCompleted: (p) => p.eventHorizonFixed && p.greysFoamCollected,
        },
      ],
      update: (dt, elapsed) => {
        petrov.waveArm.rotation.z = -2.35 + Math.sin(elapsed * 3.4) * 0.25;
        cutePortal.update(dt, true, elapsed);
        tardigrade.steam?.update(dt, 1);
      },
      dispose: () => {
        tardigrade.dispose();
        disposeGroup(root);
      },
    };
  }

  // =========================================================================
  // EVENT_HORIZON_SHIP: USS Event Horizon (Cute Edition)
  // =========================================================================
  if (id === 'EVENT_HORIZON_SHIP') {
    const root = new THREE.Group();
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(38, 30),
      new THREE.MeshStandardMaterial({ map: textures.brushedMetalTex, color: 0x3b2832, roughness: 0.3, metalness: 0.72 }),
    );
    floor.rotation.x = -Math.PI / 2;
    root.add(floor);

    // Spinning Gravity Drive Spheres (friendly cozy glow!)
    const gGroup = new THREE.Group();
    gGroup.position.set(0, 4.2, -6.4);
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(1.4, 24, 18),
      new THREE.MeshStandardMaterial({ color: 0xff8a65, emissive: 0xff5722, emissiveIntensity: 0.9, metalness: 0.6 }),
    );
    gGroup.add(core);
    const gRing1 = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.14, 10, 32), new THREE.MeshStandardMaterial({ color: 0xffd54f, metalness: 0.85 }));
    const gRing2 = new THREE.Mesh(new THREE.TorusGeometry(3.0, 0.12, 10, 32), new THREE.MeshStandardMaterial({ color: 0x80f0ff, metalness: 0.85 }));
    gGroup.add(gRing1, gRing2);
    root.add(gGroup);

    const captain = createScarredCaptain(textures);
    captain.position.set(-4.8, 0, -3.2);
    captain.rotation.y = 0.45;
    root.add(captain);
    const capHit = makeHitProxy(2.2, 3.4, 2.2, -4.8, 1.7, -3.2, root);

    const gLever = createDetailedLever(root, textures, 0, -2.8, { accentHex: 0xff8a65, scale: 1.05 });
    const leverHit = makeHitProxy(2.2, 3.4, 2.2, 0, 1.8, -2.8, root);

    const ped = createPickupPedestal(root, textures, 5.2, -3.2, 0xff8a65, 1.2);
    const vial = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 1.35, 14),
      new THREE.MeshStandardMaterial({ color: 0xff8a65, emissive: 0xff5722, emissiveIntensity: 1.15 }),
    );
    vial.position.set(5.2, 2.35, -3.2);
    root.add(vial);
    const pickHit = makeHitProxy(2.6, 3.4, 2.6, 5.2, 2.2, -3.2, root);

    addAmbientDust(root, 44, 0xff8a65, 22, 8);

    return {
      id: 'EVENT_HORIZON_SHIP',
      root,
      skyColor: 0x1b0e14,
      fogColor: 0x241219,
      fogNear: 18,
      fogFar: 46,
      hemiSky: 0xffab91,
      hemiGround: 0x1a0c12,
      hemiIntensity: 1.35,
      keyColor: 0xffd180,
      keyIntensity: 1.9,
      keyPos: new THREE.Vector3(6, 12, 10),
      cameraPos: new THREE.Vector3(0, 5.2, 12.6),
      cameraLookAt: new THREE.Vector3(0, 2.6, -4.5),
      carSpawn: new THREE.Vector3(0, 0, 4.4),
      carSpawnYaw: Math.PI,
      carBaseScale: 0.96,
      arrows: [
        {
          id: 'eh_back',
          label: 'Dim 5 Tardigrade Lab',
          direction: 'down',
          targetScene: 'DIM5_LAB',
          anchor: new THREE.Vector3(2.2, 0.9, 6.8),
          drivePath: [new THREE.Vector3(1.2, 0, 7.2)],
        },
      ],
      hotspots: [
        {
          id: 'captain_event',
          label: 'Capt. Weir (Missing Eyes)',
          anchor: new THREE.Vector3(-4.8, 3.4, -3.2),
          hitObject: capHit,
          accent: '#FF8A65',
        },
        {
          id: 'gravity_lever',
          label: 'Spin Cute Gravity Drive',
          anchor: new THREE.Vector3(0, 3.6, -2.8),
          hitObject: leverHit,
          accent: '#FFD54F',
          isCompleted: (p) => p.eventHorizonFixed,
        },
        {
          id: 'dark_energy_refill_pickup',
          label: 'Take Dark Energy Refill',
          anchor: new THREE.Vector3(5.2, 3.8, -3.2),
          hitObject: pickHit,
          accent: '#FF8A65',
          isVisible: (_p, c) => !c.has('DARK_ENERGY_REFILL'),
          isLocked: (p) => !p.eventHorizonFixed,
        },
      ],
      update: (dt, elapsed, state) => {
        const fixed = state.puzzle.eventHorizonFixed;
        const hasItem = state.collected.has('DARK_ENERGY_REFILL');
        const spin = fixed ? 3.2 : 0.7;
        gRing1.rotation.x += dt * spin;
        gRing1.rotation.y += dt * (spin * 0.7);
        gRing2.rotation.z -= dt * (spin * 1.2);
        gLever.update(dt, fixed, !fixed, elapsed);
        ped.update(fixed, hasItem, elapsed);
        vial.visible = !hasItem;
        vial.rotation.y += dt * (fixed ? 3.0 : 0.5);
      },
      dispose: () => disposeGroup(root),
    };
  }

  // =========================================================================
  // GREYS_OBSERVATORY: Zeta Greys Saucer Quantum Foam Bay
  // =========================================================================
  if (id === 'GREYS_OBSERVATORY') {
    const root = new THREE.Group();
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(18, 18, 0.4, 36),
      new THREE.MeshStandardMaterial({ map: textures.circuitMetalMap, color: 0x37474f, roughness: 0.28, metalness: 0.7 }),
    );
    floor.position.y = -0.2;
    root.add(floor);

    // Saucer dome ceiling ring + star mural
    const vortexTex = textures.loadArtTexture('./assets/aistudio/witch_entrance_vortex.jpg');
    const starDome = new THREE.Mesh(new THREE.PlaneGeometry(34, 15), new THREE.MeshBasicMaterial({ map: vortexTex }));
    starDome.position.set(0, 7.2, -10.5);
    root.add(starDome);

    const greyL = createGreyAlien(textures);
    greyL.position.set(-4.6, 0, -3.4);
    greyL.rotation.y = 0.4;
    root.add(greyL);
    const greyR = createGreyAlien(textures);
    greyR.position.set(0.2, 0, -5.2);
    root.add(greyR);
    const greyHit = makeHitProxy(2.4, 3.2, 2.4, -4.6, 1.5, -3.4, root);

    // Anti-gravity Planck foam basin
    const basin = new THREE.Mesh(
      new THREE.TorusGeometry(1.5, 0.22, 12, 28),
      new THREE.MeshStandardMaterial({ color: 0xb2ff59, emissive: 0x76ff03, emissiveIntensity: 0.6 }),
    );
    basin.rotation.x = Math.PI / 2;
    basin.position.set(0, 1.3, -3.0);
    root.add(basin);
    const tuneHit = makeHitProxy(3.2, 2.6, 3.2, 0, 1.5, -3.0, root);

    const ped = createPickupPedestal(root, textures, 5.2, -3.0, 0xb2ff59, 1.2);
    const foamOrb = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.65, 0),
      new THREE.MeshStandardMaterial({ color: 0xb2ff59, emissive: 0x64dd17, emissiveIntensity: 1.1 }),
    );
    foamOrb.position.set(5.2, 2.4, -3.0);
    root.add(foamOrb);
    const pickHit = makeHitProxy(2.6, 3.4, 2.6, 5.2, 2.1, -3.0, root);

    addAmbientDust(root, 50, 0xb2ff59, 24, 9);

    return {
      id: 'GREYS_OBSERVATORY',
      root,
      skyColor: 0x0e1d1e,
      fogColor: 0x132627,
      fogNear: 18,
      fogFar: 48,
      hemiSky: 0xb2ff59,
      hemiGround: 0x162426,
      hemiIntensity: 1.4,
      keyColor: 0xe6ffe0,
      keyIntensity: 1.9,
      keyPos: new THREE.Vector3(6, 12, 10),
      cameraPos: new THREE.Vector3(0, 5.4, 13.0),
      cameraLookAt: new THREE.Vector3(0, 2.4, -4.5),
      carSpawn: new THREE.Vector3(-0.6, 0, 4.4),
      carSpawnYaw: Math.PI,
      carBaseScale: 0.96,
      arrows: [
        {
          id: 'greys_back',
          label: 'Dim 5 Tardigrade Lab',
          direction: 'down',
          targetScene: 'DIM5_LAB',
          anchor: new THREE.Vector3(2.2, 0.9, 6.8),
          drivePath: [new THREE.Vector3(1.2, 0, 7.2)],
        },
      ],
      hotspots: [
        {
          id: 'grey_archivist',
          label: 'Zeta Grey Archivist',
          anchor: new THREE.Vector3(-4.6, 3.0, -3.4),
          hitObject: greyHit,
          accent: '#B2FF59',
        },
        {
          id: 'planck_basin',
          label: 'Harmonize Planck Basin',
          anchor: new THREE.Vector3(0, 2.9, -3.0),
          hitObject: tuneHit,
          accent: '#76FF03',
          isCompleted: (p) => p.greysFoamCollected,
        },
        {
          id: 'quantum_foam_pickup',
          label: 'Take Pure Quantum Foam',
          anchor: new THREE.Vector3(5.2, 3.8, -3.0),
          hitObject: pickHit,
          accent: '#B2FF59',
          isVisible: (_p, c) => !c.has('QUANTUM_FOAM_CORE'),
          isLocked: (p) => !p.greysFoamCollected,
        },
      ],
      update: (dt, elapsed, state) => {
        const ready = state.puzzle.greysFoamCollected;
        const hasFoam = state.collected.has('QUANTUM_FOAM_CORE');
        greyL.position.y = Math.sin(elapsed * 1.9) * 0.14;
        greyR.position.y = Math.cos(elapsed * 2.1) * 0.14;
        basin.rotation.z += dt * (ready ? 3.2 : 0.6);
        ped.update(ready, hasFoam, elapsed);
        foamOrb.visible = !hasFoam;
        foamOrb.rotation.y += dt * (ready ? 3.2 : 0.5);
      },
      dispose: () => disposeGroup(root),
    };
  }

  // =========================================================================
  // SPAGHETTI_VORTEX: Witch Spaghettifies Sparky Home to Epoch Time Machine!
  // =========================================================================
  if (id === 'SPAGHETTI_VORTEX') {
    const root = new THREE.Group();
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(18, 36),
      new THREE.MeshStandardMaterial({ map: textures.labFloorMap, color: 0x3b235a, roughness: 0.4 }),
    );
    floor.rotation.x = -Math.PI / 2;
    root.add(floor);

    const funnelRings: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(4.2 - i * 0.52, 0.12, 10, 32),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xb388ff : 0x64ffda }),
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(0, 0.6 + i * 1.1, -6.5);
      root.add(ring);
      funnelRings.push(ring);
    }

    const witch = createWitchModel(textures);
    witch.group.position.set(4.8, 0, -3.5);
    witch.group.rotation.y = -0.5;
    root.add(witch.group);
    const launchHit = makeHitProxy(4.6, 5.2, 4.6, 0, 2.8, -6.5, root);

    addAmbientDust(root, 64, 0xb388ff, 22, 12);

    return {
      id: 'SPAGHETTI_VORTEX',
      root,
      skyColor: 0x160a28,
      fogColor: 0x1e1036,
      fogNear: 16,
      fogFar: 46,
      hemiSky: 0xb388ff,
      hemiGround: 0x120820,
      hemiIntensity: 1.4,
      keyColor: 0x80f0ff,
      keyIntensity: 2.0,
      keyPos: new THREE.Vector3(6, 14, 10),
      cameraPos: new THREE.Vector3(0, 5.6, 13.6),
      cameraLookAt: new THREE.Vector3(0, 2.6, -5.0),
      carSpawn: new THREE.Vector3(0, 0, 4.0),
      carSpawnYaw: Math.PI,
      carBaseScale: 0.96,
      arrows: [
        {
          id: 'spag_back',
          label: 'Dim 5 Tardigrade Lab',
          direction: 'down',
          targetScene: 'DIM5_LAB',
          anchor: new THREE.Vector3(2.2, 0.9, 6.8),
          drivePath: [new THREE.Vector3(1.2, 0, 7.2)],
        },
      ],
      hotspots: [
        {
          id: 'spaghettify_launch',
          label: 'Spaghettify Home (Dim 6)',
          anchor: new THREE.Vector3(0, 6.8, -6.5),
          hitObject: launchHit,
          accent: '#B388FF',
          isLocked: (p) => !(p.eventHorizonFixed && p.greysFoamCollected),
          isCompleted: (p) => p.spaghettifiedHome,
        },
      ],
      update: (dt, elapsed, state) => {
        witch.update(dt, elapsed, 'idle', 1);
        const speedBoost = state.puzzle.spaghettifiedHome ? 5.0 : 1.4;
        funnelRings.forEach((r, i) => {
          r.rotation.z += dt * speedBoost * (i % 2 === 0 ? 1 : -1.2);
          r.scale.setScalar(1 + Math.sin(elapsed * 3.5 + i) * 0.08);
        });
      },
      dispose: () => disposeGroup(root),
    };
  }

  // =========================================================================
  // DIM6_TIME_LAB: Zero-Point Time Machine (Scenery Shifts Across Centuries!)
  // =========================================================================
  if (id === 'DIM6_TIME_LAB') {
    const root = new THREE.Group();
    const floorMat = new THREE.MeshStandardMaterial({ map: textures.labFloorMap, color: 0x64b5f6, roughness: 0.35, metalness: 0.42 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(46, 36), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    root.add(floor);

    const tardigrade = buildConcreteTardigrade(textures, { withSteam: true });
    tardigrade.group.position.set(0, 0, -14.2);
    tardigrade.group.scale.setScalar(0.9);
    root.add(tardigrade.group);

    // Shifting Epoch Backdrop Rings & Monoliths changing color/speed per epoch!
    const timeWheel = new THREE.Mesh(
      new THREE.TorusGeometry(3.2, 0.24, 12, 36),
      new THREE.MeshStandardMaterial({ color: 0xffd54f, emissive: 0xffab00, emissiveIntensity: 0.85, metalness: 0.82 }),
    );
    timeWheel.position.set(0, 4.1, -5.0);
    root.add(timeWheel);

    const timeCore = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.1, 1),
      new THREE.MeshStandardMaterial({ color: 0x80f0ff, emissive: 0x00e5ff, emissiveIntensity: 1.0, roughness: 0.15 }),
    );
    timeCore.position.set(0, 4.1, -5.0);
    root.add(timeCore);

    const petrov = createScientistModel(textures);
    petrov.group.position.set(5.4, 0, -2.0);
    petrov.group.rotation.y = -0.55;
    root.add(petrov.group);

    const dialLever = createDetailedLever(root, textures, -4.0, -2.2, { accentHex: 0xffd54f, rotY: 0.3, scale: 1.08 });
    const coreHit = makeHitProxy(4.6, 5.0, 3.0, 0, 4.0, -5.0, root);
    const leverHit = makeHitProxy(2.2, 3.4, 2.2, -4.0, 1.8, -2.2, root);

    addSciFiConsolePillar(root, textures, -7.2, -4.0, 0.4, 0xffd54f);
    addSciFiConsolePillar(root, textures, 7.2, -4.0, -0.4, 0x40c4ff);
    addAmbientDust(root, 58, 0xffd54f, 24, 10);

    return {
      id: 'DIM6_TIME_LAB',
      root,
      skyColor: 0x102033,
      fogColor: 0x142940,
      fogNear: 20,
      fogFar: 52,
      hemiSky: 0xffe082,
      hemiGround: 0x162436,
      hemiIntensity: 1.45,
      keyColor: 0xfff3d6,
      keyIntensity: 1.9,
      keyPos: new THREE.Vector3(6, 14, 10),
      cameraPos: new THREE.Vector3(0, 6.0, 17.6),
      cameraLookAt: new THREE.Vector3(0, 2.2, -4.4),
      carSpawn: new THREE.Vector3(-2.4, 0, 3.2),
      carSpawnYaw: 2.35,
      carBaseScale: 0.94,
      arrows: [
        {
          id: 'dim6_to_vampire',
          label: 'Epoch 1680 · Vampire Crypt',
          sublabel: 'Bones of Crow',
          direction: 'left',
          targetScene: 'VAMPIRE_CRYPT',
          anchor: new THREE.Vector3(-9.5, 1.8, -1.6),
          drivePath: [new THREE.Vector3(-5.0, 0, 1.0), new THREE.Vector3(-9.5, 0, -2.0)],
        },
        {
          id: 'dim6_to_android',
          label: 'Epoch 3099 · Ramen City',
          sublabel: 'Android New Noodle',
          direction: 'right',
          targetScene: 'ANDROID_RAMEN_CITY',
          anchor: new THREE.Vector3(9.5, 1.8, -1.6),
          drivePath: [new THREE.Vector3(5.0, 0, 1.0), new THREE.Vector3(9.5, 0, -2.0)],
        },
        {
          id: 'dim6_to_antikythera',
          label: 'Epoch 100 BCE · Sun Temple',
          sublabel: 'Witch & Antikythera',
          direction: 'up',
          targetScene: 'ANTIKYTHERA_TEMPLE',
          anchor: new THREE.Vector3(0, 6.8, -5.0),
          drivePath: [new THREE.Vector3(0, 0, -1.5), new THREE.Vector3(0, 0, -5.0)],
        },
      ],
      hotspots: [
        {
          id: 'time_machine_core',
          label: 'Time Machine Socket Core',
          anchor: new THREE.Vector3(0, 6.2, -5.0),
          hitObject: coreHit,
          accent: '#FFD54F',
          isCompleted: (p) => p.timeCrowCollected && p.timeNoodleCollected && p.timeAntikytheraCollected,
        },
        {
          id: 'time_machine_lever',
          label: 'Engage Time Machine',
          anchor: new THREE.Vector3(-4.0, 3.8, -2.2),
          hitObject: leverHit,
          accent: '#80F0FF',
          isVisible: (p) => p.timeCrowCollected && p.timeNoodleCollected && p.timeAntikytheraCollected && !p.timeMachineBuilt,
          isCompleted: (p) => p.timeMachineBuilt,
        },
      ],
      update: (dt, elapsed, state) => {
        const p = state.puzzle;
        const built = p.timeMachineBuilt;
        const collectedCount = [p.timeCrowCollected, p.timeNoodleCollected, p.timeAntikytheraCollected].filter(Boolean).length;
        // Dynamically shift floor tint as epochs synchronize!
        const palette = [0x64b5f6, 0xef9a9a, 0x40c4ff, 0xffd54f][collectedCount] ?? 0xffd54f;
        floorMat.color.lerp(new THREE.Color(palette), dt * 2.5);
        petrov.waveArm.rotation.z = -2.35 + Math.sin(elapsed * 3.4) * 0.25;
        timeWheel.rotation.z += dt * (built ? 3.5 : 0.7 + collectedCount * 0.6);
        timeCore.rotation.y += dt * (built ? 4.0 : 1.1);
        dialLever.update(dt, built, collectedCount === 3, elapsed);
        tardigrade.steam?.update(dt, 1);
      },
      dispose: () => {
        tardigrade.dispose();
        disposeGroup(root);
      },
    };
  }

  // =========================================================================
  // VAMPIRE_CRYPT (Epoch 1680 — Entire Gothic Crimson Scenery!)
  // =========================================================================
  if (id === 'VAMPIRE_CRYPT') {
    const root = new THREE.Group();
    const stoneFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 36),
      new THREE.MeshStandardMaterial({ map: textures.concreteMap, color: 0x3b242c, roughness: 0.88 }),
    );
    stoneFloor.rotation.x = -Math.PI / 2;
    root.add(stoneFloor);

    // Blood Moon backdrop + Gothic stone arches!
    const moon = new THREE.Mesh(new THREE.CircleGeometry(4.2, 32), new THREE.MeshBasicMaterial({ color: 0xef5350 }));
    moon.position.set(0, 9.5, -18);
    root.add(moon);
    const colMat = new THREE.MeshStandardMaterial({ map: textures.concreteMap, color: 0x4e353d, roughness: 0.85 });
    [-8.5, -4.5, 4.5, 8.5].forEach((cx) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.75, 8.5, 10), colMat);
      col.position.set(cx, 4.25, -8.5);
      root.add(col);
    });

    const vampire = createVampireModel(textures);
    vampire.position.set(-4.8, 0, -3.2);
    vampire.rotation.y = 0.45;
    root.add(vampire);
    const vampHit = makeHitProxy(2.2, 3.4, 2.2, -4.8, 1.7, -3.2, root);

    // Acoustic resonance chime that charges Crow Bones
    const chimeMat = new THREE.MeshStandardMaterial({ color: 0xef9a9a, emissive: 0xd32f2f, emissiveIntensity: 0.4, metalness: 0.8 });
    const chime = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.9, 1.8, 14), chimeMat);
    chime.position.set(0, 2.4, -3.6);
    root.add(chime);
    const chimeHit = makeHitProxy(2.4, 3.2, 2.4, 0, 2.2, -3.6, root);

    const ped = createPickupPedestal(root, textures, 5.2, -3.2, 0xef9a9a, 1.2);
    const boneMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 1.5, 10),
      new THREE.MeshStandardMaterial({ color: 0xfff8e1, emissive: 0xef9a9a, emissiveIntensity: 0.8 }),
    );
    boneMesh.rotation.z = 0.6;
    boneMesh.position.set(5.2, 2.35, -3.2);
    root.add(boneMesh);
    const pickHit = makeHitProxy(2.6, 3.4, 2.6, 5.2, 2.1, -3.2, root);

    addAmbientDust(root, 44, 0xef9a9a, 24, 9);

    return {
      id: 'VAMPIRE_CRYPT',
      root,
      skyColor: 0x1b0910,
      fogColor: 0x260f19,
      fogNear: 18,
      fogFar: 46,
      hemiSky: 0xef9a9a,
      hemiGround: 0x1a080d,
      hemiIntensity: 1.35,
      keyColor: 0xffcdd2,
      keyIntensity: 1.75,
      keyPos: new THREE.Vector3(4, 14, 10),
      cameraPos: new THREE.Vector3(0, 5.4, 13.0),
      cameraLookAt: new THREE.Vector3(0, 2.6, -4.5),
      carSpawn: new THREE.Vector3(-0.6, 0, 4.4),
      carSpawnYaw: Math.PI,
      carBaseScale: 0.96,
      arrows: [
        {
          id: 'vamp_back',
          label: 'Return to Time Lab',
          direction: 'down',
          targetScene: 'DIM6_TIME_LAB',
          anchor: new THREE.Vector3(2.2, 0.9, 6.8),
          drivePath: [new THREE.Vector3(1.2, 0, 7.2)],
        },
      ],
      hotspots: [
        {
          id: 'vampire_countess',
          label: 'Countess Carmilla',
          anchor: new THREE.Vector3(-4.8, 3.5, -3.2),
          hitObject: vampHit,
          accent: '#EF9A9A',
        },
        {
          id: 'bone_chime',
          label: 'Ring Acoustic Chime',
          anchor: new THREE.Vector3(0, 3.9, -3.6),
          hitObject: chimeHit,
          accent: '#FF8A80',
          isCompleted: (p) => p.timeCrowCollected,
        },
        {
          id: 'crow_bones_pickup',
          label: 'Take Bones of Crow',
          anchor: new THREE.Vector3(5.2, 3.8, -3.2),
          hitObject: pickHit,
          accent: '#EF9A9A',
          isVisible: (_p, c) => !c.has('CROW_BONES'),
          isLocked: (p) => !p.timeCrowCollected,
        },
      ],
      update: (dt, elapsed, state) => {
        const ready = state.puzzle.timeCrowCollected;
        const hasItem = state.collected.has('CROW_BONES');
        chime.rotation.z = Math.sin(elapsed * (ready ? 6 : 1.5)) * 0.14;
        chimeMat.emissiveIntensity = ready ? 1.2 : 0.3;
        ped.update(ready, hasItem, elapsed);
        boneMesh.visible = !hasItem;
        boneMesh.rotation.y += dt * (ready ? 3.2 : 0.6);
      },
      dispose: () => disposeGroup(root),
    };
  }

  // =========================================================================
  // ANDROID_RAMEN_CITY (Epoch 3099 — Entire Neon Cyberpunk Street Scenery!)
  // =========================================================================
  if (id === 'ANDROID_RAMEN_CITY') {
    const root = new THREE.Group();
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 36),
      new THREE.MeshStandardMaterial({ map: textures.asphaltMap, color: 0x263238, roughness: 0.25, metalness: 0.65 }),
    );
    road.rotation.x = -Math.PI / 2;
    root.add(road);

    // Towering Neon Skyscrapers flanking the noodle stand!
    [
      [-11, -12, 4.5, 16, 0x40c4ff],
      [11, -12, 4.5, 18, 0xff4081],
      [-6.5, -15, 3.6, 13, 0xb388ff],
      [6.5, -15, 3.6, 14, 0x64ffda],
    ].forEach(([bx, bz, w, h, neonHex]) => {
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, 4),
        new THREE.MeshStandardMaterial({ color: 0x101826, roughness: 0.35, metalness: 0.7 }),
      );
      b.position.set(bx, h / 2, bz);
      root.add(b);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 0.3, 4.12), new THREE.MeshBasicMaterial({ color: neonHex }));
      strip.position.set(bx, h * 0.72, bz);
      root.add(strip);
    });

    const chef = createAndroidChef(textures);
    chef.position.set(-4.8, 0, -3.2);
    chef.rotation.y = 0.45;
    root.add(chef);
    const chefHit = makeHitProxy(2.2, 3.4, 2.2, -4.8, 1.7, -3.2, root);

    // Neon Plasma Ramen Bowl Wok
    const wok = new THREE.Mesh(
      new THREE.CylinderGeometry(1.25, 0.75, 0.9, 18),
      new THREE.MeshStandardMaterial({ color: 0x40c4ff, emissive: 0x00b0ff, emissiveIntensity: 0.65, metalness: 0.8 }),
    );
    wok.position.set(0, 1.4, -3.4);
    root.add(wok);
    const wokHit = makeHitProxy(2.8, 2.8, 2.8, 0, 1.7, -3.4, root);

    const ped = createPickupPedestal(root, textures, 5.2, -3.2, 0x40c4ff, 1.2);
    const noodleLoop = new THREE.Mesh(
      new THREE.TorusKnotGeometry(0.45, 0.14, 60, 10, 3, 2),
      new THREE.MeshStandardMaterial({ color: 0x80f0ff, emissive: 0x40c4ff, emissiveIntensity: 1.2 }),
    );
    noodleLoop.position.set(5.2, 2.45, -3.2);
    root.add(noodleLoop);
    const pickHit = makeHitProxy(2.6, 3.4, 2.6, 5.2, 2.1, -3.2, root);

    addAmbientDust(root, 54, 0x40c4ff, 26, 11);

    return {
      id: 'ANDROID_RAMEN_CITY',
      root,
      skyColor: 0x091322,
      fogColor: 0x0d1a2e,
      fogNear: 18,
      fogFar: 52,
      hemiSky: 0x40c4ff,
      hemiGround: 0x0c1320,
      hemiIntensity: 1.45,
      keyColor: 0xe1f5fe,
      keyIntensity: 1.9,
      keyPos: new THREE.Vector3(6, 14, 10),
      cameraPos: new THREE.Vector3(0, 5.4, 13.0),
      cameraLookAt: new THREE.Vector3(0, 2.6, -4.5),
      carSpawn: new THREE.Vector3(-0.6, 0, 4.4),
      carSpawnYaw: Math.PI,
      carBaseScale: 0.96,
      arrows: [
        {
          id: 'android_back',
          label: 'Return to Time Lab',
          direction: 'down',
          targetScene: 'DIM6_TIME_LAB',
          anchor: new THREE.Vector3(2.2, 0.9, 6.8),
          drivePath: [new THREE.Vector3(1.2, 0, 7.2)],
        },
      ],
      hotspots: [
        {
          id: 'android_chef',
          label: 'Unit-09 Ramen Chef',
          anchor: new THREE.Vector3(-4.8, 3.4, -3.2),
          hitObject: chefHit,
          accent: '#40C4FF',
        },
        {
          id: 'plasma_wok',
          label: 'Simmer New Noodle Wok',
          anchor: new THREE.Vector3(0, 3.0, -3.4),
          hitObject: wokHit,
          accent: '#FF4081',
          isCompleted: (p) => p.timeNoodleCollected,
        },
        {
          id: 'quantum_noodle_pickup',
          label: 'Take Android New Noodle',
          anchor: new THREE.Vector3(5.2, 3.8, -3.2),
          hitObject: pickHit,
          accent: '#40C4FF',
          isVisible: (_p, c) => !c.has('QUANTUM_NOODLE'),
          isLocked: (p) => !p.timeNoodleCollected,
        },
      ],
      update: (dt, elapsed, state) => {
        const ready = state.puzzle.timeNoodleCollected;
        const hasItem = state.collected.has('QUANTUM_NOODLE');
        wok.rotation.y += dt * (ready ? 2.5 : 0.6);
        ped.update(ready, hasItem, elapsed);
        noodleLoop.visible = !hasItem;
        noodleLoop.rotation.y += dt * (ready ? 3.5 : 0.8);
      },
      dispose: () => disposeGroup(root),
    };
  }

  // =========================================================================
  // ANTIKYTHERA_TEMPLE (Epoch 100 BCE — Sunlit Aegean Marble & Bronze Gears!)
  // =========================================================================
  if (id === 'ANTIKYTHERA_TEMPLE') {
    const root = new THREE.Group();
    const marbleFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 36),
      new THREE.MeshStandardMaterial({ map: textures.terracottaTileMap, color: 0xfff8e1, roughness: 0.55 }),
    );
    marbleFloor.rotation.x = -Math.PI / 2;
    root.add(marbleFloor);

    // Fluted Greek Doric Marble Columns + turquoise horizon sea strip!
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(68, 12), new THREE.MeshBasicMaterial({ color: 0x26c6da }));
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(0, 0.02, -22);
    root.add(sea);

    const marbleMat = new THREE.MeshStandardMaterial({ color: 0xfff8ee, roughness: 0.45 });
    [-8.0, -4.0, 4.0, 8.0].forEach((cx) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.68, 7.6, 16), marbleMat);
      col.position.set(cx, 3.8, -8.8);
      root.add(col);
    });

    const witch = createWitchModel(textures);
    witch.group.position.set(-4.8, 0, -3.2);
    witch.group.rotation.y = 0.45;
    root.add(witch.group);
    const witchHit = makeHitProxy(2.4, 3.8, 2.4, -4.8, 1.8, -3.2, root);

    // Giant Bronze Antikythera Epicyclic Gears!
    const bronzeMat = new THREE.MeshStandardMaterial({ color: 0xd4a04a, emissive: 0x8d5b10, emissiveIntensity: 0.3, metalness: 0.85, roughness: 0.28 });
    const bigGear = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.25, 24), bronzeMat);
    bigGear.rotation.x = Math.PI / 2;
    bigGear.position.set(0, 3.1, -4.2);
    root.add(bigGear);
    const gearHit = makeHitProxy(3.6, 3.8, 2.4, 0, 3.1, -4.2, root);

    const ped = createPickupPedestal(root, textures, 5.2, -3.2, 0xffd54f, 1.2);
    const antiDevice = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.14, 10, 24), bronzeMat);
    antiDevice.position.set(5.2, 2.4, -3.2);
    root.add(antiDevice);
    const pickHit = makeHitProxy(2.6, 3.4, 2.6, 5.2, 2.1, -3.2, root);

    addAmbientDust(root, 40, 0xffe082, 26, 10);

    return {
      id: 'ANTIKYTHERA_TEMPLE',
      root,
      skyColor: 0x87d8f5,
      fogColor: 0xbceaf8,
      fogNear: 22,
      fogFar: 58,
      hemiSky: 0xffffff,
      hemiGround: 0xebd9be,
      hemiIntensity: 1.65,
      keyColor: 0xfff5d6,
      keyIntensity: 2.1,
      keyPos: new THREE.Vector3(8, 18, 12),
      cameraPos: new THREE.Vector3(0, 5.4, 13.0),
      cameraLookAt: new THREE.Vector3(0, 2.8, -4.5),
      carSpawn: new THREE.Vector3(-0.6, 0, 4.4),
      carSpawnYaw: Math.PI,
      carBaseScale: 0.96,
      arrows: [
        {
          id: 'antikythera_back',
          label: 'Return to Time Lab',
          direction: 'down',
          targetScene: 'DIM6_TIME_LAB',
          anchor: new THREE.Vector3(2.2, 0.9, 6.8),
          drivePath: [new THREE.Vector3(1.2, 0, 7.2)],
        },
      ],
      hotspots: [
        {
          id: 'temple_witch',
          label: 'Astrid (Epoch 100 BCE)',
          anchor: new THREE.Vector3(-4.8, 3.7, -3.2),
          hitObject: witchHit,
          accent: '#B388FF',
        },
        {
          id: 'bronze_gears',
          label: 'Align Epicyclic Gears',
          anchor: new THREE.Vector3(0, 5.2, -4.2),
          hitObject: gearHit,
          accent: '#FFD54F',
          isCompleted: (p) => p.timeAntikytheraCollected,
        },
        {
          id: 'antikythera_pickup',
          label: 'Take Antikythera Mechanism',
          anchor: new THREE.Vector3(5.2, 3.8, -3.2),
          hitObject: pickHit,
          accent: '#FFD54F',
          isVisible: (_p, c) => !c.has('ANTIKYTHERA'),
          isLocked: (p) => !p.timeAntikytheraCollected,
        },
      ],
      update: (dt, elapsed, state) => {
        const ready = state.puzzle.timeAntikytheraCollected;
        const hasItem = state.collected.has('ANTIKYTHERA');
        witch.update(dt, elapsed, 'idle', 1);
        bigGear.rotation.y += dt * (ready ? 2.4 : 0.45);
        ped.update(ready, hasItem, elapsed);
        antiDevice.visible = !hasItem;
        antiDevice.rotation.y += dt * (ready ? 3.2 : 0.6);
      },
      dispose: () => disposeGroup(root),
    };
  }

  return null;
}
