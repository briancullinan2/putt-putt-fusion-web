import * as THREE from 'three';
import { createScientistModel, type ScientistRig } from './characters';
import {
  addAmbientDust,
  addColorfulRoadRibbon,
  addFloorConduit,
  addPanoramicBackdrop,
  addRoadStrip,
  addSciFiConsolePillar,
  addShrubCluster,
  addSoftCloud,
  addStreetLamp,
  addWardenclyffeTower,
  createDetailedLever,
  createPickupPedestal,
  createRoadsideAutomaton,
} from './scenery';
import type { TextureBundle } from './textures';
import type { ArrowDirection, ItemId, PuzzleFlags, SceneId } from './types';

export interface SceneArrowDef {
  id: string;
  label: string;
  sublabel?: string;
  direction: ArrowDirection;
  targetScene: SceneId;
  anchor: THREE.Vector3;
  drivePath: THREE.Vector3[];
}

export interface SceneHotspotDef {
  id: string;
  label: string;
  anchor: THREE.Vector3;
  hitObject: THREE.Object3D;
  accent?: string;
  isVisible?: (puzzle: PuzzleFlags, collected: Set<ItemId>) => boolean;
  isCompleted?: (puzzle: PuzzleFlags, collected: Set<ItemId>) => boolean;
  isLocked?: (puzzle: PuzzleFlags, collected: Set<ItemId>) => boolean;
}

export interface SceneRuntimeState {
  puzzle: PuzzleFlags;
  collected: Set<ItemId>;
  driveDoorOpen: number; // 0..1 when driving into tardigrade
  teleportStage: 'none' | 'interior_spin' | 'exterior_arc' | 'snapped' | 'arrived';
  teleportProgress: number; // 0..1 within current stage
  witchAnimPhase?: 'hidden' | 'entering' | 'idle' | 'leaving';
  witchAnimProgress?: number;
}

export interface BuiltScene {
  id: SceneId;
  root: THREE.Group;
  skyColor: number;
  fogColor: number;
  fogNear: number;
  fogFar: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  keyColor: number;
  keyIntensity: number;
  keyPos: THREE.Vector3;
  cameraPos: THREE.Vector3;
  cameraLookAt: THREE.Vector3;
  carSpawn: THREE.Vector3;
  carSpawnYaw: number;
  carBaseScale: number;
  carZBounds?: [number, number];
  arrows: SceneArrowDef[];
  hotspots: SceneHotspotDef[];
  update: (dt: number, elapsed: number, state: SceneRuntimeState) => void;
  dispose: () => void;
}

interface SteamParticle {
  sprite: THREE.Sprite;
  origin: THREE.Vector3;
  vel: THREE.Vector3;
  age: number;
  life: number;
  startScale: number;
  endScale: number;
}

export function createSteamSystem(
  parent: THREE.Group,
  tex: THREE.CanvasTexture,
  emitters: Array<{ origin: THREE.Vector3; dir: THREE.Vector3; spread: number }>,
  countPerEmitter: number,
  colorHex = 0xf2f6fa,
) {
  const particles: SteamParticle[] = [];
  const mats: THREE.SpriteMaterial[] = [];

  emitters.forEach((em) => {
    for (let i = 0; i < countPerEmitter; i++) {
      const mat = new THREE.SpriteMaterial({
        map: tex,
        color: colorHex,
        transparent: true,
        depthWrite: false,
        opacity: 0.65,
      });
      mats.push(mat);
      const sprite = new THREE.Sprite(mat);
      const life = 2.0 + Math.random() * 1.4;
      const age = Math.random() * life;
      parent.add(sprite);
      particles.push({
        sprite,
        origin: em.origin.clone(),
        vel: em.dir
          .clone()
          .multiplyScalar(1.8 + Math.random() * 1.2)
          .add(
            new THREE.Vector3(
              (Math.random() - 0.5) * em.spread,
              Math.random() * em.spread * 0.6,
              (Math.random() - 0.5) * em.spread,
            ),
          ),
        age,
        life,
        startScale: 0.55 + Math.random() * 0.35,
        endScale: 3.1 + Math.random() * 1.3,
      });
    }
  });

  const update = (dt: number, intensity = 1) => {
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.age += dt * (0.65 + intensity * 0.55);
      if (p.age >= p.life) {
        p.age -= p.life;
      }
      const t = p.age / p.life;
      p.sprite.position.set(
        p.origin.x + p.vel.x * p.age * (0.75 + t * 0.45),
        p.origin.y + p.vel.y * p.age + t * t * 2.1,
        p.origin.z + p.vel.z * p.age,
      );
      const scale = THREE.MathUtils.lerp(p.startScale, p.endScale, t) * (0.55 + intensity * 0.45);
      p.sprite.scale.set(scale, scale, 1);
      const fade = Math.sin(Math.min(1, t) * Math.PI);
      p.sprite.material.opacity = fade * 0.56 * intensity;
    }
  };

  update(0.016, 1);
  return { update, dispose: () => mats.forEach((m) => m.dispose()) };
}

function addCampusTree(parent: THREE.Group, x: number, z: number, scale = 1, tint = 0x4b7d4c) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(scale);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.38, 2.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x624834, roughness: 0.9, metalness: 0.02 }),
  );
  trunk.position.y = 1.1;
  trunk.castShadow = true;
  g.add(trunk);

  const foliageMat = new THREE.MeshStandardMaterial({ color: tint, roughness: 0.82, metalness: 0.02 });
  const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.75, 3.2, 9), foliageMat);
  c1.position.y = 3.1;
  c1.castShadow = true;
  g.add(c1);

  const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.3, 2.5, 9), foliageMat);
  c2.position.y = 4.65;
  c2.castShadow = true;
  g.add(c2);

  parent.add(g);
}

function addLampPost(parent: THREE.Group, x: number, z: number) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x3b4856, roughness: 0.45, metalness: 0.72 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.45, 10), poleMat);
  base.position.y = 0.225;
  g.add(base);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 5.2, 8), poleMat);
  pole.position.y = 2.8;
  pole.castShadow = true;
  g.add(pole);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.1, 0.12), poleMat);
  arm.position.set(x < 0 ? 0.45 : -0.45, 5.3, 0);
  g.add(arm);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xfff3d1, emissive: 0xffd180, emissiveIntensity: 0.45, roughness: 0.2 }),
  );
  bulb.position.set(x < 0 ? 0.9 : -0.9, 5.18, 0);
  g.add(bulb);
  parent.add(g);
}

function addDistantHills(parent: THREE.Group, colorHex = 0x7e9b8f) {
  const hillMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.96, metalness: 0.0 });
  const specs = [
    [-34, -46, 26, 9],
    [-8, -54, 34, 12],
    [22, -48, 28, 10],
    [44, -42, 24, 8],
    [-46, -24, 18, 7],
    [46, -20, 18, 6.5],
  ];
  specs.forEach(([hx, hz, hr, hh]) => {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(hr, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), hillMat);
    hill.scale.set(1.25, hh / hr, 0.72);
    hill.position.set(hx, -0.4, hz);
    parent.add(hill);
  });
}

export function makeHitProxy(w: number, h: number, d: number, x: number, y: number, z: number, parent: THREE.Group) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  mesh.position.set(x, y, z);
  mesh.layers.set(0);
  parent.add(mesh);
  return mesh;
}

export function addGroundLawn(parent: THREE.Group, textures: TextureBundle, tint = 0xffffff) {
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(95, 48),
    new THREE.MeshStandardMaterial({
      map: textures.grassMap,
      color: tint,
      roughness: 0.94,
      metalness: 0.0,
    }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0;
  ground.receiveShadow = true;
  parent.add(ground);
  return ground;
}

export function disposeGroup(root: THREE.Group) {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (m) m.dispose();
      });
    }
  });
}

/**
 * Animated branching Lichtenberg / Tesla-coil arc bundle using pre-allocated line buffers.
 */
export function createLightningRig(parent: THREE.Group, arcCount: number, colorHex = 0x7de8ff) {
  const segsPerArc = 14;
  const lines: THREE.Line[] = [];
  const mats: THREE.LineBasicMaterial[] = [];
  const geos: THREE.BufferGeometry[] = [];
  const angles: number[] = [];

  for (let i = 0; i < arcCount; i++) {
    const positions = new Float32Array((segsPerArc + 1) * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({
      color: i % 3 === 0 ? 0xffffff : colorHex,
      transparent: true,
      opacity: 0,
    });
    const line = new THREE.Line(geo, mat);
    line.frustumCulled = false;
    parent.add(line);
    lines.push(line);
    mats.push(mat);
    geos.push(geo);
    angles.push((i / arcCount) * Math.PI * 2);
  }

  const update = (radius: number, height: number, intensity: number, elapsed: number) => {
    const show = intensity > 0.02;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      line.visible = show;
      if (!show) continue;
      mats[i].opacity = Math.min(1, intensity * (0.65 + 0.35 * Math.sin(elapsed * 29 + i * 2.1)));
      const attr = geos[i].getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      const baseAngle = angles[i] + Math.sin(elapsed * 5 + i) * 0.4;
      const elev = (Math.sin(i * 1.9 + elapsed * 3.5) * 0.5 + 0.5) * height;
      const jitterScale = Math.max(0.18, radius * 0.28);

      for (let s = 0; s <= segsPerArc; s++) {
        const t = s / segsPerArc;
        const r = t * radius;
        const jx = s === 0 ? 0 : (Math.sin(elapsed * 42 + i * 11 + s * 7.3) * 0.5 + Math.cos(elapsed * 31 + s * 13)) * jitterScale;
        const jy = s === 0 ? 0 : (Math.cos(elapsed * 37 + i * 5 + s * 9.1) * 0.5) * jitterScale;
        const jz = s === 0 ? 0 : (Math.sin(elapsed * 47 + i * 17 + s * 5.7) * 0.5) * jitterScale;
        arr[s * 3] = Math.cos(baseAngle) * r + jx;
        arr[s * 3 + 1] = elev * t + jy + 0.15;
        arr[s * 3 + 2] = Math.sin(baseAngle) * r + jz;
      }
      attr.needsUpdate = true;
    }
  };

  return {
    update,
    dispose: () => {
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
    },
  };
}

/**
 * Shared Concrete Tardigrade Building builder — used as hero in ZPE_EXTERIOR
 * and optional distant landmark behind TOWN_FORK!
 */
export function buildConcreteTardigrade(
  textures: TextureBundle,
  options: { withSteam?: boolean; scale?: number } = {},
) {
  const group = new THREE.Group();
  const concreteMat = new THREE.MeshStandardMaterial({
    map: textures.concreteMap,
    bumpMap: textures.concreteBump,
    bumpScale: 0.14,
    color: 0xa2a7a1,
    roughness: 0.87,
    metalness: 0.05,
  });
  const concreteDarkMat = new THREE.MeshStandardMaterial({
    map: textures.concreteMap,
    bumpMap: textures.concreteBump,
    bumpScale: 0.18,
    color: 0x767c78,
    roughness: 0.9,
    metalness: 0.08,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x3b444d,
    roughness: 0.4,
    metalness: 0.78,
  });
  const brassPipeMat = new THREE.MeshStandardMaterial({
    color: 0xc28f4e,
    roughness: 0.34,
    metalness: 0.84,
  });
  const hazardMat = new THREE.MeshStandardMaterial({
    map: textures.hazardMap,
    roughness: 0.72,
    metalness: 0.12,
  });

  // Concrete octagonal apron pad grounded flush at y = 0.04
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(11.6, 12.2, 0.28, 8), concreteDarkMat);
  pad.position.set(0, 0.14, -1.2);
  pad.receiveShadow = true;
  group.add(pad);

  // 5 overlapping chubby arched tardigrade body segments oriented along Z (snout at +Z!)
  const segSpecs = [
    { z: 3.1, rx: 4.1, ry: 3.3, rz: 2.35, y: 3.3 },
    { z: 0.7, rx: 5.2, ry: 4.4, rz: 2.8, y: 4.2 },
    { z: -2.1, rx: 5.6, ry: 4.9, rz: 3.0, y: 4.6 },
    { z: -5.0, rx: 5.1, ry: 4.35, rz: 2.8, y: 4.15 },
    { z: -7.5, rx: 3.85, ry: 3.3, rz: 2.35, y: 3.25 },
  ];

  segSpecs.forEach((seg, idx) => {
    const body = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), idx % 2 === 0 ? concreteMat : concreteDarkMat);
    body.scale.set(seg.rx, seg.ry, seg.rz);
    body.position.set(0, seg.y, seg.z);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // Armored dorsal concrete seam rib arching across each segment
    const rib = new THREE.Mesh(new THREE.TorusGeometry(seg.rx * 0.96, 0.34, 10, 26, Math.PI), concreteDarkMat);
    rib.scale.set(1, (seg.ry / seg.rx) * 1.01, 1);
    rib.position.set(0, seg.y - 0.1, seg.z + 0.25);
    rib.castShadow = true;
    group.add(rib);

    // Subtle recessed observation slit / armored seam panel on top ridge
    if (idx >= 1 && idx <= 3) {
      const ventFin = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 1.1), steelMat);
      ventFin.position.set(0, seg.y + seg.ry * 0.92, seg.z);
      group.add(ventFin);
    }
  });

  // 8 stubby chubby brutalist concrete tardigrade legs (4 per side) planted flush on pad!
  const legZ = [2.6, 0.2, -2.5, -5.2];
  const legX = [3.65, 4.85, 5.1, 4.45];
  legZ.forEach((lz, i) => {
    [-1, 1].forEach((side) => {
      const lx = side * legX[i];
      const legGroup = new THREE.Group();
      legGroup.position.set(lx, 0, lz);

      // Upper thigh flaring out
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 1.24, 3.0, 12), concreteMat);
      thigh.position.set(side * 0.3, 1.55, 0);
      thigh.rotation.z = side * 0.28;
      thigh.castShadow = true;
      thigh.receiveShadow = true;
      legGroup.add(thigh);

      // Anchored foot pad
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.38, 0.62, 12), concreteDarkMat);
      foot.position.set(side * 0.72, 0.38, 0.18);
      foot.castShadow = true;
      foot.receiveShadow = true;
      legGroup.add(foot);

      // Steel hydraulic brace collar
      const brace = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.14, 8, 14), steelMat);
      brace.rotation.x = Math.PI / 2;
      brace.position.set(side * 0.62, 0.75, 0.08);
      legGroup.add(brace);

      // Three adorable concrete tardigrade claw-pads on each foot!
      [-0.48, 0, 0.48].forEach((cx) => {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.65, 7), steelMat);
        claw.rotation.x = Math.PI / 2 + 0.35;
        claw.position.set(side * 0.72 + cx, 0.36, 1.28);
        legGroup.add(claw);
      });

      group.add(legGroup);
    });
  });

  // Iconic Cylindrical Tardigrade Snout / Airlock Entrance facing +Z!
  const snoutCollar = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.95, 2.8, 22), concreteDarkMat);
  snoutCollar.rotation.x = Math.PI / 2;
  snoutCollar.position.set(0, 2.55, 5.1);
  snoutCollar.castShadow = true;
  snoutCollar.receiveShadow = true;
  group.add(snoutCollar);

  // Inner pleated circular mouth lip ring (classic water-bear look!)
  const mouthLip = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.34, 14, 28), concreteMat);
  mouthLip.position.set(0, 2.55, 6.42);
  mouthLip.castShadow = true;
  group.add(mouthLip);

  // Warning chevron threshold ring
  const hazardArch = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.28, 1.6), hazardMat);
  hazardArch.position.set(0, 0.28, 6.45);
  hazardArch.receiveShadow = true;
  group.add(hazardArch);

  // Recessed interior glow backing behind the blast doors
  const portalGlowMat = new THREE.MeshStandardMaterial({
    color: 0x162230,
    emissive: 0x452b16,
    emissiveIntensity: 0.7,
    roughness: 0.8,
  });
  const portalBack = new THREE.Mesh(new THREE.CircleGeometry(1.98, 22), portalGlowMat);
  portalBack.position.set(0, 2.55, 6.1);
  group.add(portalBack);

  // Sliding heavy brushed-steel blast doors with recessed frames & spin-wheel lock bars
  const doorSteelMat = new THREE.MeshStandardMaterial({
    map: textures.brushedMetalTex,
    color: 0x5c6f82,
    roughness: 0.36,
    metalness: 0.8,
  });
  const leftDoor = new THREE.Mesh(new THREE.BoxGeometry(1.9, 3.6, 0.32), doorSteelMat);
  leftDoor.position.set(-0.92, 2.38, 6.32);
  leftDoor.castShadow = true;
  group.add(leftDoor);
  const rightDoor = new THREE.Mesh(new THREE.BoxGeometry(1.9, 3.6, 0.32), doorSteelMat);
  rightDoor.position.set(0.92, 2.38, 6.32);
  rightDoor.castShadow = true;
  group.add(rightDoor);

  // Brass bulkhead spin-wheels on both blast door leaves (unmistakable DOOR cue!)
  [-0.45, 0.45].forEach((wx) => {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 8, 16), brassPipeMat);
    wheel.position.set(wx, 2.15, 6.52);
    group.add(wheel);
    for (let s = 0; s < 3; s++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.06, 0.06), brassPipeMat);
      sp.position.copy(wheel.position);
      sp.rotation.z = (s * Math.PI) / 3;
      group.add(sp);
    }
  });
  // Door jamb side rails
  [-2.02, 2.02].forEach((jx) => {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.9, 0.48), steelMat);
    jamb.position.set(jx, 2.38, 6.36);
    group.add(jamb);
  });
  // Overhead illuminated "DOOR" bar strip
  const doorHeader = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.38, 0.5),
    new THREE.MeshStandardMaterial({ map: textures.hazardMap, roughness: 0.55 }),
  );
  doorHeader.position.set(0, 4.35, 6.38);
  group.add(doorHeader);

  // Beacon light above snout (amber warning -> cyan-mint online!)
  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xffa726,
    emissive: 0xff6d00,
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), beaconMat);
  beacon.position.set(0, 5.45, 5.65);
  group.add(beacon);

  const beaconCap = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.22, 14), steelMat);
  beaconCap.position.set(0, 5.1, 5.65);
  group.add(beaconCap);

  // Twin side copper/brass steam vent manifolds (2 nozzles per side!)
  const steamEmitters: Array<{ origin: THREE.Vector3; dir: THREE.Vector3; spread: number }> = [];
  [-1, 1].forEach((side) => {
    [0.5, -3.2].forEach((vz, vi) => {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.56, 2.8, 14), brassPipeMat);
      pipe.rotation.z = side * (Math.PI / 2 - 0.35);
      pipe.position.set(side * (vi === 0 ? 5.6 : 5.95), 4.65, vz);
      pipe.castShadow = true;
      group.add(pipe);

      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.14, 10, 16), steelMat);
      collar.rotation.y = Math.PI / 2;
      collar.position.set(side * (vi === 0 ? 6.8 : 7.15), 5.1, vz);
      group.add(collar);

      if (options.withSteam) {
        steamEmitters.push({
          origin: new THREE.Vector3(side * (vi === 0 ? 6.95 : 7.3), 5.15, vz),
          dir: new THREE.Vector3(side * 1.15, 0.65, 0.15),
          spread: 0.55,
        });
      }
    });
  });

  // Overhead curved concrete facility sign gantry
  const signPostL = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 6.2, 10), steelMat);
  signPostL.position.set(-4.2, 3.1, 7.6);
  group.add(signPostL);
  const signPostR = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 6.2, 10), steelMat);
  signPostR.position.set(4.2, 3.1, 7.6);
  group.add(signPostR);

  const offlineSignTex = textures.makeSignTexture(
    'ZERO-POINT ENERGY',
    'FACILITY OFFLINE · ENTER WITH CARE',
    '#1b2d42',
    '#fff8eb',
    '#ffa726',
  );
  const onlineSignTex = textures.makeSignTexture(
    'ZERO-POINT ENERGY',
    'REACTOR ONLINE · FULL OUTPUT',
    '#14333d',
    '#fff8eb',
    '#69f0ae',
  );
  const signMat = new THREE.MeshStandardMaterial({
    map: offlineSignTex,
    roughness: 0.45,
    metalness: 0.22,
  });
  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(9.2, 2.25, 0.3), [
    steelMat,
    steelMat,
    steelMat,
    steelMat,
    signMat,
    steelMat,
  ]);
  signBoard.position.set(0, 6.55, 7.6);
  signBoard.castShadow = true;
  group.add(signBoard);

  if (options.scale) group.scale.setScalar(options.scale);

  const steam = options.withSteam
    ? createSteamSystem(group, textures.steamTex, steamEmitters, 12, 0xeef4f8)
    : null;

  return {
    group,
    leftDoor,
    rightDoor,
    beaconMat,
    portalGlowMat,
    signMat,
    offlineSignTex,
    onlineSignTex,
    steam,
    dispose: () => {
      steam?.dispose();
    },
  };
}

// ===========================================================================
// Scene 1: ZPE_EXTERIOR — Outside the Concrete Tardigrade Facility
// ===========================================================================
function buildZpeExterior(textures: TextureBundle): BuiltScene {
  const root = new THREE.Group();
  addGroundLawn(root, textures, 0x99b38b);
  addDistantHills(root, 0x7d979c);

  // Asphalt road curving seamlessly from under the bottom HUD straight into the tardigrade snout!
  const mainRoad = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 44),
    new THREE.MeshStandardMaterial({ map: textures.asphaltMap, roughness: 0.9, metalness: 0.04 }),
  );
  mainRoad.rotation.x = -Math.PI / 2;
  mainRoad.position.set(0, 0.03, 14);
  mainRoad.receiveShadow = true;
  root.add(mainRoad);

  // Side road spur leading off right (+X) to the Town Fork!
  const sideRoad = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 4.9),
    new THREE.MeshStandardMaterial({ color: 0x3c434d, roughness: 0.9, metalness: 0.04 }),
  );
  sideRoad.rotation.x = -Math.PI / 2;
  sideRoad.position.set(14.5, 0.025, 6.2);
  sideRoad.receiveShadow = true;
  root.add(sideRoad);

  // Hero Concrete Tardigrade Building positioned back in Z-space for authentic 2.5D drive-in!
  const tardigrade = buildConcreteTardigrade(textures, { withSteam: true });
  tardigrade.group.position.set(0, 0, -10.5);
  root.add(tardigrade.group);

  // Invisible click proxy covering the whole tardigrade body & snout
  const buildingHit = makeHitProxy(13.5, 9.2, 13.5, 0, 4.6, -9.5, root);

  // Perimeter bollards lining the approach road
  const bollardMat = new THREE.MeshStandardMaterial({ color: 0xe5a92b, roughness: 0.52, metalness: 0.25 });
  const bollardCap = new THREE.MeshStandardMaterial({ color: 0x2f3842, roughness: 0.4, metalness: 0.65 });
  for (let bz = 1.5; bz <= 10.5; bz += 3.0) {
    [-3.4, 3.4].forEach((bx) => {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 1.0, 10), bollardMat);
      b.position.set(bx, 0.5, bz);
      b.castShadow = true;
      root.add(b);
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.18, 10), bollardCap);
      c.position.set(bx, 1.04, bz);
      root.add(c);
    });
  }

  // Campus trees framing left & right perimeter
  addCampusTree(root, -12.5, -2.5, 1.25, 0x4b7752);
  addCampusTree(root, -15.5, -11.0, 1.45, 0x3e6b48);
  addCampusTree(root, -11.0, 7.5, 1.05, 0x558456);
  addCampusTree(root, 12.8, -3.5, 1.3, 0x497650);
  addCampusTree(root, 16.5, -12.5, 1.5, 0x3c6745);
  addCampusTree(root, 11.5, 6.2, 0.95, 0x598657);
  addLampPost(root, -4.4, 10.2);
  addLampPost(root, 4.4, 10.2);

  // Subtle distant town water tower & dome silhouettes to tease the rest of town
  const distantDome = new THREE.Mesh(
    new THREE.SphereGeometry(4.2, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xaebcc7, roughness: 0.5, metalness: 0.25 }),
  );
  distantDome.position.set(22, 0, -28);
  root.add(distantDome);

  const arrows: SceneArrowDef[] = [
    {
      id: 'enter_zpe',
      label: 'Enter Facility',
      sublabel: 'Drive inside the airlock',
      direction: 'enter',
      targetScene: 'ZPE_INTERIOR',
      anchor: new THREE.Vector3(0, 3.6, -2.6),
      drivePath: [new THREE.Vector3(0, 0, 4.2), new THREE.Vector3(0, 0, -0.5), new THREE.Vector3(0, 0, -4.6)],
    },
    {
      id: 'to_causeway',
      label: 'Campus Causeway',
      sublabel: 'Straight road to Town Fork',
      direction: 'right',
      targetScene: 'DIM1_CAUSEWAY',
      anchor: new THREE.Vector3(9.6, 2.2, 6.2),
      drivePath: [new THREE.Vector3(3.8, 0, 6.2), new THREE.Vector3(10.8, 0, 6.2)],
    },
  ];

  const hotspots: SceneHotspotDef[] = [
    {
      id: 'tardigrade_building',
      label: 'Concrete Tardigrade Facility',
      anchor: new THREE.Vector3(0, 7.6, -5.5),
      hitObject: buildingHit,
      accent: '#FFD54F',
      isVisible: () => true,
    },
  ];

  // Surrounding Wardenclyffe-style lattice Tesla campus skyline & details!
  addWardenclyffeTower(root, textures, -21, -24, 0.92, true);
  addStreetLamp(root, -4.6, 5.2, 0xffe0a0);
  addStreetLamp(root, 4.6, 5.2, 0xffe0a0);
  addStreetLamp(root, -4.6, 13.5, 0xffe0a0);
  addShrubCluster(root, -8.5, 2.2, 0x4f7e50, 1.15);
  addShrubCluster(root, 8.8, 1.8, 0x568452, 1.05);
  addSoftCloud(root, -16, 18, -38, 1.6);
  addSoftCloud(root, 18, 21, -42, 1.9);
  addSoftCloud(root, 0, 23, -52, 2.2);

  return {
    id: 'ZPE_EXTERIOR',
    root,
    skyColor: 0x9ac6e4,
    fogColor: 0xd4e2ea,
    fogNear: 28,
    fogFar: 92,
    hemiSky: 0xb7dcf7,
    hemiGround: 0x6b6f5c,
    hemiIntensity: 0.95,
    keyColor: 0xfff0d4,
    keyIntensity: 2.1,
    keyPos: new THREE.Vector3(18, 28, 22),
    cameraPos: new THREE.Vector3(0, 7.2, 26.8),
    cameraLookAt: new THREE.Vector3(0, 1.0, -7.5),
    carSpawn: new THREE.Vector3(-0.3, 0, 6.4),
    carSpawnYaw: Math.PI, // facing the concrete tardigrade building!
    carBaseScale: 1.02,
    carZBounds: [-4.5, 16],
    arrows,
    hotspots,
    update: (dt, elapsed, state) => {
      const online = state.puzzle.reactorIgnited;
      tardigrade.steam?.update(dt, online ? 0.35 : 1.05);
      // Slide blast doors open during drive-in transition
      const openOffset = state.driveDoorOpen * 1.45;
      tardigrade.leftDoor.position.x = -0.92 - openOffset;
      tardigrade.rightDoor.position.x = 0.92 + openOffset;

      if (online) {
        tardigrade.beaconMat.color.setHex(0x69f0ae);
        tardigrade.beaconMat.emissive.setHex(0x00e676);
        tardigrade.beaconMat.emissiveIntensity = 1.4 + Math.sin(elapsed * 2.5) * 0.3;
        tardigrade.portalGlowMat.emissive.setHex(0x1f8cb8);
        tardigrade.portalGlowMat.emissiveIntensity = 1.2;
        if (tardigrade.signMat.map !== tardigrade.onlineSignTex) {
          tardigrade.signMat.map = tardigrade.onlineSignTex;
          tardigrade.signMat.needsUpdate = true;
        }
      } else {
        tardigrade.beaconMat.color.setHex(0xffb74d);
        tardigrade.beaconMat.emissive.setHex(0xff6d00);
        tardigrade.beaconMat.emissiveIntensity = 0.75 + Math.max(0, Math.sin(elapsed * 4.2)) * 1.2;
        tardigrade.portalGlowMat.emissive.setHex(0x452b16);
      }
    },
    dispose: () => {
      tardigrade.dispose();
      disposeGroup(root);
    },
  };
}

// ===========================================================================
// Scene 2: ZPE_INTERIOR — Inside the Tardigrade Reactor Chamber
// ===========================================================================
function buildZpeInterior(textures: TextureBundle): BuiltScene {
  const root = new THREE.Group();

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 36),
    new THREE.MeshStandardMaterial({ map: textures.labFloorMap, roughness: 0.72, metalness: 0.25 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const concreteRibMat = new THREE.MeshStandardMaterial({
    map: textures.concreteMap,
    bumpMap: textures.concreteBump,
    bumpScale: 0.12,
    color: 0x5c6670,
    roughness: 0.85,
    metalness: 0.08,
  });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x38434f, roughness: 0.36, metalness: 0.82 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd9a85d, roughness: 0.28, metalness: 0.86 });
  const hazardMat = new THREE.MeshStandardMaterial({ map: textures.hazardMap, roughness: 0.7, metalness: 0.1 });

  // Ribbed concrete tardigrade interior shell arching overhead
  for (let i = 0; i < 6; i++) {
    const z = -12 + i * 5.0;
    const arch = new THREE.Mesh(new THREE.TorusGeometry(11.5, 0.9, 10, 28, Math.PI), concreteRibMat);
    arch.position.set(0, 0, z);
    root.add(arch);
  }
  const backWall = new THREE.Mesh(new THREE.CircleGeometry(12.2, 24), concreteRibMat);
  backWall.position.set(0, 0, -13);
  backWall.scale.set(1.1, 1.0, 1);
  root.add(backWall);

  // Hazard border strip framing the central reactor pedestal
  const hazardRing = new THREE.Mesh(new THREE.RingGeometry(4.2, 4.9, 28), hazardMat);
  hazardRing.rotation.x = -Math.PI / 2;
  hazardRing.position.set(0, 0.025, -4.5);
  root.add(hazardRing);

  // Central Zero-Point Vacuum Magnetron Chamber (RU 2252335 C2)
  const reactor = new THREE.Group();
  reactor.position.set(0, 0, -4.5);
  root.add(reactor);

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.9, 0.85, 16), steelMat);
  plinth.position.y = 0.425;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  reactor.add(plinth);

  const coreBase = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.4, 1.4, 16), brassMat);
  coreBase.position.y = 1.5;
  coreBase.castShadow = true;
  reactor.add(coreBase);

  // Glowing central cathode column
  const cathodeMat = new THREE.MeshStandardMaterial({
    color: 0xffa726,
    emissive: 0xff6f00,
    emissiveIntensity: 0.75,
    roughness: 0.25,
    metalness: 0.2,
  });
  const cathode = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 4.8, 20), cathodeMat);
  cathode.position.y = 4.2;
  reactor.add(cathode);

  // Outer magnetron orbit rings (spin fast when ignited!)
  const ringGroup = new THREE.Group();
  ringGroup.position.y = 4.3;
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.18, 12, 32), brassMat);
  ring1.rotation.x = Math.PI / 3;
  ringGroup.add(ring1);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.16, 12, 32), steelMat);
  ring2.rotation.y = Math.PI / 4;
  ringGroup.add(ring2);
  reactor.add(ringGroup);

  // Regressive Reasoner ceramic plate slot facing the player!
  const plateHousing = new THREE.Mesh(new THREE.BoxGeometry(2.7, 2.7, 0.55), steelMat);
  plateHousing.position.set(0, 3.1, 1.65);
  reactor.add(plateHousing);

  const plateMat = new THREE.MeshStandardMaterial({
    map: textures.crackedPlateTex,
    roughness: 0.65,
    metalness: 0.12,
    emissive: 0xff6f00,
    emissiveIntensity: 0.35,
  });
  const reasonerPlate = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 0.28, 24), plateMat);
  reasonerPlate.rotation.x = Math.PI / 2;
  reasonerPlate.position.set(0, 3.1, 1.92);
  reactor.add(reasonerPlate);

  // Electroflux side conduit vials
  const fluxMat = new THREE.MeshStandardMaterial({
    color: 0x384955,
    emissive: 0x000000,
    emissiveIntensity: 0,
    roughness: 0.25,
    metalness: 0.4,
  });
  [-1.75, 1.75].forEach((fx) => {
    const vial = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 2.4, 14), fluxMat);
    vial.position.set(fx, 3.1, 1.45);
    reactor.add(vial);
  });

  // Top dome cap
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 1.4, 1.1, 16), steelMat);
  cap.position.y = 6.9;
  reactor.add(cap);

  // Dr. Marina Petrov standing beside her control console!
  const petrov: ScientistRig = createScientistModel(textures);
  petrov.group.position.set(5.2, 0, -2.1);
  petrov.group.rotation.y = -0.58;
  root.add(petrov.group);

  // Diagnostic console next to Dr. Petrov
  const consoleDesk = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.5, 1.2), steelMat);
  consoleDesk.position.set(6.8, 0.75, -3.5);
  consoleDesk.rotation.y = -0.5;
  consoleDesk.castShadow = true;
  root.add(consoleDesk);
  const screenTex = textures.makeSignTexture(
    'REASONER STATUS',
    'FAULT: CRACKED PLATE',
    '#152230',
    '#ffd54f',
    '#ff7043',
  );
  const screenFixedTex = textures.makeSignTexture(
    'REASONER STATUS',
    'NOMINAL · ZERO-POINT LOCK',
    '#102c33',
    '#69f0ae',
    '#4fc3f7',
  );
  const screenMat = new THREE.MeshStandardMaterial({ map: screenTex, emissive: 0x332211, emissiveIntensity: 0.4 });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.95), screenMat);
  screen.position.set(6.48, 2.0, -3.25);
  screen.rotation.set(-0.18, -0.5, 0);
  root.add(screen);

  // Faint amber warning smoke rising from cracked reasoner
  const leakSteam = createSteamSystem(
    root,
    textures.steamTex,
    [{ origin: new THREE.Vector3(0, 3.6, -2.2), dir: new THREE.Vector3(0, 1.0, 0.25), spread: 0.35 }],
    8,
    0xc8d2da,
  );

  // Branching Lichtenberg / Tesla-coil arcs around the reactor core for teleport spin-up!
  const teslaGroup = new THREE.Group();
  teslaGroup.position.set(0, 3.6, -4.5);
  root.add(teslaGroup);
  const teslaArcs = createLightningRig(teslaGroup, 12, 0x80f0ff);

  // Unmistakable industrial Ignition Lever assembly (OFF -> PULL -> ON gauge + T-handle)
  const leverRig = createDetailedLever(root, textures, -3.8, -2.2, { accentHex: 0xff7043, rotY: 0.28, scale: 1.05 });

  // Warm interior point light attached to reactor core
  const coreLight = new THREE.PointLight(0xff9100, 3.5, 22, 1.6);
  coreLight.position.set(0, 4.0, -2.0);
  root.add(coreLight);

  // Hit proxies
  const reasonerHit = makeHitProxy(4.6, 4.6, 3.8, 0, 3.2, -3.5, root);
  const petrovHit = makeHitProxy(2.2, 3.4, 2.2, 5.2, 1.7, -2.1, root);
  const leverHit = makeHitProxy(2.0, 3.0, 2.0, -3.8, 1.8, -2.2, root);

  const arrows: SceneArrowDef[] = [
    {
      id: 'back_outside',
      label: 'Go Outside',
      sublabel: 'Back to Tardigrade Courtyard',
      direction: 'down',
      targetScene: 'ZPE_EXTERIOR',
      anchor: new THREE.Vector3(2.2, 0.9, 6.8),
      drivePath: [new THREE.Vector3(1.2, 0, 7.4)],
    },
  ];

  const hotspots: SceneHotspotDef[] = [
    {
      id: 'dr_petrov',
      label: 'Dr. Marina Petrov',
      anchor: new THREE.Vector3(5.2, 3.6, -2.1),
      hitObject: petrovHit,
      accent: '#69F0AE',
      isCompleted: (p) => p.metPetrov,
    },
    {
      id: 'regressive_reasoner',
      label: 'Regressive Reasoner',
      anchor: new THREE.Vector3(0, 6.2, -3.0),
      hitObject: reasonerHit,
      accent: '#FFB74D',
      isCompleted: (p) => p.ceramicInstalled && p.electrofluxInstalled,
    },
    {
      id: 'ignition_lever',
      label: 'Reactor Ignition Lever',
      anchor: new THREE.Vector3(-3.8, 3.6, -2.2),
      hitObject: leverHit,
      accent: '#4FC3F7',
      isVisible: (p) => p.ceramicInstalled && p.electrofluxInstalled && !p.reactorIgnited,
      isCompleted: (p) => p.reactorIgnited,
    },
  ];

  // Surrounding Hyperverse / Wardenclyffe wall display, sci-fi console pillars, conduits & dust
  const hyperTex = textures.loadArtTexture('./assets/aistudio/1797382109426_713c4663.jpg');
  const hyperFrame = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 9.6, 0.25),
    new THREE.MeshStandardMaterial({ map: textures.circuitMetalMap, roughness: 0.35, metalness: 0.8 }),
  );
  hyperFrame.position.set(8.2, 5.2, -9.2);
  hyperFrame.rotation.y = -0.35;
  root.add(hyperFrame);
  const hyperFace = new THREE.Mesh(
    new THREE.PlaneGeometry(6.6, 9.0),
    new THREE.MeshBasicMaterial({ map: hyperTex }),
  );
  hyperFace.position.set(8.08, 5.2, -9.05);
  hyperFace.rotation.y = -0.35;
  root.add(hyperFace);
  addSciFiConsolePillar(root, textures, -7.8, -4.6, 0.45, 0x64ffda);
  addSciFiConsolePillar(root, textures, 7.6, -4.0, -0.45, 0xffd54f);
  addFloorConduit(root, -7.6, -4.2, -2.2, -4.2, 0x4fc3f7);
  addFloorConduit(root, 7.4, -3.8, 2.2, -4.2, 0x69f0ae);
  addAmbientDust(root, 48, 0x80f0ff, 22, 8);

  return {
    id: 'ZPE_INTERIOR',
    root,
    skyColor: 0x162435,
    fogColor: 0x182636,
    fogNear: 18,
    fogFar: 46,
    hemiSky: 0x8eb8d9,
    hemiGround: 0x2d3540,
    hemiIntensity: 1.0,
    keyColor: 0xffe6c2,
    keyIntensity: 1.55,
    keyPos: new THREE.Vector3(6, 12, 10),
    cameraPos: new THREE.Vector3(0, 6.2, 19.6),
    cameraLookAt: new THREE.Vector3(0.4, 1.2, -3.8),
    carSpawn: new THREE.Vector3(-2.6, 0, 2.2),
    carSpawnYaw: 2.35, // angled warmly toward Dr. Petrov and the reactor
    carBaseScale: 0.9,
    arrows,
    hotspots,
    update: (dt, elapsed, state) => {
      const p = state.puzzle;
      // Animate Dr. Petrov waving warmly
      petrov.waveArm.rotation.z = -2.35 + Math.sin(elapsed * 3.4) * 0.25;
      petrov.head.rotation.y = Math.sin(elapsed * 1.1) * 0.14;

      if (p.ceramicInstalled && plateMat.map !== textures.repairedPlateTex) {
        plateMat.map = textures.repairedPlateTex;
        plateMat.emissive.setHex(0x4fc3f7);
        plateMat.emissiveIntensity = 0.25;
        plateMat.needsUpdate = true;
      }

      if (p.electrofluxInstalled) {
        fluxMat.color.setHex(0x4fc3f7);
        fluxMat.emissive.setHex(0x00b0ff);
        fluxMat.emissiveIntensity = 0.9 + Math.sin(elapsed * 4) * 0.25;
      }

      if (p.reactorIgnited || state.teleportStage === 'interior_spin') {
        const spinBoost = state.teleportStage === 'interior_spin' ? 1 + state.teleportProgress * 6.5 : 1;
        ringGroup.rotation.y += dt * 1.9 * spinBoost;
        ring1.rotation.z += dt * 2.4 * spinBoost;
        ring2.rotation.x += dt * 1.5 * spinBoost;
        cathodeMat.color.setHex(0x80f0ff);
        cathodeMat.emissive.setHex(state.teleportStage === 'interior_spin' ? 0xc084fc : 0x00e5ff);
        cathodeMat.emissiveIntensity =
          state.teleportStage === 'interior_spin'
            ? 1.8 + state.teleportProgress * 3.0 + Math.sin(elapsed * 24) * 0.5
            : 1.6 + Math.sin(elapsed * 6) * 0.25;
        coreLight.color.setHex(state.teleportStage === 'interior_spin' ? 0xc2f0ff : 0x4fc3f7);
        coreLight.intensity =
          state.teleportStage === 'interior_spin' ? 5.2 + state.teleportProgress * 6.0 : 4.6;
        leverRig.update(dt, true, true, elapsed);
        if (screenMat.map !== screenFixedTex) {
          screenMat.map = screenFixedTex;
          screenMat.needsUpdate = true;
        }
        leakSteam.update(dt, state.teleportStage === 'interior_spin' ? 0.65 : 0.08);
        if (state.teleportStage === 'interior_spin') {
          teslaArcs.update(
            2.4 + state.teleportProgress * 3.6,
            2.8 + state.teleportProgress * 2.2,
            0.45 + state.teleportProgress * 0.55,
            elapsed,
          );
        } else {
          teslaArcs.update(0, 0, 0, elapsed);
        }
      } else {
        teslaArcs.update(0, 0, 0, elapsed);
        ringGroup.rotation.y += dt * 0.12;
        const flicker = Math.sin(elapsed * 11) > 0.65 ? 1.15 : 0.45;
        const bothReady = p.ceramicInstalled && p.electrofluxInstalled;
        cathodeMat.emissiveIntensity = bothReady ? 0.95 : flicker;
        if (bothReady) {
          cathodeMat.color.setHex(0x81d4fa);
          cathodeMat.emissive.setHex(0x0288d1);
          coreLight.color.setHex(0x4fc3f7);
        }
        leverRig.update(dt, false, bothReady, elapsed);
        leakSteam.update(dt, p.ceramicInstalled ? 0.22 : 0.85);
      }
    },
    dispose: () => {
      teslaArcs.dispose();
      leakSteam.dispose();
      disposeGroup(root);
    },
  };
}

// ===========================================================================
// Scene 3: TOWN_FORK — Iconic Split Fork in the Road!
// ===========================================================================
function buildTownFork(textures: TextureBundle): BuiltScene {
  const root = new THREE.Group();
  addGroundLawn(root, textures, 0x9fc088);
  addDistantHills(root, 0x80a29e);

  const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x3b424c, roughness: 0.9, metalness: 0.04 });

  // Main stem road entering from the foreground (ZPE Lab direction)
  const stem = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 18),
    new THREE.MeshStandardMaterial({ map: textures.asphaltMap, roughness: 0.9, metalness: 0.04 }),
  );
  stem.rotation.x = -Math.PI / 2;
  stem.position.set(0, 0.03, 9.5);
  stem.receiveShadow = true;
  root.add(stem);

  // Round asphalt plaza hub at the Y-split
  const hub = new THREE.Mesh(new THREE.CircleGeometry(5.2, 24), asphaltMat);
  hub.rotation.x = -Math.PI / 2;
  hub.position.set(0, 0.032, 0.5);
  hub.receiveShadow = true;
  root.add(hub);

  // Left fork branch -> Sunbeam Ceramic Foundry
  const leftBranch = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 28), asphaltMat);
  leftBranch.rotation.x = -Math.PI / 2;
  leftBranch.rotation.z = 0.72;
  leftBranch.position.set(-10.2, 0.028, -9.2);
  leftBranch.receiveShadow = true;
  root.add(leftBranch);

  // Right fork branch -> Centrifugal Plasma Dome
  const rightBranch = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 28), asphaltMat);
  rightBranch.rotation.x = -Math.PI / 2;
  rightBranch.rotation.z = -0.72;
  rightBranch.position.set(10.2, 0.028, -9.2);
  rightBranch.receiveShadow = true;
  root.add(rightBranch);

  // Center lane center-road straight ahead -> Wave Track Loop
  const centerBranch = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 24), asphaltMat);
  centerBranch.rotation.x = -Math.PI / 2;
  centerBranch.position.set(0, 0.026, -12);
  centerBranch.receiveShadow = true;
  root.add(centerBranch);

  // Iconic Fork Signpost right in the grassy Y-island!
  const postMat = new THREE.MeshStandardMaterial({ color: 0x5c4230, roughness: 0.85, metalness: 0.05 });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 5.2, 10), postMat);
  post.position.set(0, 2.6, -4.4);
  post.castShadow = true;
  root.add(post);

  const westSignTex = textures.makeSignTexture('◀ SUNBEAM FOUNDRY', 'CERAMIC PLATE', '#1d3b53', '#fff8eb', '#ffb74d');
  const westSign = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 1.35, 0.22),
    new THREE.MeshStandardMaterial({ map: westSignTex, roughness: 0.5 }),
  );
  westSign.position.set(-2.2, 4.4, -4.2);
  westSign.rotation.y = 0.24;
  westSign.castShadow = true;
  root.add(westSign);

  const eastSignTex = textures.makeSignTexture('PLASMA DOME ▶', 'ELECTROFLUX', '#292246', '#fff8eb', '#4fc3f7');
  const eastSign = new THREE.Mesh(
    new THREE.BoxGeometry(5.4, 1.35, 0.22),
    new THREE.MeshStandardMaterial({ map: eastSignTex, roughness: 0.5 }),
  );
  eastSign.position.set(2.2, 3.2, -4.1);
  eastSign.rotation.y = -0.24;
  eastSign.castShadow = true;
  root.add(eastSign);

  // Miniature distant landmarks down each fork so players SEE the town!
  // Left distant kiln chimney
  const kilnBase = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 3.1, 4.5, 10),
    new THREE.MeshStandardMaterial({ color: 0xb58663, roughness: 0.86 }),
  );
  kilnBase.position.set(-19, 2.25, -20);
  root.add(kilnBase);
  const mirrorGlint = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 4.2),
    new THREE.MeshStandardMaterial({ color: 0xffe082, emissive: 0xffa726, emissiveIntensity: 0.35, roughness: 0.2 }),
  );
  mirrorGlint.position.set(-18.2, 5.2, -17.5);
  mirrorGlint.rotation.y = 0.5;
  root.add(mirrorGlint);

  // Right distant geodesic plasma dome
  const domeMesh = new THREE.Mesh(
    new THREE.SphereGeometry(5.0, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0x7e8fb5, roughness: 0.35, metalness: 0.45 }),
  );
  domeMesh.position.set(19, 0, -21);
  root.add(domeMesh);

  // Center distant wave stator ring
  const waveRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.4, 0.65, 10, 20),
    new THREE.MeshStandardMaterial({ color: 0xe6b84d, roughness: 0.4, metalness: 0.6 }),
  );
  waveRing.position.set(0, 3.8, -26);
  root.add(waveRing);

  // Landscaping trees framing the fork
  addCampusTree(root, -9.5, 4.0, 1.15, 0x4c7c50);
  addCampusTree(root, 9.5, 4.5, 1.2, 0x528252);
  addCampusTree(root, -12, -18, 1.4, 0x436f48);
  addCampusTree(root, 12, -18, 1.4, 0x3d6746);
  addCampusTree(root, -4.5, -13, 0.9, 0x5f8f59);
  addCampusTree(root, 4.5, -13, 0.9, 0x5f8f59);
  addLampPost(root, -4.6, 5.8);
  addLampPost(root, 4.6, 5.8);

  const arrows: SceneArrowDef[] = [
    {
      id: 'fork_west',
      label: 'Sunbeam Foundry',
      sublabel: 'Left fork · Ceramic Plate',
      direction: 'up-left',
      targetScene: 'CERAMIC_FOUNDRY',
      anchor: new THREE.Vector3(-8.2, 2.2, -5.8),
      drivePath: [new THREE.Vector3(-3.5, 0, -1.8), new THREE.Vector3(-10.5, 0, -9.2)],
    },
    {
      id: 'fork_east',
      label: 'Plasma Dome',
      sublabel: 'Right fork · Electroflux',
      direction: 'up-right',
      targetScene: 'PLASMA_DOME',
      anchor: new THREE.Vector3(8.2, 2.2, -5.8),
      drivePath: [new THREE.Vector3(3.5, 0, -1.8), new THREE.Vector3(10.5, 0, -9.2)],
    },
    {
      id: 'fork_north',
      label: 'Wave Track',
      sublabel: 'North loop · Bonus Stator',
      direction: 'up',
      targetScene: 'WAVE_TRACK',
      anchor: new THREE.Vector3(0, 2.4, -10.5),
      drivePath: [new THREE.Vector3(0, 0, -6), new THREE.Vector3(0, 0, -13.5)],
    },
    {
      id: 'fork_back',
      label: 'Campus Causeway',
      sublabel: 'Straight road to ZPE Lab',
      direction: 'down',
      targetScene: 'DIM1_CAUSEWAY',
      anchor: new THREE.Vector3(0, 1.4, 9.6),
      drivePath: [new THREE.Vector3(0, 0, 11.8)],
    },
  ];

  const signHit = makeHitProxy(7.8, 3.8, 1.8, 0, 3.6, -4.2, root);

  // Campus junction streetlamps, shrubs, and soft horizon clouds
  addStreetLamp(root, -5.2, 3.8, 0xffe0a0);
  addStreetLamp(root, 5.2, 3.8, 0xffe0a0);
  addShrubCluster(root, -7.4, 2.2, 0x52804e, 1.1);
  addShrubCluster(root, 7.6, 2.4, 0x4b7748, 1.05);
  addSoftCloud(root, -14, 17, -34, 1.7);
  addSoftCloud(root, 15, 20, -38, 1.9);

  return {
    id: 'TOWN_FORK',
    root,
    skyColor: 0x99cae8,
    fogColor: 0xd9e8ee,
    fogNear: 26,
    fogFar: 86,
    hemiSky: 0xbde0f9,
    hemiGround: 0x727858,
    hemiIntensity: 1.0,
    keyColor: 0xfff2d6,
    keyIntensity: 2.15,
    keyPos: new THREE.Vector3(14, 26, 18),
    cameraPos: new THREE.Vector3(0, 7.6, 22.8),
    cameraLookAt: new THREE.Vector3(0, 0.5, -5.5),
    carSpawn: new THREE.Vector3(0, 0, 3.8),
    carSpawnYaw: Math.PI,
    carBaseScale: 0.96,
    arrows,
    hotspots: [
      {
        id: 'fork_sign',
        label: 'Campus Signpost',
        anchor: new THREE.Vector3(0, 5.4, -4.2),
        hitObject: signHit,
        accent: '#81D4FA',
      },
    ],
    update: (_dt, elapsed) => {
      waveRing.rotation.z = elapsed * 0.6;
    },
    dispose: () => disposeGroup(root),
  };
}

// ===========================================================================
// Scene 4: CERAMIC_FOUNDRY — Sunbeam Courtyard & Inertial Kiln (RU 14 612 U1)
// ===========================================================================
function buildCeramicFoundry(textures: TextureBundle): BuiltScene {
  const root = new THREE.Group();
  addGroundLawn(root, textures, 0xa8be7e);
  addDistantHills(root, 0x8ea08d);

  // Sunny paved courtyard apron extending under HUD
  const plaza = new THREE.Mesh(
    new THREE.CylinderGeometry(16, 16.5, 0.08, 32),
    new THREE.MeshStandardMaterial({ color: 0xc2b59b, roughness: 0.9, metalness: 0.02 }),
  );
  plaza.position.set(0, 0.04, 1);
  plaza.receiveShadow = true;
  root.add(plaza);

  const brickMat = new THREE.MeshStandardMaterial({ color: 0x9f6b4b, roughness: 0.88, metalness: 0.04 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd9a85d, roughness: 0.28, metalness: 0.88 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x45525e, roughness: 0.38, metalness: 0.78 });

  // Pivoted Solar Mirror (click to align!)
  const mirrorBase = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.4, 1.4, 14), steelMat);
  mirrorBase.position.set(-5.8, 0.7, -3.5);
  mirrorBase.castShadow = true;
  root.add(mirrorBase);

  const mirrorPivot = new THREE.Group();
  mirrorPivot.position.set(-5.8, 3.6, -3.5);
  const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(3.8, 4.4, 0.28), brassMat);
  mirrorFrame.castShadow = true;
  mirrorPivot.add(mirrorFrame);
  const mirrorGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 3.8),
    new THREE.MeshStandardMaterial({
      color: 0xe6f7ff,
      emissive: 0xffe082,
      emissiveIntensity: 0.28,
      roughness: 0.08,
      metalness: 0.92,
    }),
  );
  mirrorGlass.position.z = 0.16;
  mirrorPivot.add(mirrorGlass);
  root.add(mirrorPivot);

  // Sunbeam cone shown when mirror is aligned!
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xffe082,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const sunBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 1.45, 7.6, 12, 1, true), beamMat);
  sunBeam.position.set(-1.6, 3.6, -3.6);
  sunBeam.rotation.z = Math.PI / 2 - 0.12;
  root.add(sunBeam);

  // Inertial Blade Rotor & Kiln Drum (RU 14 612 U1)
  const kiln = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.1, 4.2, 16), brickMat);
  kiln.position.set(2.8, 2.1, -3.8);
  kiln.castShadow = true;
  kiln.receiveShadow = true;
  root.add(kiln);

  const bladeRotor = new THREE.Group();
  bladeRotor.position.set(2.8, 4.9, -3.8);
  const rotorHub = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.2, 14), brassMat);
  bladeRotor.add(rotorHub);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const isMatte = i % 2 === 0;
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 1.5, 2.2),
      new THREE.MeshStandardMaterial({
        color: isMatte ? 0x3b3532 : 0xeef3f7,
        roughness: isMatte ? 0.92 : 0.12,
        metalness: isMatte ? 0.08 : 0.92,
      }),
    );
    blade.position.set(Math.cos(a) * 1.45, 0, Math.sin(a) * 1.45);
    blade.rotation.y = -a;
    blade.castShadow = true;
    bladeRotor.add(blade);
  }
  root.add(bladeRotor);

  // Ceramic Plate Cooling Pedestal with charge-lock cage + Collectible Ceramic Plate!
  const platePed = createPickupPedestal(root, textures, 6.2, -0.4, 0xffb74d, 1.35);

  const plateMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 0.95, 0.22, 24),
    new THREE.MeshStandardMaterial({
      map: textures.repairedPlateTex,
      emissive: 0xffb74d,
      emissiveIntensity: 0.35,
      roughness: 0.3,
      metalness: 0.15,
    }),
  );
  plateMesh.position.set(6.2, 2.1, -0.4);
  plateMesh.rotation.x = 0.6;
  plateMesh.castShadow = true;
  root.add(plateMesh);

  // Cheerful giant Sunflower easter egg!
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.48, 0.9, 10), brickMat);
  pot.position.set(-7.6, 0.45, 2.0);
  root.add(pot);
  const flowerGroup = new THREE.Group();
  flowerGroup.position.set(-7.6, 2.5, 2.0);
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.11, 1.8, 8),
    new THREE.MeshStandardMaterial({ color: 0x4caf50, roughness: 0.8 }),
  );
  stem.position.y = -0.9;
  flowerGroup.add(stem);
  const head = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.5, 0.18, 12),
    new THREE.MeshStandardMaterial({ color: 0x5c3c22, roughness: 0.9 }),
  );
  head.rotation.x = Math.PI / 2;
  flowerGroup.add(head);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const petal = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xffd54f, roughness: 0.6 }),
    );
    petal.scale.set(1.0, 1.6, 0.35);
    petal.position.set(Math.cos(a) * 0.66, Math.sin(a) * 0.66, -0.02);
    petal.rotation.z = a - Math.PI / 2;
    flowerGroup.add(petal);
  }
  root.add(flowerGroup);

  addCampusTree(root, -12, -8, 1.3, 0x52804d);
  addCampusTree(root, 12.5, -9, 1.4, 0x48764a);

  const mirrorHit = makeHitProxy(4.6, 5.4, 2.8, -5.8, 3.0, -3.5, root);
  const plateHit = makeHitProxy(2.6, 3.2, 2.6, 6.2, 1.8, -0.4, root);
  const flowerHit = makeHitProxy(2.0, 3.4, 2.0, -7.6, 1.8, 2.0, root);

  let spinSpeed = 0.25;

  // Historic brick kiln chimneys & terracotta work pad flanking Sunbeam Foundry
  const kilnMat = new THREE.MeshStandardMaterial({ map: textures.brickMap, roughness: 0.9 });
  [-11.5, 11.2].forEach((kx, i) => {
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.65, 9.5 + i * 1.4, 10), kilnMat);
    stack.position.set(kx, (9.5 + i * 1.4) / 2, -9.8);
    stack.castShadow = true;
    root.add(stack);
  });
  const tilePad = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 10),
    new THREE.MeshStandardMaterial({ map: textures.terracottaTileMap, roughness: 0.85 }),
  );
  tilePad.rotation.x = -Math.PI / 2;
  tilePad.position.set(0, 0.025, -2.5);
  root.add(tilePad);
  addRoadStrip(root, -16, 4.8, 16, 4.8, { width: 4.4, colorHex: 0x3b424c, stripeHex: 0xffd54f, map: textures.asphaltMap });
  addRoadStrip(root, 0, 4.8, 0, -0.5, { width: 4.2, colorHex: 0x454d58 });
  addShrubCluster(root, -10.5, 3.2, 0x5f8f54, 1.0);
  addSoftCloud(root, -12, 16, -32, 1.5);
  addSoftCloud(root, 14, 18, -36, 1.7);

  return {
    id: 'CERAMIC_FOUNDRY',
    root,
    skyColor: 0x9ed1ec,
    fogColor: 0xe3e9dc,
    fogNear: 24,
    fogFar: 80,
    hemiSky: 0xcbe8ff,
    hemiGround: 0x8d825d,
    hemiIntensity: 1.05,
    keyColor: 0xffefd0,
    keyIntensity: 2.35,
    keyPos: new THREE.Vector3(-12, 24, 16),
    cameraPos: new THREE.Vector3(0, 6.6, 21.8),
    cameraLookAt: new THREE.Vector3(0.4, 1.0, -2.5),
    carSpawn: new THREE.Vector3(-0.8, 0, 2.2),
    carSpawnYaw: 2.9,
    carBaseScale: 0.94,
    arrows: [
      {
        id: 'foundry_to_fork',
        label: 'Back to Fork',
        sublabel: 'Research Parkway Fork',
        direction: 'right',
        targetScene: 'TOWN_FORK',
        anchor: new THREE.Vector3(9.2, 2.0, 4.8),
        drivePath: [new THREE.Vector3(8.5, 0, 5.5)],
      },
      {
        id: 'foundry_to_garage',
        label: 'Springy Garage',
        sublabel: 'Bonus Impulse Coil',
        direction: 'left',
        targetScene: 'GARAGE',
        anchor: new THREE.Vector3(-9.5, 2.0, 4.8),
        drivePath: [new THREE.Vector3(-8.8, 0, 5.2)],
      },
    ],
    hotspots: [
      {
        id: 'solar_mirror',
        label: 'Solar Mirror',
        anchor: new THREE.Vector3(-5.8, 6.2, -3.5),
        hitObject: mirrorHit,
        accent: '#FFD54F',
        isCompleted: (p) => p.mirrorAligned,
      },
      {
        id: 'ceramic_plate_pickup',
        label: 'Ceramic Plate',
        anchor: new THREE.Vector3(6.2, 3.2, -0.4),
        hitObject: plateHit,
        accent: '#FFB74D',
        isVisible: (_p, c) => !c.has('CERAMIC_PLATE'),
        isLocked: (p) => !p.mirrorAligned,
      },
      {
        id: 'sunflower',
        label: 'Sunny Sunflower',
        anchor: new THREE.Vector3(-7.6, 3.5, 2.0),
        hitObject: flowerHit,
        accent: '#FFEE58',
        isVisible: (p) => !p.sunflowerTickled,
      },
    ],
    update: (dt, elapsed, state) => {
      const targetYaw = state.puzzle.mirrorAligned ? 0.92 : -0.42;
      mirrorPivot.rotation.y = THREE.MathUtils.damp(mirrorPivot.rotation.y, targetYaw, 4, dt);
      beamMat.opacity = THREE.MathUtils.damp(beamMat.opacity, state.puzzle.mirrorAligned ? 0.28 : 0.0, 4, dt);
      spinSpeed = THREE.MathUtils.damp(spinSpeed, state.puzzle.mirrorAligned ? 4.4 : 0.25, 2.2, dt);
      bladeRotor.rotation.y += dt * spinSpeed;

      const hasPlate = state.collected.has('CERAMIC_PLATE');
      platePed.update(state.puzzle.mirrorAligned, hasPlate, elapsed);
      plateMesh.visible = !hasPlate;
      if (!hasPlate) {
        plateMesh.rotation.z = elapsed * (state.puzzle.mirrorAligned ? 2.4 : 0.25);
        plateMesh.position.y = (state.puzzle.mirrorAligned ? 2.55 : 1.95) + Math.sin(elapsed * 2.6) * (state.puzzle.mirrorAligned ? 0.2 : 0.04);
      }

      if (state.puzzle.sunflowerTickled) {
        flowerGroup.rotation.z = Math.sin(elapsed * 6.5) * 0.18;
      }
    },
    dispose: () => disposeGroup(root),
  };
}

// ===========================================================================
// Scene 5: GARAGE — Springy Impulse Garage (RU 66 433 U1)
// ===========================================================================
function buildGarage(textures: TextureBundle): BuiltScene {
  const root = new THREE.Group();

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 34),
    new THREE.MeshStandardMaterial({ map: textures.woodMap, color: 0x8d6c56, roughness: 0.82, metalness: 0.05 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({ map: textures.woodMap, color: 0x76503b, roughness: 0.88 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(28, 12, 0.8), wallMat);
  backWall.position.set(0, 6, -9);
  root.add(backWall);

  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd9a85d, roughness: 0.28, metalness: 0.88 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0xd26a3b, roughness: 0.34, metalness: 0.84 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x3b4652, roughness: 0.38, metalness: 0.78 });

  // Impulse Vibratory Device Bench (RU 66 433 U1)
  const bench = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.5, 3.6), steelMat);
  bench.position.set(0, 0.75, -4.2);
  bench.castShadow = true;
  root.add(bench);

  // Stationary Electromagnet Coil
  const magCore = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 2.2, 18), copperMat);
  magCore.rotation.z = Math.PI / 2;
  magCore.position.set(-2.9, 2.75, -4.2);
  magCore.castShadow = true;
  root.add(magCore);

  // Elastic restoring springs connecting coil to moving armature
  const springGroup = new THREE.Group();
  springGroup.position.set(-0.3, 2.75, -4.2);
  [-0.55, 0.55].forEach((sz) => {
    const spring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 8, 16), brassMat);
    spring.rotation.y = Math.PI / 2;
    spring.position.set(0, 0, sz);
    springGroup.add(spring);
    const spring2 = spring.clone();
    spring2.position.x = 0.75;
    springGroup.add(spring2);
  });
  root.add(springGroup);

  // Moving Armature Platform
  const armature = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.2, 2.4), steelMat);
  armature.position.set(2.2, 2.7, -4.2);
  armature.castShadow = true;
  root.add(armature);

  // Collectible Impulse Coil inside charge-locked containment pedestal!
  const coilPed = createPickupPedestal(root, textures, 6.2, -2.2, 0xff7043, 1.25);
  const coilPickup = new THREE.Mesh(new THREE.TorusKnotGeometry(0.58, 0.16, 42, 8, 2, 3), copperMat);
  coilPickup.position.set(6.2, 2.4, -2.2);
  coilPickup.castShadow = true;
  root.add(coilPickup);

  // Cute Rubber Duck easter egg on a crate!
  const duck = new THREE.Group();
  duck.position.set(-6.4, 1.5, -1.8);
  const crate = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.5, 1.6), wallMat);
  crate.position.set(-6.4, 0.75, -1.8);
  root.add(crate);
  const duckMat = new THREE.MeshStandardMaterial({ color: 0xffd54f, roughness: 0.42 });
  const duckBody = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 12), duckMat);
  duckBody.scale.set(1.2, 0.85, 0.9);
  duckBody.position.y = 0.42;
  duck.add(duckBody);
  const duckHead = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), duckMat);
  duckHead.position.set(0.35, 0.92, 0);
  duck.add(duckHead);
  const beak = new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 0.34, 8),
    new THREE.MeshStandardMaterial({ color: 0xff6e40, roughness: 0.45 }),
  );
  beak.rotation.z = -Math.PI / 2;
  beak.position.set(0.7, 0.9, 0);
  duck.add(beak);
  root.add(duck);

  const magHit = makeHitProxy(7.2, 4.2, 4.0, -0.4, 2.5, -4.2, root);
  const duckHit = makeHitProxy(1.8, 2.4, 1.8, -6.4, 2.0, -1.8, root);
  const coilHit = makeHitProxy(2.2, 2.6, 2.2, 6.2, 2.0, -2.2, root);

  let bounceOffset = 0;

  // Garage pegboards, spare tires, and warm glowing pendant lamps
  [-5.5, 5.5].forEach((lx) => {
    const cord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 3.0, 6),
      new THREE.MeshBasicMaterial({ color: 0x222222 }),
    );
    cord.position.set(lx, 8.2, -2.2);
    root.add(cord);
    const shade = new THREE.Mesh(
      new THREE.ConeGeometry(0.95, 0.65, 10),
      new THREE.MeshStandardMaterial({ color: 0x3b4856, roughness: 0.45, metalness: 0.7 }),
    );
    shade.position.set(lx, 6.7, -2.2);
    root.add(shade);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffe0a0 }),
    );
    bulb.position.set(lx, 6.35, -2.2);
    root.add(bulb);
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x1b1e23, roughness: 0.92 });
  [0.35, 0.98].forEach((ty) => {
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.24, 8, 16), tireMat);
    tire.rotation.x = Math.PI / 2;
    tire.position.set(-8.6, ty, -3.5);
    root.add(tire);
  });
  addSciFiConsolePillar(root, textures, 8.2, -4.0, -0.5, 0xffab91);

  return {
    id: 'GARAGE',
    root,
    skyColor: 0x30241f,
    fogColor: 0x30241f,
    fogNear: 18,
    fogFar: 46,
    hemiSky: 0xffe0b2,
    hemiGround: 0x3e2723,
    hemiIntensity: 0.95,
    keyColor: 0xffdfad,
    keyIntensity: 2.0,
    keyPos: new THREE.Vector3(6, 14, 10),
    cameraPos: new THREE.Vector3(0, 6.1, 18.8),
    cameraLookAt: new THREE.Vector3(0, 1.0, -3.5),
    carSpawn: new THREE.Vector3(-0.6, 0, 2.1),
    carSpawnYaw: 3.1,
    carBaseScale: 0.92,
    arrows: [
      {
        id: 'garage_back',
        label: 'Sunbeam Foundry',
        sublabel: 'Exit garage',
        direction: 'right',
        targetScene: 'CERAMIC_FOUNDRY',
        anchor: new THREE.Vector3(8.5, 1.8, 4.8),
        drivePath: [new THREE.Vector3(7.6, 0, 5.2)],
      },
    ],
    hotspots: [
      {
        id: 'electromagnet',
        label: 'Pulse Electromagnet',
        anchor: new THREE.Vector3(-1.2, 4.5, -4.2),
        hitObject: magHit,
        accent: '#FF7043',
        isCompleted: (p) => p.impulseCycles >= 2,
      },
      {
        id: 'rubber_duck',
        label: 'Squeaky Duck',
        anchor: new THREE.Vector3(-6.4, 3.1, -1.8),
        hitObject: duckHit,
        accent: '#FFD54F',
      },
      {
        id: 'impulse_coil_pickup',
        label: 'Impulse Coil',
        anchor: new THREE.Vector3(6.2, 3.4, -2.2),
        hitObject: coilHit,
        accent: '#FF7043',
        isVisible: (_p, c) => !c.has('IMPULSE_COIL'),
        isLocked: (p) => p.impulseCycles < 2,
      },
    ],
    update: (dt, elapsed, state) => {
      const targetBounce = state.puzzle.impulseStep % 2 === 1 ? -1.15 : 0.35;
      bounceOffset = THREE.MathUtils.damp(bounceOffset, targetBounce, 8, dt);
      armature.position.x = 2.2 + bounceOffset;
      springGroup.scale.x = 1 + bounceOffset * 0.42;

      const hasCoil = state.collected.has('IMPULSE_COIL');
      const coilReady = state.puzzle.impulseCycles >= 2;
      coilPed.update(coilReady, hasCoil, elapsed);
      coilPickup.visible = !hasCoil;
      if (!hasCoil) {
        coilPickup.rotation.y = elapsed * (coilReady ? 2.6 : 0.35);
        coilPickup.position.y = (coilReady ? 2.65 : 2.05) + Math.sin(elapsed * 3) * (coilReady ? 0.18 : 0.04);
      }

      if (state.puzzle.duckSqueaks > 0) {
        duck.position.y = 1.5 + Math.abs(Math.sin(elapsed * 4.8)) * 0.16;
      }
    },
    dispose: () => disposeGroup(root),
  };
}

// ===========================================================================
// Scene 6: PLASMA_DOME — Centrifugal Plasma Dome (RU 2011 118 625 A)
// ===========================================================================
function buildPlasmaDome(textures: TextureBundle): BuiltScene {
  const root = new THREE.Group();

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 36),
    new THREE.MeshStandardMaterial({ map: textures.labFloorMap, color: 0x7e8ba8, roughness: 0.65, metalness: 0.32 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  // Geodesic ribbed dome shell surrounding the interior
  const domeMat = new THREE.MeshStandardMaterial({
    color: 0x2a3b59,
    roughness: 0.55,
    metalness: 0.5,
    side: THREE.BackSide,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(16, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
  dome.position.set(0, -0.5, -2.5);
  root.add(dome);
  const wireRibs = new THREE.Mesh(
    new THREE.SphereGeometry(15.4, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x5c7eb8, wireframe: true, transparent: true, opacity: 0.25 }),
  );
  wireRibs.position.set(0, -0.5, -2.5);
  root.add(wireRibs);

  const steelMat = new THREE.MeshStandardMaterial({ color: 0x455366, roughness: 0.32, metalness: 0.85 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe1ecf5, roughness: 0.14, metalness: 0.94 });

  // 1. He-Ne Laser Emitter (Left)
  const laserMount = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.2, 1.4), steelMat);
  laserMount.position.set(-5.8, 1.1, -3.2);
  root.add(laserMount);
  const laserBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 2.2, 14), steelMat);
  laserBarrel.rotation.z = Math.PI / 2;
  laserBarrel.position.set(-5.1, 2.8, -3.2);
  root.add(laserBarrel);

  const laserBeamMat = new THREE.MeshBasicMaterial({
    color: 0xff5252,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const laserBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 10.6, 8), laserBeamMat);
  laserBeam.rotation.z = Math.PI / 2;
  laserBeam.position.set(0.5, 2.8, -3.2);
  root.add(laserBeam);

  // 2. MHD Plasma Electrode Plates (Center)
  const mhdMat = new THREE.MeshStandardMaterial({
    color: 0x627396,
    emissive: 0x7c4dff,
    emissiveIntensity: 0.0,
    roughness: 0.3,
    metalness: 0.72,
  });
  [-0.95, 0.95].forEach((py) => {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.28, 2.4), mhdMat);
    plate.position.set(0, 2.8 + py, -3.2);
    plate.castShadow = true;
    root.add(plate);
  });

  // 3. Van de Graaff Static Sphere (Right)
  const vdgCol = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.72, 3.0, 14),
    new THREE.MeshStandardMaterial({ color: 0xe6e0d4, roughness: 0.65 }),
  );
  vdgCol.position.set(5.4, 1.5, -3.2);
  root.add(vdgCol);
  const vdgSphere = new THREE.Mesh(new THREE.SphereGeometry(1.45, 22, 18), chromeMat);
  vdgSphere.position.set(5.4, 3.75, -3.2);
  vdgSphere.castShadow = true;
  root.add(vdgSphere);

  // Glowing Electroflux Vial pickup on charge-locked containment pedestal!
  const vialPed = createPickupPedestal(root, textures, 5.4, 0.5, 0x4fc3f7, 1.15);
  const vialGroup = new THREE.Group();
  vialGroup.position.set(5.4, 2.2, 0.5);
  const vialGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.45, 1.45, 16),
    new THREE.MeshStandardMaterial({
      color: 0x4fc3f7,
      emissive: 0x00b0ff,
      emissiveIntensity: 0.9,
      roughness: 0.15,
      metalness: 0.2,
    }),
  );
  vialGroup.add(vialGlass);
  const vialCap = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.25, 14), steelMat);
  vialCap.position.y = 0.78;
  vialGroup.add(vialCap);
  root.add(vialGroup);

  const domeLight = new THREE.PointLight(0x80d8ff, 2.6, 20, 1.5);
  domeLight.position.set(0, 5.2, -1.8);
  root.add(domeLight);

  const laserHit = makeHitProxy(2.8, 3.6, 2.8, -5.6, 2.2, -3.2, root);
  const mhdHit = makeHitProxy(4.0, 3.2, 3.2, 0, 2.8, -3.2, root);
  const vdgHit = makeHitProxy(3.4, 5.0, 3.4, 5.4, 2.8, -3.2, root);
  const vialHit = makeHitProxy(2.2, 2.6, 2.2, 5.4, 1.8, 0.5, root);

  // Alien Lab Spectrometer optical bench mural + prismatic spectrum plate + foam star ceiling!
  const specArtTex = textures.loadArtTexture('./assets/aistudio/watermarked_img_57085487759997141-12f856e9dd237e4d_c3c9661b.jpg');
  const specPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(14.5, 8.2),
    new THREE.MeshBasicMaterial({ map: specArtTex }),
  );
  specPanel.position.set(0, 5.4, -10.4);
  root.add(specPanel);

  // Prismatic 4-quadrant calibration crystal inspired by uploaded spectrometer art!
  const prismCube = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 1.5, 0.14),
    new THREE.MeshBasicMaterial({ map: textures.spectrumTex }),
  );
  prismCube.position.set(0, 4.9, -3.2);
  root.add(prismCube);

  // Floor conduits & glowing starfield dome ambient dust
  addFloorConduit(root, -5.6, -3.2, 0, -3.2, 0xff7043);
  addFloorConduit(root, 0, -3.2, 5.4, -3.2, 0xb388ff);
  addSciFiConsolePillar(root, textures, -8.2, -2.5, 0.55, 0x64ffda);
  addSciFiConsolePillar(root, textures, 8.2, -2.5, -0.55, 0xb388ff);
  addAmbientDust(root, 54, 0xb388ff, 22, 8);

  return {
    id: 'PLASMA_DOME',
    root,
    skyColor: 0x162138,
    fogColor: 0x1a2640,
    fogNear: 18,
    fogFar: 46,
    hemiSky: 0x8bb6ff,
    hemiGround: 0x262a3d,
    hemiIntensity: 1.0,
    keyColor: 0xd9ecff,
    keyIntensity: 1.75,
    keyPos: new THREE.Vector3(-8, 12, 10),
    cameraPos: new THREE.Vector3(0, 6.2, 19.2),
    cameraLookAt: new THREE.Vector3(0.2, 1.1, -3.2),
    carSpawn: new THREE.Vector3(-1.4, 0, 2.0),
    carSpawnYaw: 2.95,
    carBaseScale: 0.9,
    arrows: [
      {
        id: 'dome_to_fork',
        label: 'Back to Fork',
        sublabel: 'Research Parkway Fork',
        direction: 'left',
        targetScene: 'TOWN_FORK',
        anchor: new THREE.Vector3(-9.0, 1.8, 4.8),
        drivePath: [new THREE.Vector3(-8.4, 0, 5.2)],
      },
      {
        id: 'dome_to_cryo',
        label: 'Cryo Dock',
        sublabel: 'Bonus Cryo Loop',
        direction: 'right',
        targetScene: 'CRYO_DOCK',
        anchor: new THREE.Vector3(9.0, 1.8, 4.8),
        drivePath: [new THREE.Vector3(8.4, 0, 5.2)],
      },
    ],
    hotspots: [
      {
        id: 'hene_laser',
        label: 'He-Ne Laser',
        anchor: new THREE.Vector3(-5.6, 4.2, -3.2),
        hitObject: laserHit,
        accent: '#FF7043',
        isCompleted: (p) => p.laserAligned,
      },
      {
        id: 'mhd_plates',
        label: 'MHD Plasma Plates',
        anchor: new THREE.Vector3(0, 4.6, -3.2),
        hitObject: mhdHit,
        accent: '#B388FF',
        isCompleted: (p) => p.mhdCharged,
      },
      {
        id: 'vdg_sphere',
        label: 'Van de Graaff Sphere',
        anchor: new THREE.Vector3(5.4, 5.6, -3.2),
        hitObject: vdgHit,
        accent: '#4FC3F7',
        isCompleted: (p) => p.vanDeGraaffReady,
      },
      {
        id: 'electroflux_pickup',
        label: 'Electroflux Vial',
        anchor: new THREE.Vector3(5.4, 3.3, 0.5),
        hitObject: vialHit,
        accent: '#4FC3F7',
        isVisible: (_p, c) => !c.has('ELECTROFLUX'),
        isLocked: (p) => !p.vanDeGraaffReady,
      },
    ],
    update: (_dt, elapsed, state) => {
      const p = state.puzzle;
      laserBeamMat.opacity = p.laserAligned ? 0.85 : 0.0;
      mhdMat.emissiveIntensity = p.mhdCharged ? 1.15 + Math.sin(elapsed * 8) * 0.35 : 0.0;
      if (p.vanDeGraaffReady) {
        domeLight.color.setHex(0x69f0ae);
        domeLight.intensity = 3.6 + Math.sin(elapsed * 10) * 0.5;
      } else if (p.mhdCharged) {
        domeLight.color.setHex(0xb388ff);
      }

      const hasFlux = state.collected.has('ELECTROFLUX');
      vialPed.update(p.vanDeGraaffReady, hasFlux, elapsed);
      vialGroup.visible = !hasFlux;
      if (!hasFlux) {
        vialGroup.rotation.y = elapsed * (p.vanDeGraaffReady ? 2.5 : 0.35);
        vialGroup.position.y = (p.vanDeGraaffReady ? 2.5 : 1.9) + Math.sin(elapsed * 3.1) * (p.vanDeGraaffReady ? 0.2 : 0.04);
      }
    },
    dispose: () => disposeGroup(root),
  };
}

// ===========================================================================
// Scene 7: CRYO_DOCK — Cryo Gravidynamic Dock (RU 2011113511 A)
// ===========================================================================
function buildCryoDock(textures: TextureBundle): BuiltScene {
  const root = new THREE.Group();
  addGroundLawn(root, textures, 0x8ea9b5);
  addDistantHills(root, 0x8fa6b5);

  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(24, 0.12, 22),
    new THREE.MeshStandardMaterial({ color: 0xb7c6cf, roughness: 0.78, metalness: 0.14 }),
  );
  deck.position.set(0, 0.06, -1);
  deck.receiveShadow = true;
  root.add(deck);

  const frostTankMat = new THREE.MeshStandardMaterial({ color: 0xdcebf5, roughness: 0.35, metalness: 0.45 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x3b4d5e, roughness: 0.36, metalness: 0.8 });
  const loopMat = new THREE.MeshStandardMaterial({
    color: 0x5c7288,
    emissive: 0x000000,
    emissiveIntensity: 0,
    roughness: 0.28,
    metalness: 0.78,
  });

  // Frosty LN2 Storage Tanks
  [-6.2, -3.6].forEach((tx) => {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 5.2, 18), frostTankMat);
    tank.position.set(tx, 2.6, -4.5);
    tank.castShadow = true;
    root.add(tank);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.1, 16, 10), frostTankMat);
    dome.position.set(tx, 5.2, -4.5);
    root.add(dome);
  });

  // Gimbal-mounted Closed Tubular Cryo Loop (RU 2011113511 A)
  const gantry = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.75, 4.4, 12), steelMat);
  gantry.position.set(2.4, 2.2, -4.2);
  root.add(gantry);

  const gimbal = new THREE.Group();
  gimbal.position.set(2.4, 4.2, -4.2);
  const cryoLoop = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.42, 16, 36), loopMat);
  gimbal.add(cryoLoop);
  const axis = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 4.6, 10), steelMat);
  gimbal.add(axis);
  root.add(gimbal);

  // Collectible Cryo Stabilizer loop inside charge-locked containment pedestal
  const cryoPed = createPickupPedestal(root, textures, 6.8, -0.8, 0x81d4fa, 1.2);
  const pickup = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.18, 12, 24),
    new THREE.MeshStandardMaterial({ color: 0x81d4fa, emissive: 0x29b6f6, emissiveIntensity: 0.55, roughness: 0.25 }),
  );
  pickup.position.set(6.8, 2.3, -0.8);
  root.add(pickup);

  const coldSteam = createSteamSystem(
    root,
    textures.steamTex,
    [
      { origin: new THREE.Vector3(-4.9, 1.2, -3.2), dir: new THREE.Vector3(0.4, 0.5, 0.35), spread: 0.6 },
      { origin: new THREE.Vector3(2.4, 3.2, -3.8), dir: new THREE.Vector3(0, 0.4, 0.3), spread: 0.5 },
    ],
    8,
    0xdff4ff,
  );

  const tankHit = makeHitProxy(4.6, 6.2, 3.2, -4.9, 3.0, -4.5, root);
  const loopHit = makeHitProxy(5.0, 5.0, 4.0, 2.4, 4.2, -4.2, root);
  const pickupHit = makeHitProxy(2.2, 2.6, 2.2, 6.8, 1.9, -0.8, root);

  // Frosty industrial side gantry, beacons, and drifting cold mist particles
  addRoadStrip(root, -16, 4.6, 16, 4.6, { width: 4.4, colorHex: 0x43515f, stripeHex: 0x80f0ff });
  addSciFiConsolePillar(root, textures, -8.4, -2.8, 0.45, 0x81d4fa);
  addStreetLamp(root, -9.8, 2.2, 0x80f0ff, 5.2);
  addStreetLamp(root, 9.8, 2.2, 0x80f0ff, 5.2);
  addFloorConduit(root, -4.9, -4.5, 2.4, -4.2, 0x80f0ff);
  addAmbientDust(root, 40, 0xdff8ff, 20, 6);

  return {
    id: 'CRYO_DOCK',
    root,
    skyColor: 0xb1d6eb,
    fogColor: 0xdbeaf2,
    fogNear: 24,
    fogFar: 80,
    hemiSky: 0xd8f1ff,
    hemiGround: 0x7a8e9c,
    hemiIntensity: 1.05,
    keyColor: 0xf4f9ff,
    keyIntensity: 2.05,
    keyPos: new THREE.Vector3(14, 24, 16),
    cameraPos: new THREE.Vector3(0, 6.5, 20.6),
    cameraLookAt: new THREE.Vector3(0.6, 1.1, -3.5),
    carSpawn: new THREE.Vector3(-0.8, 0, 2.1),
    carSpawnYaw: 2.9,
    carBaseScale: 0.92,
    arrows: [
      {
        id: 'cryo_to_dome',
        label: 'Plasma Dome',
        sublabel: 'Back to high-voltage lab',
        direction: 'left',
        targetScene: 'PLASMA_DOME',
        anchor: new THREE.Vector3(-9.0, 1.9, 4.6),
        drivePath: [new THREE.Vector3(-8.2, 0, 5.0)],
      },
      {
        id: 'cryo_to_wave',
        label: 'Wave Track',
        sublabel: 'North loop oval',
        direction: 'right',
        targetScene: 'WAVE_TRACK',
        anchor: new THREE.Vector3(9.0, 1.9, 4.6),
        drivePath: [new THREE.Vector3(8.2, 0, 5.0)],
      },
    ],
    hotspots: [
      {
        id: 'cryo_tanks',
        label: 'Fill Cryo Liquid',
        anchor: new THREE.Vector3(-4.9, 6.5, -4.5),
        hitObject: tankHit,
        accent: '#81D4FA',
        isCompleted: (p) => p.cryoFilled,
      },
      {
        id: 'cryo_gimbal',
        label: 'Tilt Loop 90°',
        anchor: new THREE.Vector3(2.4, 6.8, -4.2),
        hitObject: loopHit,
        accent: '#4FC3F7',
        isCompleted: (p) => p.cryoPerpendicular,
      },
      {
        id: 'cryo_pickup',
        label: 'Cryo Loop',
        anchor: new THREE.Vector3(6.8, 3.3, -0.8),
        hitObject: pickupHit,
        accent: '#81D4FA',
        isVisible: (_p, c) => !c.has('CRYO_STABILIZER'),
        isLocked: (p) => !p.cryoPerpendicular,
      },
    ],
    update: (dt, elapsed, state) => {
      const targetTilt = state.puzzle.cryoPerpendicular ? Math.PI / 2 : 0;
      gimbal.rotation.x = THREE.MathUtils.damp(gimbal.rotation.x, targetTilt, 4, dt);
      if (state.puzzle.cryoFilled) {
        loopMat.color.setHex(0x4fc3f7);
        loopMat.emissive.setHex(0x0288d1);
        loopMat.emissiveIntensity = 0.65;
      }
      if (state.puzzle.cryoPerpendicular) {
        gimbal.rotation.z += dt * 1.4;
      }
      const hasCryo = state.collected.has('CRYO_STABILIZER');
      cryoPed.update(state.puzzle.cryoPerpendicular, hasCryo, elapsed);
      pickup.visible = !hasCryo;
      if (!hasCryo) {
        pickup.rotation.y = elapsed * (state.puzzle.cryoPerpendicular ? 2.4 : 0.35);
        pickup.position.y = (state.puzzle.cryoPerpendicular ? 2.45 : 1.95) + Math.sin(elapsed * 2.5) * (state.puzzle.cryoPerpendicular ? 0.18 : 0.04);
      }
      coldSteam.update(dt, state.puzzle.cryoFilled ? 1.1 : 0.45);
    },
    dispose: () => {
      coldSteam.dispose();
      disposeGroup(root);
    },
  };
}

// ===========================================================================
// Scene 8: WAVE_TRACK — Inertial Wave Track (RU 91 744 U1)
// ===========================================================================
function buildWaveTrack(textures: TextureBundle): BuiltScene {
  const root = new THREE.Group();
  addGroundLawn(root, textures, 0x99b885);
  addDistantHills(root, 0x80a294);

  const trackPad = new THREE.Mesh(
    new THREE.RingGeometry(4.2, 13.5, 42),
    new THREE.MeshStandardMaterial({ color: 0x4b535e, roughness: 0.9 }),
  );
  trackPad.rotation.x = -Math.PI / 2;
  trackPad.position.set(0, 0.03, -2.5);
  trackPad.receiveShadow = true;
  root.add(trackPad);

  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6b84d, roughness: 0.32, metalness: 0.82 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x3b4856, roughness: 0.38, metalness: 0.78 });

  // Ribbed Tubular Stator Ring (RU 91 744 U1)
  const statorGroup = new THREE.Group();
  statorGroup.position.set(0, 2.2, -3.5);
  root.add(statorGroup);

  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.58, 14, 36), goldMat);
  outerRing.rotation.x = Math.PI / 2 - 0.28;
  outerRing.castShadow = true;
  statorGroup.add(outerRing);

  const rotor = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.7, 20), steelMat);
  rotor.rotation.x = -0.28;
  rotor.castShadow = true;
  statorGroup.add(rotor);

  // 8 spring-linked mass rollers pulsing in a traveling wave around the stator!
  const rollers: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const roller = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xffd54f, emissive: 0xffa000, emissiveIntensity: 0.2, roughness: 0.35 }),
    );
    statorGroup.add(roller);
    rollers.push(roller);
  }

  // Wave Stator collectible inside charge-locked containment pedestal
  const wavePed = createPickupPedestal(root, textures, 6.2, 0.2, 0xffd54f, 1.2);
  const pickup = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.2, 10, 20), goldMat);
  pickup.position.set(6.2, 2.2, 0.2);
  root.add(pickup);

  addCampusTree(root, -12, -8, 1.3, 0x4b774a);
  addCampusTree(root, 12.5, -8, 1.35, 0x446d45);

  const statorHit = makeHitProxy(9.2, 4.4, 9.2, 0, 2.4, -3.5, root);
  const pickupHit = makeHitProxy(2.2, 2.6, 2.2, 6.2, 1.9, 0.2, root);

  // Surrounding spectator lighting towers, shrubs, and soft drifting clouds
  addRoadStrip(root, -16, 4.8, 16, 4.8, { width: 4.4, colorHex: 0x3b424c, stripeHex: 0xffd54f, map: textures.asphaltMap });
  addStreetLamp(root, -9.6, 2.8, 0xffd54f, 5.4);
  addStreetLamp(root, 9.6, 2.8, 0xffd54f, 5.4);
  addShrubCluster(root, -8.4, -2.2, 0x568452, 0.95);
  addShrubCluster(root, 8.6, -2.2, 0x4b7748, 0.95);
  addSoftCloud(root, -14, 17, -34, 1.8);
  addSoftCloud(root, 16, 19, -38, 1.7);

  return {
    id: 'WAVE_TRACK',
    root,
    skyColor: 0x9ac8e6,
    fogColor: 0xd9e8ec,
    fogNear: 24,
    fogFar: 84,
    hemiSky: 0xc2e2fb,
    hemiGround: 0x6f7a5b,
    hemiIntensity: 1.0,
    keyColor: 0xfff0d2,
    keyIntensity: 2.2,
    keyPos: new THREE.Vector3(16, 26, 18),
    cameraPos: new THREE.Vector3(0, 7.2, 21.8),
    cameraLookAt: new THREE.Vector3(0, 0.9, -3.2),
    carSpawn: new THREE.Vector3(-1.4, 0, 2.6),
    carSpawnYaw: 2.85,
    carBaseScale: 0.92,
    arrows: [
      {
        id: 'wave_to_cryo',
        label: 'Cryo Dock',
        sublabel: 'East Wing',
        direction: 'left',
        targetScene: 'CRYO_DOCK',
        anchor: new THREE.Vector3(-9.2, 1.9, 4.8),
        drivePath: [new THREE.Vector3(-8.4, 0, 5.2)],
      },
      {
        id: 'wave_to_fork',
        label: 'Town Fork',
        sublabel: 'Shortcut back to center',
        direction: 'right',
        targetScene: 'TOWN_FORK',
        anchor: new THREE.Vector3(9.2, 1.9, 4.8),
        drivePath: [new THREE.Vector3(8.4, 0, 5.2)],
      },
    ],
    hotspots: [
      {
        id: 'wave_actuators',
        label: 'Pulse Wave Actuators',
        anchor: new THREE.Vector3(0, 5.0, -3.5),
        hitObject: statorHit,
        accent: '#FFD54F',
        isCompleted: (p) => p.wavePulses >= 2,
      },
      {
        id: 'wave_pickup',
        label: 'Wave Stator',
        anchor: new THREE.Vector3(6.2, 3.3, 0.2),
        hitObject: pickupHit,
        accent: '#FFD54F',
        isVisible: (_p, c) => !c.has('WAVE_STATOR'),
        isLocked: (p) => p.wavePulses < 2,
      },
    ],
    update: (dt, elapsed, state) => {
      const waveAmp = state.puzzle.wavePulses >= 2 ? 0.85 : 0.22 + state.puzzle.wavePulses * 0.25;
      const waveFreq = 2.5 + state.puzzle.wavePulses * 1.8;
      rollers.forEach((r, idx) => {
        const a = (idx / rollers.length) * Math.PI * 2 + elapsed * (state.puzzle.wavePulses >= 2 ? 1.5 : 0.45);
        const wobble = Math.sin(elapsed * waveFreq + idx * 0.9) * waveAmp;
        const rad = 3.25 + wobble * 0.38;
        r.position.set(Math.cos(a) * rad, wobble * 0.45, Math.sin(a) * rad);
      });
      rotor.rotation.y += dt * (state.puzzle.wavePulses >= 2 ? 3.8 : 0.5);

      const hasWave = state.collected.has('WAVE_STATOR');
      const waveReady = state.puzzle.wavePulses >= 2;
      wavePed.update(waveReady, hasWave, elapsed);
      pickup.visible = !hasWave;
      if (!hasWave) {
        pickup.rotation.y = elapsed * (waveReady ? 2.8 : 0.35);
        pickup.position.y = (waveReady ? 2.55 : 1.95) + Math.sin(elapsed * 2.8) * (waveReady ? 0.2 : 0.04);
      }
    },
    dispose: () => disposeGroup(root),
  };
}

// ===========================================================================
// Scene 2b: DIM1_CAUSEWAY — Colorful Two-Way Campus Causeway (1-Direction)
// ===========================================================================
function buildDim1Causeway(textures: TextureBundle): BuiltScene {
  const root = new THREE.Group();
  addGroundLawn(root, textures, 0x98bc86);
  addDistantHills(root, 0x7e9e9b);
  addPanoramicBackdrop(root, textures, './assets/aistudio/dim1_road_panorama.jpg', {
    width: 118,
    height: 46,
    y: 18,
    z: -50,
    opacity: 0.94,
  });

  // Colorful 2-lane Tesla highway with cerulean & gold shoulder bands
  addColorfulRoadRibbon(root, 0, 20, 0, -34, {
    width: 6.2,
    roadHex: 0x3b424c,
    leftBandHex: 0x4fc3f7,
    rightBandHex: 0xffd54f,
    stripeHex: 0xfff176,
    glowHex: 0x80d8ff,
    map: textures.asphaltMap,
  });

  // Flanking campus Tesla transmission pylons, streetlamps, trees & highway distance board
  for (let z = -22; z <= 8; z += 10) {
    addStreetLamp(root, -4.6, z, 0xffe0a0, 4.9);
    addStreetLamp(root, 4.6, z, 0xffe0a0, 4.9);
    addCampusTree(root, -10.5, z - 2, 1.25, 0x4b7a4f);
    addCampusTree(root, 10.5, z - 2, 1.25, 0x437048);
  }
  addWardenclyffeTower(root, textures, -18, -28, 0.72, false);
  addSoftCloud(root, -14, 18, -36, 1.6);
  addSoftCloud(root, 15, 20, -40, 1.8);

  const highwaySignTex = textures.makeSignTexture(
    'RESEARCH CAUSEWAY',
    '▲ TOWN FORK   |   TARDIGRADE LAB ▼',
    '#163047',
    '#fff8eb',
    '#69f0ae',
  );
  const signGantry = new THREE.Group();
  signGantry.position.set(5.4, 0, -6.5);
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.2, 4.4, 8),
    new THREE.MeshStandardMaterial({ color: 0x3b4652, metalness: 0.7 }),
  );
  pole.position.y = 2.2;
  signGantry.add(pole);
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 1.4, 0.22),
    new THREE.MeshStandardMaterial({ map: highwaySignTex, roughness: 0.45 }),
  );
  board.position.set(0, 4.1, 0);
  board.rotation.y = -0.25;
  signGantry.add(board);
  root.add(signGantry);

  // Roadside Automaton Guide: Prof. Volt!
  const profVolt = createRoadsideAutomaton(0x4fc3f7, 0xffd54f, 0x69f0ae);
  profVolt.group.position.set(-4.8, 0, -1.5);
  profVolt.group.rotation.y = 0.45;
  root.add(profVolt.group);
  const voltHit = makeHitProxy(2.2, 3.0, 2.2, -4.8, 1.4, -1.5, root);

  // Interactive Tesla Magnetron Toll Signal Tower!
  const sigPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.34, 3.8, 10),
    new THREE.MeshStandardMaterial({ color: 0x3b4652, metalness: 0.78, roughness: 0.3 }),
  );
  sigPole.position.set(4.8, 1.9, -1.6);
  root.add(sigPole);
  const sigOrbMat = new THREE.MeshStandardMaterial({
    color: 0xffd54f,
    emissive: 0xffa000,
    emissiveIntensity: 0.45,
    roughness: 0.2,
  });
  const sigOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), sigOrbMat);
  sigOrb.position.set(4.8, 4.4, -1.6);
  root.add(sigOrb);
  const sigRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.05, 0.1, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0x69f0ae }),
  );
  sigRing.position.set(4.8, 4.4, -1.6);
  root.add(sigRing);
  const sigHit = makeHitProxy(2.6, 5.2, 2.6, 4.8, 2.8, -1.6, root);

  // Distant Concrete Tardigrade silhouette visible behind/left
  const distantLab = buildConcreteTardigrade(textures, { withSteam: false, scale: 0.55 });
  distantLab.group.position.set(11, 0, -34);
  distantLab.group.rotation.y = -0.4;
  root.add(distantLab.group);
  addAmbientDust(root, 34, 0x80f0ff, 24, 8);

  return {
    id: 'DIM1_CAUSEWAY',
    root,
    skyColor: 0x9ac8e6,
    fogColor: 0xd6e6ec,
    fogNear: 28,
    fogFar: 94,
    hemiSky: 0xbde0f9,
    hemiGround: 0x6f7a58,
    hemiIntensity: 1.0,
    keyColor: 0xfff2d6,
    keyIntensity: 2.15,
    keyPos: new THREE.Vector3(14, 26, 18),
    cameraPos: new THREE.Vector3(0, 6.2, 20.8),
    cameraLookAt: new THREE.Vector3(0, 1.4, -8.5),
    carSpawn: new THREE.Vector3(0, 0, 5.2),
    carSpawnYaw: Math.PI,
    carBaseScale: 0.96,
    arrows: [
      {
        id: 'causeway_forward',
        label: 'Research Parkway Fork',
        sublabel: 'Continue straight to Fork',
        direction: 'up',
        targetScene: 'TOWN_FORK',
        anchor: new THREE.Vector3(0, 2.1, -11.2),
        drivePath: [new THREE.Vector3(0, 0, -13.0)],
      },
      {
        id: 'causeway_back',
        label: 'Tardigrade Lab Outside',
        sublabel: 'Back to ZPE Courtyard',
        direction: 'down',
        targetScene: 'ZPE_EXTERIOR',
        anchor: new THREE.Vector3(0, 1.3, 9.6),
        drivePath: [new THREE.Vector3(0, 0, 12.0)],
      },
    ],
    hotspots: [
      {
        id: 'prof_volt',
        label: 'Prof. Volt Crossing Bot',
        anchor: new THREE.Vector3(-4.8, 3.0, -1.5),
        hitObject: voltHit,
        accent: '#4FC3F7',
      },
      {
        id: 'causeway_signal',
        label: 'Tune Tesla Toll Signal',
        anchor: new THREE.Vector3(4.8, 5.4, -1.6),
        hitObject: sigHit,
        accent: '#69F0AE',
        isCompleted: (p) => p.causewaySignalTuned,
      },
    ],
    update: (dt, elapsed, state) => {
      const tuned = state.puzzle.causewaySignalTuned;
      profVolt.update(elapsed, tuned);
      sigOrb.rotation.y += dt * (tuned ? 3.5 : 0.7);
      sigRing.rotation.x += dt * (tuned ? 2.6 : 0.6);
      sigOrbMat.color.setHex(tuned ? 0x69f0ae : 0xffd54f);
      sigOrbMat.emissive.setHex(tuned ? 0x00e676 : 0xffa000);
      sigOrbMat.emissiveIntensity = tuned ? 1.4 : 0.4;
    },
    dispose: () => {
      distantLab.dispose();
      disposeGroup(root);
    },
  };
}

export function buildScene(id: SceneId, textures: TextureBundle): BuiltScene {
  switch (id) {
    case 'ZPE_EXTERIOR':
      return buildZpeExterior(textures);
    case 'ZPE_INTERIOR':
      return buildZpeInterior(textures);
    case 'DIM1_CAUSEWAY':
      return buildDim1Causeway(textures);
    case 'TOWN_FORK':
      return buildTownFork(textures);
    case 'CERAMIC_FOUNDRY':
      return buildCeramicFoundry(textures);
    case 'GARAGE':
      return buildGarage(textures);
    case 'PLASMA_DOME':
      return buildPlasmaDome(textures);
    case 'CRYO_DOCK':
      return buildCryoDock(textures);
    case 'WAVE_TRACK':
      return buildWaveTrack(textures);
    default:
      return buildZpeExterior(textures);
  }
}
