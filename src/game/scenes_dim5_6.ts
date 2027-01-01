import * as THREE from 'three';
import {
  createScientistModel,
  createWitchModel,
  type ScientistRig,
} from './characters';
import {
  addGroundLawn,
  buildConcreteTardigrade,
  disposeGroup,
  makeHitProxy,
  type BuiltScene,
} from './scenes';
import {
  addAmbientDust,
  addColorfulRoadRibbon,
  addFloorConduit,
  addPanoramicBackdrop,
  addRoadStrip,
  addSciFiConsolePillar,
  addStreetLamp,
  createClockworkOwl,
  createCuteFireImp,
  createCuteFirePortal,
  createDetailedLever,
  createPickupPedestal,
  createTheoreticalSprite,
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
          id: 'dim5_to_ext',
          label: 'Go Outside',
          sublabel: 'Restored Tardigrade Courtyard',
          direction: 'down',
          targetScene: 'DIM5_EXTERIOR',
          anchor: new THREE.Vector3(2.2, 0.9, 6.8),
          drivePath: [new THREE.Vector3(1.2, 0, 5.2), new THREE.Vector3(2.0, 0, 8.0)],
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
    const ehSprite = createTheoreticalSprite(root, textures, './assets/aistudio/sprite_dark_energy.jpg', 5.2, 4.3, -3.4, 1.85, 0xff8a65);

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
          label: 'Horizon T-Junction',
          sublabel: 'Back to T-Road',
          direction: 'down',
          targetScene: 'DIM5_T_ROAD',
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
        ehSprite.update(elapsed, fixed);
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
    const greyFoamSprite = createTheoreticalSprite(root, textures, './assets/aistudio/sprite_quantum_foam.jpg', 5.2, 4.2, -3.2, 1.85, 0xb2ff59);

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
          label: 'Horizon T-Junction',
          sublabel: 'Back to T-Road',
          direction: 'down',
          targetScene: 'DIM5_T_ROAD',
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
        greyFoamSprite.update(elapsed, ready);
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
    const witchCastRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.5, 0.08, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0xb388ff, transparent: true, opacity: 0.72 }),
    );
    witchCastRing.rotation.x = Math.PI / 2;
    witchCastRing.position.set(4.8, 1.6, -3.5);
    root.add(witchCastRing);
    const spagSprite = createTheoreticalSprite(root, textures, './assets/aistudio/sprite_quantum_spaghetti.jpg', 0, 5.4, -6.5, 2.3, 0xb388ff);
    const spagFoam = createTheoreticalSprite(root, textures, './assets/aistudio/sprite_quantum_foam.jpg', -4.2, 4.1, -5.2, 1.6, 0xb2ff59);
    const spagDE = createTheoreticalSprite(root, textures, './assets/aistudio/sprite_dark_energy.jpg', 4.6, 4.5, -5.0, 1.6, 0xff8a65);
    const witchHit = makeHitProxy(2.4, 3.8, 2.4, 4.8, 1.8, -3.5, root);
    const launchHit = makeHitProxy(5.0, 5.4, 5.0, 0, 2.8, -6.5, root);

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
          id: 'spag_to_dim6',
          label: 'Enter Vortex → Dim 6',
          sublabel: 'Slingshot Home to Time Machine',
          direction: 'up',
          targetScene: 'DIM6_TIME_LAB',
          anchor: new THREE.Vector3(0, 3.2, -6.2),
          drivePath: [new THREE.Vector3(0, 0, -1.5), new THREE.Vector3(0, 0, -5.5)],
        },
        {
          id: 'spag_back',
          label: 'Horizon T-Junction',
          sublabel: 'Back to T-Road',
          direction: 'down',
          targetScene: 'DIM5_T_ROAD',
          anchor: new THREE.Vector3(2.2, 0.9, 6.8),
          drivePath: [new THREE.Vector3(1.2, 0, 7.2)],
        },
      ],
      hotspots: [
        {
          id: 'spag_witch',
          label: 'Astrid · Slingshot Guide',
          anchor: new THREE.Vector3(4.8, 3.8, -3.5),
          hitObject: witchHit,
          accent: '#CE93D8',
        },
        {
          id: 'spaghettify_launch',
          label: 'Spaghettify Home (Dim 6)',
          anchor: new THREE.Vector3(0, 6.6, -6.5),
          hitObject: launchHit,
          accent: '#B388FF',
          isLocked: (p, c) =>
            !(
              (p.eventHorizonFixed || c.has('DARK_ENERGY_REFILL')) &&
              (p.greysFoamCollected || c.has('QUANTUM_FOAM_CORE'))
            ),
          isCompleted: (p) => p.spaghettifiedHome,
        },
      ],
      update: (dt, elapsed, state) => {
        witch.update(dt, elapsed, 'idle', 1);
        witch.group.position.y = Math.sin(elapsed * 2.4) * 0.22;
        witchCastRing.rotation.z += dt * 3.0;
        witchCastRing.position.y = 1.6 + Math.sin(elapsed * 3.0) * 0.45;
        spagSprite.update(elapsed, true);
        spagFoam.update(elapsed, state.puzzle.greysFoamCollected);
        spagDE.update(elapsed, state.puzzle.eventHorizonFixed);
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

    // Station A: Quantum Computer Dilution Cryostat (Left bay)
    const qcPed = createPickupPedestal(root, textures, -7.2, -2.4, 0x80f0ff, 1.2);
    const qcSprite = createTheoreticalSprite(root, textures, './assets/aistudio/sprite_quantum_computer.jpg', -7.2, 3.6, -2.4, 2.15, 0x80f0ff);
    const qcHit = makeHitProxy(2.8, 4.0, 2.8, -7.2, 2.6, -2.4, root);

    // Station B: Lunar Helium-3 Cryo Feed Dock (Back-left — from the ship teleported from Dim 4!)
    const he3Ped = createPickupPedestal(root, textures, -3.4, -5.8, 0xffe082, 1.0);
    const he3Sprite = createTheoreticalSprite(root, textures, './assets/aistudio/sprite_helium3.jpg', -3.4, 3.1, -5.8, 1.65, 0xffe082);
    const he3Hit = makeHitProxy(2.6, 3.4, 2.6, -3.4, 2.2, -5.8, root);

    // Station C: Hominoid Cryo Biopods + Quantum Spaghetti Foam Infusion (Right bay)
    const podPed = createPickupPedestal(root, textures, 7.2, -2.6, 0xb2ff59, 1.2);
    const podSprite = createTheoreticalSprite(root, textures, './assets/aistudio/sprite_hominoid_pod.jpg', 7.2, 3.6, -2.6, 2.1, 0xb2ff59);
    const noodleSprite = createTheoreticalSprite(root, textures, './assets/aistudio/sprite_quantum_spaghetti.jpg', 4.6, 4.3, -4.4, 1.55, 0x40c4ff);
    const podHit = makeHitProxy(2.8, 4.0, 2.8, 7.2, 2.6, -2.6, root);

    addSciFiConsolePillar(root, textures, -9.2, -4.8, 0.4, 0xffd54f);
    addSciFiConsolePillar(root, textures, 9.2, -4.8, -0.4, 0x40c4ff);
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
      cameraPos: new THREE.Vector3(0, 6.2, 18.2),
      cameraLookAt: new THREE.Vector3(0, 2.4, -4.4),
      carSpawn: new THREE.Vector3(-1.8, 0, 3.6),
      carSpawnYaw: 2.35,
      carBaseScale: 0.94,
      arrows: [
        {
          id: 'dim6_to_ext',
          label: 'Go Outside',
          sublabel: 'Home Tardigrade Courtyard',
          direction: 'down',
          targetScene: 'DIM6_EXTERIOR',
          anchor: new THREE.Vector3(2.2, 0.9, 6.8),
          drivePath: [new THREE.Vector3(1.2, 0, 5.2), new THREE.Vector3(2.0, 0, 8.0)],
        },
        {
          id: 'dim6_to_dim7',
          label: 'Jump → Dim 7 Continuum',
          sublabel: 'Timeless Quantum Crossroads',
          direction: 'up',
          targetScene: 'DIM7_HUB',
          anchor: new THREE.Vector3(0, 5.6, -5.0),
          drivePath: [new THREE.Vector3(0, 0, -1.6), new THREE.Vector3(0, 0, -4.8)],
        },
      ],
      hotspots: [
        {
          id: 'time_machine_core',
          label: 'Time Machine Socket Core',
          anchor: new THREE.Vector3(0, 6.6, -5.0),
          hitObject: coreHit,
          accent: '#FFD54F',
          isCompleted: (p) => p.timeCrowCollected && p.timeNoodleCollected && p.timeAntikytheraCollected,
        },
        {
          id: 'load_dim6_helium3',
          label: 'Load Helium-3 (Cryo Cool)',
          anchor: new THREE.Vector3(-3.4, 4.4, -5.8),
          hitObject: he3Hit,
          accent: '#FFE082',
          isCompleted: (p) => p.dim6Helium3Loaded,
        },
        {
          id: 'repair_quantum_computer',
          label: 'Repair Quantum Computer',
          anchor: new THREE.Vector3(-7.2, 5.0, -2.4),
          hitObject: qcHit,
          accent: '#80F0FF',
          isCompleted: (p) => p.quantumComputerRepaired,
        },
        {
          id: 'infuse_hominoids_foam',
          label: 'Infuse Hominoids (Q-Spaghetti + Foam)',
          anchor: new THREE.Vector3(7.2, 5.0, -2.6),
          hitObject: podHit,
          accent: '#B2FF59',
          isCompleted: (p) => p.hominoidsFoamInfused,
        },
        {
          id: 'time_machine_lever',
          label: 'Engage Jump → Dim 7',
          anchor: new THREE.Vector3(-4.0, 3.8, -2.2),
          hitObject: leverHit,
          accent: '#80F0FF',
          isVisible: (p) =>
            (p.timeCrowCollected && p.timeNoodleCollected && p.timeAntikytheraCollected) || p.quantumComputerRepaired,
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
        dialLever.update(dt, built, collectedCount === 3 || p.quantumComputerRepaired, elapsed);
        qcPed.update(p.dim6Helium3Loaded, p.quantumComputerRepaired, elapsed);
        qcSprite.update(elapsed, p.quantumComputerRepaired || p.dim6Helium3Loaded);
        he3Ped.update(true, p.dim6Helium3Loaded, elapsed);
        he3Sprite.update(elapsed, true);
        podPed.update(p.timeNoodleCollected, p.hominoidsFoamInfused, elapsed);
        podSprite.update(elapsed, p.hominoidsFoamInfused);
        noodleSprite.update(elapsed, p.timeNoodleCollected);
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
          label: 'Epoch Highway Fork',
          sublabel: 'Back to Epoch Crossroads',
          direction: 'down',
          targetScene: 'DIM6_EPOCH_ROAD',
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
          label: 'Epoch Highway Fork',
          sublabel: 'Back to Epoch Crossroads',
          direction: 'down',
          targetScene: 'DIM6_EPOCH_ROAD',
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
    const witchHalo = new THREE.Mesh(
      new THREE.TorusGeometry(1.35, 0.08, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0xffd54f, transparent: true, opacity: 0.65 }),
    );
    witchHalo.rotation.x = Math.PI / 2;
    witchHalo.position.set(-4.8, 1.5, -3.2);
    root.add(witchHalo);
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
    const antSprite = createTheoreticalSprite(root, textures, './assets/aistudio/sprite_antikythera.jpg', 5.2, 4.3, -3.4, 1.85, 0xffd54f);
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
          label: 'Epoch Highway Fork',
          sublabel: 'Back to Epoch Crossroads',
          direction: 'down',
          targetScene: 'DIM6_EPOCH_ROAD',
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
        witch.group.position.y = Math.sin(elapsed * 2.2) * 0.16;
        witchHalo.rotation.z += dt * (ready ? 3.2 : 1.0);
        bigGear.rotation.y += dt * (ready ? 2.4 : 0.45);
        ped.update(ready, hasItem, elapsed);
        antiDevice.visible = !hasItem;
        antiDevice.rotation.y += dt * (ready ? 3.2 : 0.6);
        antSprite.update(elapsed, ready);
      },
      dispose: () => disposeGroup(root),
    };
  }

  // =========================================================================
  // DIM5_EXTERIOR: Restored Concrete Tardigrade Outside (Cute Fire Horizon)
  // =========================================================================
  if (id === 'DIM5_EXTERIOR') {
    const root = new THREE.Group();
    addGroundLawn(root, textures, 0x5c363e);

    addRoadStrip(root, 0, 18, 0, -6, { width: 5.4, colorHex: 0x3b2832, kerbHex: 0xff8a65, stripeHex: 0xffd54f });
    addRoadStrip(root, 0, 6.2, 18, 6.2, { width: 4.8, colorHex: 0x3b2832, stripeHex: 0xb2ff59 });

    const tardigrade = buildConcreteTardigrade(textures, { withSteam: true });
    tardigrade.group.position.set(0, 0, -10.5);
    root.add(tardigrade.group);
    const buildingHit = makeHitProxy(13.5, 9.2, 13.5, 0, 4.6, -9.5, root);

    const cuteHalo = new THREE.Mesh(
      new THREE.TorusGeometry(15, 0.45, 10, 48, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0xff8a65, transparent: true, opacity: 0.45 }),
    );
    cuteHalo.position.set(0, 0, -24);
    root.add(cuteHalo);
    addStreetLamp(root, -4.8, 6.0, 0xffab91, 4.8);
    addStreetLamp(root, 4.8, 6.0, 0xb2ff59, 4.8);
    addAmbientDust(root, 44, 0xffab91, 28, 10);

    return {
      id: 'DIM5_EXTERIOR',
      root,
      skyColor: 0x2a1820,
      fogColor: 0x361e28,
      fogNear: 20,
      fogFar: 68,
      hemiSky: 0xffab91,
      hemiGround: 0x2b1b22,
      hemiIntensity: 1.35,
      keyColor: 0xffe0c2,
      keyIntensity: 1.9,
      keyPos: new THREE.Vector3(12, 24, 18),
      cameraPos: new THREE.Vector3(0, 7.0, 24.5),
      cameraLookAt: new THREE.Vector3(0, 1.4, -7.2),
      carSpawn: new THREE.Vector3(-0.3, 0, 6.2),
      carSpawnYaw: Math.PI,
      carBaseScale: 1.0,
      arrows: [
        {
          id: 'enter_dim5_lab',
          label: 'Enter Tardigrade Lab',
          sublabel: 'Step inside Fire Portal Bay',
          direction: 'enter',
          targetScene: 'DIM5_LAB',
          anchor: new THREE.Vector3(0, 3.6, -2.6),
          drivePath: [new THREE.Vector3(0, 0, 4.0), new THREE.Vector3(0, 0, -4.4)],
        },
        {
          id: 'dim5_ext_to_troad',
          label: 'Horizon T-Junction',
          sublabel: 'Event Horizon & Greys Saucer',
          direction: 'right',
          targetScene: 'DIM5_T_ROAD',
          anchor: new THREE.Vector3(9.6, 2.2, 6.2),
          drivePath: [new THREE.Vector3(4.0, 0, 6.2), new THREE.Vector3(10.8, 0, 6.2)],
        },
      ],
      hotspots: [
        {
          id: 'dim5_tardigrade_shell',
          label: 'Restored Tardigrade Lab',
          anchor: new THREE.Vector3(0, 7.5, -5.2),
          hitObject: buildingHit,
          accent: '#FF8A65',
        },
      ],
      update: (dt, elapsed, state) => {
        tardigrade.steam?.update(dt, 0.85);
        tardigrade.beaconMat.color.setHex(state.puzzle.eventHorizonFixed && state.puzzle.greysFoamCollected ? 0x69f0ae : 0xff8a65);
        tardigrade.beaconMat.emissive.setHex(0xff5722);
        tardigrade.beaconMat.emissiveIntensity = 1.1 + Math.sin(elapsed * 3.5) * 0.3;
      },
      dispose: () => {
        tardigrade.dispose();
        disposeGroup(root);
      },
    };
  }

  // =========================================================================
  // DIM5_T_ROAD: Horizon Sector T-Junction + Spaghetti Straight Spur
  // =========================================================================
  if (id === 'DIM5_T_ROAD') {
    const root = new THREE.Group();
    addGroundLawn(root, textures, 0x3b2634);
    addPanoramicBackdrop(root, textures, './assets/aistudio/dim5_road_panorama.jpg', {
      width: 118,
      height: 46,
      y: 17.5,
      z: -48,
      opacity: 0.95,
    });

    // Colorful 90° T-crossbar + Spaghetti straight bridge
    addColorfulRoadRibbon(root, 0, 18, 0, -2, {
      width: 5.8,
      roadHex: 0x2c202c,
      leftBandHex: 0xff8a65,
      rightBandHex: 0xffd54f,
      stripeHex: 0xffe082,
      glowHex: 0xff7043,
    });
    addColorfulRoadRibbon(root, -22, -2.5, 22, -2.5, {
      width: 5.4,
      roadHex: 0x2c202c,
      leftBandHex: 0xff8a65,
      rightBandHex: 0xb2ff59,
      stripeHex: 0x80f0ff,
      glowHex: 0xb2ff59,
    });
    addColorfulRoadRibbon(root, 0, -2.5, 0, -18, {
      width: 5.0,
      roadHex: 0x332048,
      leftBandHex: 0xb388ff,
      rightBandHex: 0x80f0ff,
      stripeHex: 0xffe082,
      glowHex: 0xb388ff,
    });

    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.3, 5.2, 10),
      new THREE.MeshStandardMaterial({ color: 0x45303d, metalness: 0.65 }),
    );
    post.position.set(0, 2.6, -6.5);
    root.add(post);
    const signTex = textures.makeSignTexture(
      '◀ EVENT HORIZON   |   ZETA GREYS ▶',
      '▲ SPAGHETTI SLING · TARDIGRADE LAB ▼',
      '#24141d',
      '#fff8eb',
      '#ff8a65',
    );
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(7.6, 1.5, 0.25),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.45 }),
    );
    board.position.set(0, 4.4, -6.4);
    root.add(board);

    // Cute Cozy Fire Imp ("Emberling") + Interactive Cozy Inferno Signal Beacon!
    const emberling = createCuteFireImp();
    emberling.group.position.set(-4.6, 0, 2.4);
    emberling.group.rotation.y = 0.55;
    root.add(emberling.group);
    const emberHit = makeHitProxy(2.2, 2.8, 2.2, -4.6, 1.2, 2.4, root);

    const beaconBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.7, 0.9, 1.2, 10),
      new THREE.MeshStandardMaterial({ color: 0x3a242c, metalness: 0.5 }),
    );
    beaconBase.position.set(4.8, 0.6, 2.2);
    root.add(beaconBase);
    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0xff8a65,
      emissive: 0xff5722,
      emissiveIntensity: 0.5,
    });
    const beaconOrb = new THREE.Mesh(new THREE.SphereGeometry(0.68, 16, 14), beaconMat);
    beaconOrb.position.set(4.8, 2.1, 2.2);
    root.add(beaconOrb);
    const beaconHit = makeHitProxy(2.4, 3.2, 2.4, 4.8, 1.6, 2.2, root);

    addAmbientDust(root, 48, 0xffab91, 26, 9);

    return {
      id: 'DIM5_T_ROAD',
      root,
      skyColor: 0x24121c,
      fogColor: 0x2d1724,
      fogNear: 20,
      fogFar: 66,
      hemiSky: 0xffab91,
      hemiGround: 0x1d1118,
      hemiIntensity: 1.3,
      keyColor: 0xffe0c2,
      keyIntensity: 1.85,
      keyPos: new THREE.Vector3(6, 16, 12),
      cameraPos: new THREE.Vector3(0, 6.8, 16.5),
      cameraLookAt: new THREE.Vector3(0, 1.8, -3.8),
      carSpawn: new THREE.Vector3(0, 0, 4.8),
      carSpawnYaw: Math.PI,
      carBaseScale: 0.94,
      arrows: [
        {
          id: 't5_back',
          label: 'Restored Tardigrade Outside',
          sublabel: 'Back down stem road',
          direction: 'down',
          targetScene: 'DIM5_EXTERIOR',
          anchor: new THREE.Vector3(0, 1.1, 8.8),
          drivePath: [new THREE.Vector3(0, 0, 10.6)],
        },
        {
          id: 't5_left',
          label: 'USS Event Horizon',
          sublabel: 'Dark Energy Refill & Captain',
          direction: 'left',
          targetScene: 'EVENT_HORIZON_SHIP',
          anchor: new THREE.Vector3(-10.2, 2.0, -2.5),
          drivePath: [new THREE.Vector3(-2.5, 0, -2.0), new THREE.Vector3(-11.0, 0, -2.5)],
        },
        {
          id: 't5_right',
          label: 'Zeta Greys Saucer',
          sublabel: 'Harvest Pure Quantum Foam',
          direction: 'right',
          targetScene: 'GREYS_OBSERVATORY',
          anchor: new THREE.Vector3(10.2, 2.0, -2.5),
          drivePath: [new THREE.Vector3(2.5, 0, -2.0), new THREE.Vector3(11.0, 0, -2.5)],
        },
        {
          id: 't5_up',
          label: 'Spaghettification Funnel',
          sublabel: 'Straight bridge home to Dim 6',
          direction: 'up',
          targetScene: 'SPAGHETTI_VORTEX',
          anchor: new THREE.Vector3(0, 2.1, -11.2),
          drivePath: [new THREE.Vector3(0, 0, -6.0), new THREE.Vector3(0, 0, -13.0)],
        },
      ],
      hotspots: [
        {
          id: 'emberling_npc',
          label: 'Emberling Marshmallow Imp',
          anchor: new THREE.Vector3(-4.6, 2.6, 2.4),
          hitObject: emberHit,
          accent: '#FF8A65',
        },
        {
          id: 'inferno_beacon',
          label: 'Light Cozy Signal Beacon',
          anchor: new THREE.Vector3(4.8, 3.2, 2.2),
          hitObject: beaconHit,
          accent: '#FFD54F',
          isCompleted: (p) => p.infernoBeaconLit,
        },
      ],
      update: (dt, elapsed, state) => {
        const lit = state.puzzle.infernoBeaconLit;
        emberling.update(elapsed, lit);
        beaconOrb.rotation.y += dt * (lit ? 3.0 : 0.6);
        beaconOrb.scale.setScalar(lit ? 1.18 + Math.sin(elapsed * 4.5) * 0.12 : 0.92);
        beaconMat.color.setHex(lit ? 0xffe082 : 0xff8a65);
        beaconMat.emissive.setHex(lit ? 0xffab00 : 0xff5722);
        beaconMat.emissiveIntensity = lit ? 1.45 : 0.45;
      },
      dispose: () => disposeGroup(root),
    };
  }

  // =========================================================================
  // DIM6_EXTERIOR: Home Concrete Tardigrade Courtyard (Shifting Epoch Aurora)
  // =========================================================================
  if (id === 'DIM6_EXTERIOR') {
    const root = new THREE.Group();
    addGroundLawn(root, textures, 0x8db58c);

    addRoadStrip(root, 0, 18, 0, -6, {
      width: 5.6,
      colorHex: 0x3b424c,
      kerbHex: 0xffd54f,
      stripeHex: 0x80f0ff,
      map: textures.asphaltMap,
    });
    addRoadStrip(root, 0, 6.2, 18, 6.2, {
      width: 4.8,
      colorHex: 0x3b424c,
      stripeHex: 0xffd54f,
      map: textures.asphaltMap,
    });

    const tardigrade = buildConcreteTardigrade(textures, { withSteam: true });
    tardigrade.group.position.set(0, 0, -10.5);
    root.add(tardigrade.group);
    const buildingHit = makeHitProxy(13.5, 9.2, 13.5, 0, 4.6, -9.5, root);

    const epochRing = new THREE.Mesh(
      new THREE.TorusGeometry(13.5, 0.28, 10, 42, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0xffd54f, transparent: true, opacity: 0.55 }),
    );
    epochRing.position.set(0, 0, -16);
    root.add(epochRing);

    addStreetLamp(root, -4.8, 6.0, 0xffd54f, 4.8);
    addStreetLamp(root, 4.8, 6.0, 0x80f0ff, 4.8);
    addAmbientDust(root, 42, 0xffd54f, 26, 9);

    return {
      id: 'DIM6_EXTERIOR',
      root,
      skyColor: 0x203552,
      fogColor: 0x274060,
      fogNear: 24,
      fogFar: 74,
      hemiSky: 0xffe082,
      hemiGround: 0x455a4c,
      hemiIntensity: 1.4,
      keyColor: 0xfff5d6,
      keyIntensity: 2.0,
      keyPos: new THREE.Vector3(14, 26, 18),
      cameraPos: new THREE.Vector3(0, 7.0, 24.5),
      cameraLookAt: new THREE.Vector3(0, 1.4, -7.2),
      carSpawn: new THREE.Vector3(-0.3, 0, 6.2),
      carSpawnYaw: Math.PI,
      carBaseScale: 1.0,
      arrows: [
        {
          id: 'enter_dim6_lab',
          label: 'Enter Time Lab',
          sublabel: 'Zero-Point Time Machine Bay',
          direction: 'enter',
          targetScene: 'DIM6_TIME_LAB',
          anchor: new THREE.Vector3(0, 3.6, -2.6),
          drivePath: [new THREE.Vector3(0, 0, 4.0), new THREE.Vector3(0, 0, -4.4)],
        },
        {
          id: 'dim6_ext_to_epoch',
          label: 'Chrono-Epoch Crossroads',
          sublabel: '1680, 3099 & 100 BCE Roads',
          direction: 'right',
          targetScene: 'DIM6_EPOCH_ROAD',
          anchor: new THREE.Vector3(9.6, 2.2, 6.2),
          drivePath: [new THREE.Vector3(4.0, 0, 6.2), new THREE.Vector3(10.8, 0, 6.2)],
        },
      ],
      hotspots: [
        {
          id: 'dim6_tardigrade_shell',
          label: 'Home Tardigrade Time Lab',
          anchor: new THREE.Vector3(0, 7.5, -5.2),
          hitObject: buildingHit,
          accent: '#FFD54F',
        },
      ],
      update: (dt, elapsed, state) => {
        tardigrade.steam?.update(dt, 0.75);
        tardigrade.beaconMat.color.setHex(state.puzzle.timeMachineBuilt ? 0x69f0ae : 0xffd54f);
        tardigrade.beaconMat.emissiveIntensity = 1.0 + Math.sin(elapsed * 3.5) * 0.3;
      },
      dispose: () => {
        tardigrade.dispose();
        disposeGroup(root);
      },
    };
  }

  // =========================================================================
  // DIM6_EPOCH_ROAD: Epoch Crossroads linking Home Tardigrade to 3 Eras
  // =========================================================================
  if (id === 'DIM6_EPOCH_ROAD') {
    const root = new THREE.Group();
    addGroundLawn(root, textures, 0x3b4958);
    addPanoramicBackdrop(root, textures, './assets/aistudio/dim6_road_panorama.jpg', {
      width: 118,
      height: 46,
      y: 18,
      z: -48,
      opacity: 0.96,
    });

    // Multi-era color-coded highways (Home trunk + 1680 Crimson + 3099 Neon Cyan + 100 BCE Marble Gold)
    addColorfulRoadRibbon(root, 0, 18, 0, 0, {
      width: 5.8,
      roadHex: 0x2e3844,
      leftBandHex: 0xffd54f,
      rightBandHex: 0x80f0ff,
      stripeHex: 0xffe082,
      glowHex: 0xffd54f,
      map: textures.asphaltMap,
    });
    addColorfulRoadRibbon(root, 0, 0, -14, -10, {
      width: 5.0,
      roadHex: 0x45242c,
      leftBandHex: 0xef9a9a,
      rightBandHex: 0xff5252,
      stripeHex: 0xffcdd2,
      glowHex: 0xef9a9a,
    });
    addColorfulRoadRibbon(root, 0, 0, 14, -10, {
      width: 5.0,
      roadHex: 0x182b3a,
      leftBandHex: 0x40c4ff,
      rightBandHex: 0xff4081,
      stripeHex: 0x80f0ff,
      glowHex: 0x40c4ff,
    });
    addColorfulRoadRibbon(root, 0, 0, 0, -16, {
      width: 5.0,
      roadHex: 0x6d6150,
      leftBandHex: 0xffe082,
      rightBandHex: 0x64ffda,
      stripeHex: 0xfff8e1,
      glowHex: 0xffd54f,
    });

    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.3, 5.4, 10),
      new THREE.MeshStandardMaterial({ color: 0x3b4856, metalness: 0.7 }),
    );
    post.position.set(0, 2.7, -5.2);
    root.add(post);
    const signTex = textures.makeSignTexture(
      '◀ 1680 VAMPIRE | 3099 RAMEN ▶',
      '▲ 100 BCE ANTIKYTHERA · TIME LAB ▼',
      '#102033',
      '#fff8eb',
      '#ffd54f',
    );
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(7.6, 1.5, 0.25),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.45 }),
    );
    board.position.set(0, 4.5, -5.1);
    root.add(board);

    // Chronos Conductor Owl + Interactive Temporal Bifrost Sundial!
    const chronosOwl = createClockworkOwl(0x80f0ff, 0xffd54f);
    chronosOwl.group.position.set(-4.8, 0, 2.2);
    chronosOwl.group.rotation.y = 0.5;
    root.add(chronosOwl.group);
    const owlHit = makeHitProxy(2.2, 3.2, 2.2, -4.8, 1.4, 2.2, root);

    const sundialPed = new THREE.Mesh(
      new THREE.CylinderGeometry(0.85, 1.05, 1.3, 12),
      new THREE.MeshStandardMaterial({ color: 0xd4a04a, metalness: 0.8, roughness: 0.28 }),
    );
    sundialPed.position.set(4.8, 0.65, 2.2);
    root.add(sundialPed);
    const dialMat = new THREE.MeshStandardMaterial({
      color: 0xffd54f,
      emissive: 0xffab00,
      emissiveIntensity: 0.55,
      metalness: 0.82,
    });
    const dialRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.14, 10, 28), dialMat);
    dialRing.position.set(4.8, 2.2, 2.2);
    root.add(dialRing);
    const dialHit = makeHitProxy(2.4, 3.4, 2.4, 4.8, 1.7, 2.2, root);

    addAmbientDust(root, 52, 0xffd54f, 28, 10);

    return {
      id: 'DIM6_EPOCH_ROAD',
      root,
      skyColor: 0x16293d,
      fogColor: 0x1e354d,
      fogNear: 22,
      fogFar: 68,
      hemiSky: 0xffe082,
      hemiGround: 0x263238,
      hemiIntensity: 1.4,
      keyColor: 0xfff5d6,
      keyIntensity: 1.95,
      keyPos: new THREE.Vector3(10, 20, 14),
      cameraPos: new THREE.Vector3(0, 7.2, 18.5),
      cameraLookAt: new THREE.Vector3(0, 1.6, -5.5),
      carSpawn: new THREE.Vector3(0, 0, 4.6),
      carSpawnYaw: Math.PI,
      carBaseScale: 0.96,
      arrows: [
        {
          id: 'epoch_back',
          label: 'Home Tardigrade Outside',
          sublabel: 'Back to Time Courtyard',
          direction: 'down',
          targetScene: 'DIM6_EXTERIOR',
          anchor: new THREE.Vector3(0, 1.2, 9.2),
          drivePath: [new THREE.Vector3(0, 0, 11.4)],
        },
        {
          id: 'epoch_vampire',
          label: 'Epoch 1680 · Vampire Crypt',
          sublabel: 'Bones of Crow',
          direction: 'up-left',
          targetScene: 'VAMPIRE_CRYPT',
          anchor: new THREE.Vector3(-8.4, 2.0, -5.8),
          drivePath: [new THREE.Vector3(-3.5, 0, -1.8), new THREE.Vector3(-10.5, 0, -8.5)],
        },
        {
          id: 'epoch_ramen',
          label: 'Epoch 3099 · Ramen City',
          sublabel: 'Android New Noodle',
          direction: 'up-right',
          targetScene: 'ANDROID_RAMEN_CITY',
          anchor: new THREE.Vector3(8.4, 2.0, -5.8),
          drivePath: [new THREE.Vector3(3.5, 0, -1.8), new THREE.Vector3(10.5, 0, -8.5)],
        },
        {
          id: 'epoch_antikythera',
          label: 'Epoch 100 BCE · Sun Temple',
          sublabel: 'Witch & Antikythera',
          direction: 'up',
          targetScene: 'ANTIKYTHERA_TEMPLE',
          anchor: new THREE.Vector3(0, 2.2, -10.8),
          drivePath: [new THREE.Vector3(0, 0, -5.5), new THREE.Vector3(0, 0, -13.0)],
        },
      ],
      hotspots: [
        {
          id: 'chronos_owl',
          label: 'Chronos Conductor Owl',
          anchor: new THREE.Vector3(-4.8, 3.0, 2.2),
          hitObject: owlHit,
          accent: '#80F0FF',
        },
        {
          id: 'epoch_dial',
          label: 'Sync Temporal Bifrost Sundial',
          anchor: new THREE.Vector3(4.8, 3.5, 2.2),
          hitObject: dialHit,
          accent: '#FFD54F',
          isCompleted: (p) => p.epochDialSynced,
        },
      ],
      update: (dt, elapsed, state) => {
        const synced = state.puzzle.epochDialSynced;
        chronosOwl.update(elapsed, synced);
        dialRing.rotation.y += dt * (synced ? 4.0 : 0.85);
        dialRing.rotation.x = Math.sin(elapsed * 1.5) * 0.25;
        dialMat.color.setHex(synced ? 0x64ffda : 0xffd54f);
        dialMat.emissive.setHex(synced ? 0x00bfa5 : 0xffab00);
        dialMat.emissiveIntensity = synced ? 1.45 : 0.5;
      },
      dispose: () => disposeGroup(root),
    };
  }

  return null;
}
