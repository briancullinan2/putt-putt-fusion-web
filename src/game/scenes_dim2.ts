import * as THREE from 'three';
import { createScientistModel, createWitchModel, type WitchRig } from './characters';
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
  addStreetLamp,
  addWardenclyffeTower,
  createDetailedLever,
  createDetailedVaultDoor,
  createPickupPedestal,
  createRoadsideAutomaton,
  createTheoreticalSprite,
} from './scenery';
import type { TextureBundle } from './textures';

// Shared Jetsons × Flintstones environment helpers!
function addSandstoneMesa(parent: THREE.Group, textures: TextureBundle, x: number, z: number, r: number, h: number) {
  const mat = new THREE.MeshStandardMaterial({
    map: textures.sandstoneMap,
    roughness: 0.92,
    metalness: 0.04,
  });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.72, r, h, 10), mat);
  base.position.set(x, h / 2 - 0.2, z);
  base.castShadow = true;
  base.receiveShadow = true;
  parent.add(base);
}

function addGoogieStonePod(
  parent: THREE.Group,
  textures: TextureBundle,
  x: number,
  z: number,
  scale = 1,
  roofHex = 0x52c7c0,
) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(scale);

  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.sandstoneMap,
    roughness: 0.88,
    metalness: 0.04,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe6eff5,
    roughness: 0.16,
    metalness: 0.9,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: roofHex,
    roughness: 0.34,
    metalness: 0.24,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xffe0b2,
    emissive: 0xffab66,
    emissiveIntensity: 0.32,
    roughness: 0.15,
    metalness: 0.2,
  });

  // Prehistoric carved stone stilt column!
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.05, 5.2, 8), stoneMat);
  pillar.position.y = 2.6;
  pillar.castShadow = true;
  g.add(pillar);

  // Sweeping retro-chrome collar ring
  const collar = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.14, 10, 24), chromeMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 4.9;
  g.add(collar);

  // Googie flying-saucer pod body perched on top!
  const saucerBottom = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 1.6, 0.95, 20), roofMat);
  saucerBottom.position.y = 5.45;
  saucerBottom.castShadow = true;
  g.add(saucerBottom);

  const windowBand = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 3.25, 1.35, 20), glassMat);
  windowBand.position.y = 6.55;
  g.add(windowBand);

  // Carved stone brow dome on top (Flintstones meets Jetsons!)
  const topDome = new THREE.Mesh(
    new THREE.SphereGeometry(3.15, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    roofMat,
  );
  topDome.scale.set(1, 0.55, 1);
  topDome.position.y = 7.2;
  g.add(topDome);

  // Chrome spire antenna with glowing orb
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.1, 2.2, 8), chromeMat);
  spire.position.y = 9.4;
  g.add(spire);
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xffd54f, emissive: 0xffa726, emissiveIntensity: 0.7 }),
  );
  orb.position.y = 10.6;
  g.add(orb);

  parent.add(g);
}

function addAlienPalm(parent: THREE.Group, x: number, z: number, scale = 1) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(scale);

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x8b6246, roughness: 0.9 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.42, 4.4, 8), trunkMat);
  trunk.position.y = 2.2;
  trunk.rotation.z = 0.08;
  trunk.castShadow = true;
  g.add(trunk);

  const leafMat = new THREE.MeshStandardMaterial({ color: 0x4db6a8, roughness: 0.72 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.65, 2.6, 5), leafMat);
    leaf.position.set(Math.cos(a) * 1.1 - 0.15, 4.5, Math.sin(a) * 1.1);
    leaf.rotation.z = -Math.PI / 2.2 * Math.cos(a);
    leaf.rotation.x = Math.PI / 2.2 * Math.sin(a);
    g.add(leaf);
  }
  parent.add(g);
}

function addRingedPlanetSky(parent: THREE.Group) {
  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(12, 24, 18),
    new THREE.MeshStandardMaterial({ color: 0xf4a882, emissive: 0x6b2f24, emissiveIntensity: 0.25, roughness: 0.8 }),
  );
  planet.position.set(-22, 26, -68);
  parent.add(planet);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(15.5, 22.5, 36),
    new THREE.MeshBasicMaterial({ color: 0xffe4c4, side: THREE.DoubleSide, transparent: true, opacity: 0.55 }),
  );
  ring.position.copy(planet.position);
  ring.rotation.set(1.22, 0.35, 0.2);
  parent.add(ring);

  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(3.2, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0x9de6de, emissive: 0x1c5c63, emissiveIntensity: 0.3 }),
  );
  moon.position.set(24, 21, -60);
  parent.add(moon);
}

// ===========================================================================
// Cinematic Scene: ZPE_TELEPORT_OUT — Elevated Concrete Tardigrade Jump!
// Matches the sky, ground, props, and lightning aura of the dimension being left (1..6).
// ===========================================================================
function buildZpeTeleportOut(textures: TextureBundle, fromDim: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 = 1): BuiltScene {
  const root = new THREE.Group();

  const theme =
    fromDim === 2
      ? {
          lawnHex: 0xd4a472,
          roadHex: 0x5c4c48,
          arcHex: 0xffd54f,
          auraHex: 0x64ffda,
          mistHex: 0xffe4b5,
          skyColor: 0xe69f84,
          fogColor: 0xe5b296,
          hemiSky: 0xffd0b0,
          hemiGround: 0x7c5440,
          keyColor: 0xffe4bc,
          keyIntensity: 2.2,
        }
      : fromDim === 3
        ? {
            lawnHex: 0x352554,
            roadHex: 0x261c3d,
            arcHex: 0xf48fb1,
            auraHex: 0xb388ff,
            mistHex: 0xd1c4e9,
            skyColor: 0x1b1130,
            fogColor: 0x261844,
            hemiSky: 0xd1c4e9,
            hemiGround: 0x221738,
            keyColor: 0xffd1ec,
            keyIntensity: 1.9,
          }
        : fromDim === 4
          ? {
              lawnHex: 0xf7e7da,
              roadHex: 0xffdfc8,
              arcHex: 0xff80ab,
              auraHex: 0x80f0ff,
              mistHex: 0xfff3e0,
              skyColor: 0xf6dff0,
              fogColor: 0xf8e7f4,
              hemiSky: 0xfff8e1,
              hemiGround: 0xe8cddc,
              keyColor: 0xffffff,
              keyIntensity: 2.15,
            }
          : fromDim === 5
            ? {
                lawnHex: 0x5c363e,
                roadHex: 0x3b2832,
                arcHex: 0xff8a65,
                auraHex: 0xffd54f,
                mistHex: 0xffccbc,
                skyColor: 0x2d1822,
                fogColor: 0x3c202c,
                hemiSky: 0xffab91,
                hemiGround: 0x2b1b22,
                keyColor: 0xffe0c2,
                keyIntensity: 2.0,
              }
            : fromDim === 6
              ? {
                  lawnHex: 0x8db58c,
                  roadHex: 0x3b424c,
                  arcHex: 0xffd54f,
                  auraHex: 0x80f0ff,
                  mistHex: 0xfff3d6,
                  skyColor: 0x203552,
                  fogColor: 0x2e4a6d,
                  hemiSky: 0xffe082,
                  hemiGround: 0x455a4c,
                  keyColor: 0xfff5d6,
                  keyIntensity: 2.1,
                }
              : {
                  lawnHex: 0x93a884,
                  roadHex: 0x3c434d,
                  arcHex: 0x8ae8ff,
                  auraHex: 0x9ceaff,
                  mistHex: 0xe8f6ff,
                  skyColor: 0x7eaac8,
                  fogColor: 0xbfd4e2,
                  hemiSky: 0xb7dcf7,
                  hemiGround: 0x5c6252,
                  keyColor: 0xfff0d4,
                  keyIntensity: 2.0,
                };

  addGroundLawn(root, textures, theme.lawnHex);

  if (fromDim === 2) {
    // New Bedrock Spaceport desert horizon: ringed planet, sandstone mesas, Googie pods, alien palms!
    addRingedPlanetSky(root);
    addSandstoneMesa(root, textures, -28, -32, 12, 12);
    addSandstoneMesa(root, textures, 26, -34, 14, 15);
    addSandstoneMesa(root, textures, 0, -44, 18, 10);
    addGoogieStonePod(root, textures, -15.5, -8.5, 1.0, 0x4ecdc4);
    addGoogieStonePod(root, textures, 15.5, -9.5, 1.05, 0xff8a65);
    addAlienPalm(root, -11.5, 4.5, 1.1);
    addAlienPalm(root, 12.2, 2.5, 1.15);
  } else if (fromDim === 3) {
    // Arcane Quantum Spire: misty floor overlay + jagged obsidian crystal spires!
    const mistGround = new THREE.Mesh(
      new THREE.PlaneGeometry(76, 76),
      new THREE.MeshStandardMaterial({
        map: textures.coherenceMistTex,
        transparent: true,
        opacity: 0.65,
        roughness: 0.78,
      }),
    );
    mistGround.rotation.x = -Math.PI / 2;
    mistGround.position.y = 0.015;
    root.add(mistGround);

    const obsidianMat = new THREE.MeshStandardMaterial({
      color: 0x1b152a,
      roughness: 0.35,
      metalness: 0.55,
      flatShading: true,
    });
    const tipMat = new THREE.MeshBasicMaterial({ color: 0xf48fb1 });
    [
      [-18, -14, 2.2, 13],
      [18, -15, 2.4, 14],
      [-26, -28, 3.2, 18],
      [25, -30, 3.4, 19],
      [0, -38, 4.2, 22],
    ].forEach(([sx, sz, sr, sh]) => {
      const spire = new THREE.Mesh(new THREE.ConeGeometry(sr, sh, 6), obsidianMat);
      spire.position.set(sx, sh / 2 - 0.3, sz);
      root.add(spire);
      const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), tipMat);
      tip.position.set(sx, sh + 0.3, sz);
      root.add(tip);
    });
  } else if (fromDim === 4) {
    // Genuine Pastel Paper Fairy Sky + folded origami mountains & floating lanterns!
    addPanoramicBackdrop(root, textures, './assets/aistudio/dim4_fairy_sky.jpg', {
      width: 132,
      height: 54,
      y: 22,
      z: -50,
      opacity: 0.98,
    });
    const paperMat = new THREE.MeshStandardMaterial({
      map: textures.parchmentGridTex,
      color: 0xfff5f8,
      roughness: 0.7,
      flatShading: true,
    });
    [
      [-18, -16, 4.8, 11.5],
      [18, -17, 5.2, 12.2],
      [-27, -28, 6.2, 15.0],
      [26, -29, 6.4, 15.5],
      [0, -38, 8.2, 16.5],
    ].forEach(([cx, cz, r, h]) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 4), paperMat);
      cone.position.set(cx, h / 2 - 0.2, cz);
      cone.rotation.y = Math.PI * 0.25;
      root.add(cone);
    });
    addAmbientDust(root, 64, 0xff80ab, 36, 16);
  } else if (fromDim === 5) {
    // Cute Event Horizon Fire-Aurora horizon
    const cuteHalo = new THREE.Mesh(
      new THREE.TorusGeometry(22, 0.7, 12, 48, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0xff8a65, transparent: true, opacity: 0.5 }),
    );
    cuteHalo.position.set(0, 0, -28);
    root.add(cuteHalo);
    addAmbientDust(root, 56, 0xffd54f, 34, 14);
  } else if (fromDim === 6) {
    // Home Tardigrade Epoch Gold Chronometer Halo
    const epochRing = new THREE.Mesh(
      new THREE.TorusGeometry(20, 0.55, 12, 48, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0xffd54f, transparent: true, opacity: 0.6 }),
    );
    epochRing.position.set(0, 0, -26);
    root.add(epochRing);
    addAmbientDust(root, 56, 0x80f0ff, 34, 14);
  } else {
    // Dimension 1 sunny Earth perimeter distant hills
    const hillMat = new THREE.MeshStandardMaterial({ color: 0x7b9396, roughness: 0.96 });
    [
      [-36, -42, 24, 8],
      [0, -52, 34, 11],
      [34, -44, 26, 9],
    ].forEach(([hx, hz, hr, hh]) => {
      const hill = new THREE.Mesh(new THREE.SphereGeometry(hr, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), hillMat);
      hill.scale.set(1.2, hh / hr, 0.72);
      hill.position.set(hx, -0.4, hz);
      root.add(hill);
    });
  }

  // Approach road right up to the concrete tardigrade pad
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 40),
    new THREE.MeshStandardMaterial({
      map: fromDim === 1 ? textures.asphaltMap : null,
      color: theme.roadHex,
      roughness: 0.9,
    }),
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.025, 16);
  road.receiveShadow = true;
  root.add(road);

  // Depressed couch-like footprint in terrain + narrow spidery Lichtenberg scar!
  const footprintPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(17.5, 19.5),
    new THREE.MeshBasicMaterial({
      map: textures.footprintScarTex,
      color:
        fromDim === 2
          ? 0xffe4c4
          : fromDim === 3
            ? 0xf8bbd0
            : fromDim === 4
              ? 0xff80ab
              : fromDim === 5
                ? 0xffab91
                : fromDim === 6
                  ? 0xffe082
                  : 0xffffff,
      transparent: true,
      depthWrite: false,
      opacity: 0,
    }),
  );
  footprintPlane.rotation.x = -Math.PI / 2;
  footprintPlane.position.set(0, 0.06, -1.6);
  root.add(footprintPlane);

  // The concrete tardigrade perched on the pad — pops out cleanly on SNAP!
  const tardigrade = buildConcreteTardigrade(textures, { withSteam: true });
  tardigrade.group.position.set(0, 0, -1.2);
  root.add(tardigrade.group);

  // Ground-hugging dense mist & steam billowing around ALL 8 tardigrade legs!
  const legEmitters: Array<{ origin: THREE.Vector3; dir: THREE.Vector3; spread: number }> = [];
  [-1, 1].forEach((side) => {
    [2.6, 0.2, -2.5, -5.2].forEach((lz) => {
      legEmitters.push({
        origin: new THREE.Vector3(side * 5.2, 0.55, lz - 1.2),
        dir: new THREE.Vector3(side * 1.45, 0.45, (Math.random() - 0.5) * 0.4),
        spread: 0.85,
      });
    });
  });
  const legMist = createSteamSystem(root, textures.steamTex, legEmitters, 8, theme.mistHex);

  // Expanding Lichtenberg / Tesla coil lightning arcs + electric bubble engulfing building!
  const arcGroup = new THREE.Group();
  arcGroup.position.set(0, 3.8, -1.8);
  root.add(arcGroup);
  const arcs = createLightningRig(arcGroup, 20, theme.arcHex);

  const auraMat = new THREE.MeshBasicMaterial({
    color: theme.auraHex,
    transparent: true,
    opacity: 0,
    wireframe: true,
  });
  const auraSphere = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), auraMat);
  auraSphere.position.set(0, 4.0, -1.8);
  root.add(auraSphere);

  const auraGlowMat = new THREE.MeshBasicMaterial({
    color: theme.arcHex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const auraShell = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), auraGlowMat);
  auraShell.position.set(0, 4.0, -1.8);
  root.add(auraShell);

  const flashLight = new THREE.PointLight(theme.arcHex, 0, 52, 1.2);
  flashLight.position.set(0, 7.5, 4);
  root.add(flashLight);

  return {
    id: 'ZPE_TELEPORT_OUT',
    root,
    skyColor: theme.skyColor,
    fogColor: theme.fogColor,
    fogNear: 30,
    fogFar: 96,
    hemiSky: theme.hemiSky,
    hemiGround: theme.hemiGround,
    hemiIntensity: fromDim === 3 ? 1.15 : 0.95,
    keyColor: theme.keyColor,
    keyIntensity: theme.keyIntensity,
    keyPos: new THREE.Vector3(20, 30, 22),
    cameraPos: new THREE.Vector3(14.5, 13.8, 22.5),
    cameraLookAt: new THREE.Vector3(0, 3.2, -2.0),
    carSpawn: new THREE.Vector3(0, -10, 0), // tucked inside tardigrade during jump!
    carSpawnYaw: Math.PI,
    carBaseScale: 0.01,
    arrows: [],
    hotspots: [],
    update: (dt, elapsed, state) => {
      if (state.teleportStage === 'exterior_arc') {
        const t = state.teleportProgress;
        tardigrade.group.visible = true;
        tardigrade.steam?.update(dt, 1.3 + t * 1.1);
        legMist.update(dt, 0.7 + t * 1.35);

        // Expand Lichtenberg sparkle until LARGER than the whole tardigrade building!
        const r = 3.2 + t * 10.6;
        arcs.update(r, 4.2 + t * 5.8, 0.5 + t * 0.5, elapsed);
        auraSphere.scale.setScalar(r * 0.96);
        auraSphere.rotation.y = elapsed * (1.5 + t * 4);
        auraSphere.rotation.x = elapsed * 0.8;
        auraMat.opacity = Math.min(0.6, t * 0.65);

        auraShell.scale.setScalar(r * 0.88);
        auraGlowMat.opacity = Math.pow(t, 1.6) * 0.34;

        flashLight.intensity = 2.0 + t * 14.0;
        (footprintPlane.material as THREE.MeshBasicMaterial).opacity = 0;
      } else if (state.teleportStage === 'snapped') {
        // SNAP!! Concrete tardigrade instantly vanishes! Only the couch-footprint & Lichtenberg scar remain!
        tardigrade.group.visible = false;
        const t = state.teleportProgress;
        arcs.update(14.0, 8.0, Math.max(0, (1 - t * 2.5) * 0.7), elapsed);
        auraMat.opacity = Math.max(0, (1 - t * 3.0) * 0.5);
        auraGlowMat.opacity = Math.max(0, (1 - t * 3.2) * 0.3);
        legMist.update(dt, Math.max(0.18, 1.2 - t * 0.95));
        flashLight.intensity = Math.max(0, (1 - t * 2.5) * 18);
        (footprintPlane.material as THREE.MeshBasicMaterial).opacity = Math.min(1, 0.4 + t * 1.4);
      } else {
        tardigrade.group.visible = true;
        tardigrade.steam?.update(dt, 0.6);
        legMist.update(dt, 0.25);
        arcs.update(0, 0, 0, elapsed);
      }
    },
    dispose: () => {
      tardigrade.dispose();
      legMist.dispose();
      arcs.dispose();
      disposeGroup(root);
    },
  };
}

// ===========================================================================
// Dimension 2 Interior: DIM2_INTERIOR — Out of Plasma + Archived Ceramic Storage
// ===========================================================================
function buildDim2Interior(textures: TextureBundle): BuiltScene {
  const root = new THREE.Group();

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 36),
    new THREE.MeshStandardMaterial({ map: textures.labFloorMap, color: 0x8e9da8, roughness: 0.72, metalness: 0.25 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const concreteRibMat = new THREE.MeshStandardMaterial({
    map: textures.concreteMap,
    color: 0x6c6b78,
    roughness: 0.85,
  });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x3b4856, roughness: 0.35, metalness: 0.8 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd9a85d, roughness: 0.28, metalness: 0.86 });

  for (let i = 0; i < 6; i++) {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(11.5, 0.9, 10, 28, Math.PI), concreteRibMat);
    arch.position.set(0, 0, -12 + i * 5);
    root.add(arch);
  }
  const backWall = new THREE.Mesh(new THREE.CircleGeometry(12.2, 24), concreteRibMat);
  backWall.position.set(0, 0, -13);
  root.add(backWall);

  // Backlit Cosmological Anomaly wall screen (uploaded reference diagram!)
  const anomalyTex = textures.loadArtTexture('./assets/aistudio/1797392308384_ef8cda42.jpg');
  const screenFrame = new THREE.Mesh(
    new THREE.BoxGeometry(11.6, 6.6, 0.3),
    new THREE.MeshStandardMaterial({ color: 0x2a243d, roughness: 0.3, metalness: 0.85 }),
  );
  screenFrame.position.set(0, 6.2, -12.4);
  root.add(screenFrame);
  const screenFace = new THREE.Mesh(
    new THREE.PlaneGeometry(11.0, 6.0),
    new THREE.MeshBasicMaterial({ map: anomalyTex }),
  );
  screenFace.position.set(0, 6.2, -12.2);
  root.add(screenFace);

  // Zero-Point Reactor styled as the Nested Universe "Cosmological Boundary / Laundry" ring!
  const reactor = new THREE.Group();
  reactor.position.set(0, 0, -4.5);
  root.add(reactor);

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.9, 0.85, 16), steelMat);
  plinth.position.y = 0.425;
  reactor.add(plinth);

  const coreColMat = new THREE.MeshStandardMaterial({
    color: 0x7e57c2,
    emissive: 0x6a1b9a,
    emissiveIntensity: 0.65,
    roughness: 0.18,
    metalness: 0.25,
  });
  const coreCol = new THREE.Mesh(new THREE.SphereGeometry(1.18, 22, 18), coreColMat);
  coreCol.position.y = 3.7;
  reactor.add(coreCol);

  // Glowing inner galaxy swirl disk inside the Child Universe core
  const galaxyDisk = new THREE.Mesh(
    new THREE.RingGeometry(1.3, 1.85, 32),
    new THREE.MeshBasicMaterial({ color: 0x80f0ff, side: THREE.DoubleSide, transparent: true, opacity: 0.6 }),
  );
  galaxyDisk.position.y = 3.7;
  galaxyDisk.rotation.x = Math.PI / 2.6;
  reactor.add(galaxyDisk);

  // Concentric Gold & Violet "The Laundry" codec rings!
  const ringGroup = new THREE.Group();
  ringGroup.position.y = 3.7;
  const rGold = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.18, 12, 36), brassMat);
  rGold.rotation.x = Math.PI / 3.2;
  ringGroup.add(rGold);
  const rVioletMat = new THREE.MeshStandardMaterial({
    color: 0x9c4dcc,
    emissive: 0x7b1fa2,
    emissiveIntensity: 0.55,
    roughness: 0.22,
    metalness: 0.72,
  });
  const rViolet = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.14, 10, 36), rVioletMat);
  rViolet.rotation.y = Math.PI / 4;
  ringGroup.add(rViolet);
  reactor.add(ringGroup);

  // Arrow of Time Module socket perched on top of the reactor!
  const aotMat = new THREE.MeshStandardMaterial({
    color: 0x4b425c,
    emissive: 0x9c4dcc,
    emissiveIntensity: 0.18,
    roughness: 0.3,
  });
  const aotRing = new THREE.Mesh(new THREE.TorusKnotGeometry(0.75, 0.16, 48, 8, 2, 3), aotMat);
  aotRing.position.set(0, 6.55, 0);
  reactor.add(aotRing);

  // Empty Dismantled Ceramic Storage bay (left side)
  const storageBay = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.2, 1.5), steelMat);
  storageBay.position.set(-4.6, 1.1, -3.4);
  root.add(storageBay);
  const storageCrateMat = new THREE.MeshStandardMaterial({
    color: 0xffab91,
    emissive: 0xd84315,
    emissiveIntensity: 0.15,
    roughness: 0.5,
  });
  const storageCrate = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.35, 1.1), storageCrateMat);
  storageCrate.position.set(-4.6, 2.85, -3.4);
  storageCrate.visible = false;
  root.add(storageCrate);

  // Empty Plasma Tank gauge (right-center)
  const plasmaTankMat = new THREE.MeshStandardMaterial({
    color: 0x3b4856,
    emissive: 0x00b0ff,
    emissiveIntensity: 0.0,
    roughness: 0.25,
  });
  const plasmaTank = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 3.0, 16), plasmaTankMat);
  plasmaTank.position.set(3.2, 2.1, -3.4);
  root.add(plasmaTank);

  // Dr. Petrov
  const petrov = createScientistModel(textures);
  petrov.group.position.set(5.4, 0, -2.0);
  petrov.group.rotation.y = -0.6;
  root.add(petrov.group);

  // Astrid the Lunar Witch (reverse-teleport entrance & departure after popup dismissal!)
  const witchRig: WitchRig = createWitchModel(textures);
  witchRig.group.position.set(-4.4, 0, -0.8);
  witchRig.group.rotation.y = 0.45;
  witchRig.group.visible = false;
  root.add(witchRig.group);

  const coreLight = new THREE.PointLight(0xff8a65, 3.0, 24, 1.4);
  coreLight.position.set(0, 4.5, -2.0);
  root.add(coreLight);

  const reactorHit = makeHitProxy(5.0, 6.2, 4.0, 0, 3.4, -4.2, root);
  const petrovHit = makeHitProxy(2.2, 3.4, 2.2, 5.4, 1.7, -2.0, root);
  // Detailed Jump Lever unlocked once Helium-3 is retrieved from the Moon!
  const jumpLever = createDetailedLever(root, textures, -3.8, -2.0, { accentHex: 0xffe082, rotY: 0.34, scale: 1.05 });
  const jumpLeverHit = makeHitProxy(2.4, 3.6, 2.4, -3.8, 1.8, -2.0, root);

  // Sci-fi telemetry pillars, braided glowing conduits, crystalline wormhole side plate & ambient dust
  const wormholeTex = textures.loadArtTexture('./assets/aistudio/1797435672050_7c371a56.jpg');
  const whPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 4.1),
    new THREE.MeshBasicMaterial({ map: wormholeTex }),
  );
  whPanel.position.set(8.6, 4.4, -7.8);
  whPanel.rotation.y = -0.5;
  root.add(whPanel);
  addSciFiConsolePillar(root, textures, -7.8, -3.4, 0.45, 0xce93d8);
  addSciFiConsolePillar(root, textures, 7.6, -2.6, -0.45, 0x64ffda);
  addFloorConduit(root, -4.6, -3.4, 0, -4.5, 0xffab91);
  addFloorConduit(root, 3.2, -3.4, 0, -4.5, 0x4fc3f7);
  createTheoreticalSprite(root, textures, './assets/aistudio/sprite_helium3.jpg', -6.8, 4.8, -5.0, 2.0, 0xffe082);
  addAmbientDust(root, 56, 0xce93d8, 22, 8);

  return {
    id: 'DIM2_INTERIOR',
    root,
    skyColor: 0x221b2c,
    fogColor: 0x241d2e,
    fogNear: 18,
    fogFar: 46,
    hemiSky: 0xd1b3ff,
    hemiGround: 0x3b2d26,
    hemiIntensity: 1.0,
    keyColor: 0xffe0c4,
    keyIntensity: 1.65,
    keyPos: new THREE.Vector3(6, 12, 10),
    cameraPos: new THREE.Vector3(0, 6.2, 19.6),
    cameraLookAt: new THREE.Vector3(0.4, 1.4, -3.8),
    carSpawn: new THREE.Vector3(-2.6, 0, 2.2),
    carSpawnYaw: 2.35,
    carBaseScale: 0.9,
    arrows: [
      {
        id: 'dim2_go_outside',
        label: 'Go Outside',
        sublabel: 'See the next dimension!',
        direction: 'down',
        targetScene: 'DIM2_EXTERIOR',
        anchor: new THREE.Vector3(2.2, 0.9, 6.8),
        drivePath: [new THREE.Vector3(1.2, 0, 7.4)],
      },
    ],
    hotspots: [
      {
        id: 'dim2_petrov',
        label: 'Dr. Marina Petrov',
        anchor: new THREE.Vector3(5.4, 3.6, -2.0),
        hitObject: petrovHit,
        accent: '#69F0AE',
        isCompleted: (p) => p.metPetrovDim2,
      },
      {
        id: 'dim2_reactor',
        label: 'Reactor & Time Module Slot',
        anchor: new THREE.Vector3(0, 7.3, -4.2),
        hitObject: reactorHit,
        accent: '#CE93D8',
        isCompleted: (p) => p.orionSynced,
      },
      {
        id: 'dim2_teleport_lever',
        label: 'Pull Teleport Lever (Dim 3)',
        anchor: new THREE.Vector3(-3.8, 3.8, -2.0),
        hitObject: jumpLeverHit,
        accent: '#FFE082',
        isVisible: (p) => p.helium3Returned && !p.dimension3Reached,
      },
    ],
    update: (dt, elapsed, state) => {
      const p = state.puzzle;
      petrov.waveArm.rotation.z = -2.35 + Math.sin(elapsed * 3.4) * 0.25;
      witchRig.update(dt, elapsed, state.witchAnimPhase ?? 'hidden', state.witchAnimProgress ?? 1);
      storageCrate.visible = p.storageInstalledDim2;
      jumpLever.update(dt, p.dimension3Reached, p.helium3Returned, elapsed);
      if (p.plasmaInstalledDim2) {
        plasmaTankMat.color.setHex(0x4fc3f7);
        plasmaTankMat.emissiveIntensity = 1.0 + Math.sin(elapsed * 4) * 0.25;
      }
      if (p.arrowOfTimeInstalled) {
        aotMat.color.setHex(0xce93d8);
        aotMat.emissiveIntensity = 1.15 + Math.sin(elapsed * 5) * 0.35;
        aotRing.rotation.y += dt * 1.4;
      }
      if (p.orionSynced) {
        ringGroup.rotation.y += dt * 2.8;
        galaxyDisk.rotation.z += dt * 2.2;
        coreColMat.color.setHex(0x80f0ff);
        coreColMat.emissive.setHex(0x4fc3f7);
        coreColMat.emissiveIntensity = 1.6;
        coreLight.color.setHex(0x80f0ff);
        coreLight.intensity = 5.2;
      } else {
        ringGroup.rotation.y += dt * 0.45;
        galaxyDisk.rotation.z += dt * 0.55;
      }
    },
    dispose: () => disposeGroup(root),
  };
}

// ===========================================================================
// Dimension 2 Exterior: DIM2_EXTERIOR — New Bedrock Spaceport (Jetsons × Flintstones!)
// ===========================================================================
function buildDim2Exterior(textures: TextureBundle): BuiltScene {
  const root = new THREE.Group();
  // Warm desert sandstone basin floor
  addGroundLawn(root, textures, 0xd4a472);
  addRingedPlanetSky(root);

  // Distant luminous floating-city & pastel ringed sky mural (from right triptych panel!)
  const citySkyTex = textures.loadArtTexture('./assets/aistudio/1796492711598_050b1fd8.jpg', 0.66, 0.34);
  const skyBackdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(54, 34),
    new THREE.MeshBasicMaterial({ map: citySkyTex, transparent: true, opacity: 0.72 }),
  );
  skyBackdrop.position.set(0, 14.5, -52);
  root.add(skyBackdrop);

  // Sandstone mesas framing the horizon
  addSandstoneMesa(root, textures, -28, -32, 12, 12);
  addSandstoneMesa(root, textures, 26, -34, 14, 15);
  addSandstoneMesa(root, textures, 0, -44, 18, 10);

  // Approach road
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 42),
    new THREE.MeshStandardMaterial({ color: 0x5c4c48, roughness: 0.9 }),
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.03, 12);
  root.add(road);

  const sideRoad = new THREE.Mesh(
    new THREE.PlaneGeometry(28, 5.0),
    new THREE.MeshStandardMaterial({ color: 0x5c4c48, roughness: 0.9 }),
  );
  sideRoad.rotation.x = -Math.PI / 2;
  sideRoad.position.set(14, 0.025, 6.2);
  root.add(sideRoad);

  // Our concrete tardigrade landed in the new dimension!
  const tardigrade = buildConcreteTardigrade(textures, { withSteam: true });
  tardigrade.group.position.set(0, 0, -10.5);
  root.add(tardigrade.group);

  // Retro-stone Googie saucer pod houses around the town!
  addGoogieStonePod(root, textures, -14.5, -8.5, 1.05, 0x4ecdc4);
  addGoogieStonePod(root, textures, 15.0, -10.0, 1.12, 0xff8a65);
  addAlienPalm(root, -11.5, 4.5, 1.1);
  addAlienPalm(root, 12.2, 1.5, 1.2);
  addAlienPalm(root, -18.5, -16, 1.35);

  // Welcome Arch sign
  const signTex = textures.makeSignTexture(
    'NEW BEDROCK',
    'RETRO-STONE SPACEPORT',
    '#3d2924',
    '#ffe4b5',
    '#4ecdc4',
  );
  const archSign = new THREE.Mesh(
    new THREE.BoxGeometry(8.8, 2.0, 0.3),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.45 }),
  );
  archSign.position.set(0, 8.2, -3.1);
  root.add(archSign);

  const buildingHit = makeHitProxy(13.5, 9.2, 13.5, 0, 4.6, -9.5, root);

  // Distant Wardenclyffe Hyperverse Tesla beacon, terracotta promenade, and Googie streetlamps
  addWardenclyffeTower(root, textures, 21.5, -26, 0.85, false);
  const prom = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 12),
    new THREE.MeshStandardMaterial({ map: textures.terracottaTileMap, roughness: 0.84 }),
  );
  prom.rotation.x = -Math.PI / 2;
  prom.position.set(0, 0.02, -3.5);
  root.add(prom);
  addStreetLamp(root, -5.2, 3.2, 0x64ffda, 4.8);
  addStreetLamp(root, 5.2, 3.2, 0xffab91, 4.8);
  addAmbientDust(root, 32, 0xffe0b2, 28, 7);

  return {
    id: 'DIM2_EXTERIOR',
    root,
    skyColor: 0xe69f84,
    fogColor: 0xe5b296,
    fogNear: 28,
    fogFar: 94,
    hemiSky: 0xffd0b0,
    hemiGround: 0x7c5440,
    hemiIntensity: 1.0,
    keyColor: 0xffe4bc,
    keyIntensity: 2.25,
    keyPos: new THREE.Vector3(16, 26, 20),
    cameraPos: new THREE.Vector3(0, 7.2, 26.8),
    cameraLookAt: new THREE.Vector3(0, 1.1, -7.5),
    carSpawn: new THREE.Vector3(-0.3, 0, 6.4),
    carSpawnYaw: Math.PI,
    carBaseScale: 1.02,
    arrows: [
      {
        id: 'enter_dim2_lab',
        label: 'Enter Lab',
        sublabel: 'Back inside tardigrade',
        direction: 'enter',
        targetScene: 'DIM2_INTERIOR',
        anchor: new THREE.Vector3(0, 3.6, -2.6),
        drivePath: [new THREE.Vector3(0, 0, 4.2), new THREE.Vector3(0, 0, -4.4)],
      },
      {
        id: 'dim2_to_speedway',
        label: 'Bedrock Mesa Speedway',
        sublabel: 'Straight road to Skypath Fork',
        direction: 'right',
        targetScene: 'DIM2_SPEEDWAY',
        anchor: new THREE.Vector3(9.6, 2.2, 6.2),
        drivePath: [new THREE.Vector3(4.0, 0, 6.2), new THREE.Vector3(10.8, 0, 6.2)],
      },
    ],
    hotspots: [
      {
        id: 'dim2_tardigrade',
        label: 'Arrived Tardigrade Lab',
        anchor: new THREE.Vector3(0, 7.1, -5.0),
        hitObject: buildingHit,
        accent: '#4ECDC4',
      },
    ],
    update: (dt, _elapsed, state) => {
      tardigrade.steam?.update(dt, state.puzzle.orionSynced ? 0.35 : 0.85);
      tardigrade.beaconMat.color.setHex(state.puzzle.orionSynced ? 0x69f0ae : 0xce93d8);
      tardigrade.beaconMat.emissive.setHex(state.puzzle.orionSynced ? 0x00e676 : 0x9c4dcc);
    },
    dispose: () => {
      tardigrade.dispose();
      disposeGroup(root);
    },
  };
}

// ===========================================================================
// Dimension 2 Fork: DIM2_FORK — Skypath & Quarry Fork
// ===========================================================================
function buildDim2Fork(textures: TextureBundle): BuiltScene {
  const root = new THREE.Group();
  addGroundLawn(root, textures, 0xcfa070);
  addRingedPlanetSky(root);

  const roadMat = new THREE.MeshStandardMaterial({ color: 0x5c4b47, roughness: 0.9 });
  const stem = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 18), roadMat);
  stem.rotation.x = -Math.PI / 2;
  stem.position.set(0, 0.03, 9.5);
  root.add(stem);

  const hub = new THREE.Mesh(new THREE.CircleGeometry(5.2, 24), roadMat);
  hub.rotation.x = -Math.PI / 2;
  hub.position.set(0, 0.032, 0.5);
  root.add(hub);

  const leftB = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 28), roadMat);
  leftB.rotation.x = -Math.PI / 2;
  leftB.rotation.z = 0.72;
  leftB.position.set(-10.2, 0.028, -9.2);
  root.add(leftB);

  const rightB = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 28), roadMat);
  rightB.rotation.x = -Math.PI / 2;
  rightB.rotation.z = -0.72;
  rightB.position.set(10.2, 0.028, -9.2);
  root.add(rightB);

  const centerB = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 24), roadMat);
  centerB.rotation.x = -Math.PI / 2;
  centerB.position.set(0, 0.026, -12);
  root.add(centerB);

  // Retro-stone signpost
  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.42, 5.2, 8),
    new THREE.MeshStandardMaterial({ map: textures.sandstoneMap, roughness: 0.9 }),
  );
  post.position.set(0, 2.6, -4.4);
  root.add(post);

  const signL = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 1.35, 0.22),
    new THREE.MeshStandardMaterial({
      map: textures.makeSignTexture('◀ ARCHIVE QUARRY', 'CERAMIC STORAGE', '#3e2723', '#ffe4b5', '#ffab91'),
    }),
  );
  signL.position.set(-2.2, 4.4, -4.2);
  signL.rotation.y = 0.24;
  root.add(signL);

  const signR = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 1.35, 0.22),
    new THREE.MeshStandardMaterial({
      map: textures.makeSignTexture('LAUNCHPAD ▶', 'FRESH PLASMA', '#1b353c', '#fff8eb', '#4fc3f7'),
    }),
  );
  signR.position.set(2.2, 3.2, -4.1);
  signR.rotation.y = -0.24;
  root.add(signR);

  addSandstoneMesa(root, textures, -20, -24, 10, 10);
  addGoogieStonePod(root, textures, 19, -22, 0.9, 0xff8a65);
  addGoogieStonePod(root, textures, 0, -26, 0.95, 0x9c4dcc);
  addAlienPalm(root, -9.5, 4.0, 1.1);
  addAlienPalm(root, 9.5, 4.5, 1.2);

  // Terracotta plaza hub & twin glowing Googie lamps
  const hubTile = new THREE.Mesh(
    new THREE.CircleGeometry(6.4, 24),
    new THREE.MeshStandardMaterial({ map: textures.terracottaTileMap, roughness: 0.86 }),
  );
  hubTile.rotation.x = -Math.PI / 2;
  hubTile.position.set(0, 0.029, 0.5);
  root.add(hubTile);
  addStreetLamp(root, -6.2, 2.8, 0x64ffda, 4.8);
  addStreetLamp(root, 6.2, 2.8, 0xffab91, 4.8);
  addAmbientDust(root, 26, 0xffd54f, 24, 6);

  return {
    id: 'DIM2_FORK',
    root,
    skyColor: 0xe6a184,
    fogColor: 0xe5b296,
    fogNear: 26,
    fogFar: 88,
    hemiSky: 0xffd0b0,
    hemiGround: 0x7a523f,
    hemiIntensity: 1.0,
    keyColor: 0xffe4bc,
    keyIntensity: 2.2,
    keyPos: new THREE.Vector3(14, 26, 18),
    cameraPos: new THREE.Vector3(0, 7.6, 22.8),
    cameraLookAt: new THREE.Vector3(0, 0.5, -5.5),
    carSpawn: new THREE.Vector3(0, 0, 3.8),
    carSpawnYaw: Math.PI,
    carBaseScale: 0.96,
    arrows: [
      {
        id: 'd2fork_west',
        label: 'Archive Quarry',
        sublabel: 'Ceramic Storage Unit',
        direction: 'up-left',
        targetScene: 'ARCHIVE_QUARRY',
        anchor: new THREE.Vector3(-8.2, 2.2, -5.8),
        drivePath: [new THREE.Vector3(-3.5, 0, -1.8), new THREE.Vector3(-10.5, 0, -9.2)],
      },
      {
        id: 'd2fork_east',
        label: 'Fusion Launchpad',
        sublabel: 'Fresh Plasma & Rocket',
        direction: 'up-right',
        targetScene: 'FUSION_LAUNCHPAD',
        anchor: new THREE.Vector3(8.2, 2.2, -5.8),
        drivePath: [new THREE.Vector3(3.5, 0, -1.8), new THREE.Vector3(10.5, 0, -9.2)],
      },
      {
        id: 'd2fork_north',
        label: 'Chrono Observatory',
        sublabel: 'Arrow of Time Module',
        direction: 'up',
        targetScene: 'CHRONO_OBSERVATORY',
        anchor: new THREE.Vector3(0, 2.4, -10.5),
        drivePath: [new THREE.Vector3(0, 0, -6), new THREE.Vector3(0, 0, -13.5)],
      },
      {
        id: 'd2fork_back',
        label: 'Mesa Speedway',
        sublabel: 'Straight road to Spaceport',
        direction: 'down',
        targetScene: 'DIM2_SPEEDWAY',
        anchor: new THREE.Vector3(0, 1.4, 9.6),
        drivePath: [new THREE.Vector3(0, 0, 11.8)],
      },
    ],
    hotspots: [],
    update: () => {},
    dispose: () => disposeGroup(root),
  };
}

// ===========================================================================
// Dimension 2 West: ARCHIVE_QUARRY — Dismantled Ceramic Archive
// ===========================================================================
function buildArchiveQuarry(textures: TextureBundle): BuiltScene {
  const root = new THREE.Group();
  addGroundLawn(root, textures, 0xc7956a);
  addRingedPlanetSky(root);

  const stoneMat = new THREE.MeshStandardMaterial({ map: textures.sandstoneMap, roughness: 0.92 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe1eaf2, roughness: 0.18, metalness: 0.88 });

  // Carved sandstone archive vault back cliff
  const vault = new THREE.Mesh(new THREE.BoxGeometry(16, 8.5, 6), stoneMat);
  vault.position.set(0, 4.25, -7.2);
  vault.castShadow = true;
  root.add(vault);

  // Unmistakable Heavy Sliding Sandstone/Steel Vault Door!
  const vaultDoor = createDetailedVaultDoor(root, textures, 0, -4.1, 5.8, 5.0, 0x4ecdc4);

  // Unmistakable Industrial Throw Lever (OFF/PULL/ON dial + T-handle)
  const leverRig = createDetailedLever(root, textures, -5.2, -2.5, { accentHex: 0xffab91, rotY: 0.25 });

  // Collectible Ceramic Storage Unit inside charge-locked containment pedestal
  const storagePed = createPickupPedestal(root, textures, 0, -1.8, 0xffab91, 0.95);
  const crate = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 1.35, 1.3),
    new THREE.MeshStandardMaterial({
      map: textures.circuitMetalMap,
      color: 0xffab91,
      emissive: 0xd84315,
      emissiveIntensity: 0.3,
      roughness: 0.42,
    }),
  );
  crate.position.set(0, 1.85, -3.5);
  root.add(crate);
  void chromeMat;

  addAlienPalm(root, -10.5, 1.0, 1.15);
  addAlienPalm(root, 10.5, -1.0, 1.25);

  const leverHit = makeHitProxy(2.2, 3.0, 2.2, -5.2, 1.6, -2.5, root);
  const crateHit = makeHitProxy(2.8, 2.8, 2.6, 0, 2.0, -2.2, root);

  // Stacked archive monoliths, terracotta apron, and warm quarry lanterns
  const archApron = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 9),
    new THREE.MeshStandardMaterial({ map: textures.terracottaTileMap, roughness: 0.88 }),
  );
  archApron.rotation.x = -Math.PI / 2;
  archApron.position.set(0, 0.02, -0.8);
  root.add(archApron);
  addRoadStrip(root, 0, 4.6, 16, 4.6, { width: 4.5, colorHex: 0x5c4b47, stripeHex: 0xffab91 });
  addSciFiConsolePillar(root, textures, 6.8, -2.5, -0.4, 0xffab91);
  addStreetLamp(root, -8.5, 2.2, 0xffd54f, 4.8);
  addStreetLamp(root, 8.5, 2.2, 0xffd54f, 4.8);

  return {
    id: 'ARCHIVE_QUARRY',
    root,
    skyColor: 0xe69f84,
    fogColor: 0xe5b296,
    fogNear: 24,
    fogFar: 82,
    hemiSky: 0xffd0b0,
    hemiGround: 0x7c5440,
    hemiIntensity: 1.0,
    keyColor: 0xffe4bc,
    keyIntensity: 2.2,
    keyPos: new THREE.Vector3(-12, 22, 18),
    cameraPos: new THREE.Vector3(0, 6.4, 20.6),
    cameraLookAt: new THREE.Vector3(0, 1.2, -3.5),
    carSpawn: new THREE.Vector3(-0.6, 0, 2.4),
    carSpawnYaw: 2.95,
    carBaseScale: 0.94,
    arrows: [
      {
        id: 'archive_to_fork',
        label: 'Skypath Fork',
        sublabel: 'Back to junction',
        direction: 'right',
        targetScene: 'DIM2_FORK',
        anchor: new THREE.Vector3(8.8, 1.9, 4.6),
        drivePath: [new THREE.Vector3(8.0, 0, 5.0)],
      },
    ],
    hotspots: [
      {
        id: 'archive_lever',
        label: 'Unseal Archive Vault',
        anchor: new THREE.Vector3(-5.2, 3.4, -2.5),
        hitObject: leverHit,
        accent: '#FFAB91',
        isCompleted: (p) => p.archiveUnlocked,
      },
      {
        id: 'ceramic_storage_pickup',
        label: 'Ceramic Storage Unit',
        anchor: new THREE.Vector3(0, 3.5, -1.8),
        hitObject: crateHit,
        accent: '#FFAB91',
        isVisible: (_p, c) => !c.has('CERAMIC_STORAGE'),
        isLocked: (p) => !p.archiveUnlocked,
      },
    ],
    update: (dt, elapsed, state) => {
      vaultDoor.update(dt, state.puzzle.archiveUnlocked, elapsed);
      leverRig.update(dt, state.puzzle.archiveUnlocked, !state.puzzle.archiveUnlocked, elapsed);
      const has = state.collected.has('CERAMIC_STORAGE');
      storagePed.update(state.puzzle.archiveUnlocked, has, elapsed);
      crate.visible = !has;
      if (!has) {
        crate.position.z = THREE.MathUtils.damp(crate.position.z, state.puzzle.archiveUnlocked ? -1.8 : -4.8, 4, dt);
        crate.position.y = (state.puzzle.archiveUnlocked ? 2.05 : 1.7) + Math.sin(elapsed * 2.8) * (state.puzzle.archiveUnlocked ? 0.16 : 0.04);
        crate.rotation.y = elapsed * (state.puzzle.archiveUnlocked ? 1.4 : 0);
      }
    },
    dispose: () => disposeGroup(root),
  };
}

// ===========================================================================
// Dimension 2 East: FUSION_LAUNCHPAD — Space Program Rocket & Fresh Plasma!
// ===========================================================================
function buildFusionLaunchpad(textures: TextureBundle): BuiltScene {
  const root = new THREE.Group();
  addGroundLawn(root, textures, 0xd4a376);
  addRingedPlanetSky(root);

  const stoneMat = new THREE.MeshStandardMaterial({ map: textures.sandstoneMap, roughness: 0.9 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe6eff6, roughness: 0.16, metalness: 0.92 });
  const coralMat = new THREE.MeshStandardMaterial({ color: 0xff7043, roughness: 0.32, metalness: 0.25 });

  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x1d2430, roughness: 0.32, metalness: 0.85 });
  const whiteHullMat = new THREE.MeshStandardMaterial({ color: 0xf2f5f8, roughness: 0.25, metalness: 0.32 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd54f, emissive: 0xffa726, emissiveIntensity: 0.35, roughness: 0.28, metalness: 0.82 });

  // Cosmic accretion-ring sky panel directly behind the launchpad (left panel of uploaded triptych!)
  const spaceArtTex = textures.loadArtTexture('./assets/aistudio/1796492711598_050b1fd8.jpg', 0.0, 0.34);
  const spaceBackdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(44, 32),
    new THREE.MeshBasicMaterial({ map: spaceArtTex, transparent: true, opacity: 0.82 }),
  );
  spaceBackdrop.position.set(0, 12.2, -32);
  root.add(spaceBackdrop);

  // Glowing cyan-white black-hole accretion ring framing the rocket!
  const accretionRing = new THREE.Mesh(
    new THREE.TorusGeometry(6.2, 0.26, 14, 48),
    new THREE.MeshBasicMaterial({ color: 0x80f0ff, transparent: true, opacity: 0.65 }),
  );
  accretionRing.position.set(0, 7.2, -10.5);
  root.add(accretionRing);
  const accretionRingInner = new THREE.Mesh(
    new THREE.TorusGeometry(4.8, 0.14, 10, 42),
    new THREE.MeshBasicMaterial({ color: 0xe1f5fe, transparent: true, opacity: 0.52 }),
  );
  accretionRingInner.position.set(0, 7.2, -10.2);
  root.add(accretionRingInner);

  // Dark ornate mechanical pyramid launch plinth (matches right panel of uploaded art!)
  const pad = new THREE.Group();
  pad.position.set(0, 0, -4.5);
  const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 7.0, 2.0, 4), darkMetalMat);
  tier1.rotation.y = Math.PI / 4;
  tier1.position.y = 1.0;
  tier1.castShadow = true;
  pad.add(tier1);
  const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 4.1, 1.5, 4), darkMetalMat);
  tier2.rotation.y = Math.PI / 4;
  tier2.position.y = 2.6;
  pad.add(tier2);
  const runeRing = new THREE.Mesh(new THREE.TorusGeometry(3.45, 0.1, 8, 28), goldMat);
  runeRing.rotation.x = Math.PI / 2;
  runeRing.position.y = 2.0;
  pad.add(runeRing);
  const stoneTrim = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.8, 0.4, 8), stoneMat);
  stoneTrim.position.y = 0.2;
  pad.add(stoneTrim);
  root.add(pad);

  // Heavy-lift white & black triple-core Delta-style Rocket perched atop the pyramid!
  const rocket = new THREE.Group();
  rocket.position.set(0, 3.1, -4.5);
  const coreBody = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.84, 6.2, 18), whiteHullMat);
  coreBody.position.y = 3.6;
  coreBody.castShadow = true;
  rocket.add(coreBody);
  const coreNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.52, 0.85, 16), darkMetalMat);
  coreNozzle.position.y = 0.2;
  rocket.add(coreNozzle);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.76, 1.85, 18), whiteHullMat);
  nose.position.y = 7.6;
  rocket.add(nose);
  const coralBand = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.52, 18), coralMat);
  coralBand.position.y = 6.2;
  rocket.add(coralBand);
  [-1.12, 1.12].forEach((bx) => {
    const booster = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 4.4, 14), whiteHullMat);
    booster.position.set(bx, 2.55, 0);
    rocket.add(booster);
    const bCone = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.9, 14), darkMetalMat);
    bCone.position.set(bx, 5.2, 0);
    rocket.add(bCone);
    const bNoz = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.6, 12), darkMetalMat);
    bNoz.position.set(bx, 0.15, 0);
    rocket.add(bNoz);
  });
  const exhaustGlow = new THREE.Mesh(
    new THREE.ConeGeometry(1.5, 4.2, 14),
    new THREE.MeshBasicMaterial({ color: 0xffd180, transparent: true, opacity: 0.22 }),
  );
  exhaustGlow.rotation.x = Math.PI;
  exhaustGlow.position.y = -1.6;
  rocket.add(exhaustGlow);
  root.add(rocket);
  void chromeMat;

  // Plasma Harvester Lever + Charge-locked Plasma Cell pedestal!
  const plasmaLever = createDetailedLever(root, textures, 7.6, -3.2, { accentHex: 0x4fc3f7, rotY: -0.35, scale: 0.92 });
  const plasmaLeverHit = makeHitProxy(2.2, 3.2, 2.2, 7.6, 1.6, -3.2, root);
  const plasmaPed = createPickupPedestal(root, textures, 5.4, -1.5, 0x4fc3f7, 1.05);
  const coilMat = new THREE.MeshStandardMaterial({
    color: 0x4fc3f7,
    emissive: 0x00b0ff,
    emissiveIntensity: 0.35,
    roughness: 0.22,
    metalness: 0.3,
  });
  const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 1.75, 16), coilMat);
  coil.position.set(5.4, 2.0, -1.5);
  root.add(coil);

  // Foreman Rubble (friendly local engineer)
  const foreman = createScientistModel(textures);
  foreman.group.position.set(-5.2, 0, -1.8);
  foreman.group.rotation.y = 0.55;
  root.add(foreman.group);

  // Gantry umbilical tower, glowing Moon orbital disk, and flanking launch floodlights
  const gantry = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 10.2, 1.1),
    new THREE.MeshStandardMaterial({ map: textures.circuitMetalMap, roughness: 0.4, metalness: 0.78 }),
  );
  gantry.position.set(-2.9, 5.1, -5.0);
  root.add(gantry);
  const gantryArm = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.35, 0.45),
    new THREE.MeshStandardMaterial({ color: 0xffab91, roughness: 0.35 }),
  );
  gantryArm.position.set(-1.7, 7.6, -4.8);
  root.add(gantryArm);
  const moonDisk = new THREE.Mesh(
    new THREE.SphereGeometry(2.8, 18, 14),
    new THREE.MeshBasicMaterial({ color: 0xfff3d4 }),
  );
  moonDisk.position.set(14.5, 16.5, -24);
  root.add(moonDisk);
  addRoadStrip(root, -16, 4.8, 0, 4.8, { width: 4.5, colorHex: 0x5c4b47, stripeHex: 0x4fc3f7 });
  addStreetLamp(root, -7.8, 2.4, 0x64ffda, 5.0);
  addStreetLamp(root, 7.8, 2.4, 0xffd54f, 5.0);
  addFloorConduit(root, 5.4, -1.5, 0, -4.5, 0x4fc3f7);

  const rocketHit = makeHitProxy(3.6, 8.2, 3.6, 0, 6.2, -4.5, root);
  const coilHit = makeHitProxy(2.6, 3.8, 2.6, 5.4, 1.6, -1.5, root);
  const foremanHit = makeHitProxy(2.2, 3.4, 2.2, -5.2, 1.7, -1.8, root);

  return {
    id: 'FUSION_LAUNCHPAD',
    root,
    skyColor: 0xe69f84,
    fogColor: 0xe5b296,
    fogNear: 26,
    fogFar: 90,
    hemiSky: 0xffd0b0,
    hemiGround: 0x7c5440,
    hemiIntensity: 1.0,
    keyColor: 0xffe4bc,
    keyIntensity: 2.25,
    keyPos: new THREE.Vector3(16, 26, 20),
    cameraPos: new THREE.Vector3(0, 6.8, 21.8),
    cameraLookAt: new THREE.Vector3(0, 2.4, -4.2),
    carSpawn: new THREE.Vector3(-0.6, 0, 2.8),
    carSpawnYaw: 2.9,
    carBaseScale: 0.92,
    arrows: [
      {
        id: 'pad_to_fork',
        label: 'Skypath Fork',
        sublabel: 'Back to junction',
        direction: 'left',
        targetScene: 'DIM2_FORK',
        anchor: new THREE.Vector3(-9.0, 1.9, 4.8),
        drivePath: [new THREE.Vector3(-8.2, 0, 5.0)],
      },
    ],
    hotspots: [
      {
        id: 'foreman_rubble',
        label: 'Foreman Rubble',
        anchor: new THREE.Vector3(-5.2, 3.6, -1.8),
        hitObject: foremanHit,
        accent: '#FFAB91',
      },
      {
        id: 'rocket_deliver_spec',
        label: 'Load Spectrometer & Launch',
        anchor: new THREE.Vector3(0, 9.6, -4.5),
        hitObject: rocketHit,
        accent: '#64FFDA',
        isVisible: (p) => p.witchVisited && !p.helium3Returned,
        isCompleted: (p) => p.helium3Returned,
      },
      {
        id: 'plasma_charge_lever',
        label: 'Charge Plasma Cell',
        anchor: new THREE.Vector3(7.6, 3.4, -3.2),
        hitObject: plasmaLeverHit,
        accent: '#64FFDA',
        isCompleted: (p) => p.plasmaCharged,
      },
      {
        id: 'plasma_cell_pickup',
        label: 'Fresh Plasma Cell',
        anchor: new THREE.Vector3(5.4, 3.5, -1.5),
        hitObject: coilHit,
        accent: '#4FC3F7',
        isVisible: (_p, c) => !c.has('PLASMA_CELL'),
        isLocked: (p) => !p.plasmaCharged,
      },
    ],
    update: (dt, elapsed, state) => {
      foreman.waveArm.rotation.z = -2.35 + Math.sin(elapsed * 3.0) * 0.25;
      plasmaLever.update(dt, state.puzzle.plasmaCharged, !state.puzzle.plasmaCharged, elapsed);
      const has = state.collected.has('PLASMA_CELL');
      plasmaPed.update(state.puzzle.plasmaCharged, has, elapsed);
      coil.visible = !has;
      if (!has) {
        coilMat.emissiveIntensity = state.puzzle.plasmaCharged ? 1.25 + Math.sin(elapsed * 6) * 0.3 : 0.18;
        coil.rotation.y = elapsed * (state.puzzle.plasmaCharged ? 2.2 : 0.2);
        coil.position.y = (state.puzzle.plasmaCharged ? 2.3 : 1.75) + Math.sin(elapsed * 3.1) * (state.puzzle.plasmaCharged ? 0.18 : 0.04);
      }
      accretionRing.rotation.z = elapsed * 0.22;
      accretionRingInner.rotation.z = -elapsed * 0.35;
      runeRing.rotation.z = elapsed * 0.4;
      if (state.puzzle.orionSynced) {
        // Space program reignited!!
        (exhaustGlow.material as THREE.MeshBasicMaterial).opacity = 0.85 + Math.sin(elapsed * 20) * 0.12;
        rocket.position.y = THREE.MathUtils.damp(rocket.position.y, 4.6 + Math.sin(elapsed * 2) * 0.35, 2, dt);
      } else {
        (exhaustGlow.material as THREE.MeshBasicMaterial).opacity = 0.18 + Math.sin(elapsed * 5) * 0.06;
      }
    },
    dispose: () => disposeGroup(root),
  };
}

// ===========================================================================
// Dimension 2 North: CHRONO_OBSERVATORY — Arrow of Time & Orion Wormhole Knot
// ===========================================================================
function buildChronoObservatory(textures: TextureBundle): BuiltScene {
  const root = new THREE.Group();
  // Bright sunlit Corning-Day-of-Glass style polished terrazzo floor!
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshStandardMaterial({ color: 0xe6eff5, roughness: 0.16, metalness: 0.12 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  // Subtle floor grid inlays for lobby depth
  const gridMat = new THREE.MeshBasicMaterial({ color: 0x9ec5de, transparent: true, opacity: 0.28, wireframe: true });
  const gridOverlay = new THREE.Mesh(new THREE.PlaneGeometry(34, 34, 10, 10), gridMat);
  gridOverlay.rotation.x = -Math.PI / 2;
  gridOverlay.position.y = 0.02;
  root.add(gridOverlay);

  // Generated Corning Day of Glass style Informatics Tree Lobby backdrop!
  const lobbyTex = textures.loadArtTexture('./assets/aistudio/informatics_glass_lobby.jpg');
  const lobbyWall = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 19),
    new THREE.MeshBasicMaterial({ map: lobbyTex }),
  );
  lobbyWall.position.set(0, 8.6, -12.8);
  root.add(lobbyWall);

  // Left angled display: uploaded sunlit glass atrium informatics tree
  const atriumTex = textures.loadArtTexture('./assets/aistudio/watermarked_img_12249562814931476-350888e78508a21c_c2775a25.jpg');
  const leftFrame = new THREE.Mesh(
    new THREE.PlaneGeometry(9.6, 5.4),
    new THREE.MeshBasicMaterial({ map: atriumTex }),
  );
  leftFrame.position.set(-10.2, 4.4, -7.2);
  leftFrame.rotation.y = 0.58;
  root.add(leftFrame);

  // Sweeping luminous glass balustrade skywalk arc flanking the lobby!
  const glassRailMat = new THREE.MeshPhysicalMaterial({
    color: 0xcff4ff,
    transparent: true,
    opacity: 0.42,
    roughness: 0.08,
    metalness: 0.15,
  });
  const skyRail = new THREE.Mesh(new THREE.TorusGeometry(10.5, 0.22, 10, 40, Math.PI), glassRailMat);
  skyRail.rotation.x = Math.PI / 2;
  skyRail.position.set(0, 3.8, -3.5);
  root.add(skyRail);

  // Architectural white-glass lobby columns
  [-8.5, 8.5].forEach((cx) => {
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.55, 11.5, 14),
      new THREE.MeshStandardMaterial({ color: 0xf4f8fc, roughness: 0.22, metalness: 0.2 }),
    );
    col.position.set(cx, 5.75, -2.5);
    root.add(col);
  });

  // Floating Orion Wormhole Knot: Neural optical orb wrapped in geodesic lattice & ribbon rings!
  const knotGroup = new THREE.Group();
  knotGroup.position.set(0, 4.4, -3.5);
  root.add(knotGroup);

  const knotMat = new THREE.MeshStandardMaterial({
    color: 0xffb74d,
    emissive: 0x9c4dcc,
    emissiveIntensity: 0.9,
    roughness: 0.25,
    metalness: 0.35,
  });
  const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(2.1, 0.32, 72, 12, 3, 5), knotMat);
  knotGroup.add(knot);

  // Central optical neural eye sphere (matches uploaded cathedral neural eye graphic!)
  const eyeCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.92, 20, 16),
    new THREE.MeshStandardMaterial({ color: 0x161a24, roughness: 0.12, metalness: 0.85, emissive: 0x19425a, emissiveIntensity: 0.55 }),
  );
  knotGroup.add(eyeCore);
  const irisRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.08, 10, 24),
    new THREE.MeshBasicMaterial({ color: 0x80f0ff }),
  );
  irisRing.position.z = 0.8;
  knotGroup.add(irisRing);

  // Geodesic wireframe containment sphere
  const geoCage = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.55, 1),
    new THREE.MeshBasicMaterial({ color: 0x80d8ff, wireframe: true, transparent: true, opacity: 0.38 }),
  );
  knotGroup.add(geoCage);

  // Foreground translucent glowing ice-blue memory cubes (matches uploaded chamber art!)
  const iceMat = new THREE.MeshPhysicalMaterial({
    color: 0x9be7ff,
    emissive: 0x0288d1,
    emissiveIntensity: 0.38,
    roughness: 0.15,
    metalness: 0.05,
    transparent: true,
    opacity: 0.78,
  });
  const iceGlyphMat = new THREE.MeshBasicMaterial({ color: 0xe1f5fe });
  [-6.8, -4.6, 3.6].forEach((ix, idx) => {
    const cube = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 1.15), iceMat);
    cube.position.set(ix, 0.62, -0.4 + idx * 0.35);
    cube.rotation.y = 0.25 - idx * 0.2;
    root.add(cube);
    const glyph = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), iceGlyphMat);
    glyph.position.copy(cube.position);
    root.add(glyph);
  });

  // Collectible Arrow of Time Module inside charge-locked containment pedestal
  const aotPed = createPickupPedestal(root, textures, 5.4, -0.8, 0xce93d8, 1.25);

  const aot = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.72, 0),
    new THREE.MeshStandardMaterial({ color: 0xce93d8, emissive: 0xab47bc, emissiveIntensity: 0.8 }),
  );
  aot.position.set(5.4, 2.35, -0.8);
  root.add(aot);

  const knotHit = makeHitProxy(5.8, 5.2, 5.0, 0, 4.2, -3.5, root);
  const aotHit = makeHitProxy(2.4, 2.8, 2.4, 5.4, 2.0, -0.8, root);

  // Right angled display: Luminous Informatics Network Tree (uploaded art!)
  const netTreeTex = textures.loadArtTexture('./assets/aistudio/5ORmG3f9ZidSXLi8cCPUgo9vAetBVyIVu-10957d2e1ab0d858_73a911f9.jpg');
  const starPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(9.6, 5.4),
    new THREE.MeshBasicMaterial({ map: netTreeTex }),
  );
  starPanel.position.set(10.2, 4.4, -7.2);
  starPanel.rotation.y = -0.58;
  root.add(starPanel);
  const floorHalo = new THREE.Mesh(
    new THREE.RingGeometry(4.2, 4.65, 36),
    new THREE.MeshBasicMaterial({ color: 0x4fc3f7, side: THREE.DoubleSide, transparent: true, opacity: 0.45 }),
  );
  floorHalo.rotation.x = -Math.PI / 2;
  floorHalo.position.set(0, 0.04, -3.5);
  root.add(floorHalo);
  addSciFiConsolePillar(root, textures, -8.2, -1.8, 0.55, 0x4fc3f7);
  addAmbientDust(root, 64, 0x80f0ff, 22, 9);

  return {
    id: 'CHRONO_OBSERVATORY',
    root,
    skyColor: 0xd4eaf7,
    fogColor: 0xdcecf5,
    fogNear: 24,
    fogFar: 64,
    hemiSky: 0xffffff,
    hemiGround: 0xa8c5d9,
    hemiIntensity: 1.25,
    keyColor: 0xfff8e6,
    keyIntensity: 2.05,
    keyPos: new THREE.Vector3(-8, 18, 14),
    cameraPos: new THREE.Vector3(0, 6.2, 19.6),
    cameraLookAt: new THREE.Vector3(0, 1.8, -3.2),
    carSpawn: new THREE.Vector3(-1.2, 0, 2.2),
    carSpawnYaw: 2.95,
    carBaseScale: 0.9,
    arrows: [
      {
        id: 'obs_to_fork',
        label: 'Skypath Fork',
        sublabel: 'Back to junction',
        direction: 'down',
        targetScene: 'DIM2_FORK',
        anchor: new THREE.Vector3(-5.0, 1.6, 5.0),
        drivePath: [new THREE.Vector3(-3.0, 0, 6.5)],
      },
    ],
    hotspots: [
      {
        id: 'wormhole_knot',
        label: 'Untangle Orion Wormhole Knot',
        anchor: new THREE.Vector3(0, 7.2, -3.5),
        hitObject: knotHit,
        accent: '#CE93D8',
        isCompleted: (p) => p.knotUntangleSteps >= 2,
      },
      {
        id: 'arrow_of_time_pickup',
        label: 'Arrow of Time Module',
        anchor: new THREE.Vector3(5.4, 3.5, -0.8),
        hitObject: aotHit,
        accent: '#CE93D8',
        isVisible: (_p, c) => !c.has('ARROW_OF_TIME'),
        isLocked: (p) => p.knotUntangleSteps < 2,
      },
    ],
    update: (dt, elapsed, state) => {
      const done = state.puzzle.knotUntangleSteps >= 2;
      knot.rotation.y += dt * (done ? 0.65 : 2.1);
      knot.rotation.x += dt * (done ? 0.2 : 1.0);
      geoCage.rotation.y -= dt * (done ? 0.25 : 0.75);
      geoCage.rotation.z += dt * 0.2;
      knotMat.color.setHex(done ? 0x69f0ae : 0xffb74d);
      knotMat.emissive.setHex(done ? 0x00b0ff : 0x9c4dcc);
      const scaleX = done ? 1.14 : 0.88 + state.puzzle.knotUntangleSteps * 0.1;
      knot.scale.set(scaleX, 1, 1);

      const has = state.collected.has('ARROW_OF_TIME');
      aotPed.update(done, has, elapsed);
      aot.visible = !has;
      if (!has) {
        aot.rotation.y = elapsed * (done ? 2.6 : 0.3);
        aot.position.y = (done ? 2.65 : 2.05) + Math.sin(elapsed * 3) * (done ? 0.2 : 0.04);
      }
    },
    dispose: () => disposeGroup(root),
  };
}

// ===========================================================================
// Dimension 2 Connector: DIM2_SPEEDWAY — Colorful Googie Stone Speedway
// ===========================================================================
function buildDim2Speedway(textures: TextureBundle): BuiltScene {
  const root = new THREE.Group();
  addGroundLawn(root, textures, 0xd4a172);
  addRingedPlanetSky(root);
  addPanoramicBackdrop(root, textures, './assets/aistudio/dim2_road_panorama.jpg', {
    width: 118,
    height: 46,
    y: 18,
    z: -50,
    opacity: 0.95,
  });

  addColorfulRoadRibbon(root, 0, 20, 0, -34, {
    width: 6.2,
    roadHex: 0x5c4b47,
    leftBandHex: 0x4ecdc4,
    rightBandHex: 0xff8a65,
    stripeHex: 0xffd54f,
    glowHex: 0x64ffda,
  });

  // Hovering Googie chrome arches & sandstone mesas framing the straight highway
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe6eff6, metalness: 0.88, roughness: 0.18 });
  const orbMat = new THREE.MeshStandardMaterial({
    color: 0xff8a65,
    emissive: 0xd84315,
    emissiveIntensity: 0.45,
  });
  const archOrbs: THREE.Mesh[] = [];
  [-16, -6, 4].forEach((az) => {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(4.8, 0.24, 10, 28, Math.PI), chromeMat);
    arch.position.set(0, 0.2, az);
    root.add(arch);
    const crownOrb = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 12), orbMat);
    crownOrb.position.set(0, 5.05, az);
    root.add(crownOrb);
    archOrbs.push(crownOrb);
  });

  // Roadside Automaton Traffic Bot ("Bamm-Bot") + Interactive Googie Gyro Gate Pylon!
  const bammBot = createRoadsideAutomaton(0xff8a65, 0x4ecdc4, 0xffd54f);
  bammBot.group.position.set(-4.8, 0, -1.6);
  bammBot.group.rotation.y = 0.45;
  root.add(bammBot.group);
  const bammHit = makeHitProxy(2.2, 3.0, 2.2, -4.8, 1.4, -1.6, root);

  const gyroPedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.7, 0.9, 1.6, 10),
    new THREE.MeshStandardMaterial({ map: textures.sandstoneMap, roughness: 0.88 }),
  );
  gyroPedestal.position.set(4.8, 0.8, -2.2);
  root.add(gyroPedestal);
  const gyroRingMat = new THREE.MeshStandardMaterial({
    color: 0x64ffda,
    emissive: 0x00bfa5,
    emissiveIntensity: 0.45,
    metalness: 0.82,
  });
  const gyroRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.14, 10, 24), gyroRingMat);
  gyroRing.position.set(4.8, 2.7, -2.2);
  root.add(gyroRing);
  const archHit = makeHitProxy(2.8, 3.8, 2.8, 4.8, 2.0, -2.2, root);

  addSandstoneMesa(root, textures, -18, -24, 8, 11);
  addSandstoneMesa(root, textures, 19, -20, 9, 10);
  addAlienPalm(root, -8.8, 2.0, 1.1);
  addAlienPalm(root, 8.8, -4.0, 1.15);
  addStreetLamp(root, -5.2, 6.0, 0x64ffda, 4.8);
  addStreetLamp(root, 5.2, -10.0, 0xffab91, 4.8);
  addAmbientDust(root, 38, 0xffe0b2, 26, 8);

  return {
    id: 'DIM2_SPEEDWAY',
    root,
    skyColor: 0xe69f84,
    fogColor: 0xe5b296,
    fogNear: 28,
    fogFar: 96,
    hemiSky: 0xffd0b0,
    hemiGround: 0x7c5440,
    hemiIntensity: 1.0,
    keyColor: 0xffe4bc,
    keyIntensity: 2.2,
    keyPos: new THREE.Vector3(14, 26, 18),
    cameraPos: new THREE.Vector3(0, 6.4, 20.6),
    cameraLookAt: new THREE.Vector3(0, 1.6, -8.5),
    carSpawn: new THREE.Vector3(0, 0, 5.2),
    carSpawnYaw: Math.PI,
    carBaseScale: 0.96,
    arrows: [
      {
        id: 'd2road_forward',
        label: 'Skypath & Quarry Fork',
        sublabel: 'Straight ahead to Fork',
        direction: 'up',
        targetScene: 'DIM2_FORK',
        anchor: new THREE.Vector3(0, 2.1, -11.2),
        drivePath: [new THREE.Vector3(0, 0, -13.0)],
      },
      {
        id: 'd2road_back',
        label: 'New Bedrock Spaceport',
        sublabel: 'Back to Tardigrade Lab',
        direction: 'down',
        targetScene: 'DIM2_EXTERIOR',
        anchor: new THREE.Vector3(0, 1.3, 9.6),
        drivePath: [new THREE.Vector3(0, 0, 12.0)],
      },
    ],
    hotspots: [
      {
        id: 'bamm_bot',
        label: 'Bamm-Bot Flagman',
        anchor: new THREE.Vector3(-4.8, 3.0, -1.6),
        hitObject: bammHit,
        accent: '#4ECDC4',
      },
      {
        id: 'speedway_arch',
        label: 'Charge Googie Gyro Arch',
        anchor: new THREE.Vector3(4.8, 4.1, -2.2),
        hitObject: archHit,
        accent: '#64FFDA',
        isCompleted: (p) => p.speedwayArchLit,
      },
    ],
    update: (dt, elapsed, state) => {
      const lit = state.puzzle.speedwayArchLit;
      bammBot.update(elapsed, lit);
      gyroRing.rotation.y += dt * (lit ? 3.8 : 0.9);
      gyroRing.rotation.x = Math.sin(elapsed * 1.4) * 0.3;
      gyroRingMat.emissiveIntensity = lit ? 1.35 : 0.4;
      orbMat.color.setHex(lit ? 0x64ffda : 0xff8a65);
      orbMat.emissive.setHex(lit ? 0x00e5ff : 0xd84315);
      orbMat.emissiveIntensity = lit ? 1.3 + Math.sin(elapsed * 6) * 0.3 : 0.35;
      archOrbs.forEach((o, i) => {
        o.scale.setScalar(lit ? 1.2 + Math.sin(elapsed * 5 + i) * 0.15 : 0.9);
      });
    },
    dispose: () => disposeGroup(root),
  };
}

export function buildDim2Scene(
  id: BuiltScene['id'],
  textures: TextureBundle,
  teleportFromDim: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 = 1,
): BuiltScene | null {
  switch (id) {
    case 'ZPE_TELEPORT_OUT':
      return buildZpeTeleportOut(textures, teleportFromDim);
    case 'DIM2_INTERIOR':
      return buildDim2Interior(textures);
    case 'DIM2_EXTERIOR':
      return buildDim2Exterior(textures);
    case 'DIM2_SPEEDWAY':
      return buildDim2Speedway(textures);
    case 'DIM2_FORK':
      return buildDim2Fork(textures);
    case 'ARCHIVE_QUARRY':
      return buildArchiveQuarry(textures);
    case 'FUSION_LAUNCHPAD':
      return buildFusionLaunchpad(textures);
    case 'CHRONO_OBSERVATORY':
      return buildChronoObservatory(textures);
    default:
      return null;
  }
}
