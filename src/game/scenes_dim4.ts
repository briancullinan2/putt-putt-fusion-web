import * as THREE from 'three';
import {
  createRoboticAngelModel,
  createScientistModel,
  createTransformerTruckModel,
  createWitchModel,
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
  createClockworkOwl,
  createCuteFirePortal,
  createDetailedLever,
  createPickupPedestal,
  createSparklyPath,
  createTheoreticalSprite,
} from './scenery';
import type { TextureBundle } from './textures';

/** Helper: floating origami diamond / kite ribbon for the Paper Fairy Dimension */
function createOrigamiKite(parent: THREE.Group, x: number, y: number, z: number, colorHex: number, scale = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(scale);
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.25,
    roughness: 0.42,
    metalness: 0.18,
    side: THREE.DoubleSide,
  });
  const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), mat);
  body.scale.set(0.85, 1.35, 0.25);
  g.add(body);
  parent.add(g);
  return g;
}

/**
 * Builds Dimension 4 (Paper Fairy & Fair Merge Dimension):
 * - PAPER_HUB: Origami fairground with Quantum Entanglement Bell bench, Astrid Witch -> Robotic Angel + Purple Transformer Merge & Cute Portal of Fire
 * - CONTEXT_SIM_LAB: Geodesic bridge with Babylon Candle, Crystalline Eyes, Smart Dust Emitter & 2D→3D Ship
 * - TITAN_ELECTRON_FORGE: Stone Titans + Single-Electron figure-8 wormhole + Observation/Logos/Velocity pillars
 * - AEON_WETWARE_CORE: Inside-out conservatory with luminous biological B-Tree of Aeons!
 */
export function buildDim4Scene(id: string, textures: TextureBundle): BuiltScene | null {
  // =========================================================================
  // DIM4_LAB: Fairy Origami Tardigrade Lab Interior (Proper Dim 4 Landing!)
  // =========================================================================
  if (id === 'DIM4_LAB') {
    const root = new THREE.Group();
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 36),
      new THREE.MeshStandardMaterial({
        map: textures.parchmentGridTex,
        color: 0xfff5fa,
        roughness: 0.42,
        metalness: 0.14,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    root.add(floor);

    // Pastel fairy sky visible behind sunlit origami arches
    addPanoramicBackdrop(root, textures, './assets/aistudio/dim4_fairy_sky.jpg', {
      width: 64,
      height: 28,
      y: 11.5,
      z: -16.5,
      opacity: 0.98,
    });

    const archMat = new THREE.MeshStandardMaterial({
      color: 0xfce4ec,
      roughness: 0.55,
      metalness: 0.18,
    });
    [-8.5, 0, 8.5].forEach((ax) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 8.8, 10), archMat);
      col.position.set(ax, 4.4, -10.8);
      root.add(col);
    });
    const topArch = new THREE.Mesh(
      new THREE.TorusGeometry(9.2, 0.48, 10, 36, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0xffd1e3, emissive: 0xff80ab, emissiveIntensity: 0.25 }),
    );
    topArch.position.set(0, 0.2, -10.8);
    root.add(topArch);

    // Back miniature Tardigrade frame shell framing the Fairy Lab bay
    const labKiteL = createOrigamiKite(root, -7.8, 6.2, -6.2, 0x80f0ff, 1.0);
    const labKiteR = createOrigamiKite(root, 7.8, 6.0, -6.2, 0xff80ab, 1.0);

    // Glowing Entanglement Key Socket Pedestal (left-center — unmistakable slot!)
    const socketPed = createPickupPedestal(root, textures, -5.2, -2.8, 0xff80ab, 1.25);
    const socketRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.85, 0.12, 12, 28),
      new THREE.MeshStandardMaterial({ color: 0xff80ab, emissive: 0xff4081, emissiveIntensity: 0.9 }),
    );
    socketRing.position.set(-5.2, 2.55, -2.8);
    root.add(socketRing);
    const keySprite = createTheoreticalSprite(
      root,
      textures,
      './assets/aistudio/sprite_entanglement_key.jpg',
      -5.2,
      2.65,
      -2.8,
      2.05,
      0xff80ab,
    );
    const socketHit = makeHitProxy(3.0, 3.8, 3.0, -5.2, 2.2, -2.8, root);

    // Central Cute Portal of Fire opening straight to Dimension 5 Tardigrade Lab!
    const cutePortal = createCuteFirePortal(root, 0, 3.6, -5.2, 1.22);
    const portalHit = makeHitProxy(4.6, 5.2, 2.6, 0, 3.6, -5.2, root);

    // Animated Astrid (Lunar Witch -> Robotic Angel + Purple Translucent Transformer Merge!) right inside the lab
    const witch = createWitchModel(textures);
    witch.group.position.set(5.2, 0, -2.6);
    witch.group.rotation.y = -0.5;
    root.add(witch.group);

    const roboticAngel = createRoboticAngelModel();
    roboticAngel.group.position.set(5.2, 0, -2.6);
    roboticAngel.group.rotation.y = -0.5;
    roboticAngel.group.visible = false;
    root.add(roboticAngel.group);

    const transformerTruck = createTransformerTruckModel();
    transformerTruck.group.position.set(7.6, 0, -1.2);
    transformerTruck.group.rotation.y = -0.78;
    transformerTruck.group.visible = false;
    root.add(transformerTruck.group);

    const witchHit = makeHitProxy(3.4, 4.4, 3.4, 5.4, 2.2, -2.6, root);
    const he3Sprite = createTheoreticalSprite(
      root,
      textures,
      './assets/aistudio/sprite_helium3.jpg',
      7.4,
      4.4,
      -3.8,
      1.75,
      0xffe082,
    );

    const petrov = createScientistModel(textures);
    petrov.group.position.set(-8.2, 0, -1.6);
    petrov.group.rotation.y = 0.65;
    root.add(petrov.group);
    const petrovHit = makeHitProxy(2.2, 3.4, 2.2, -8.2, 1.7, -1.6, root);

    addSciFiConsolePillar(root, textures, -7.8, -5.4, 0.38, 0xff80ab);
    addSciFiConsolePillar(root, textures, 7.8, -5.4, -0.38, 0x80f0ff);
    addFloorConduit(root, -5.2, -2.8, 0, -5.2, 0xff80ab);
    addFloorConduit(root, 5.2, -2.6, 0, -5.2, 0xff8a65);
    const dust = addAmbientDust(root, 64, 0xff80ab, 28, 11);

    return {
      id: 'DIM4_LAB',
      root,
      skyColor: 0xf7e2f1,
      fogColor: 0xf8e7f4,
      fogNear: 24,
      fogFar: 62,
      hemiSky: 0xfff8e1,
      hemiGround: 0xe8cddc,
      hemiIntensity: 1.65,
      keyColor: 0xffffff,
      keyIntensity: 2.0,
      keyPos: new THREE.Vector3(6, 16, 12),
      cameraPos: new THREE.Vector3(0, 5.8, 14.8),
      cameraLookAt: new THREE.Vector3(0, 2.7, -4.6),
      carSpawn: new THREE.Vector3(-1.8, 0, 4.2),
      carSpawnYaw: Math.PI,
      carBaseScale: 0.96,
      carZBounds: [-1.5, 6.4],
      arrows: [
        {
          id: 'dim4_lab_to_ext',
          label: 'Go Outside',
          sublabel: 'Sparkly Paper Horizon & 5-Way Hub',
          direction: 'down',
          targetScene: 'DIM4_EXTERIOR',
          anchor: new THREE.Vector3(0, 1.0, 7.6),
          drivePath: [new THREE.Vector3(0, 0, 5.4), new THREE.Vector3(0, 0, 8.6)],
        },
        {
          id: 'dim4_lab_to_dim3',
          label: 'Return to Dim 3 Lab',
          sublabel: 'Quantum Spire Interior',
          direction: 'left',
          targetScene: 'DIM3_INTERIOR',
          anchor: new THREE.Vector3(-9.2, 2.0, -3.2),
          drivePath: [new THREE.Vector3(-4.5, 0, 1.0), new THREE.Vector3(-9.4, 0, -3.4)],
        },
        {
          id: 'dim4_lab_to_dim5',
          label: 'Cute Fire Portal → Dim 5',
          sublabel: 'Enter Dim 5 Tardigrade Lab',
          direction: 'up',
          targetScene: 'DIM5_LAB',
          anchor: new THREE.Vector3(0, 4.4, -5.2),
          drivePath: [new THREE.Vector3(0, 0, -1.2), new THREE.Vector3(0, 0, -4.8)],
        },
      ],
      hotspots: [
        {
          id: 'petrov_dim4_lab',
          label: 'Dr. Marina Petrov',
          anchor: new THREE.Vector3(-8.2, 3.6, -1.6),
          hitObject: petrovHit,
          accent: '#69F0AE',
        },
        {
          id: 'entanglement_key_socket',
          label: 'Insert Entanglement Key (Open Dim 5)',
          anchor: new THREE.Vector3(-5.2, 4.3, -2.8),
          hitObject: socketHit,
          accent: '#FF80AB',
          isCompleted: (p) => p.entanglementKeyInserted,
        },
        {
          id: 'dim4_witch_lab',
          label: 'Astrid · Helium-3 & Angel Merge',
          anchor: new THREE.Vector3(5.4, 4.3, -2.6),
          hitObject: witchHit,
          accent: '#80F0FF',
          isCompleted: (p) => p.angelMerged,
        },
        {
          id: 'dim4_lab_portal',
          label: 'Cute Fire Portal → Dim 5',
          anchor: new THREE.Vector3(0, 6.4, -5.2),
          hitObject: portalHit,
          accent: '#FF8A65',
          isCompleted: (p) => p.cutePortalOpen,
        },
      ],
      update: (dt, elapsed, state) => {
        const p = state.puzzle;
        const merged = p.angelMerged;
        const keyIn = p.entanglementKeyInserted;
        petrov.waveArm.rotation.z = -2.35 + Math.sin(elapsed * 3.4) * 0.25;
        labKiteL.position.y = 6.2 + Math.sin(elapsed * 2.0) * 0.35;
        labKiteR.position.y = 6.0 + Math.cos(elapsed * 1.9) * 0.35;
        socketPed.update(p.entanglementUnlocked, keyIn, elapsed);
        socketRing.rotation.y += dt * (keyIn ? 3.8 : 1.0);
        keySprite.update(elapsed, p.entanglementUnlocked || keyIn);
        he3Sprite.update(elapsed, p.helium3Returned || p.heliumGivenToWitch);
        witch.update(dt, elapsed, merged ? 'hidden' : 'idle', 1);
        roboticAngel.group.visible = merged;
        transformerTruck.group.visible = merged;
        if (merged) {
          roboticAngel.update(dt, elapsed);
          transformerTruck.update(dt, elapsed);
        }
        cutePortal.update(dt, p.cutePortalOpen, elapsed);
        dust.rotation.y = elapsed * 0.04;
      },
      dispose: () => {
        disposeGroup(root);
      },
    };
  }

  if (id === 'PAPER_HUB') {
    const root = new THREE.Group();
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(76, 76),
      new THREE.MeshStandardMaterial({
        map: textures.parchmentGridTex,
        color: 0xfff8f2,
        roughness: 0.85,
        metalness: 0.05,
      }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    root.add(ground);

    // Genuine pastel paper-fairy sky panoramic backdrop!
    addPanoramicBackdrop(root, textures, './assets/aistudio/dim4_fairy_sky.jpg', {
      width: 96,
      height: 40,
      y: 16.5,
      z: -32,
      opacity: 0.98,
    });

    // Folded origami paper mountain cones flanking the hub
    const coneMat = new THREE.MeshStandardMaterial({
      map: textures.parchmentGridTex,
      color: 0xfff3e0,
      roughness: 0.72,
      flatShading: true,
    });
    [
      [-14, -10, 4.2, 8.8],
      [14, -10, 4.5, 9.2],
      [-19, -2, 3.6, 6.4],
      [19, -2, 3.8, 6.8],
    ].forEach(([cx, cz, r, h]) => {
      const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 4), coneMat);
      m.position.set(cx, h / 2, cz);
      m.rotation.y = Math.PI * 0.25;
      root.add(m);
    });

    // Iridescent Fairy Queen kite spirit
    const fairy = createOrigamiKite(root, 0, 4.6, -5.0, 0xffe082, 1.35);
    const fairyHit = makeHitProxy(3.0, 4.0, 2.8, 0, 4.6, -5.0, root);

    // Quantum Entanglement Bell-Pair station (left-center fairground booth!) with crisp floating sprite
    const entPed = createPickupPedestal(root, textures, -5.6, -3.2, 0xff80ab, 1.2);
    const entOrbA = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 16, 14),
      new THREE.MeshStandardMaterial({ color: 0xff80ab, emissive: 0xff4081, emissiveIntensity: 1.0 }),
    );
    const entOrbB = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 16, 14),
      new THREE.MeshStandardMaterial({ color: 0x80f0ff, emissive: 0x00e5ff, emissiveIntensity: 1.0 }),
    );
    entOrbA.position.set(-6.1, 2.45, -3.2);
    entOrbB.position.set(-5.1, 2.45, -3.2);
    root.add(entOrbA, entOrbB);
    const entSprite = createTheoreticalSprite(
      root,
      textures,
      './assets/aistudio/sprite_entanglement_key.jpg',
      -5.6,
      3.45,
      -3.2,
      1.85,
      0xff80ab,
    );
    const entHit = makeHitProxy(2.8, 3.8, 2.8, -5.6, 2.3, -3.2, root);

    // Right-center Fair Dimension Witch -> Robotic Angel + Translucent Purple Transformer Merge Shrine!
    const fairWitch = createWitchModel(textures);
    fairWitch.group.position.set(5.4, 0, -3.2);
    fairWitch.group.rotation.y = -0.45;
    root.add(fairWitch.group);

    const roboticAngel = createRoboticAngelModel();
    roboticAngel.group.position.set(5.4, 0, -3.2);
    roboticAngel.group.rotation.y = -0.45;
    roboticAngel.group.visible = false;
    root.add(roboticAngel.group);

    const transformerTruck = createTransformerTruckModel();
    transformerTruck.group.position.set(7.4, 0, -1.6);
    transformerTruck.group.rotation.y = -0.75;
    transformerTruck.group.visible = false;
    root.add(transformerTruck.group);

    const fairHe3Sprite = createTheoreticalSprite(
      root,
      textures,
      './assets/aistudio/sprite_helium3.jpg',
      7.4,
      4.4,
      -3.8,
      1.7,
      0xffe082,
    );
    const fairWitchHit = makeHitProxy(3.4, 4.4, 3.4, 5.6, 2.2, -3.0, root);

    const kiteA = createOrigamiKite(root, -7.2, 6.2, -7.5, 0x80d8ff, 0.9);
    const kiteB = createOrigamiKite(root, 7.2, 5.8, -7.2, 0xf48fb1, 0.95);

    // Inside-out portal arch to the Wetware Aeon Conservatory (back-left-ish / center-back)
    const portalRingMat = new THREE.MeshStandardMaterial({
      color: 0xb9f6ca,
      emissive: 0x00e676,
      emissiveIntensity: 0.25,
      metalness: 0.65,
      roughness: 0.22,
    });
    const portalRing = new THREE.Mesh(new THREE.TorusGeometry(3.0, 0.24, 12, 36), portalRingMat);
    portalRing.position.set(-2.8, 3.6, -11.5);
    root.add(portalRing);

    // Cute Portal of Fire ("kids sequel to Event Horizon") opens once Angel + Transformer merge!
    const cuteFirePortal = createCuteFirePortal(root, 4.6, 3.5, -10.4, 1.15);
    const hubSocketHit = makeHitProxy(2.8, 3.6, 2.8, 4.6, 2.2, -9.2, root);

    // Visible 5-Way Origami Fairground Crossroads + Animated Sparkly Path back to the Laboratory Outside!
    addRoadStrip(root, 0, -2.2, -14, -4.5, { width: 4.2, colorHex: 0xffe4b5, kerbHex: 0xffd54f, y: 0.04 });
    addRoadStrip(root, 0, -2.2, 14, -4.5, { width: 4.2, colorHex: 0xffe4b5, kerbHex: 0x80d8ff, y: 0.04 });
    addRoadStrip(root, 0, -2.2, -3.2, -12, { width: 3.8, colorHex: 0xc8f7dc, kerbHex: 0x69f0ae, y: 0.04 });
    addRoadStrip(root, 0, -2.2, 4.8, -11, { width: 3.8, colorHex: 0xffccb8, kerbHex: 0xff7043, y: 0.04 });
    const sparklyReturn = createSparklyPath(root, 0, -2.0, 0, 18.0, 4.4);

    const dust = addAmbientDust(root, 48, 0xffe082, 30, 12);

    return {
      id: 'PAPER_HUB',
      root,
      skyColor: 0xf4efe4,
      fogColor: 0xefe7d6,
      fogNear: 20,
      fogFar: 56,
      hemiSky: 0xfff8e1,
      hemiGround: 0xd7ccc8,
      hemiIntensity: 1.55,
      keyColor: 0xffffff,
      keyIntensity: 1.85,
      keyPos: new THREE.Vector3(10, 20, 12),
      cameraPos: new THREE.Vector3(0, 6.4, 13.8),
      cameraLookAt: new THREE.Vector3(0, 3.2, -5.5),
      carSpawn: new THREE.Vector3(0, 0, 4.6),
      carSpawnYaw: Math.PI,
      carBaseScale: 0.96,
      carZBounds: [-3, 7.2],
      arrows: [
        {
          id: 'paper_to_context',
          label: '3D Context Sim Lab',
          sublabel: 'Babylon Candles & Smart Dust',
          direction: 'left',
          targetScene: 'CONTEXT_SIM_LAB',
          anchor: new THREE.Vector3(-10.2, 1.8, -3.6),
          drivePath: [new THREE.Vector3(-4.8, 0, 0.8), new THREE.Vector3(-10.6, 0, -4.0)],
        },
        {
          id: 'paper_to_forge',
          label: 'Titan Electron Forge',
          sublabel: 'Single-Electron Fourier Pillars',
          direction: 'right',
          targetScene: 'TITAN_ELECTRON_FORGE',
          anchor: new THREE.Vector3(10.2, 1.8, -3.6),
          drivePath: [new THREE.Vector3(4.8, 0, 0.8), new THREE.Vector3(10.6, 0, -4.0)],
        },
        {
          id: 'paper_to_aeon',
          label: 'Wetware Aeon Core',
          sublabel: 'Inside-out B-Tree chamber',
          direction: 'up-left',
          targetScene: 'AEON_WETWARE_CORE',
          anchor: new THREE.Vector3(-3.0, 3.8, -10.8),
          drivePath: [new THREE.Vector3(-1.4, 0, -2.5), new THREE.Vector3(-2.8, 0, -10.2)],
        },
        {
          id: 'paper_to_dim5',
          label: 'Cute Fire Portal (Dim 5)',
          sublabel: 'Enter Tardigrade Horizon Lab',
          direction: 'up-right',
          targetScene: 'DIM5_LAB',
          anchor: new THREE.Vector3(4.6, 3.8, -9.8),
          drivePath: [new THREE.Vector3(2.2, 0, -2.5), new THREE.Vector3(4.6, 0, -9.4)],
        },
        {
          id: 'paper_to_lab_ext',
          label: 'Sparkly Path to Lab Outside',
          sublabel: 'See Tardigrade & Paper Scenery',
          direction: 'down',
          targetScene: 'DIM4_EXTERIOR',
          anchor: new THREE.Vector3(0, 1.2, 9.4),
          drivePath: [new THREE.Vector3(0, 0, 11.8)],
        },
      ],
      hotspots: [
        {
          id: 'fairy_queen',
          label: 'Origami Fairy',
          anchor: new THREE.Vector3(0, 6.7, -5.0),
          hitObject: fairyHit,
          accent: '#FFE082',
        },
        {
          id: 'entanglement_secret',
          label: 'Quantum Entanglement Secret',
          anchor: new THREE.Vector3(-5.6, 4.0, -3.2),
          hitObject: entHit,
          accent: '#FF80AB',
          isCompleted: (p) => p.entanglementUnlocked,
        },
        {
          id: 'fair_witch_shrine',
          label: 'Astrid · Helium-3 & Merge',
          anchor: new THREE.Vector3(5.6, 4.3, -3.0),
          hitObject: fairWitchHit,
          accent: '#80F0FF',
          isCompleted: (p) => p.angelMerged,
        },
        {
          id: 'entanglement_key_socket',
          label: 'Insert Entanglement Key (Open Dim 5)',
          anchor: new THREE.Vector3(4.6, 5.2, -9.2),
          hitObject: hubSocketHit,
          accent: '#FF80AB',
          isVisible: (p) => p.entanglementUnlocked && !p.entanglementKeyInserted,
          isCompleted: (p) => p.entanglementKeyInserted,
        },
      ],
      update: (dt, elapsed, state) => {
        const p = state.puzzle;
        const inv = p.paperInverted;
        const merged = p.angelMerged;
        fairy.position.y = 4.6 + Math.sin(elapsed * 2.1) * 0.35;
        fairy.rotation.y += dt * 0.9;
        kiteA.position.y = 6.2 + Math.sin(elapsed * 1.8 + 1) * 0.4;
        kiteA.rotation.z = Math.sin(elapsed * 1.4) * 0.25;
        kiteB.position.y = 5.8 + Math.cos(elapsed * 1.6) * 0.4;
        kiteB.rotation.z = -Math.sin(elapsed * 1.3) * 0.22;

        // Quantum Entanglement orbiting correlated Bell pairs + floating key sprite
        entPed.update(true, p.entanglementUnlocked, elapsed);
        entSprite.update(elapsed, true);
        fairHe3Sprite.update(elapsed, p.helium3Returned || p.heliumGivenToWitch);
        const orbitSpd = p.entanglementUnlocked ? 3.8 : 1.4;
        entOrbA.position.set(-5.6 + Math.cos(elapsed * orbitSpd) * 0.55, 2.45 + Math.sin(elapsed * 2.4) * 0.14, -3.2 + Math.sin(elapsed * orbitSpd) * 0.55);
        entOrbB.position.set(-5.6 - Math.cos(elapsed * orbitSpd) * 0.55, 2.45 - Math.sin(elapsed * 2.4) * 0.14, -3.2 - Math.sin(elapsed * orbitSpd) * 0.55);

        // Witch transforms into Robotic Angel + Translucent Purple Transformer Truck and merges into Fire Portal!
        fairWitch.update(dt, elapsed, merged ? 'hidden' : 'idle', 1);
        roboticAngel.group.visible = merged;
        transformerTruck.group.visible = merged;
        if (merged) {
          roboticAngel.update(dt, elapsed);
          transformerTruck.update(dt, elapsed);
        }

        cuteFirePortal.update(dt, p.cutePortalOpen, elapsed);
        sparklyReturn.update(dt, elapsed);

        portalRing.rotation.z += dt * (inv ? 2.4 : 0.3);
        portalRingMat.emissiveIntensity = inv ? 1.55 : 0.2;
        dust.rotation.y = elapsed * 0.04;
      },
      dispose: () => {
        disposeGroup(root);
      },
    };
  }

  // =========================================================================
  // DIM4_EXTERIOR: Outside Tardigrade Lab on the Sparkly Paper Horizon Path!
  // =========================================================================
  if (id === 'DIM4_EXTERIOR') {
    const root = new THREE.Group();
    addGroundLawn(root, textures, 0xf7e7da);
    addPanoramicBackdrop(root, textures, './assets/aistudio/dim4_fairy_sky.jpg', {
      width: 126,
      height: 50,
      y: 19,
      z: -48,
      opacity: 0.98,
    });

    // Origami mountains & floating fair kites surrounding the outside Tardigrade Lab
    const coneMat = new THREE.MeshStandardMaterial({
      map: textures.parchmentGridTex,
      color: 0xfff6e5,
      roughness: 0.72,
      flatShading: true,
    });
    [
      [-18, -18, 5.2, 11.5],
      [18, -19, 5.6, 12.2],
      [-26, -6, 4.4, 8.8],
      [25, -5, 4.6, 9.2],
      [0, -34, 8.5, 16.0],
    ].forEach(([cx, cz, r, h]) => {
      const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 4), coneMat);
      m.position.set(cx, h / 2, cz);
      m.rotation.y = Math.PI * 0.25;
      root.add(m);
    });

    const tardigrade = buildConcreteTardigrade(textures, { withSteam: true });
    tardigrade.group.position.set(0, 0, -10.5);
    root.add(tardigrade.group);
    const buildingHit = makeHitProxy(13.5, 9.2, 13.5, 0, 4.6, -9.5, root);

    // Colorful pastel shoulder borders + Sparkly starlight path out toward the 5-Way Paper Hub!
    addColorfulRoadRibbon(root, 0, -2.5, 0, 22.0, {
      width: 6.2,
      roadHex: 0xffe4b5,
      leftBandHex: 0xff80ab,
      rightBandHex: 0x80f0ff,
      stripeHex: 0xffd54f,
      glowHex: 0xb9f6ca,
      y: 0.032,
    });
    const sparklyPath = createSparklyPath(root, 0, -2.5, 0, 22.0, 4.4);

    const petrov = createScientistModel(textures);
    petrov.group.position.set(-5.8, 0, -1.8);
    petrov.group.rotation.y = 0.6;
    root.add(petrov.group);
    const petrovHit = makeHitProxy(2.2, 3.4, 2.2, -5.8, 1.7, -1.8, root);

    // Roadside Origami Archimedes Owl & Interactive Starlight Rainbow Chime!
    const origamiOwl = createClockworkOwl(0xffd54f, 0xff80ab);
    origamiOwl.group.position.set(5.4, 0, 2.2);
    origamiOwl.group.rotation.y = -0.55;
    root.add(origamiOwl.group);
    const owlHit = makeHitProxy(2.2, 3.2, 2.2, 5.4, 1.4, 2.2, root);

    const chimeStand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.24, 3.4, 8),
      new THREE.MeshStandardMaterial({ color: 0xffb74d, roughness: 0.4 }),
    );
    chimeStand.position.set(-5.2, 1.7, 2.6);
    root.add(chimeStand);
    const chimeMat = new THREE.MeshStandardMaterial({
      color: 0xff80ab,
      emissive: 0xff4081,
      emissiveIntensity: 0.4,
      metalness: 0.4,
    });
    const chimeStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), chimeMat);
    chimeStar.position.set(-5.2, 3.7, 2.6);
    root.add(chimeStar);
    const chimeHit = makeHitProxy(2.4, 4.2, 2.4, -5.2, 2.2, 2.6, root);

    const kiteL = createOrigamiKite(root, -9.5, 8.2, -9.0, 0x80f0ff, 1.15);
    const kiteR = createOrigamiKite(root, 9.8, 8.6, -9.2, 0xff80ab, 1.2);
    const dust = addAmbientDust(root, 56, 0xffe082, 32, 14);

    return {
      id: 'DIM4_EXTERIOR',
      root,
      skyColor: 0xf6efdf,
      fogColor: 0xefe5d2,
      fogNear: 26,
      fogFar: 82,
      hemiSky: 0xfff8e1,
      hemiGround: 0xd7ccc8,
      hemiIntensity: 1.55,
      keyColor: 0xffffff,
      keyIntensity: 1.9,
      keyPos: new THREE.Vector3(12, 24, 16),
      cameraPos: new THREE.Vector3(0, 7.2, 24.8),
      cameraLookAt: new THREE.Vector3(0, 1.6, -7.0),
      carSpawn: new THREE.Vector3(-0.3, 0, 6.2),
      carSpawnYaw: Math.PI,
      carBaseScale: 1.0,
      arrows: [
        {
          id: 'dim4_ext_enter',
          label: 'Enter Fairy Tardigrade Lab',
          sublabel: 'Entanglement Key & Merge Bay',
          direction: 'enter',
          targetScene: 'DIM4_LAB',
          anchor: new THREE.Vector3(0, 3.6, -2.6),
          drivePath: [new THREE.Vector3(0, 0, 3.8), new THREE.Vector3(0, 0, -4.4)],
        },
        {
          id: 'dim4_ext_to_hub',
          label: '5-Way Fair Crossroads',
          sublabel: 'Follow Sparkly Starlight Path',
          direction: 'down',
          targetScene: 'PAPER_HUB',
          anchor: new THREE.Vector3(5.2, 1.5, 8.2),
          drivePath: [new THREE.Vector3(2.0, 0, 8.8), new THREE.Vector3(0, 0, 13.0)],
        },
      ],
      hotspots: [
        {
          id: 'dim4_tardigrade_outside',
          label: 'Concrete Tardigrade (Outside)',
          anchor: new THREE.Vector3(0, 7.5, -5.2),
          hitObject: buildingHit,
          accent: '#FFD54F',
        },
        {
          id: 'dim4_petrov_outside',
          label: 'Dr. Marina Petrov',
          anchor: new THREE.Vector3(-5.8, 3.6, -1.8),
          hitObject: petrovHit,
          accent: '#69F0AE',
        },
        {
          id: 'origami_owl',
          label: 'Origami Archimedes',
          anchor: new THREE.Vector3(5.4, 3.0, 2.2),
          hitObject: owlHit,
          accent: '#FFD54F',
        },
        {
          id: 'paper_bridge_chime',
          label: 'Ring Starlight Rainbow Chime',
          anchor: new THREE.Vector3(-5.2, 4.7, 2.6),
          hitObject: chimeHit,
          accent: '#FF80AB',
          isCompleted: (p) => p.paperBridgeChimes,
        },
      ],
      update: (dt, elapsed, state) => {
        const chimed = state.puzzle.paperBridgeChimes;
        tardigrade.steam?.update(dt, 0.75);
        tardigrade.beaconMat.color.setHex(state.puzzle.cutePortalOpen ? 0xff8a65 : 0xffe082);
        tardigrade.beaconMat.emissive.setHex(state.puzzle.cutePortalOpen ? 0xff5722 : 0xffb300);
        sparklyPath.update(dt, elapsed);
        petrov.waveArm.rotation.z = -2.35 + Math.sin(elapsed * 3.4) * 0.25;
        origamiOwl.update(elapsed, chimed);
        chimeStar.rotation.y += dt * (chimed ? 4.2 : 0.9);
        chimeStar.position.y = 3.7 + Math.sin(elapsed * 3.0) * (chimed ? 0.24 : 0.06);
        chimeMat.color.setHex(chimed ? 0x80f0ff : 0xff80ab);
        chimeMat.emissive.setHex(chimed ? 0x00e5ff : 0xff4081);
        chimeMat.emissiveIntensity = chimed ? 1.35 : 0.4;
        kiteL.position.y = 8.2 + Math.sin(elapsed * (chimed ? 3.2 : 1.7)) * 0.5;
        kiteR.position.y = 8.6 + Math.cos(elapsed * (chimed ? 3.4 : 1.9)) * 0.5;
        dust.rotation.y = elapsed * 0.03;
      },
      dispose: () => {
        tardigrade.dispose();
        disposeGroup(root);
      },
    };
  }

  if (id === 'CONTEXT_SIM_LAB') {
    const root = new THREE.Group();
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 28),
      new THREE.MeshStandardMaterial({ map: textures.brushedMetalTex, color: 0x3b4858, roughness: 0.28, metalness: 0.65 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    root.add(floor);

    // Uploaded Geodesic Glass Observatory Bridge backdrop!
    const bridgeTex = textures.loadArtTexture(
      './assets/aistudio/Gemini_Generated_Image_le4qc5le4q-bad8e970f6f01e31_164e5fb5.jpg',
    );
    const backWall = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 15.5),
      new THREE.MeshBasicMaterial({ map: bridgeTex }),
    );
    backWall.position.set(0, 7.2, -9.8);
    root.add(backWall);

    // Station 1: Babylon Candle
    const candleBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.6, 1.8, 12),
      new THREE.MeshStandardMaterial({ color: 0xffe0b2, roughness: 0.55 }),
    );
    candleBase.position.set(-6.0, 0.9, -3.4);
    root.add(candleBase);
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xffd54f });
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.9, 10), flameMat);
    flame.position.set(-6.0, 2.35, -3.4);
    root.add(flame);
    const candleHit = makeHitProxy(2.6, 3.6, 2.6, -6.0, 1.9, -3.4, root);

    // Station 2: Crystalline Eye Bench
    const eyeSphereMat = new THREE.MeshStandardMaterial({
      color: 0x80d8ff,
      emissive: 0x00b0ff,
      emissiveIntensity: 0.4,
      roughness: 0.1,
      metalness: 0.5,
    });
    const eyeSphere = new THREE.Mesh(new THREE.SphereGeometry(0.92, 22, 18), eyeSphereMat);
    eyeSphere.position.set(-2.0, 2.3, -4.4);
    root.add(eyeSphere);
    const eyeHit = makeHitProxy(2.6, 3.4, 2.6, -2.0, 2.2, -4.4, root);

    // Station 3: Smart Dust Emitter + Reptilian ship that pops from flat 2D → full 3D!
    const shipGroup = new THREE.Group();
    shipGroup.position.set(1.9, 2.5, -4.8);
    const shipBody = new THREE.Mesh(
      new THREE.ConeGeometry(1.1, 2.9, 6),
      new THREE.MeshStandardMaterial({ color: 0x64ffda, emissive: 0x00bfa5, emissiveIntensity: 0.45, metalness: 0.65, roughness: 0.22 }),
    );
    shipBody.rotation.z = -Math.PI / 2;
    shipGroup.add(shipBody);
    root.add(shipGroup);
    const dustEmitHit = makeHitProxy(3.2, 3.4, 3.2, 1.9, 2.5, -4.8, root);

    // Charge-locked Smart-Dust Eye Matrix pedestal
    const eyePed = createPickupPedestal(root, textures, 6.2, -3.2, 0xffd54f, 1.25);
    const eyeMatrixObj = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.68, 1),
      new THREE.MeshStandardMaterial({
        color: 0xfff8e1,
        emissive: 0xffd54f,
        emissiveIntensity: 1.1,
        wireframe: false,
        roughness: 0.16,
      }),
    );
    eyeMatrixObj.position.set(6.2, 2.45, -3.2);
    root.add(eyeMatrixObj);
    const pickHit = makeHitProxy(2.8, 3.6, 2.8, 6.2, 2.2, -3.2, root);

    const dust = addAmbientDust(root, 54, 0xffd54f, 24, 10);

    return {
      id: 'CONTEXT_SIM_LAB',
      root,
      skyColor: 0x101c2d,
      fogColor: 0x142236,
      fogNear: 20,
      fogFar: 48,
      hemiSky: 0x90caf9,
      hemiGround: 0x1b2638,
      hemiIntensity: 1.35,
      keyColor: 0xfff3e0,
      keyIntensity: 1.9,
      keyPos: new THREE.Vector3(6, 14, 10),
      cameraPos: new THREE.Vector3(0, 5.2, 11.4),
      cameraLookAt: new THREE.Vector3(0, 2.8, -4.2),
      carSpawn: new THREE.Vector3(-0.6, 0, 4.8),
      carSpawnYaw: Math.PI,
      carBaseScale: 1.0,
      carZBounds: [-1, 6.2],
      arrows: [
        {
          id: 'context_back',
          label: 'Paper Fairy Hub',
          direction: 'down',
          targetScene: 'PAPER_HUB',
          anchor: new THREE.Vector3(0, 1.0, 7.6),
          drivePath: [new THREE.Vector3(0, 0, 5.6), new THREE.Vector3(0, 0, 8.2)],
        },
      ],
      hotspots: [
        {
          id: 'babylon_candle',
          label: 'Light Babylon Candle',
          anchor: new THREE.Vector3(-6.0, 3.6, -3.4),
          hitObject: candleHit,
          accent: '#FFD54F',
          isCompleted: (p) => p.babylonCandleLit,
        },
        {
          id: 'crystal_eye_bench',
          label: 'Build Crystalline Eyes',
          anchor: new THREE.Vector3(-2.0, 4.0, -4.4),
          hitObject: eyeHit,
          accent: '#80D8FF',
          isLocked: (p) => !p.babylonCandleLit,
          isCompleted: (p) => p.crystalEyeBuilt,
        },
        {
          id: 'smart_dust_emitter',
          label: 'Scatter Smart Dust (2D→3D)',
          anchor: new THREE.Vector3(1.9, 4.2, -4.8),
          hitObject: dustEmitHit,
          accent: '#64FFDA',
          isLocked: (p) => !p.crystalEyeBuilt,
          isCompleted: (p) => p.smartDustScattered,
        },
        {
          id: 'smart_dust_pickup',
          label: 'Take Eye Matrix',
          anchor: new THREE.Vector3(6.2, 3.9, -3.2),
          hitObject: pickHit,
          accent: '#FFD54F',
          isVisible: (_p, c) => !c.has('SMART_DUST_EYE'),
          isLocked: (p) => !p.smartDustScattered,
        },
      ],
      update: (dt, elapsed, state) => {
        const p = state.puzzle;
        const hasEye = state.collected.has('SMART_DUST_EYE');
        flame.visible = true;
        flame.scale.setScalar(p.babylonCandleLit ? 1.25 + Math.sin(elapsed * 11) * 0.16 : 0.45);
        eyeSphereMat.emissiveIntensity = p.crystalEyeBuilt ? 1.5 : 0.25;
        eyeSphere.rotation.y += dt * (p.crystalEyeBuilt ? 2.4 : 0.35);
        // Reptilian ship visibly inflates from flat 2D cutout (scale.z ≈ 0.08) to crisp 3D!
        const targetZ = p.smartDustScattered ? 1.0 : 0.08;
        shipGroup.scale.z = THREE.MathUtils.damp(shipGroup.scale.z, targetZ, 4.5, dt);
        shipGroup.position.y = 2.5 + Math.sin(elapsed * 2.2) * (p.smartDustScattered ? 0.32 : 0.04);
        shipGroup.rotation.y = elapsed * (p.smartDustScattered ? 1.1 : 0.08);
        eyePed.update(p.smartDustScattered, hasEye, elapsed);
        eyeMatrixObj.visible = !hasEye;
        eyeMatrixObj.rotation.y += dt * (p.smartDustScattered ? 3.2 : 0.5);
        dust.rotation.y = elapsed * 0.04;
      },
      dispose: () => {
        disposeGroup(root);
      },
    };
  }

  if (id === 'TITAN_ELECTRON_FORGE') {
    const root = new THREE.Group();
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(42, 34),
      new THREE.MeshStandardMaterial({ map: textures.parchmentGridTex, color: 0xd8e2ec, roughness: 0.72, metalness: 0.12 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    root.add(floor);

    // Colossal geometric stone Titans flanking the single-electron loop
    const titanMat = new THREE.MeshStandardMaterial({
      map: textures.concreteMap,
      color: 0x607d8b,
      roughness: 0.58,
      metalness: 0.32,
    });
    const makeTitan = (x: number) => {
      const g = new THREE.Group();
      g.position.set(x, 0, -8.2);
      const torso = new THREE.Mesh(new THREE.BoxGeometry(3.4, 6.2, 2.2), titanMat);
      torso.position.y = 3.1;
      g.add(torso);
      const head = new THREE.Mesh(new THREE.OctahedronGeometry(1.4, 0), titanMat);
      head.position.y = 7.4;
      g.add(head);
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0x80d8ff });
      const eye = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.24, 0.2), eyeMat);
      eye.position.set(0, 7.4, 1.15);
      g.add(eye);
      root.add(g);
      return { g, eyeMat };
    };
    const titanL = makeTitan(-7.8);
    const titanR = makeTitan(7.8);
    const titanHit = makeHitProxy(4.6, 8.6, 3.6, -7.8, 4.4, -8.2, root);

    // Spinning single-electron figure-8 / torus-knot worldline!
    const electronLoopMat = new THREE.MeshStandardMaterial({
      color: 0x80d8ff,
      emissive: 0x00b0ff,
      emissiveIntensity: 0.75,
      metalness: 0.7,
      roughness: 0.2,
    });
    const electronLoop = new THREE.Mesh(new THREE.TorusKnotGeometry(1.9, 0.14, 90, 12, 2, 3), electronLoopMat);
    electronLoop.position.set(0, 4.6, -7.0);
    root.add(electronLoop);

    // Three harmonic Fourier Pillars: Observation, Logos, Velocity
    const pillarConfigs = [
      { id: 'pillar_observation', label: 'Observation', x: -4.2, color: 0xffd54f },
      { id: 'pillar_logos', label: 'Logos', x: 0, color: 0x80d8ff },
      { id: 'pillar_velocity', label: 'Velocity', x: 4.2, color: 0xf48fb1 },
    ];
    const pillarMeshes: THREE.Mesh[] = [];
    const pillarHits: THREE.Object3D[] = [];
    pillarConfigs.forEach((cfg) => {
      const p = new THREE.Mesh(
        new THREE.CylinderGeometry(0.68, 0.85, 3.4, 8),
        new THREE.MeshStandardMaterial({
          color: cfg.color,
          emissive: cfg.color,
          emissiveIntensity: 0.22,
          roughness: 0.28,
          metalness: 0.65,
        }),
      );
      p.position.set(cfg.x, 1.7, -3.4);
      root.add(p);
      pillarMeshes.push(p);
      const hit = makeHitProxy(2.4, 4.0, 2.4, cfg.x, 2.0, -3.4, root);
      pillarHits.push(hit);
    });

    // Charge-locked Second Electron Core pedestal
    const corePed = createPickupPedestal(root, textures, 7.6, -2.6, 0x80d8ff, 1.25);
    const coreOrb = new THREE.Mesh(
      new THREE.TorusKnotGeometry(0.45, 0.12, 48, 8, 2, 3),
      new THREE.MeshStandardMaterial({
        color: 0xe1f5fe,
        emissive: 0x00e5ff,
        emissiveIntensity: 1.25,
        roughness: 0.15,
      }),
    );
    coreOrb.position.set(7.6, 2.5, -2.6);
    root.add(coreOrb);
    const coreHit = makeHitProxy(2.8, 3.6, 2.8, 7.6, 2.2, -2.6, root);

    const dust = addAmbientDust(root, 48, 0x80d8ff, 26, 12);

    return {
      id: 'TITAN_ELECTRON_FORGE',
      root,
      skyColor: 0x1e2c3e,
      fogColor: 0x26384d,
      fogNear: 20,
      fogFar: 52,
      hemiSky: 0xb3e5fc,
      hemiGround: 0x37474f,
      hemiIntensity: 1.35,
      keyColor: 0xfff8e1,
      keyIntensity: 2.0,
      keyPos: new THREE.Vector3(6, 18, 12),
      cameraPos: new THREE.Vector3(0, 5.8, 12.6),
      cameraLookAt: new THREE.Vector3(0, 3.2, -5.0),
      carSpawn: new THREE.Vector3(-1.2, 0, 4.4),
      carSpawnYaw: Math.PI,
      carBaseScale: 0.96,
      carZBounds: [-1, 6.2],
      arrows: [
        {
          id: 'forge_back',
          label: 'Paper Fairy Hub',
          direction: 'down',
          targetScene: 'PAPER_HUB',
          anchor: new THREE.Vector3(0, 1.0, 7.6),
          drivePath: [new THREE.Vector3(0, 0, 5.6), new THREE.Vector3(0, 0, 8.2)],
        },
      ],
      hotspots: [
        {
          id: 'wake_titans',
          label: 'Wake Forge Titans',
          anchor: new THREE.Vector3(-7.8, 9.2, -8.2),
          hitObject: titanHit,
          accent: '#90CAF9',
          isCompleted: (p) => p.titansAwakened,
        },
        ...pillarConfigs.map((cfg, idx) => ({
          id: cfg.id,
          label: `Align ${cfg.label}`,
          anchor: new THREE.Vector3(cfg.x, 4.0, -3.4),
          hitObject: pillarHits[idx],
          accent: `#${cfg.color.toString(16).padStart(6, '0')}`,
          isLocked: (p: { titansAwakened: boolean }) => !p.titansAwakened,
          isCompleted: (p: { fourierPillarsAligned: number }) => p.fourierPillarsAligned > idx,
        })),
        {
          id: 'second_electron_pickup',
          label: 'Take 2nd Electron Core',
          anchor: new THREE.Vector3(7.6, 4.0, -2.6),
          hitObject: coreHit,
          accent: '#80D8FF',
          isVisible: (_p, c) => !c.has('SECOND_ELECTRON'),
          isLocked: (p) => p.fourierPillarsAligned < 3,
        },
      ],
      update: (dt, elapsed, state) => {
        const awake = state.puzzle.titansAwakened;
        const aligned = state.puzzle.fourierPillarsAligned;
        const hasCore = state.collected.has('SECOND_ELECTRON');
        titanL.eyeMat.color.setHex(awake ? 0xffe082 : 0x455a64);
        titanR.eyeMat.color.setHex(awake ? 0xffe082 : 0x455a64);
        titanL.g.position.y = awake ? Math.sin(elapsed * 2.0) * 0.14 : 0;
        titanR.g.position.y = awake ? Math.sin(elapsed * 2.0 + 1) * 0.14 : 0;
        electronLoop.rotation.y += dt * (aligned >= 3 ? 2.8 : awake ? 1.4 : 0.4);
        electronLoop.rotation.x += dt * (aligned >= 3 ? 1.5 : 0.3);
        pillarMeshes.forEach((m, i) => {
          const mat = m.material as THREE.MeshStandardMaterial;
          mat.emissiveIntensity = aligned > i ? 1.4 : awake ? 0.45 : 0.14;
          m.position.y = 1.7 + (aligned > i ? Math.sin(elapsed * 3.5 + i) * 0.2 : 0);
        });
        corePed.update(aligned >= 3, hasCore, elapsed);
        coreOrb.visible = !hasCore;
        coreOrb.rotation.y += dt * (aligned >= 3 ? 3.5 : 0.5);
        dust.rotation.y = elapsed * 0.04;
      },
      dispose: () => {
        disposeGroup(root);
      },
    };
  }

  if (id === 'AEON_WETWARE_CORE') {
    const root = new THREE.Group();
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(38, 30),
      new THREE.MeshStandardMaterial({
        map: textures.wetwareBTreeTex,
        roughness: 0.22,
        metalness: 0.42,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    root.add(floor);

    // Sunlit Glass Informatics Lobby + Luminous Network Tree murals!
    const lobbyTex = textures.loadArtTexture('./assets/aistudio/informatics_glass_lobby.jpg');
    const netTex = textures.loadArtTexture(
      './assets/aistudio/5ORmG3f9ZidSXLi8cCPUgo9vAetBVyIVu-10957d2e1ab0d858_73a911f9.jpg',
    );
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(36, 16.5), new THREE.MeshBasicMaterial({ map: lobbyTex }));
    backWall.position.set(0, 7.6, -10.5);
    root.add(backWall);

    const leftPanel = new THREE.Mesh(new THREE.PlaneGeometry(14, 9), new THREE.MeshBasicMaterial({ map: netTex }));
    leftPanel.position.set(-13.8, 5.2, -3.5);
    leftPanel.rotation.y = Math.PI * 0.35;
    root.add(leftPanel);

    // Living central 3D Biological B-Tree of Aeons!
    const treeGroup = new THREE.Group();
    treeGroup.position.set(0, 0, -4.6);
    const trunkMat = new THREE.MeshStandardMaterial({
      color: 0xe8f5e9,
      emissive: 0x00e676,
      emissiveIntensity: 0.45,
      roughness: 0.22,
      metalness: 0.35,
    });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.88, 3.6, 12), trunkMat);
    trunk.position.y = 1.8;
    treeGroup.add(trunk);

    const branchOrbs: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const bx = Math.cos(ang) * 2.1;
      const bz = Math.sin(ang) * 1.4;
      const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, 2.8, 8), trunkMat);
      branch.position.set(bx * 0.5, 4.1, bz * 0.5);
      branch.rotation.z = -bx * 0.35;
      branch.rotation.x = bz * 0.35;
      treeGroup.add(branch);
      const leaf = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.55, 1),
        new THREE.MeshStandardMaterial({
          color: i % 2 === 0 ? 0xb9f6ca : 0xffe082,
          emissive: i % 2 === 0 ? 0x00e676 : 0xffd54f,
          emissiveIntensity: 0.9,
          roughness: 0.16,
        }),
      );
      leaf.position.set(bx, 5.2 + (i % 2) * 0.4, bz);
      treeGroup.add(leaf);
      branchOrbs.push(leaf);
    }
    root.add(treeGroup);

    const wetLever = createDetailedLever(root, textures, -5.0, -3.0, { accentHex: 0xb9f6ca, scale: 1.08 });
    const leverHit = makeHitProxy(2.8, 3.6, 2.8, -5.0, 1.9, -3.0, root);

    const aeonPed = createPickupPedestal(root, textures, 5.0, -3.0, 0xb9f6ca, 1.25);
    const aeonCrystal = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.74, 2),
      new THREE.MeshStandardMaterial({
        color: 0xe8f5e9,
        emissive: 0x00e676,
        emissiveIntensity: 1.25,
        roughness: 0.12,
        metalness: 0.4,
      }),
    );
    aeonCrystal.position.set(5.0, 2.5, -3.0);
    root.add(aeonCrystal);
    const aeonHit = makeHitProxy(2.8, 3.6, 2.8, 5.0, 2.2, -3.0, root);

    const dust = addAmbientDust(root, 60, 0xb9f6ca, 26, 11);

    return {
      id: 'AEON_WETWARE_CORE',
      root,
      skyColor: 0x0d2622,
      fogColor: 0x10322c,
      fogNear: 20,
      fogFar: 52,
      hemiSky: 0xb9f6ca,
      hemiGround: 0x0b1f1a,
      hemiIntensity: 1.45,
      keyColor: 0xfff8e1,
      keyIntensity: 2.0,
      keyPos: new THREE.Vector3(6, 16, 10),
      cameraPos: new THREE.Vector3(0, 5.4, 11.8),
      cameraLookAt: new THREE.Vector3(0, 3.4, -4.4),
      carSpawn: new THREE.Vector3(0, 0, 4.8),
      carSpawnYaw: Math.PI,
      carBaseScale: 1.0,
      carZBounds: [-1, 6.2],
      arrows: [
        {
          id: 'aeon_back',
          label: 'Paper Fairy Hub',
          direction: 'down',
          targetScene: 'PAPER_HUB',
          anchor: new THREE.Vector3(0, 1.0, 7.6),
          drivePath: [new THREE.Vector3(0, 0, 5.6), new THREE.Vector3(0, 0, 8.2)],
        },
      ],
      hotspots: [
        {
          id: 'build_wetware_lever',
          label: 'Grow Wetware B-Tree',
          anchor: new THREE.Vector3(-5.0, 3.9, -3.0),
          hitObject: leverHit,
          accent: '#B9F6CA',
          isCompleted: (p) => p.wetwareBuilt,
        },
        {
          id: 'aeon_btree_pickup',
          label: 'Claim Aeon B-Tree',
          anchor: new THREE.Vector3(5.0, 3.9, -3.0),
          hitObject: aeonHit,
          accent: '#B9F6CA',
          isVisible: (_p, c) => !c.has('AEON_BTREE'),
          isLocked: (p) => !p.wetwareBuilt,
        },
      ],
      update: (dt, elapsed, state) => {
        const built = state.puzzle.wetwareBuilt;
        const hasAeon = state.collected.has('AEON_BTREE');
        treeGroup.rotation.y += dt * (built ? 0.85 : 0.22);
        trunkMat.emissiveIntensity = built ? 1.05 + Math.sin(elapsed * 3) * 0.2 : 0.35;
        branchOrbs.forEach((orb, i) => {
          orb.scale.setScalar(built ? 1.25 + Math.sin(elapsed * 3.5 + i) * 0.14 : 0.72);
        });
        wetLever.update(dt, built, !built, elapsed);
        aeonPed.update(built, hasAeon, elapsed);
        aeonCrystal.visible = !hasAeon;
        aeonCrystal.rotation.y += dt * (built ? 3.5 : 0.6);
        aeonCrystal.position.y = 2.5 + Math.sin(elapsed * 3.0) * (built ? 0.28 : 0.06);
        dust.rotation.y = elapsed * 0.04;
      },
      dispose: () => {
        disposeGroup(root);
      },
    };
  }

  return null;
}
