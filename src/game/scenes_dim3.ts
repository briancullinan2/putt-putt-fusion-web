import * as THREE from 'three';
import { createScientistModel } from './characters';
import {
  addGroundLawn,
  buildConcreteTardigrade,
  createLightningRig,
  createSteamSystem,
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
  createDetailedLever,
  createDetailedVaultDoor,
  createPickupPedestal,
  createTheoreticalSprite,
} from './scenery';
import type { TextureBundle } from './textures';

/** Helper: stylized towering alien-cathedral or cryo pillar */
function addGothicColumn(
  parent: THREE.Group,
  mat: THREE.Material,
  x: number,
  z: number,
  h = 11.5,
  r = 0.65,
) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(r * 2.8, 0.9, r * 2.8), mat);
  plinth.position.y = 0.45;
  plinth.receiveShadow = true;
  g.add(plinth);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.82, r, h, 10), mat);
  shaft.position.y = h / 2 + 0.4;
  shaft.castShadow = true;
  g.add(shaft);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(r * 2.6, 0.75, r * 2.6), mat);
  cap.position.y = h + 0.4;
  g.add(cap);
  parent.add(g);
  return g;
}

/** Helper: glowing crystalline arachnid/spider queen silhouette */
function createSpiderQueenRig(parent: THREE.Group, x: number, y: number, z: number) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const obsMat = new THREE.MeshStandardMaterial({
    color: 0x1a0e28,
    roughness: 0.22,
    metalness: 0.85,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf48fb1,
    emissive: 0xd81b60,
    emissiveIntensity: 0.65,
    roughness: 0.24,
    metalness: 0.7,
  });
  const body = new THREE.Mesh(new THREE.SphereGeometry(1.15, 18, 14), obsMat);
  body.scale.set(1.0, 0.85, 1.3);
  g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 12), obsMat);
  head.position.set(0, 0.62, 1.05);
  g.add(head);
  // Crown halo
  const crown = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.08, 8, 20), goldMat);
  crown.rotation.x = Math.PI * 0.35;
  crown.position.set(0, 1.25, 0.95);
  g.add(crown);
  // Glowing eyes
  [-0.22, -0.09, 0.09, 0.22].forEach((ex, i) => {
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(i === 1 || i === 2 ? 0.11 : 0.075, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xffc1e3 }),
    );
    eye.position.set(ex, 0.72 + (i === 1 || i === 2 ? 0.04 : -0.05), 1.56);
    g.add(eye);
  });
  // Eight articulated obsidian legs
  const legs: THREE.Group[] = [];
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < 4; i++) {
      const leg = new THREE.Group();
      leg.position.set(side * 0.8, 0.15, 0.65 - i * 0.5);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 2.2, 8), obsMat);
      upper.position.set(side * 0.95, 0.65, 0);
      upper.rotation.z = side * -0.95;
      leg.add(upper);
      const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 2.6, 8), goldMat);
      lower.position.set(side * 2.15, -0.35, 0);
      lower.rotation.z = side * 0.28;
      leg.add(lower);
      g.add(leg);
      legs.push(leg);
    }
  }
  parent.add(g);
  return { group: g, legs, crown };
}

/**
 * Builds Dimension 3 (Arcane Quantum Spire) scenes:
 * - DIM3_INTERIOR: Obsidian-trimmed tardigrade refuel bay (4 sockets + Dr. Petrov + Dim 4 jump lever)
 * - DIM3_FORK: Mist of Coherence crossroads with 4 distinct portals
 * - SPIDER_VATICAN: Gothic rose-window basilica of the Spider Queen & Higgs silk loom
 * - QUANTUM_TIMELAB: Boiling quantum foam + server laser racks + Automated Anti-Timer
 * - STABILITY_ISLAND: Fog-shrouded golden island + coherence beacon + superheated H2O boiler
 * - REPTILIAN_MED: Cryo bulkhead clinic + Helium-3 third-eye memory slicer + Adrenochrome synth
 */
export function buildDim3Scene(id: string, textures: TextureBundle): BuiltScene | null {
  if (id === 'DIM3_INTERIOR') {
    const root = new THREE.Group();
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 28),
      new THREE.MeshStandardMaterial({
        map: textures.obsidianMarbleTex,
        roughness: 0.22,
        metalness: 0.45,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    root.add(floor);

    // Back apse wall + stained-glass accent mural
    const wallMat = new THREE.MeshStandardMaterial({
      map: textures.obsidianMarbleTex,
      color: 0x352c4a,
      roughness: 0.55,
      metalness: 0.35,
    });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(36, 13.5, 1.0), wallMat);
    backWall.position.set(0, 6.75, -10.5);
    root.add(backWall);

    const muralTex = textures.loadArtTexture('./assets/aistudio/1797392308384_ef8cda42.jpg');
    const mural = new THREE.Mesh(
      new THREE.PlaneGeometry(22, 10.5),
      new THREE.MeshBasicMaterial({ map: muralTex, color: 0xbda8d9 }),
    );
    mural.position.set(0, 6.6, -9.9);
    root.add(mural);

    [-12, 12].forEach((x) => {
      const sideWall = new THREE.Mesh(new THREE.BoxGeometry(1, 13.5, 28), wallMat);
      sideWall.position.set(x, 6.75, 0);
      root.add(sideWall);
      addGothicColumn(root, wallMat, x * 0.72, -6.2, 11.2, 0.55);
    });

    // Central Quantum Spire ZPE Core with 4 sockets
    const coreGroup = new THREE.Group();
    coreGroup.position.set(0, 0, -4.6);
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 3.8, 1.35, 20),
      new THREE.MeshStandardMaterial({ map: textures.brushedMetalTex, color: 0x3d3556, metalness: 0.78, roughness: 0.3 }),
    );
    plinth.position.y = 0.68;
    coreGroup.add(plinth);

    const rotorRings: THREE.Mesh[] = [];
    const ringColors = [0xf48fb1, 0x9575cd, 0x4dd0e1];
    [2.1, 1.55, 1.05].forEach((radius, idx) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.14, 12, 32),
        new THREE.MeshStandardMaterial({
          color: ringColors[idx],
          emissive: ringColors[idx],
          emissiveIntensity: 0.65,
          metalness: 0.7,
          roughness: 0.2,
        }),
      );
      ring.position.y = 4.3;
      coreGroup.add(ring);
      rotorRings.push(ring);
    });

    const coreOrbMat = new THREE.MeshStandardMaterial({
      color: 0x69f0ae,
      emissive: 0x9575cd,
      emissiveIntensity: 0.9,
      roughness: 0.15,
      metalness: 0.3,
    });
    const coreOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 2), coreOrbMat);
    coreOrb.position.y = 4.3;
    coreGroup.add(coreOrb);
    root.add(coreGroup);

    // 4 visible indicator orbs around the base for Higgs / Dark Energy / Heavium / Adrenochrome
    const socketColors = [0xf48fb1, 0x9575cd, 0x4dd0e1, 0x69f0ae];
    const socketMats = socketColors.map(
      (c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.15, roughness: 0.25 }),
    );
    socketMats.forEach((mat, i) => {
      const angle = ((i - 1.5) * 0.58);
      const sx = Math.sin(angle) * 3.15;
      const sz = -4.6 + Math.cos(angle) * 3.15;
      const ped = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.42, 1.5, 10),
        new THREE.MeshStandardMaterial({ map: textures.circuitMetalMap, roughness: 0.38, metalness: 0.75 }),
      );
      ped.position.set(sx, 0.75, sz);
      root.add(ped);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 14), mat);
      orb.position.set(sx, 1.78, sz);
      root.add(orb);
      addFloorConduit(root, sx, sz, 0, -4.6, socketColors[i]);
    });

    const coreHit = makeHitProxy(4.8, 5.8, 4.8, 0, 3.3, -4.6, root);

    // Dr. Petrov
    const petrov = createScientistModel(textures);
    petrov.group.position.set(-5.6, 0, -2.5);
    petrov.group.rotation.y = 0.65;
    root.add(petrov.group);
    const petrovHit = makeHitProxy(2.2, 3.4, 2.2, -5.6, 1.7, -2.5, root);

    // Unmistakable Dimension 4 Teleport Lever (unlocked when dim3Refueled!)
    const leverRig = createDetailedLever(root, textures, 5.8, -3.1, { accentHex: 0xffe082, scale: 1.08 });
    const leverHit = makeHitProxy(2.6, 3.6, 2.6, 5.8, 1.9, -3.1, root);

    // Exit blast door in the foreground edge / sign
    const exitDoor = createDetailedVaultDoor(root, textures, 0, 10.6, 5.2, 4.2, 0x6a5acd);
    const lightning = createLightningRig(root, 12, 0xf48fb1);
    const dust = addAmbientDust(root, 40, 0xf8bbd0, 24, 9);

    return {
      id: 'DIM3_INTERIOR',
      root,
      skyColor: 0x160f26,
      fogColor: 0x1a1230,
      fogNear: 18,
      fogFar: 46,
      hemiSky: 0xd1c4e9,
      hemiGround: 0x1e1328,
      hemiIntensity: 1.15,
      keyColor: 0xffe4f3,
      keyIntensity: 1.9,
      keyPos: new THREE.Vector3(6, 14, 10),
      cameraPos: new THREE.Vector3(0, 5.4, 11.4),
      cameraLookAt: new THREE.Vector3(0, 2.9, -3.6),
      carSpawn: new THREE.Vector3(-2.6, 0, 4.2),
      carSpawnYaw: 0.35,
      carBaseScale: 1.0,
      carZBounds: [-1.5, 6.2],
      arrows: [
        {
          id: 'dim3_to_ext',
          label: 'Go Outside',
          sublabel: 'Spire Tardigrade Courtyard',
          direction: 'down',
          targetScene: 'DIM3_EXTERIOR',
          anchor: new THREE.Vector3(2.2, 0.9, 6.8),
          drivePath: [new THREE.Vector3(1.2, 0, 5.4), new THREE.Vector3(2.0, 0, 8.2)],
        },
        {
          id: 'dim3_to_dim4_ext',
          label: 'Dim 4 Fairy Lab',
          sublabel: 'Enter Origami Tardigrade Lab',
          direction: 'up',
          targetScene: 'DIM4_LAB',
          anchor: new THREE.Vector3(0, 5.8, -5.2),
          drivePath: [new THREE.Vector3(0, 0, -1.5), new THREE.Vector3(0, 0, -4.5)],
        },
      ],
      hotspots: [
        {
          id: 'petrov_dim3',
          label: 'Dr. Petrov',
          anchor: new THREE.Vector3(-5.6, 3.6, -2.5),
          hitObject: petrovHit,
          accent: '#69F0AE',
        },
        {
          id: 'dim3_core',
          label: 'Quantum Spire Reactor',
          anchor: new THREE.Vector3(0, 6.4, -4.6),
          hitObject: coreHit,
          accent: '#F48FB1',
          isCompleted: (p) => p.dim3Refueled,
        },
        {
          id: 'dim3_teleport_lever',
          label: 'Jump to Dim 4 Fairy Lab',
          anchor: new THREE.Vector3(5.8, 3.9, -3.1),
          hitObject: leverHit,
          accent: '#FFE082',
          isLocked: (p) => !p.dim3Refueled,
          isCompleted: (p) => p.dimension4Reached,
        },
      ],
      update: (dt, elapsed, state) => {
        const p = state.puzzle;
        const speed = state.teleportStage === 'interior_spin' ? 6.2 : p.dim3Refueled ? 2.4 : 0.45;
        rotorRings.forEach((r, i) => {
          r.rotation.x += dt * speed * (i % 2 === 0 ? 1 : -0.7);
          r.rotation.y += dt * speed * (0.6 + i * 0.28);
        });
        coreOrb.rotation.y += dt * speed * 1.3;
        coreOrbMat.emissiveIntensity = p.dim3Refueled ? 1.5 + Math.sin(elapsed * 7) * 0.4 : 0.65;
        socketMats[0].emissiveIntensity = p.higgsInstalled ? 1.5 : 0.14;
        socketMats[1].emissiveIntensity = p.darkEnergyInstalled ? 1.5 : 0.14;
        socketMats[2].emissiveIntensity = p.heaviumInstalled ? 1.5 : 0.14;
        socketMats[3].emissiveIntensity = p.adrenochromeTaken ? 1.5 : 0.14;
        leverRig.update(dt, p.dimension4Reached, p.dim3Refueled && !p.dimension4Reached, elapsed);
        exitDoor.update(dt, state.driveDoorOpen > 0.2, elapsed);
        petrov.group.rotation.y = 0.65 + Math.sin(elapsed * 1.4) * 0.08;
        lightning.update(
          4.2,
          5.6,
          state.teleportStage === 'interior_spin' ? 1.0 : p.dim3Refueled ? 0.35 : 0,
          elapsed,
        );
        dust.rotation.y = elapsed * 0.04;
      },
      dispose: () => {
        lightning.dispose();
        disposeGroup(root);
      },
    };
  }

  if (id === 'DIM3_FORK') {
    const root = new THREE.Group();
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(76, 76),
      new THREE.MeshStandardMaterial({
        map: textures.coherenceMistTex,
        roughness: 0.72,
        metalness: 0.18,
      }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    root.add(ground);

    // Central raised stone crossroads plaza
    const plaza = new THREE.Mesh(
      new THREE.CylinderGeometry(8.5, 9.6, 0.38, 12),
      new THREE.MeshStandardMaterial({ map: textures.obsidianMarbleTex, roughness: 0.42, metalness: 0.35 }),
    );
    plaza.position.y = 0.15;
    plaza.receiveShadow = true;
    root.add(plaza);

    // Distant floating cathedral / server / island / clinic silhouettes
    const archMat = new THREE.MeshStandardMaterial({
      map: textures.obsidianMarbleTex,
      color: 0x3b2c4e,
      roughness: 0.48,
      metalness: 0.4,
    });
    const makeLandmarkPortal = (x: number, z: number, colorHex: number, title: string, sub: string) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.lookAt(0, 0, 2);
      [-2.3, 2.3].forEach((px) => {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.9, 6.2, 0.9), archMat);
        col.position.set(px, 3.1, 0);
        g.add(col);
      });
      const top = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.95, 1.1), archMat);
      top.position.set(0, 6.4, 0);
      g.add(top);
      const glow = new THREE.Mesh(
        new THREE.PlaneGeometry(3.8, 5.2),
        new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.28, side: THREE.DoubleSide }),
      );
      glow.position.set(0, 3.0, 0);
      g.add(glow);
      const signTex = textures.makeSignTexture(title, sub, '#1a1230', '#ffffff', `#${colorHex.toString(16).padStart(6, '0')}`);
      const sign = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.35, 0.2), new THREE.MeshBasicMaterial({ map: signTex }));
      sign.position.set(0, 7.65, 0.1);
      g.add(sign);
      root.add(g);
      return glow;
    };

    const pWest = makeLandmarkPortal(-13.5, -5.5, 0xf48fb1, 'SPIDER VATICAN', 'Higgs Silk Loom');
    const pNorth = makeLandmarkPortal(0, -14.5, 0x9575cd, 'ANTI-TIMER LAB', 'Quantum Foam');
    const pEast = makeLandmarkPortal(13.5, -5.5, 0x4dd0e1, 'STABILITY ISLE', 'Mist & Heavium');

    // Visible obsidian roads connecting T-Junction stem and all 3 arcane portals!
    addRoadStrip(root, 0, 14, 0, 0, { width: 5.2, colorHex: 0x2c2240, kerbHex: 0x9575cd, stripeHex: 0xf48fb1, y: 0.22 });
    addRoadStrip(root, 0, -1, -13.5, -5.5, { width: 4.4, colorHex: 0x2c2240, stripeHex: 0xf48fb1, y: 0.22 });
    addRoadStrip(root, 0, -1, 0, -14.5, { width: 4.4, colorHex: 0x2c2240, stripeHex: 0x9575cd, y: 0.22 });
    addRoadStrip(root, 0, -1, 13.5, -5.5, { width: 4.4, colorHex: 0x2c2240, stripeHex: 0x4dd0e1, y: 0.22 });

    // Swirling coherence mist ring
    const mistSteam = createSteamSystem(
      root,
      textures.steamTex,
      [
        { origin: new THREE.Vector3(-8, 0.6, -9), dir: new THREE.Vector3(0.4, 0.5, 0.2), spread: 1.5 },
        { origin: new THREE.Vector3(9, 0.6, -8), dir: new THREE.Vector3(-0.3, 0.5, 0.2), spread: 1.6 },
      ],
      10,
      0xc5cae9,
    );
    const dust = addAmbientDust(root, 48, 0xb39ddb, 34, 12);

    return {
      id: 'DIM3_FORK',
      root,
      skyColor: 0x201538,
      fogColor: 0x2a1d48,
      fogNear: 16,
      fogFar: 52,
      hemiSky: 0xd1c4e9,
      hemiGround: 0x1d2638,
      hemiIntensity: 1.25,
      keyColor: 0xf8bbd0,
      keyIntensity: 1.65,
      keyPos: new THREE.Vector3(-8, 18, 12),
      cameraPos: new THREE.Vector3(0, 7.6, 15.8),
      cameraLookAt: new THREE.Vector3(0, 2.5, -5.5),
      carSpawn: new THREE.Vector3(0, 0, 5.2),
      carSpawnYaw: Math.PI,
      carBaseScale: 0.92,
      carZBounds: [-8, 8.5],
      arrows: [
        {
          id: 'fork3_to_troad',
          label: 'Coherence T-Road',
          sublabel: 'Back toward Lab & Med',
          direction: 'down',
          targetScene: 'DIM3_T_ROAD',
          anchor: new THREE.Vector3(0, 1.0, 9.2),
          drivePath: [new THREE.Vector3(0, 0, 6.2), new THREE.Vector3(0, 0, 9.6)],
        },
        {
          id: 'fork3_to_vatican',
          label: "Spider Queen's Vatican",
          sublabel: 'Get Higgs Boson',
          direction: 'left',
          targetScene: 'SPIDER_VATICAN',
          anchor: new THREE.Vector3(-10.5, 1.8, -4.4),
          drivePath: [new THREE.Vector3(-5.2, 0, -1.2), new THREE.Vector3(-11.2, 0, -4.6)],
        },
        {
          id: 'fork3_to_timelab',
          label: 'Anti-Timer Lab',
          sublabel: 'Get Dark Energy',
          direction: 'up',
          targetScene: 'QUANTUM_TIMELAB',
          anchor: new THREE.Vector3(0, 1.8, -11.4),
          drivePath: [new THREE.Vector3(0, 0, -3.5), new THREE.Vector3(0, 0, -12.0)],
        },
        {
          id: 'fork3_to_island',
          label: 'Island of Stability',
          sublabel: 'Mist & Heavium-H₂O',
          direction: 'right',
          targetScene: 'STABILITY_ISLAND',
          anchor: new THREE.Vector3(10.5, 1.8, -4.4),
          drivePath: [new THREE.Vector3(5.2, 0, -1.2), new THREE.Vector3(11.2, 0, -4.6)],
        },
      ],
      hotspots: [],
      update: (dt, elapsed) => {
        [pWest, pNorth, pEast].forEach((m, i) => {
          (m.material as THREE.MeshBasicMaterial).opacity = 0.24 + Math.sin(elapsed * 2.2 + i) * 0.08;
        });
        mistSteam.update(dt);
        dust.rotation.y = elapsed * 0.035;
      },
      dispose: () => {
        mistSteam.dispose();
        disposeGroup(root);
      },
    };
  }

  if (id === 'SPIDER_VATICAN') {
    const root = new THREE.Group();
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 28),
      new THREE.MeshStandardMaterial({
        map: textures.obsidianMarbleTex,
        roughness: 0.18,
        metalness: 0.52,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    root.add(floor);

    const wallMat = new THREE.MeshStandardMaterial({
      map: textures.obsidianMarbleTex,
      color: 0x2a1d35,
      roughness: 0.45,
      metalness: 0.42,
    });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(34, 15, 1.2), wallMat);
    backWall.position.set(0, 7.5, -10.2);
    root.add(backWall);

    // Monumental glowing Gothic Spider Rose Window!
    const roseWindow = new THREE.Mesh(
      new THREE.CircleGeometry(5.6, 32),
      new THREE.MeshBasicMaterial({ map: textures.stainedGlassTex }),
    );
    roseWindow.position.set(0, 7.8, -9.45);
    root.add(roseWindow);

    const roseRim = new THREE.Mesh(
      new THREE.TorusGeometry(5.65, 0.35, 12, 32),
      new THREE.MeshStandardMaterial({ color: 0xd4a45a, metalness: 0.85, roughness: 0.22 }),
    );
    roseRim.position.set(0, 7.8, -9.35);
    root.add(roseRim);

    [-10, -5.8, 5.8, 10].forEach((x) => addGothicColumn(root, wallMat, x, -6.5, 12.6, 0.6));

    // Spider Queen suspended in front of the rose window
    const queen = createSpiderQueenRig(root, 0, 6.2, -6.6);
    const queenHit = makeHitProxy(4.6, 4.2, 4.2, 0, 6.2, -6.4, root);

    // Golden silk loom pedestal (spin to charge Higgs boson!)
    const loomMat = new THREE.MeshStandardMaterial({
      color: 0xf48fb1,
      emissive: 0xc2185b,
      emissiveIntensity: 0.45,
      metalness: 0.72,
      roughness: 0.22,
    });
    const loomRing = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.14, 10, 28), loomMat);
    loomRing.position.set(-4.6, 2.35, -3.2);
    root.add(loomRing);
    const loomBase = new THREE.Mesh(
      new THREE.CylinderGeometry(1.2, 1.5, 0.9, 12),
      new THREE.MeshStandardMaterial({ map: textures.brushedMetalTex, color: 0x3a2844, metalness: 0.75, roughness: 0.3 }),
    );
    loomBase.position.set(-4.6, 0.45, -3.2);
    root.add(loomBase);
    const loomHit = makeHitProxy(3.4, 3.8, 3.2, -4.6, 2.1, -3.2, root);

    // Charge-locked pedestal for HIGGS_BOSON
    const higgsPed = createPickupPedestal(root, textures, 4.8, -3.0, 0xf48fb1, 1.25);
    const higgsOrb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.68, 2),
      new THREE.MeshStandardMaterial({
        color: 0xfce4ec,
        emissive: 0xf48fb1,
        emissiveIntensity: 1.15,
        roughness: 0.14,
        metalness: 0.55,
      }),
    );
    higgsOrb.position.set(4.8, 2.45, -3.0);
    root.add(higgsOrb);
    const higgsHit = makeHitProxy(2.8, 3.6, 2.8, 4.8, 2.2, -3.0, root);

    addFloorConduit(root, -4.6, -3.2, 0, -5.0, 0xf48fb1);
    addFloorConduit(root, 0, -5.0, 4.8, -3.0, 0xf48fb1);
    createTheoreticalSprite(root, textures, './assets/aistudio/sprite_higgs_boson.jpg', 5.8, 4.9, -4.2, 2.2, 0xf48fb1);
    const dust = addAmbientDust(root, 46, 0xf8bbd0, 24, 12);

    return {
      id: 'SPIDER_VATICAN',
      root,
      skyColor: 0x150a20,
      fogColor: 0x1b0e28,
      fogNear: 18,
      fogFar: 44,
      hemiSky: 0xf8bbd0,
      hemiGround: 0x1a0c26,
      hemiIntensity: 1.15,
      keyColor: 0xffd1e6,
      keyIntensity: 1.95,
      keyPos: new THREE.Vector3(4, 15, 10),
      cameraPos: new THREE.Vector3(0, 5.2, 11.4),
      cameraLookAt: new THREE.Vector3(0, 3.6, -4.0),
      carSpawn: new THREE.Vector3(-0.2, 0, 4.8),
      carSpawnYaw: Math.PI,
      carBaseScale: 1.0,
      carZBounds: [-1, 6.2],
      arrows: [
        {
          id: 'vatican_back',
          label: 'Mist Crossroads',
          direction: 'down',
          targetScene: 'DIM3_FORK',
          anchor: new THREE.Vector3(0, 1.0, 7.6),
          drivePath: [new THREE.Vector3(0, 0, 5.6), new THREE.Vector3(0, 0, 8.2)],
        },
      ],
      hotspots: [
        {
          id: 'spider_queen',
          label: 'Spider Queen',
          anchor: new THREE.Vector3(0, 8.2, -6.2),
          hitObject: queenHit,
          accent: '#F48FB1',
        },
        {
          id: 'spider_loom',
          label: 'Spin Higgs Silk Loom',
          anchor: new THREE.Vector3(-4.6, 4.3, -3.2),
          hitObject: loomHit,
          accent: '#FF80AB',
          isCompleted: (p) => p.spiderWebSpun,
        },
        {
          id: 'higgs_pickup',
          label: 'Take Higgs Boson',
          anchor: new THREE.Vector3(4.8, 3.9, -3.0),
          hitObject: higgsHit,
          accent: '#F48FB1',
          isVisible: (_p, c) => !c.has('HIGGS_BOSON'),
          isLocked: (p) => !p.spiderWebSpun,
        },
      ],
      update: (dt, elapsed, state) => {
        const spun = state.puzzle.spiderWebSpun;
        const hasHiggs = state.collected.has('HIGGS_BOSON');
        queen.group.position.y = 6.2 + Math.sin(elapsed * 1.4) * 0.28;
        queen.crown.rotation.z = elapsed * 0.8;
        queen.legs.forEach((leg, i) => {
          leg.rotation.x = Math.sin(elapsed * 2.1 + i * 0.7) * 0.08;
        });
        loomRing.rotation.y += dt * (spun ? 4.2 : 0.45);
        loomRing.rotation.x += dt * (spun ? 2.1 : 0.15);
        loomMat.emissiveIntensity = spun ? 1.4 + Math.sin(elapsed * 5) * 0.35 : 0.35;
        higgsPed.update(spun, hasHiggs, elapsed);
        higgsOrb.visible = !hasHiggs;
        higgsOrb.position.y = 2.45 + Math.sin(elapsed * 3.0) * (spun ? 0.28 : 0.06);
        higgsOrb.rotation.y += dt * (spun ? 3.2 : 0.5);
        dust.rotation.y = elapsed * 0.04;
      },
      dispose: () => {
        disposeGroup(root);
      },
    };
  }

  if (id === 'QUANTUM_TIMELAB') {
    const root = new THREE.Group();
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 28),
      new THREE.MeshStandardMaterial({
        map: textures.coherenceMistTex,
        color: 0x5c4b8a,
        roughness: 0.26,
        metalness: 0.55,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    root.add(floor);

    // Uploaded Server Racks & Lasers hitting holographic shield above quantum foam!
    const bgTex = textures.loadArtTexture(
      './assets/aistudio/watermarked_img_17725590384759030-9c0ace82106c705e_5ff5b40c.jpg',
    );
    const backWall = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 15.5),
      new THREE.MeshBasicMaterial({ map: bgTex }),
    );
    backWall.position.set(0, 7.2, -9.8);
    root.add(backWall);

    // Left/right sci-fi server rack pillars
    addSciFiConsolePillar(root, textures, -8.5, -5.2, 0.5, 0x9575cd);
    addSciFiConsolePillar(root, textures, 8.5, -5.2, -0.5, 0x4dd0e1);

    // Central Automated Wormhole Anti-Timer counter-rotating gyroscope
    const timerGroup = new THREE.Group();
    timerGroup.position.set(0, 4.1, -4.6);
    const ringA = new THREE.Mesh(
      new THREE.TorusGeometry(2.5, 0.16, 12, 36),
      new THREE.MeshStandardMaterial({ color: 0x9575cd, emissive: 0x673ab7, emissiveIntensity: 0.75, metalness: 0.8 }),
    );
    const ringB = new THREE.Mesh(
      new THREE.TorusGeometry(1.75, 0.13, 12, 32),
      new THREE.MeshStandardMaterial({ color: 0x4dd0e1, emissive: 0x00acc1, emissiveIntensity: 0.85, metalness: 0.8 }),
    );
    const foamCore = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.92, 1),
      new THREE.MeshStandardMaterial({ color: 0xd1c4e9, emissive: 0x7c4dff, emissiveIntensity: 0.9, wireframe: true }),
    );
    timerGroup.add(ringA, ringB, foamCore);
    root.add(timerGroup);

    // Detailed Lever to implant Quantum Foam into the Anti-Timer!
    const foamLever = createDetailedLever(root, textures, -5.0, -3.1, { accentHex: 0x4dd0e1, scale: 1.08 });
    const leverHit = makeHitProxy(2.8, 3.6, 2.8, -5.0, 1.9, -3.1, root);

    // Charge-locked Dark Energy pedestal
    const darkPed = createPickupPedestal(root, textures, 5.0, -3.1, 0x9575cd, 1.25);
    const darkOrb = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.68, 0),
      new THREE.MeshStandardMaterial({
        color: 0x311b92,
        emissive: 0xb388ff,
        emissiveIntensity: 1.1,
        roughness: 0.18,
        metalness: 0.75,
      }),
    );
    darkOrb.position.set(5.0, 2.45, -3.1);
    root.add(darkOrb);
    const darkHit = makeHitProxy(2.8, 3.6, 2.8, 5.0, 2.2, -3.1, root);

    createTheoreticalSprite(root, textures, './assets/aistudio/sprite_dark_energy.jpg', 5.8, 4.9, -4.2, 2.1, 0x9575cd);
    createTheoreticalSprite(root, textures, './assets/aistudio/sprite_quantum_foam.jpg', -5.8, 4.5, -4.2, 1.9, 0xb2ff59);
    const dust = addAmbientDust(root, 45, 0xb388ff, 24, 11);

    return {
      id: 'QUANTUM_TIMELAB',
      root,
      skyColor: 0x0e0a20,
      fogColor: 0x160f30,
      fogNear: 20,
      fogFar: 46,
      hemiSky: 0x9575cd,
      hemiGround: 0x0f1a2a,
      hemiIntensity: 1.2,
      keyColor: 0xd1c4e9,
      keyIntensity: 1.8,
      keyPos: new THREE.Vector3(5, 13, 10),
      cameraPos: new THREE.Vector3(0, 5.2, 11.4),
      cameraLookAt: new THREE.Vector3(0, 3.2, -4.0),
      carSpawn: new THREE.Vector3(-0.2, 0, 4.6),
      carSpawnYaw: Math.PI,
      carBaseScale: 1.0,
      carZBounds: [-1, 6.2],
      arrows: [
        {
          id: 'timelab_back',
          label: 'Mist Crossroads',
          direction: 'down',
          targetScene: 'DIM3_FORK',
          anchor: new THREE.Vector3(0, 1.0, 7.6),
          drivePath: [new THREE.Vector3(0, 0, 5.6), new THREE.Vector3(0, 0, 8.2)],
        },
      ],
      hotspots: [
        {
          id: 'implant_foam_lever',
          label: 'Implant Quantum Foam',
          anchor: new THREE.Vector3(-5.0, 3.9, -3.1),
          hitObject: leverHit,
          accent: '#4DD0E1',
          isCompleted: (p) => p.quantumFoamImplanted,
        },
        {
          id: 'dark_energy_pickup',
          label: 'Take Dark Energy',
          anchor: new THREE.Vector3(5.0, 3.9, -3.1),
          hitObject: darkHit,
          accent: '#9575CD',
          isVisible: (_p, c) => !c.has('DARK_ENERGY'),
          isLocked: (p) => !p.quantumFoamImplanted,
        },
      ],
      update: (dt, elapsed, state) => {
        const implanted = state.puzzle.quantumFoamImplanted;
        const hasDark = state.collected.has('DARK_ENERGY');
        ringA.rotation.y += dt * (implanted ? 3.5 : 0.7);
        ringA.rotation.x += dt * (implanted ? 1.8 : 0.25);
        ringB.rotation.z -= dt * (implanted ? 4.2 : 0.9);
        foamCore.rotation.y -= dt * (implanted ? 5.0 : 0.8);
        foamCore.scale.setScalar(implanted ? 1.2 + Math.sin(elapsed * 6) * 0.14 : 0.88);
        foamLever.update(dt, implanted, !implanted, elapsed);
        darkPed.update(implanted, hasDark, elapsed);
        darkOrb.visible = !hasDark;
        darkOrb.rotation.y += dt * (implanted ? 3.4 : 0.45);
        darkOrb.position.y = 2.45 + Math.sin(elapsed * 3.1) * (implanted ? 0.28 : 0.06);
        dust.rotation.y = elapsed * 0.04;
      },
      dispose: () => {
        disposeGroup(root);
      },
    };
  }

  if (id === 'STABILITY_ISLAND') {
    const root = new THREE.Group();
    // Quantum mist ocean floor
    const ocean = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 80),
      new THREE.MeshStandardMaterial({
        map: textures.coherenceMistTex,
        color: 0x4dd0e1,
        roughness: 0.35,
        metalness: 0.35,
      }),
    );
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.y = -0.35;
    root.add(ocean);

    // Central golden Island of Stability plateau
    const island = new THREE.Mesh(
      new THREE.CylinderGeometry(8.8, 11.4, 0.9, 16),
      new THREE.MeshStandardMaterial({ map: textures.sandstoneMap, color: 0xe0d2a8, roughness: 0.8, metalness: 0.12 }),
    );
    island.position.set(0, -0.05, -2.5);
    island.receiveShadow = true;
    root.add(island);

    // Coherence beacon tower (click to clear the Mist of Coherence!)
    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0x4dd0e1,
      emissive: 0x00bcd4,
      emissiveIntensity: 0.55,
      roughness: 0.2,
    });
    const beaconBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.35, 3.2, 12),
      new THREE.MeshStandardMaterial({ map: textures.brushedMetalTex, color: 0x3b4d5a, metalness: 0.72, roughness: 0.3 }),
    );
    beaconBase.position.set(-4.8, 1.6, -4.2);
    root.add(beaconBase);
    const beaconCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.88, 0), beaconMat);
    beaconCrystal.position.set(-4.8, 4.1, -4.2);
    root.add(beaconCrystal);
    const beaconHit = makeHitProxy(3.0, 5.2, 3.0, -4.8, 2.7, -4.2, root);

    // Superheated H2O pressure boiler + Lever
    const boiler = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 1.5, 3.4, 20),
      new THREE.MeshStandardMaterial({ map: textures.brushedMetalTex, color: 0xc27b48, metalness: 0.72, roughness: 0.28 }),
    );
    boiler.position.set(0.2, 1.9, -6.2);
    root.add(boiler);
    const boilerDome = new THREE.Mesh(
      new THREE.SphereGeometry(1.5, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ map: textures.brushedMetalTex, color: 0xd9a85d, metalness: 0.78, roughness: 0.25 }),
    );
    boilerDome.position.set(0.2, 3.6, -6.2);
    root.add(boilerDome);

    const waterLever = createDetailedLever(root, textures, 0.2, -3.6, { accentHex: 0xff7043, scale: 1.05 });
    const waterHit = makeHitProxy(2.8, 3.6, 2.8, 0.2, 1.9, -3.6, root);

    // Charge-locked Heavium-H2O pedestal
    const heaviumPed = createPickupPedestal(root, textures, 5.0, -3.4, 0x4dd0e1, 1.25);
    const heaviumOrb = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 1.45, 14),
      new THREE.MeshStandardMaterial({
        color: 0xe0f7fa,
        emissive: 0x00e5ff,
        emissiveIntensity: 1.0,
        roughness: 0.14,
        metalness: 0.4,
      }),
    );
    heaviumOrb.position.set(5.0, 2.4, -3.4);
    root.add(heaviumOrb);
    const heaviumHit = makeHitProxy(2.8, 3.6, 2.8, 5.0, 2.2, -3.4, root);

    // Thick shimmering Mist of Coherence veil that parts when mistCleared = true!
    const mistVeilMat = new THREE.MeshBasicMaterial({
      color: 0xd0f0ff,
      transparent: true,
      opacity: 0.46,
      side: THREE.DoubleSide,
    });
    const mistVeil = new THREE.Mesh(new THREE.PlaneGeometry(28, 12), mistVeilMat);
    mistVeil.position.set(0, 4.5, -1.6);
    root.add(mistVeil);

    const steam = createSteamSystem(
      root,
      textures.steamTex,
      [{ origin: new THREE.Vector3(0.2, 4.8, -6.2), dir: new THREE.Vector3(0, 1.2, 0), spread: 0.6 }],
      14,
      0xe0f7fa,
    );

    return {
      id: 'STABILITY_ISLAND',
      root,
      skyColor: 0x26485e,
      fogColor: 0x7cb0c4,
      fogNear: 14,
      fogFar: 46,
      hemiSky: 0xe0f7fa,
      hemiGround: 0x3b4d5a,
      hemiIntensity: 1.45,
      keyColor: 0xfff3e0,
      keyIntensity: 2.0,
      keyPos: new THREE.Vector3(8, 16, 10),
      cameraPos: new THREE.Vector3(0, 5.4, 11.8),
      cameraLookAt: new THREE.Vector3(0, 2.3, -3.8),
      carSpawn: new THREE.Vector3(-1.4, 0, 3.4),
      carSpawnYaw: 0.25,
      carBaseScale: 0.96,
      carZBounds: [-1, 5.6],
      arrows: [
        {
          id: 'island_back',
          label: 'Mist Crossroads',
          direction: 'down',
          targetScene: 'DIM3_FORK',
          anchor: new THREE.Vector3(0, 1.0, 6.8),
          drivePath: [new THREE.Vector3(0, 0, 4.8), new THREE.Vector3(0, 0, 7.6)],
        },
      ],
      hotspots: [
        {
          id: 'clear_mist_beacon',
          label: 'Part Mist of Coherence',
          anchor: new THREE.Vector3(-4.8, 5.4, -4.2),
          hitObject: beaconHit,
          accent: '#4DD0E1',
          isCompleted: (p) => p.mistCleared,
        },
        {
          id: 'superheat_water_lever',
          label: 'Superheat H₂O Boiler',
          anchor: new THREE.Vector3(0.2, 4.0, -3.6),
          hitObject: waterHit,
          accent: '#FF7043',
          isLocked: (p) => !p.mistCleared,
          isCompleted: (p) => p.waterSuperheated,
        },
        {
          id: 'heavium_pickup',
          label: 'Take Heavium-H₂O',
          anchor: new THREE.Vector3(5.0, 3.9, -3.4),
          hitObject: heaviumHit,
          accent: '#4DD0E1',
          isVisible: (_p, c) => !c.has('HEAVIUM_H2O'),
          isLocked: (p) => !(p.mistCleared && p.waterSuperheated),
        },
      ],
      update: (dt, elapsed, state) => {
        const cleared = state.puzzle.mistCleared;
        const heated = state.puzzle.waterSuperheated;
        const hasHeavium = state.collected.has('HEAVIUM_H2O');
        mistVeilMat.opacity = THREE.MathUtils.damp(mistVeilMat.opacity, cleared ? 0.0 : 0.44, 2.5, dt);
        mistVeil.visible = mistVeilMat.opacity > 0.02;
        beaconCrystal.rotation.y += dt * (cleared ? 3.5 : 0.8);
        beaconCrystal.position.y = 4.1 + Math.sin(elapsed * 2.5) * 0.2;
        beaconMat.emissiveIntensity = cleared ? 1.55 : 0.45;
        waterLever.update(dt, heated, cleared && !heated, elapsed);
        heaviumPed.update(cleared && heated, hasHeavium, elapsed);
        heaviumOrb.visible = !hasHeavium;
        heaviumOrb.rotation.y += dt * (heated ? 3.2 : 0.5);
        heaviumOrb.position.y = 2.4 + Math.sin(elapsed * 3.0) * (heated ? 0.25 : 0.06);
        steam.update(dt);
      },
      dispose: () => {
        steam.dispose();
        disposeGroup(root);
      },
    };
  }

  if (id === 'REPTILIAN_MED') {
    const root = new THREE.Group();
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 28),
      new THREE.MeshStandardMaterial({
        map: textures.reptileScaleTex,
        roughness: 0.26,
        metalness: 0.35,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    root.add(floor);

    // Uploaded Cryo Neural Eye & Ice Memory Cubes mural
    const medTex = textures.loadArtTexture('./assets/aistudio/1797307725337_e49dc171.jpg');
    const backWall = new THREE.Mesh(
      new THREE.PlaneGeometry(32, 14.5),
      new THREE.MeshBasicMaterial({ map: medTex }),
    );
    backWall.position.set(0, 6.8, -9.8);
    root.add(backWall);

    // Massive unmistakable bulkhead cryo chamber vault door!
    const cryoDoor = createDetailedVaultDoor(root, textures, -4.8, -5.2, 5.2, 4.6, 0x26a69a);
    const medPodHit = makeHitProxy(4.4, 4.8, 3.0, -4.8, 2.4, -4.6, root);

    // Luminous third-eye peep-hole prism behind the cryo vault door
    const thirdEyeMat = new THREE.MeshStandardMaterial({
      color: 0x64ffda,
      emissive: 0x00bfa5,
      emissiveIntensity: 0.65,
      roughness: 0.12,
    });
    const thirdEye = new THREE.Mesh(new THREE.SphereGeometry(0.95, 20, 16), thirdEyeMat);
    thirdEye.position.set(-4.8, 2.5, -6.5);
    root.add(thirdEye);

    // Near-0 K Cryo Memory Slice Lever
    const sliceLever = createDetailedLever(root, textures, 0.2, -3.2, { accentHex: 0x64ffda, scale: 1.08 });
    const sliceHit = makeHitProxy(2.8, 3.6, 2.8, 0.2, 1.9, -3.2, root);

    // Charge-locked Synthesized Adrenochrome pedestal
    const adrenoPed = createPickupPedestal(root, textures, 5.2, -3.2, 0x69f0ae, 1.25);
    const adrenoVial = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.44, 1.4, 14),
      new THREE.MeshStandardMaterial({
        color: 0xe8f5e9,
        emissive: 0x00e676,
        emissiveIntensity: 1.1,
        roughness: 0.14,
      }),
    );
    adrenoVial.position.set(5.2, 2.4, -3.2);
    root.add(adrenoVial);
    const adrenoHit = makeHitProxy(2.8, 3.6, 2.8, 5.2, 2.2, -3.2, root);

    const frostSteam = createSteamSystem(
      root,
      textures.steamTex,
      [{ origin: new THREE.Vector3(-4.8, 0.7, -4.4), dir: new THREE.Vector3(0.15, 0.6, 0.3), spread: 1.2 }],
      10,
      0xb2dfdb,
    );

    return {
      id: 'REPTILIAN_MED',
      root,
      skyColor: 0x0a2220,
      fogColor: 0x0f2d2a,
      fogNear: 18,
      fogFar: 46,
      hemiSky: 0x64ffda,
      hemiGround: 0x0b1f1e,
      hemiIntensity: 1.25,
      keyColor: 0xe0f2f1,
      keyIntensity: 1.9,
      keyPos: new THREE.Vector3(5, 13, 10),
      cameraPos: new THREE.Vector3(0, 5.2, 11.4),
      cameraLookAt: new THREE.Vector3(0, 2.8, -4.0),
      carSpawn: new THREE.Vector3(-0.2, 0, 4.8),
      carSpawnYaw: Math.PI,
      carBaseScale: 1.0,
      carZBounds: [-1, 6.2],
      arrows: [
        {
          id: 'med_back',
          label: 'Coherence T-Junction',
          sublabel: 'Return to T-Road',
          direction: 'down',
          targetScene: 'DIM3_T_ROAD',
          anchor: new THREE.Vector3(2.2, 1.0, 7.2),
          drivePath: [new THREE.Vector3(1.2, 0, 5.6), new THREE.Vector3(2.0, 0, 8.0)],
        },
      ],
      hotspots: [
        {
          id: 'deliver_helium3_med',
          label: 'Deliver Helium-3',
          anchor: new THREE.Vector3(-4.8, 5.2, -4.4),
          hitObject: medPodHit,
          accent: '#FFE082',
          isLocked: (_p, c) => !c.has('HELIUM_3'),
          isCompleted: (p) => p.helium3DeliveredMed,
        },
        {
          id: 'cryo_slice_lever',
          label: 'Slice Third-Eye (0 K)',
          anchor: new THREE.Vector3(0.2, 3.9, -3.2),
          hitObject: sliceHit,
          accent: '#64FFDA',
          isLocked: (p) => !p.helium3DeliveredMed,
          isCompleted: (p) => p.cryoSliceDone,
        },
        {
          id: 'adrenochrome_pickup',
          label: 'Take Adrenochrome',
          anchor: new THREE.Vector3(5.2, 3.9, -3.2),
          hitObject: adrenoHit,
          accent: '#69F0AE',
          isVisible: (_p, c) => !c.has('ADRENOCHROME'),
          isLocked: (p) => !p.cryoSliceDone,
        },
      ],
      update: (dt, elapsed, state) => {
        const heDelivered = state.puzzle.helium3DeliveredMed;
        const sliced = state.puzzle.cryoSliceDone;
        const hasAdreno = state.collected.has('ADRENOCHROME');
        cryoDoor.update(dt, heDelivered, elapsed);
        thirdEye.scale.setScalar(sliced ? 1.15 + Math.sin(elapsed * 4.5) * 0.08 : 0.92);
        thirdEyeMat.emissiveIntensity = sliced ? 1.8 : heDelivered ? 1.1 : 0.4;
        sliceLever.update(dt, sliced, heDelivered && !sliced, elapsed);
        adrenoPed.update(sliced, hasAdreno, elapsed);
        adrenoVial.visible = !hasAdreno;
        adrenoVial.rotation.y += dt * (sliced ? 3.2 : 0.5);
        adrenoVial.position.y = 2.4 + Math.sin(elapsed * 3.1) * (sliced ? 0.25 : 0.05);
        frostSteam.update(dt);
      },
      dispose: () => {
        frostSteam.dispose();
        disposeGroup(root);
      },
    };
  }

  // =========================================================================
  // DIM3_EXTERIOR: Outside Arcane Obsidian Tardigrade Lab
  // =========================================================================
  if (id === 'DIM3_EXTERIOR') {
    const root = new THREE.Group();
    addGroundLawn(root, textures, 0x3b2d59);

    addRoadStrip(root, 0, 18, 0, -6, {
      width: 5.4,
      colorHex: 0x2a213d,
      kerbHex: 0x9575cd,
      stripeHex: 0xf48fb1,
      map: textures.obsidianMarbleTex,
    });
    addRoadStrip(root, 0, 6.2, 18, 6.2, {
      width: 4.8,
      colorHex: 0x2a213d,
      stripeHex: 0x64ffda,
    });

    const tardigrade = buildConcreteTardigrade(textures, { withSteam: true });
    tardigrade.group.position.set(0, 0, -10.5);
    root.add(tardigrade.group);
    const buildingHit = makeHitProxy(13.5, 9.2, 13.5, 0, 4.6, -9.5, root);

    // Floating amethyst/obsidian spires framing the courtyard
    const spireMat = new THREE.MeshStandardMaterial({
      map: textures.obsidianMarbleTex,
      color: 0x4b3570,
      emissive: 0x4a148c,
      emissiveIntensity: 0.35,
      roughness: 0.3,
    });
    [
      [-12.5, -5.0, 9.2],
      [12.5, -5.5, 10.4],
      [-15.5, -14.0, 12.2],
      [15.5, -14.5, 11.8],
    ].forEach(([sx, sz, sh]) => {
      const crystal = new THREE.Mesh(new THREE.ConeGeometry(1.6, sh, 6), spireMat);
      crystal.position.set(sx, sh / 2, sz);
      root.add(crystal);
    });
    addAmbientDust(root, 44, 0xf48fb1, 28, 10);

    return {
      id: 'DIM3_EXTERIOR',
      root,
      skyColor: 0x1b1130,
      fogColor: 0x261844,
      fogNear: 20,
      fogFar: 64,
      hemiSky: 0xd1c4e9,
      hemiGround: 0x221738,
      hemiIntensity: 1.2,
      keyColor: 0xffd1ec,
      keyIntensity: 1.9,
      keyPos: new THREE.Vector3(12, 24, 18),
      cameraPos: new THREE.Vector3(0, 7.0, 24.5),
      cameraLookAt: new THREE.Vector3(0, 1.4, -7.2),
      carSpawn: new THREE.Vector3(-0.3, 0, 6.2),
      carSpawnYaw: Math.PI,
      carBaseScale: 1.0,
      arrows: [
        {
          id: 'enter_dim3_lab',
          label: 'Enter Dim 3 Lab',
          sublabel: 'Back inside Tardigrade',
          direction: 'enter',
          targetScene: 'DIM3_INTERIOR',
          anchor: new THREE.Vector3(0, 3.6, -2.6),
          drivePath: [new THREE.Vector3(0, 0, 4.0), new THREE.Vector3(0, 0, -4.4)],
        },
        {
          id: 'dim3_ext_to_troad',
          label: 'Coherence T-Junction',
          sublabel: 'T-Road to Fork & Med',
          direction: 'right',
          targetScene: 'DIM3_T_ROAD',
          anchor: new THREE.Vector3(9.6, 2.2, 6.2),
          drivePath: [new THREE.Vector3(4.0, 0, 6.2), new THREE.Vector3(10.8, 0, 6.2)],
        },
      ],
      hotspots: [
        {
          id: 'dim3_tardigrade_shell',
          label: 'Obsidian Tardigrade Lab',
          anchor: new THREE.Vector3(0, 7.5, -5.2),
          hitObject: buildingHit,
          accent: '#F48FB1',
        },
      ],
      update: (dt, elapsed, state) => {
        tardigrade.steam?.update(dt, state.puzzle.dim3Refueled ? 0.55 : 1.0);
        tardigrade.beaconMat.color.setHex(state.puzzle.dim3Refueled ? 0x69f0ae : 0xf48fb1);
        tardigrade.beaconMat.emissive.setHex(state.puzzle.dim3Refueled ? 0x00e676 : 0xd81b60);
        tardigrade.beaconMat.emissiveIntensity = 1.1 + Math.sin(elapsed * 3.5) * 0.3;
      },
      dispose: () => {
        tardigrade.dispose();
        disposeGroup(root);
      },
    };
  }

  // =========================================================================
  // DIM3_T_ROAD: 90° T-Intersection linking Lab, Mist Fork (Left), & Med (Right)
  // =========================================================================
  if (id === 'DIM3_T_ROAD') {
    const root = new THREE.Group();
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(76, 76),
      new THREE.MeshStandardMaterial({ map: textures.coherenceMistTex, roughness: 0.78, metalness: 0.14 }),
    );
    ground.rotation.x = -Math.PI / 2;
    root.add(ground);

    addPanoramicBackdrop(root, textures, './assets/aistudio/dim3_road_panorama.jpg', {
      width: 118,
      height: 46,
      y: 17.5,
      z: -48,
      opacity: 0.96,
    });

    // Colorful 90-degree T-Junction road ribbons (South stem + East-West crossbar!)
    addColorfulRoadRibbon(root, 0, 18, 0, -2, {
      width: 5.8,
      roadHex: 0x2a213d,
      leftBandHex: 0xb388ff,
      rightBandHex: 0x64ffda,
      stripeHex: 0xf48fb1,
      glowHex: 0xce93d8,
    });
    addColorfulRoadRibbon(root, -22, -2.5, 22, -2.5, {
      width: 5.4,
      roadHex: 0x2a213d,
      leftBandHex: 0xf48fb1,
      rightBandHex: 0x64ffda,
      stripeHex: 0xffe082,
      glowHex: 0x64ffda,
    });

    // T-Junction Signpost
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.3, 5.2, 10),
      new THREE.MeshStandardMaterial({ color: 0x453560, metalness: 0.6 }),
    );
    post.position.set(0, 2.6, -6.2);
    root.add(post);
    const signTex = textures.makeSignTexture(
      '◀ MIST FORK     |     CRYO MED ▶',
      'T-JUNCTION · TARDIGRADE LAB ▼',
      '#1a1230',
      '#fff8eb',
      '#64ffda',
    );
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 1.5, 0.25),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.45 }),
    );
    board.position.set(0, 4.4, -6.1);
    root.add(board);

    // Brother Weaver NPC + Interactive Phase-Prism Waystone!
    const weaver = createScientistModel(textures);
    weaver.group.position.set(-4.6, 0, 2.4);
    weaver.group.rotation.y = 0.6;
    root.add(weaver.group);
    const weaverHit = makeHitProxy(2.2, 3.4, 2.2, -4.6, 1.7, 2.4, root);

    const prismBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.95, 1.4, 6),
      new THREE.MeshStandardMaterial({ color: 0x2e2048, metalness: 0.7, roughness: 0.3 }),
    );
    prismBase.position.set(4.8, 0.7, 2.2);
    root.add(prismBase);
    const prismMat = new THREE.MeshStandardMaterial({
      color: 0xf48fb1,
      emissive: 0xab47bc,
      emissiveIntensity: 0.45,
      roughness: 0.14,
      metalness: 0.35,
    });
    const prismCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), prismMat);
    prismCrystal.position.set(4.8, 2.6, 2.2);
    root.add(prismCrystal);
    const prismHit = makeHitProxy(2.4, 3.6, 2.4, 4.8, 1.9, 2.2, root);

    addAmbientDust(root, 48, 0xb388ff, 26, 9);

    return {
      id: 'DIM3_T_ROAD',
      root,
      skyColor: 0x1d1336,
      fogColor: 0x261a44,
      fogNear: 20,
      fogFar: 64,
      hemiSky: 0xd1c4e9,
      hemiGround: 0x1c2434,
      hemiIntensity: 1.25,
      keyColor: 0xf8bbd0,
      keyIntensity: 1.7,
      keyPos: new THREE.Vector3(-8, 18, 12),
      cameraPos: new THREE.Vector3(0, 6.8, 16.5),
      cameraLookAt: new THREE.Vector3(0, 1.8, -3.5),
      carSpawn: new THREE.Vector3(0, 0, 4.8),
      carSpawnYaw: Math.PI,
      carBaseScale: 0.94,
      arrows: [
        {
          id: 't3_back',
          label: 'Spire Tardigrade Outside',
          sublabel: 'Back down stem road',
          direction: 'down',
          targetScene: 'DIM3_EXTERIOR',
          anchor: new THREE.Vector3(0, 1.1, 8.8),
          drivePath: [new THREE.Vector3(0, 0, 10.6)],
        },
        {
          id: 't3_left',
          label: 'Mist Crossroads Fork',
          sublabel: 'Vatican, Anti-Timer & Isle',
          direction: 'left',
          targetScene: 'DIM3_FORK',
          anchor: new THREE.Vector3(-10.2, 2.0, -2.5),
          drivePath: [new THREE.Vector3(-2.5, 0, -2.0), new THREE.Vector3(-11.0, 0, -2.5)],
        },
        {
          id: 't3_right',
          label: 'Reptilian Cryo Med',
          sublabel: 'Deliver He-3 → Adrenochrome',
          direction: 'right',
          targetScene: 'REPTILIAN_MED',
          anchor: new THREE.Vector3(10.2, 2.0, -2.5),
          drivePath: [new THREE.Vector3(2.5, 0, -2.0), new THREE.Vector3(11.0, 0, -2.5)],
        },
      ],
      hotspots: [
        {
          id: 'brother_weaver',
          label: 'Brother Weaver',
          anchor: new THREE.Vector3(-4.6, 3.6, 2.4),
          hitObject: weaverHit,
          accent: '#CE93D8',
        },
        {
          id: 'troad_prism',
          label: 'Align Phase-Prism Waystone',
          anchor: new THREE.Vector3(4.8, 3.9, 2.2),
          hitObject: prismHit,
          accent: '#64FFDA',
          isCompleted: (p) => p.troadPrismAligned,
        },
      ],
      update: (dt, elapsed, state) => {
        const aligned = state.puzzle.troadPrismAligned;
        weaver.waveArm.rotation.z = -2.35 + Math.sin(elapsed * 3.2) * 0.28;
        prismCrystal.rotation.y += dt * (aligned ? 3.8 : 0.8);
        prismCrystal.position.y = 2.6 + Math.sin(elapsed * 2.8) * (aligned ? 0.22 : 0.06);
        prismMat.color.setHex(aligned ? 0x64ffda : 0xf48fb1);
        prismMat.emissive.setHex(aligned ? 0x00bfa5 : 0xab47bc);
        prismMat.emissiveIntensity = aligned ? 1.4 : 0.45;
      },
      dispose: () => disposeGroup(root),
    };
  }

  return null;
}
