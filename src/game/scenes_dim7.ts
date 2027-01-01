import * as THREE from 'three';
import { createWitchModel } from './characters';
import {
  buildConcreteTardigrade,
  disposeGroup,
  makeHitProxy,
  type BuiltScene,
} from './scenes';
import {
  addAmbientDust,
  addColorfulRoadRibbon,
  addPanoramicBackdrop,
  createClockworkOwl,
  createCuteFirePortal,
  createDetailedLever,
  createPickupPedestal,
  createSparklyPath,
  createTheoreticalSprite,
} from './scenery';
import type { TextureBundle } from './textures';

/**
 * Builds Dimension 7 (Timeless Quantum Continuum):
 * Time is irrelevant and every realm varies drastically:
 * - DIM7_HUB: Quantum Tunnel Crossroads with 7 rainbow light bridges to Dimensions 1-7
 * - DIM7_EXTERIOR: Porcelain checkerboard floating island + Tardigrade + inverted waterfalls & pocket-watch moons
 * - DIM7_ESCHER_GALLERY: Impossible pastel terracotta/cobalt Escher stairs + Entropic Reversal Mirror
 * - DIM7_SYNTH_REEF: Bioluminescent deep-space coral reef + singing jellyfish qubit lanterns
 * - DIM7_CHRONO_LIBRARY: Infinite amber candlelit clocktower library + animated Astrid + Quantum Tunnel Ignition
 */
export function buildDim7Scene(id: string, textures: TextureBundle): BuiltScene | null {
  // =========================================================================
  // DIM7_HUB: Quantum Tunnel Crossroads (7-Way All-Dimension Bridge Hub)
  // =========================================================================
  if (id === 'DIM7_HUB') {
    const root = new THREE.Group();
    const hubFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(24, 22, 0.8, 48),
      new THREE.MeshStandardMaterial({
        map: textures.circuitMetalMap,
        color: 0x1a2846,
        roughness: 0.28,
        metalness: 0.68,
      }),
    );
    hubFloor.position.y = -0.4;
    hubFloor.receiveShadow = true;
    root.add(hubFloor);

    addPanoramicBackdrop(root, textures, './assets/aistudio/dim7_hub_backdrop.jpg', {
      width: 118,
      height: 52,
      y: 20,
      z: -44,
      opacity: 0.98,
    });

    // Rainbow light-bridge ribbons fanning to all 3 Dim 7 realms + Dim 1-6 gates!
    addColorfulRoadRibbon(root, 0, 14, 0, 0, {
      width: 4.8,
      roadHex: 0x16213e,
      leftBandHex: 0xffd54f,
      rightBandHex: 0x64ffda,
      stripeHex: 0xffffff,
      glowHex: 0x80f0ff,
    });
    addColorfulRoadRibbon(root, 0, 0, -16, -6, {
      width: 4.2,
      roadHex: 0x2c2238,
      leftBandHex: 0xffab91,
      rightBandHex: 0x5c6bc0,
      stripeHex: 0xffe0b2,
      glowHex: 0xffab91,
    });
    addColorfulRoadRibbon(root, 0, 0, 16, -6, {
      width: 4.2,
      roadHex: 0x0d2630,
      leftBandHex: 0x64ffda,
      rightBandHex: 0xff4081,
      stripeHex: 0x80f0ff,
      glowHex: 0x64ffda,
    });
    addColorfulRoadRibbon(root, 0, 0, 0, -18, {
      width: 4.4,
      roadHex: 0x2b2016,
      leftBandHex: 0xffe082,
      rightBandHex: 0xffb74d,
      stripeHex: 0xffffff,
      glowHex: 0xffe082,
    });
    const sparklyCenter = createSparklyPath(root, 0, 12, 0, -14, 3.6);

    // Central spinning Quantum Tunnel Halo Ring + Holographic Dimension Orbs
    const tunnelRing = new THREE.Mesh(
      new THREE.TorusGeometry(4.4, 0.28, 16, 48),
      new THREE.MeshStandardMaterial({
        color: 0x80f0ff,
        emissive: 0x00e5ff,
        emissiveIntensity: 0.9,
        metalness: 0.8,
        roughness: 0.15,
      }),
    );
    tunnelRing.position.set(0, 4.8, -8.5);
    root.add(tunnelRing);

    const innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.2, 0.16, 12, 36),
      new THREE.MeshStandardMaterial({
        color: 0xff80ab,
        emissive: 0xff4081,
        emissiveIntensity: 0.85,
        metalness: 0.78,
      }),
    );
    innerRing.position.set(0, 4.8, -8.5);
    root.add(innerRing);

    const consoleHit = makeHitProxy(5.0, 5.2, 3.2, 0, 4.4, -8.5, root);

    // Animated Astrid guiding the timeless crossroads
    const witch = createWitchModel(textures);
    witch.group.position.set(-5.8, 0, -2.5);
    witch.group.rotation.y = 0.52;
    root.add(witch.group);
    const witchHit = makeHitProxy(2.6, 3.8, 2.6, -5.8, 1.8, -2.5, root);

    // Floating theoretical part showcase sprites around the nexus!
    const spHe3 = createTheoreticalSprite(root, textures, './assets/aistudio/sprite_helium3.jpg', -8.8, 5.8, -9.0, 1.8, 0xffe082);
    const spQc = createTheoreticalSprite(root, textures, './assets/aistudio/sprite_quantum_computer.jpg', 8.8, 5.8, -9.0, 2.0, 0x80f0ff);
    const spAnt = createTheoreticalSprite(root, textures, './assets/aistudio/sprite_antikythera.jpg', 0, 9.6, -8.8, 1.9, 0xffd54f);

    const dust = addAmbientDust(root, 72, 0x80f0ff, 34, 15);

    return {
      id: 'DIM7_HUB',
      root,
      skyColor: 0x0b1228,
      fogColor: 0x121d3b,
      fogNear: 26,
      fogFar: 82,
      hemiSky: 0x80f0ff,
      hemiGround: 0x1a1638,
      hemiIntensity: 1.55,
      keyColor: 0xfff3e0,
      keyIntensity: 2.0,
      keyPos: new THREE.Vector3(10, 20, 14),
      cameraPos: new THREE.Vector3(0, 6.8, 16.5),
      cameraLookAt: new THREE.Vector3(0, 3.2, -7.2),
      carSpawn: new THREE.Vector3(0, 0, 5.2),
      carSpawnYaw: Math.PI,
      carBaseScale: 0.94,
      arrows: [
        {
          id: 'dim7_to_ext',
          label: 'Porcelain Island Lab',
          sublabel: 'Floating Tardigrade Exterior',
          direction: 'down',
          targetScene: 'DIM7_EXTERIOR',
          anchor: new THREE.Vector3(0, 1.1, 9.4),
          drivePath: [new THREE.Vector3(0, 0, 11.4)],
        },
        {
          id: 'dim7_to_escher',
          label: 'Escher Gallery',
          sublabel: 'Entropic Reversal Mirror',
          direction: 'left',
          targetScene: 'DIM7_ESCHER_GALLERY',
          anchor: new THREE.Vector3(-10.2, 2.0, -3.2),
          drivePath: [new THREE.Vector3(-4.2, 0, -1.0), new THREE.Vector3(-11.2, 0, -4.0)],
        },
        {
          id: 'dim7_to_reef',
          label: 'Bioluminescent Reef',
          sublabel: 'Biophoton Qubit Pearl',
          direction: 'right',
          targetScene: 'DIM7_SYNTH_REEF',
          anchor: new THREE.Vector3(10.2, 2.0, -3.2),
          drivePath: [new THREE.Vector3(4.2, 0, -1.0), new THREE.Vector3(11.2, 0, -4.0)],
        },
        {
          id: 'dim7_to_library',
          label: 'Chrono Library',
          sublabel: 'Timeless Astrolabe & Tunnel Core',
          direction: 'up',
          targetScene: 'DIM7_CHRONO_LIBRARY',
          anchor: new THREE.Vector3(0, 2.2, -12.0),
          drivePath: [new THREE.Vector3(0, 0, -6.0), new THREE.Vector3(0, 0, -13.5)],
        },
        {
          id: 'dim7_gate_dim6',
          label: 'Tunnel → Dim 6 Time Lab',
          sublabel: 'Return to Quantum Computer',
          direction: 'up-right',
          targetScene: 'DIM6_TIME_LAB',
          anchor: new THREE.Vector3(6.8, 4.4, -7.8),
          drivePath: [new THREE.Vector3(3.2, 0, -2.5), new THREE.Vector3(6.8, 0, -7.8)],
        },
        {
          id: 'dim7_gate_dim1',
          label: 'Tunnel → Dim 1 Earth Lab',
          sublabel: 'Original Campus ZPE',
          direction: 'up-left',
          targetScene: 'ZPE_EXTERIOR',
          anchor: new THREE.Vector3(-6.8, 4.4, -7.8),
          drivePath: [new THREE.Vector3(-3.2, 0, -2.5), new THREE.Vector3(-6.8, 0, -7.8)],
        },
      ],
      hotspots: [
        {
          id: 'dim7_witch',
          label: 'Astrid · Timeless Weaver',
          anchor: new THREE.Vector3(-5.8, 3.8, -2.5),
          hitObject: witchHit,
          accent: '#FFE082',
        },
        {
          id: 'quantum_tunnel_console',
          label: 'Quantum Tunnel Console',
          anchor: new THREE.Vector3(0, 6.8, -8.5),
          hitObject: consoleHit,
          accent: '#80F0FF',
          isCompleted: (p) => p.quantumTunnelOnline,
        },
      ],
      update: (dt, elapsed, state) => {
        const online = state.puzzle.quantumTunnelOnline;
        const spd = online ? 3.2 : 0.8;
        tunnelRing.rotation.z += dt * spd;
        innerRing.rotation.y += dt * (spd * 1.4);
        innerRing.rotation.x += dt * (spd * 0.6);
        witch.update(dt, elapsed, 'idle', 1);
        spHe3.update(elapsed, true);
        spQc.update(elapsed, true);
        spAnt.update(elapsed, online);
        sparklyCenter.update(dt, elapsed);
        dust.rotation.y = elapsed * 0.03;
      },
      dispose: () => disposeGroup(root),
    };
  }

  // =========================================================================
  // DIM7_EXTERIOR: Porcelain Checkerboard Floating Island & Inverted Waterfalls
  // =========================================================================
  if (id === 'DIM7_EXTERIOR') {
    const root = new THREE.Group();

    // Checkerboard porcelain tiles island
    const tileA = new THREE.MeshStandardMaterial({ color: 0xfff8f0, roughness: 0.25, metalness: 0.1 });
    const tileB = new THREE.MeshStandardMaterial({ color: 0x3b4d7a, roughness: 0.28, metalness: 0.25 });
    for (let ix = -4; ix <= 4; ix++) {
      for (let iz = -4; iz <= 4; iz++) {
        if (Math.hypot(ix, iz) > 4.6) continue;
        const tile = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.6, 4.2), (ix + iz) % 2 === 0 ? tileA : tileB);
        tile.position.set(ix * 4.2, -0.3, iz * 4.2);
        tile.receiveShadow = true;
        root.add(tile);
      }
    }

    addPanoramicBackdrop(root, textures, './assets/aistudio/dim7_hub_backdrop.jpg', {
      width: 124,
      height: 52,
      y: 22,
      z: -48,
      opacity: 0.95,
    });

    const tardigrade = buildConcreteTardigrade(textures, { withSteam: true });
    tardigrade.group.position.set(0, 0, -9.8);
    root.add(tardigrade.group);
    const buildingHit = makeHitProxy(13.5, 9.2, 13.5, 0, 4.6, -9.5, root);

    // Inverted floating waterfalls rising UP into the sky!
    const waterMat = new THREE.MeshBasicMaterial({ color: 0x80f0ff, transparent: true, opacity: 0.55 });
    const falls: THREE.Mesh[] = [];
    [-12, 12, -16, 16].forEach((fx, i) => {
      const f = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.05, 18, 12, 1, true), waterMat);
      f.position.set(fx, 9.0, -14 - i * 2);
      root.add(f);
      falls.push(f);
    });

    // Pocket-watch moons hovering overhead
    const moonClock = new THREE.Mesh(
      new THREE.TorusGeometry(4.2, 0.45, 12, 32),
      new THREE.MeshStandardMaterial({ color: 0xffd54f, emissive: 0xffb300, emissiveIntensity: 0.5, metalness: 0.85 }),
    );
    moonClock.position.set(-14, 15, -24);
    root.add(moonClock);

    const owly = createClockworkOwl(0xffd54f, 0x80f0ff);
    owly.group.position.set(5.6, 0, 2.0);
    owly.group.rotation.y = -0.5;
    root.add(owly.group);

    addAmbientDust(root, 56, 0xffe082, 30, 14);

    return {
      id: 'DIM7_EXTERIOR',
      root,
      skyColor: 0x162447,
      fogColor: 0x1f305c,
      fogNear: 24,
      fogFar: 78,
      hemiSky: 0x80f0ff,
      hemiGround: 0xfff8f0,
      hemiIntensity: 1.65,
      keyColor: 0xfff3d6,
      keyIntensity: 2.0,
      keyPos: new THREE.Vector3(12, 22, 16),
      cameraPos: new THREE.Vector3(0, 7.2, 23.0),
      cameraLookAt: new THREE.Vector3(0, 2.2, -7.2),
      carSpawn: new THREE.Vector3(0, 0, 5.8),
      carSpawnYaw: Math.PI,
      carBaseScale: 1.0,
      arrows: [
        {
          id: 'dim7_ext_to_hub',
          label: 'Quantum Tunnel Crossroads',
          sublabel: 'Back to 7-Way Hub',
          direction: 'up',
          targetScene: 'DIM7_HUB',
          anchor: new THREE.Vector3(5.6, 1.8, -2.5),
          drivePath: [new THREE.Vector3(2.2, 0, 1.2), new THREE.Vector3(5.6, 0, -2.5)],
        },
        {
          id: 'dim7_ext_to_dim6',
          label: 'Jump → Dim 6 Time Lab',
          sublabel: 'Home Tardigrade Bay',
          direction: 'enter',
          targetScene: 'DIM6_TIME_LAB',
          anchor: new THREE.Vector3(0, 3.8, -2.6),
          drivePath: [new THREE.Vector3(0, 0, 3.2), new THREE.Vector3(0, 0, -4.4)],
        },
      ],
      hotspots: [
        {
          id: 'dim7_porcelain_lab',
          label: 'Timeless Tardigrade Island',
          anchor: new THREE.Vector3(0, 7.8, -5.2),
          hitObject: buildingHit,
          accent: '#80F0FF',
        },
      ],
      update: (dt, elapsed) => {
        tardigrade.steam?.update(dt, 0.8);
        tardigrade.beaconMat.color.setHex(0x80f0ff);
        tardigrade.beaconMat.emissive.setHex(0x00e5ff);
        moonClock.rotation.z += dt * 0.45;
        owly.update(elapsed, true);
        falls.forEach((f, i) => {
          f.position.y = 9.0 + Math.sin(elapsed * 2.2 + i) * 1.1;
        });
      },
      dispose: () => {
        tardigrade.dispose();
        disposeGroup(root);
      },
    };
  }

  // =========================================================================
  // DIM7_ESCHER_GALLERY: Impossible Pastel Terracotta & Cobalt Staircases
  // =========================================================================
  if (id === 'DIM7_ESCHER_GALLERY') {
    const root = new THREE.Group();
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(42, 34),
      new THREE.MeshStandardMaterial({ color: 0xe6c3a5, roughness: 0.65 }),
    );
    floor.rotation.x = -Math.PI / 2;
    root.add(floor);

    addPanoramicBackdrop(root, textures, './assets/aistudio/dim7_escher_backdrop.jpg', {
      width: 68,
      height: 30,
      y: 12.5,
      z: -16.5,
      opacity: 0.98,
    });

    // Floating impossible terracotta & cobalt stair flights at weird angles!
    const stairMatA = new THREE.MeshStandardMaterial({ color: 0xd98a6c, roughness: 0.6 });
    const stairMatB = new THREE.MeshStandardMaterial({ color: 0x3b5998, roughness: 0.55 });
    for (let s = 0; s < 5; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.45, 1.4), s % 2 === 0 ? stairMatA : stairMatB);
      step.position.set(-7.2 + s * 1.1, 1.4 + s * 0.72, -5.8);
      root.add(step);
      const invStep = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.45, 1.4), s % 2 === 0 ? stairMatB : stairMatA);
      invStep.position.set(7.2 - s * 1.1, 5.4 - s * 0.72, -5.8);
      invStep.rotation.z = Math.PI;
      root.add(invStep);
    }

    const mirrorPed = createPickupPedestal(root, textures, 0, -3.6, 0xffab91, 1.3);
    const mirrorMat = new THREE.MeshStandardMaterial({
      color: 0xe3f2fd,
      emissive: 0xffab91,
      emissiveIntensity: 0.65,
      metalness: 0.95,
      roughness: 0.05,
    });
    const mirrorFrame = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.18, 12, 32), mirrorMat);
    mirrorFrame.position.set(0, 3.2, -3.6);
    root.add(mirrorFrame);
    const mirrorHit = makeHitProxy(3.4, 4.2, 3.0, 0, 2.8, -3.6, root);

    const dust = addAmbientDust(root, 48, 0xffab91, 24, 10);

    return {
      id: 'DIM7_ESCHER_GALLERY',
      root,
      skyColor: 0x3b4d7a,
      fogColor: 0x5c6bc0,
      fogNear: 20,
      fogFar: 58,
      hemiSky: 0xffe0b2,
      hemiGround: 0x3b5998,
      hemiIntensity: 1.6,
      keyColor: 0xfff3e0,
      keyIntensity: 2.0,
      keyPos: new THREE.Vector3(6, 16, 12),
      cameraPos: new THREE.Vector3(0, 5.4, 12.8),
      cameraLookAt: new THREE.Vector3(0, 3.0, -4.5),
      carSpawn: new THREE.Vector3(0, 0, 4.6),
      carSpawnYaw: Math.PI,
      carBaseScale: 0.96,
      arrows: [
        {
          id: 'escher_back',
          label: 'Quantum Tunnel Crossroads',
          sublabel: 'Back to 7-Way Hub',
          direction: 'down',
          targetScene: 'DIM7_HUB',
          anchor: new THREE.Vector3(0, 1.0, 7.6),
          drivePath: [new THREE.Vector3(0, 0, 8.2)],
        },
      ],
      hotspots: [
        {
          id: 'escher_mirror',
          label: 'Flip Entropic Reversal Mirror',
          anchor: new THREE.Vector3(0, 5.1, -3.6),
          hitObject: mirrorHit,
          accent: '#FFAB91',
          isCompleted: (p) => p.escherMirrorReversed,
        },
      ],
      update: (dt, elapsed, state) => {
        const done = state.puzzle.escherMirrorReversed;
        mirrorPed.update(true, done, elapsed);
        mirrorFrame.rotation.y += dt * (done ? 3.2 : 0.7);
        mirrorFrame.rotation.z = done ? Math.PI : Math.sin(elapsed * 1.4) * 0.2;
        mirrorMat.emissive.setHex(done ? 0x64ffda : 0xffab91);
        mirrorMat.emissiveIntensity = done ? 1.3 : 0.55;
        dust.rotation.y = elapsed * 0.04;
      },
      dispose: () => disposeGroup(root),
    };
  }

  // =========================================================================
  // DIM7_SYNTH_REEF: Bioluminescent Deep-Space Coral Reef & Jellyfish Qubits
  // =========================================================================
  if (id === 'DIM7_SYNTH_REEF') {
    const root = new THREE.Group();
    const seabed = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 36),
      new THREE.MeshStandardMaterial({ color: 0x0b2530, roughness: 0.65, metalness: 0.25 }),
    );
    seabed.rotation.x = -Math.PI / 2;
    root.add(seabed);

    addPanoramicBackdrop(root, textures, './assets/aistudio/dim7_reef_backdrop.jpg', {
      width: 72,
      height: 32,
      y: 12.5,
      z: -18,
      opacity: 0.98,
    });

    // Glowing coral spires & bobbing bioluminescent jellyfish lanterns
    const jellies: THREE.Group[] = [];
    [
      [-6.5, 4.6, -4.8, 0x64ffda],
      [0, 5.2, -6.2, 0xff80ab],
      [6.5, 4.4, -4.8, 0x80f0ff],
    ].forEach(([jx, jy, jz, hex]) => {
      const j = new THREE.Group();
      j.position.set(jx, jy, jz);
      const bell = new THREE.Mesh(
        new THREE.SphereGeometry(0.95, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.78 }),
      );
      j.add(bell);
      for (let t = 0; t < 4; t++) {
        const ang = (t / 4) * Math.PI * 2;
        const tent = new THREE.Mesh(
          new THREE.CylinderGeometry(0.05, 0.02, 1.8, 6),
          new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.6 }),
        );
        tent.position.set(Math.cos(ang) * 0.45, -0.9, Math.sin(ang) * 0.45);
        j.add(tent);
      }
      root.add(j);
      jellies.push(j);
    });

    const ped = createPickupPedestal(root, textures, 0, -3.4, 0x64ffda, 1.25);
    const pearl = new THREE.Mesh(
      new THREE.SphereGeometry(0.72, 24, 20),
      new THREE.MeshStandardMaterial({ color: 0xe0f7fa, emissive: 0x64ffda, emissiveIntensity: 1.2, roughness: 0.08 }),
    );
    pearl.position.set(0, 2.6, -3.4);
    root.add(pearl);
    const reefHit = makeHitProxy(3.4, 4.0, 3.0, 0, 2.5, -3.4, root);

    const dust = addAmbientDust(root, 68, 0x64ffda, 26, 12);

    return {
      id: 'DIM7_SYNTH_REEF',
      root,
      skyColor: 0x05141c,
      fogColor: 0x08202c,
      fogNear: 18,
      fogFar: 54,
      hemiSky: 0x64ffda,
      hemiGround: 0x05131a,
      hemiIntensity: 1.45,
      keyColor: 0x80f0ff,
      keyIntensity: 2.0,
      keyPos: new THREE.Vector3(6, 14, 10),
      cameraPos: new THREE.Vector3(0, 5.2, 12.6),
      cameraLookAt: new THREE.Vector3(0, 2.8, -4.5),
      carSpawn: new THREE.Vector3(0, 0, 4.6),
      carSpawnYaw: Math.PI,
      carBaseScale: 0.96,
      arrows: [
        {
          id: 'reef_back',
          label: 'Quantum Tunnel Crossroads',
          sublabel: 'Back to 7-Way Hub',
          direction: 'down',
          targetScene: 'DIM7_HUB',
          anchor: new THREE.Vector3(0, 1.0, 7.6),
          drivePath: [new THREE.Vector3(0, 0, 8.2)],
        },
      ],
      hotspots: [
        {
          id: 'reef_symphony',
          label: 'Play Reef Symphony (Claim Pearl)',
          anchor: new THREE.Vector3(0, 4.2, -3.4),
          hitObject: reefHit,
          accent: '#64FFDA',
          isCompleted: (p) => p.reefSymphonyPlayed,
        },
      ],
      update: (dt, elapsed, state) => {
        const done = state.puzzle.reefSymphonyPlayed;
        jellies.forEach((j, i) => {
          j.position.y = (i === 1 ? 5.2 : 4.5) + Math.sin(elapsed * (done ? 3.2 : 1.5) + i) * 0.48;
          j.rotation.y += dt * (done ? 1.8 : 0.4);
        });
        ped.update(true, done, elapsed);
        pearl.position.y = 2.6 + Math.sin(elapsed * 2.8) * 0.22;
        dust.rotation.y = elapsed * 0.04;
      },
      dispose: () => disposeGroup(root),
    };
  }

  // =========================================================================
  // DIM7_CHRONO_LIBRARY: Infinite Amber Candlelit Clocktower Library + Finale!
  // =========================================================================
  if (id === 'DIM7_CHRONO_LIBRARY') {
    const root = new THREE.Group();
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(44, 34),
      new THREE.MeshStandardMaterial({
        map: textures.terracottaTileMap,
        color: 0x3b2a1c,
        roughness: 0.48,
        metalness: 0.25,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    root.add(floor);

    addPanoramicBackdrop(root, textures, './assets/aistudio/dim7_library_backdrop.jpg', {
      width: 72,
      height: 32,
      y: 12.8,
      z: -17.5,
      opacity: 0.98,
    });

    const witch = createWitchModel(textures);
    witch.group.position.set(-4.8, 0, -2.8);
    witch.group.rotation.y = 0.5;
    root.add(witch.group);
    const witchHit = makeHitProxy(2.6, 3.8, 2.6, -4.8, 1.8, -2.8, root);

    const astrolabePed = createPickupPedestal(root, textures, 0, -3.4, 0xffe082, 1.3);
    const astRingA = new THREE.Mesh(
      new THREE.TorusGeometry(1.15, 0.09, 10, 32),
      new THREE.MeshStandardMaterial({ color: 0xffd54f, emissive: 0xffb300, emissiveIntensity: 0.85, metalness: 0.88 }),
    );
    astRingA.position.set(0, 2.9, -3.4);
    const astRingB = new THREE.Mesh(
      new THREE.TorusGeometry(0.82, 0.07, 10, 28),
      new THREE.MeshStandardMaterial({ color: 0x80f0ff, emissive: 0x00e5ff, emissiveIntensity: 0.85, metalness: 0.85 }),
    );
    astRingB.position.set(0, 2.9, -3.4);
    root.add(astRingA, astRingB);
    const astHit = makeHitProxy(3.2, 4.0, 3.0, 0, 2.8, -3.4, root);

    const spAnt = createTheoreticalSprite(
      root,
      textures,
      './assets/aistudio/sprite_antikythera.jpg',
      0,
      4.5,
      -3.6,
      1.95,
      0xffe082,
    );

    const tunnelLever = createDetailedLever(root, textures, 5.2, -2.8, { accentHex: 0x64ffda, scale: 1.12 });
    const leverHit = makeHitProxy(2.8, 3.8, 2.8, 5.2, 2.0, -2.8, root);

    // Center-center glowing path leading straight into the Musical Gödel Path archway (Dim 8)
    const centerGodelPath = createSparklyPath(root, 0, -1.8, 0, -9.6, 2.8);
    const firePortal = createCuteFirePortal(root, 0, 4.0, -9.8, 1.25);

    // Dedicated reset plinth beside the lever so Dim 7 can always be cleanly replayed
    const resetPed = createPickupPedestal(root, textures, 5.2, 1.8, 0xffab91, 0.78);
    const resetOrb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.45, 0),
      new THREE.MeshStandardMaterial({
        color: 0xffab91,
        emissive: 0xff7043,
        emissiveIntensity: 0.75,
        metalness: 0.4,
        roughness: 0.25,
      }),
    );
    resetOrb.position.set(5.2, 1.95, 1.8);
    root.add(resetOrb);
    const resetHit = makeHitProxy(2.2, 2.8, 2.2, 5.2, 1.5, 1.8, root);

    const dust = addAmbientDust(root, 64, 0xffe082, 26, 12);

    return {
      id: 'DIM7_CHRONO_LIBRARY',
      root,
      skyColor: 0x1e140c,
      fogColor: 0x2b1d12,
      fogNear: 18,
      fogFar: 54,
      hemiSky: 0xffe082,
      hemiGround: 0x24170c,
      hemiIntensity: 1.5,
      keyColor: 0xffd180,
      keyIntensity: 2.05,
      keyPos: new THREE.Vector3(6, 14, 10),
      cameraPos: new THREE.Vector3(0, 5.2, 12.8),
      cameraLookAt: new THREE.Vector3(0, 2.9, -4.5),
      carSpawn: new THREE.Vector3(0, 0, 4.6),
      carSpawnYaw: Math.PI,
      carBaseScale: 0.96,
      arrows: [
        {
          id: 'lib_back',
          label: 'Quantum Tunnel Crossroads',
          sublabel: 'Back to 7-Way Hub',
          direction: 'down',
          targetScene: 'DIM7_HUB',
          anchor: new THREE.Vector3(0, 1.0, 7.6),
          drivePath: [new THREE.Vector3(0, 0, 8.2)],
        },
        {
          id: 'lib_to_dim8',
          label: 'Musical Gödel Path → Dim 8',
          sublabel: 'Center portal to all 7 forks & Dim 9',
          direction: 'up',
          targetScene: 'DIM8_GODEL_PATH',
          anchor: new THREE.Vector3(0, 4.2, -9.2),
          drivePath: [new THREE.Vector3(0, 0, -2.0), new THREE.Vector3(0, 0, -9.6)],
        },
      ],
      hotspots: [
        {
          id: 'lib_witch',
          label: 'Astrid · Library Finale',
          anchor: new THREE.Vector3(-4.8, 3.8, -2.8),
          hitObject: witchHit,
          accent: '#FFE082',
        },
        {
          id: 'library_astrolabe',
          label: 'Set Timeless Astrolabe',
          anchor: new THREE.Vector3(0, 4.8, -3.4),
          hitObject: astHit,
          accent: '#FFE082',
          isCompleted: (p) => p.libraryAstrolabeSet,
        },
        {
          id: 'ignite_quantum_tunnel',
          label: 'Open Center Path → Dim 8',
          anchor: new THREE.Vector3(5.2, 4.1, -2.8),
          hitObject: leverHit,
          accent: '#64FFDA',
          isLocked: (p) => !p.escherMirrorReversed || !p.reefSymphonyPlayed || !p.libraryAstrolabeSet,
          isCompleted: (p) => p.quantumTunnelOnline || p.godelPathUnlocked,
        },
        {
          id: 'reset_dim7_level',
          label: 'Reset Dim 7 Relics',
          anchor: new THREE.Vector3(5.2, 3.1, 1.8),
          hitObject: resetHit,
          accent: '#FFAB91',
        },
      ],
      update: (dt, elapsed, state) => {
        const p = state.puzzle;
        const ready = p.escherMirrorReversed && p.reefSymphonyPlayed && p.libraryAstrolabeSet;
        const open = p.quantumTunnelOnline || p.godelPathUnlocked;
        witch.update(dt, elapsed, 'idle', 1);
        astrolabePed.update(true, p.libraryAstrolabeSet, elapsed);
        astRingA.rotation.y += dt * (p.libraryAstrolabeSet ? 2.8 : 0.7);
        astRingB.rotation.x += dt * (p.libraryAstrolabeSet ? 3.4 : 0.9);
        spAnt.update(elapsed, p.libraryAstrolabeSet);
        tunnelLever.update(dt, open, ready && !open, elapsed);
        centerGodelPath.update(dt, elapsed);
        firePortal.update(dt, open || ready, elapsed);
        resetPed.update(true, false, elapsed);
        resetOrb.rotation.y += dt * 1.4;
        resetOrb.rotation.x += dt * 0.9;
        resetOrb.position.y = 1.95 + Math.sin(elapsed * 2.4) * 0.14;
        dust.rotation.y = elapsed * 0.04;
      },
      dispose: () => disposeGroup(root),
    };
  }

  return null;
}
