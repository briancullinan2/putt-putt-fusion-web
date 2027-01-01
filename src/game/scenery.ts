import * as THREE from 'three';
import type { TextureBundle } from './textures';

/**
 * Shared atmospheric & architectural scenery helpers inspired by the user's
 * Wardenclyffe / Hyperverse, alien spectrometer, and cosmic observatory art.
 */

export function addWardenclyffeTower(
  parent: THREE.Group,
  textures: TextureBundle,
  x: number,
  z: number,
  scale = 1,
  withBrickHall = true,
) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(scale);

  const brickMat = new THREE.MeshStandardMaterial({
    map: textures.brickMap,
    roughness: 0.88,
    metalness: 0.05,
  });
  const trussMat = new THREE.MeshStandardMaterial({
    color: 0x3b3532,
    roughness: 0.48,
    metalness: 0.72,
  });
  const domeMat = new THREE.MeshStandardMaterial({
    color: 0x64b5f6,
    emissive: 0x29b6f6,
    emissiveIntensity: 0.55,
    wireframe: true,
  });
  const coreGlowMat = new THREE.MeshBasicMaterial({
    color: 0x80f0ff,
    transparent: true,
    opacity: 0.42,
  });

  if (withBrickHall) {
    const hall = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.2, 6.2), brickMat);
    hall.position.set(0, 2.1, 0);
    hall.castShadow = true;
    hall.receiveShadow = true;
    g.add(hall);
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(11.1, 0.45, 6.8),
      new THREE.MeshStandardMaterial({ color: 0x454d54, roughness: 0.7 }),
    );
    roof.position.set(0, 4.35, 0);
    g.add(roof);
    // Warm arched lab windows
    const winMat = new THREE.MeshBasicMaterial({ color: 0xffe0b2 });
    [-3.2, -1.1, 1.1, 3.2].forEach((wx) => {
      const w = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.8), winMat);
      w.position.set(wx, 2.15, 3.12);
      g.add(w);
    });
  }

  // Tapered lattice Tesla tower mast
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 2.6, 12.5, 6, 4, true), trussMat);
  mast.position.set(0, withBrickHall ? 10.2 : 6.2, 0);
  g.add(mast);

  // Diagonal lattice ribs
  const cage = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 2.64, 12.5, 6, 6),
    new THREE.MeshBasicMaterial({ color: 0xcab08a, wireframe: true, transparent: true, opacity: 0.52 }),
  );
  cage.position.copy(mast.position);
  g.add(cage);

  // Iconic geodesic mushroom cap dome
  const capY = withBrickHall ? 17.2 : 13.2;
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(3.3, 14, 9, 0, Math.PI * 2, 0, Math.PI * 0.58),
    domeMat,
  );
  cap.position.set(0, capY - 0.6, 0);
  g.add(cap);

  const glowCore = new THREE.Mesh(new THREE.SphereGeometry(1.85, 14, 10), coreGlowMat);
  glowCore.position.set(0, capY, 0);
  g.add(glowCore);

  // Central cyan plasma discharge shaft
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.36, 12, 8),
    new THREE.MeshBasicMaterial({ color: 0x64ffda, transparent: true, opacity: 0.6 }),
  );
  shaft.position.set(0, mast.position.y, 0);
  g.add(shaft);

  parent.add(g);
}

export function addStreetLamp(
  parent: THREE.Group,
  x: number,
  z: number,
  glowHex = 0xffe0a0,
  height = 4.6,
) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x2e3b46, roughness: 0.45, metalness: 0.8 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, height, 8), poleMat);
  pole.position.y = height / 2;
  pole.castShadow = true;
  g.add(pole);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 0.12), poleMat);
  arm.position.set(x < 0 ? 0.38 : -0.38, height, 0);
  g.add(arm);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 10, 10),
    new THREE.MeshBasicMaterial({ color: glowHex }),
  );
  bulb.position.set(x < 0 ? 0.72 : -0.72, height - 0.18, 0);
  g.add(bulb);
  parent.add(g);
}

export function addShrubCluster(parent: THREE.Group, x: number, z: number, colorHex = 0x4f7e50, scale = 1) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(scale);
  const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.88 });
  [
    [0, 0.55, 0, 0.8],
    [0.65, 0.42, 0.35, 0.58],
    [-0.6, 0.38, 0.25, 0.52],
  ].forEach(([bx, by, bz, r]) => {
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat);
    b.position.set(bx, by, bz);
    b.castShadow = true;
    g.add(b);
  });
  parent.add(g);
}

export function addSciFiConsolePillar(
  parent: THREE.Group,
  textures: TextureBundle,
  x: number,
  z: number,
  rotY = 0,
  screenColor = 0x64ffda,
) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 2.3, 0.9),
    new THREE.MeshStandardMaterial({ map: textures.circuitMetalMap, roughness: 0.38, metalness: 0.72 }),
  );
  body.position.y = 1.15;
  body.castShadow = true;
  g.add(body);
  const scr = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 0.72),
    new THREE.MeshBasicMaterial({ color: screenColor }),
  );
  scr.position.set(0, 1.52, 0.46);
  g.add(scr);
  parent.add(g);
}

export function addFloorConduit(
  parent: THREE.Group,
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  colorHex = 0x4fc3f7,
) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, len, 8),
    new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.45,
      roughness: 0.28,
      metalness: 0.65,
    }),
  );
  mesh.position.set((x1 + x2) / 2, 0.12, (z1 + z2) / 2);
  mesh.rotation.z = Math.PI / 2;
  mesh.rotation.y = -Math.atan2(dz, dx);
  parent.add(mesh);
}

export function addAmbientDust(
  parent: THREE.Group,
  count: number,
  colorHex = 0xa8e8ff,
  spread = 22,
  height = 9,
): THREE.Points {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * spread;
    positions[i * 3 + 1] = 0.5 + Math.random() * height;
    positions[i * 3 + 2] = (Math.random() - 0.5) * spread - 2;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: colorHex,
    size: 0.18,
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
  });
  const pts = new THREE.Points(geo, mat);
  parent.add(pts);
  return pts;
}

export function addSoftCloud(parent: THREE.Group, x: number, y: number, z: number, scale = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(scale);
  const mat = new THREE.MeshBasicMaterial({ color: 0xf4f8fc, transparent: true, opacity: 0.85 });
  [
    [0, 0, 0, 2.2],
    [2.1, -0.3, 0.2, 1.7],
    [-2.0, -0.25, -0.1, 1.65],
    [0.9, 0.85, -0.2, 1.4],
  ].forEach(([cx, cy, cz, r]) => {
    const p = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mat);
    p.position.set(cx, cy, cz);
    p.scale.set(1.25, 0.72, 0.85);
    g.add(p);
  });
  parent.add(g);
}

/**
 * Unmistakable industrial throw-lever assembly: bolted cast-iron housing,
 * slotted OFF/PULL/ON quadrant gauge, ribbed chrome arm, knurled T-handle grip,
 * and live red->amber->green beacon lamp.
 */
export function createDetailedLever(
  parent: THREE.Group,
  textures: TextureBundle,
  x: number,
  z: number,
  options: { accentHex?: number; rotY?: number; scale?: number } = {},
) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = options.rotY ?? 0;
  g.scale.setScalar(options.scale ?? 1);

  const housingMat = new THREE.MeshStandardMaterial({
    map: textures.brushedMetalTex,
    roughness: 0.42,
    metalness: 0.72,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    map: textures.hazardMap,
    roughness: 0.6,
    metalness: 0.15,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe6eff6,
    roughness: 0.18,
    metalness: 0.92,
  });
  const gripHex = options.accentHex ?? 0xff5252;
  const gripMat = new THREE.MeshStandardMaterial({
    color: gripHex,
    emissive: gripHex,
    emissiveIntensity: 0.35,
    roughness: 0.35,
    metalness: 0.15,
  });

  // Heavy bolted floor plinth
  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.24, 1.35), trimMat);
  basePlate.position.y = 0.12;
  basePlate.castShadow = true;
  basePlate.receiveShadow = true;
  g.add(basePlate);

  // Main brushed steel control box
  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.75, 0.96), housingMat);
  cabinet.position.y = 1.1;
  cabinet.castShadow = true;
  cabinet.receiveShadow = true;
  g.add(cabinet);

  // Slotted quadrant dial panel on the front face showing OFF -> PULL -> ON
  const gauge = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.95),
    new THREE.MeshBasicMaterial({ map: textures.leverGaugeTex }),
  );
  gauge.position.set(0, 1.24, 0.49);
  g.add(gauge);

  // Slotted metal arch track above cabinet
  const archLeft = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.35, 0.78), housingMat);
  archLeft.position.set(-0.22, 2.08, 0);
  g.add(archLeft);
  const archRight = archLeft.clone();
  archRight.position.x = 0.22;
  g.add(archRight);

  // Status beacon bulb mounted on the side bracket
  const lampMat = new THREE.MeshStandardMaterial({
    color: 0xff5252,
    emissive: 0xff1744,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.55, 8), chromeMat);
  lampPole.position.set(0.55, 2.18, 0);
  g.add(lampPole);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), lampMat);
  lamp.position.set(0.55, 2.52, 0);
  g.add(lamp);

  // Pivoting lever shaft + big knurled T-handle grip!
  const pivot = new THREE.Group();
  pivot.position.set(0, 1.98, 0);
  pivot.rotation.z = 0.52; // tilted left = OFF position

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.55, 12), chromeMat);
  shaft.position.y = 0.78;
  shaft.castShadow = true;
  pivot.add(shaft);

  // Knurled grip collar
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.22, 12), housingMat);
  collar.position.y = 0.18;
  pivot.add(collar);

  // Oversized cross T-bar grip + twin end balls for crisp silhouette
  const tBar = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.96, 12), gripMat);
  tBar.rotation.x = Math.PI / 2;
  tBar.position.y = 1.56;
  tBar.castShadow = true;
  pivot.add(tBar);
  [-0.48, 0.48].forEach((tz) => {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), gripMat);
    cap.position.set(0, 1.56, tz);
    pivot.add(cap);
  });

  g.add(pivot);
  parent.add(g);

  const update = (dt: number, pulled: boolean, ready: boolean, elapsed: number) => {
    const targetRot = pulled ? -0.58 : 0.52;
    pivot.rotation.z = THREE.MathUtils.damp(pivot.rotation.z, targetRot, 7, dt);
    if (pulled) {
      lampMat.color.setHex(0x69f0ae);
      lampMat.emissive.setHex(0x00e676);
      lampMat.emissiveIntensity = 1.1;
      gripMat.color.setHex(0x69f0ae);
      gripMat.emissive.setHex(0x00e676);
      gripMat.emissiveIntensity = 0.45;
    } else if (ready) {
      lampMat.color.setHex(0xffd54f);
      lampMat.emissive.setHex(0xffa726);
      lampMat.emissiveIntensity = 1.1 + Math.sin(elapsed * 6) * 0.45;
      gripMat.color.setHex(gripHex);
      gripMat.emissive.setHex(gripHex);
      gripMat.emissiveIntensity = 0.55 + Math.sin(elapsed * 5) * 0.25;
    } else {
      lampMat.color.setHex(0xff5252);
      lampMat.emissive.setHex(0xd50000);
      lampMat.emissiveIntensity = 0.55;
      gripMat.color.setHex(gripHex);
      gripMat.emissiveIntensity = 0.2;
    }
  };

  return { group: g, pivot, update };
}

/**
 * Unmistakable heavy sliding blast/vault door: recessed steel frame, hazard
 * threshold, twin paneled doors with hydraulic hinges, central spin wheel, and
 * overhead LOCKED / OPEN indicator light bar.
 */
export function createDetailedVaultDoor(
  parent: THREE.Group,
  textures: TextureBundle,
  x: number,
  z: number,
  width = 5.6,
  height = 4.8,
  tintHex = 0x4ecdc4,
) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const frameMat = new THREE.MeshStandardMaterial({
    map: textures.brushedMetalTex,
    color: 0x3b4856,
    roughness: 0.42,
    metalness: 0.78,
  });
  const leafMat = new THREE.MeshStandardMaterial({
    map: textures.brushedMetalTex,
    color: tintHex,
    roughness: 0.36,
    metalness: 0.58,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd9a85d,
    roughness: 0.28,
    metalness: 0.86,
  });
  const hazardMat = new THREE.MeshStandardMaterial({
    map: textures.hazardMap,
    roughness: 0.65,
  });

  // Outer structural frame pillars + top header beam
  const pillarW = 0.55;
  [-1, 1].forEach((side) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(pillarW, height + 0.5, 0.95), frameMat);
    p.position.set(side * (width / 2 + pillarW / 2), (height + 0.5) / 2, 0);
    p.castShadow = true;
    g.add(p);
    // Hydraulic hinge cylinders
    [1.1, height - 1.1].forEach((hy) => {
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.65, 10), brassMat);
      h.position.set(side * (width / 2 + 0.08), hy, 0.38);
      g.add(h);
    });
  });

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(width + pillarW * 2 + 0.4, 0.72, 1.08), frameMat);
  lintel.position.set(0, height + 0.36, 0.04);
  lintel.castShadow = true;
  g.add(lintel);

  const threshold = new THREE.Mesh(new THREE.BoxGeometry(width + 1.2, 0.22, 1.35), hazardMat);
  threshold.position.set(0, 0.11, 0.22);
  threshold.receiveShadow = true;
  g.add(threshold);

  // Overhead status light bar (RED = locked, GREEN = open!)
  const statusMat = new THREE.MeshStandardMaterial({
    color: 0xff5252,
    emissive: 0xff1744,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  const statusBar = new THREE.Mesh(new THREE.BoxGeometry(width * 0.62, 0.22, 0.26), statusMat);
  statusBar.position.set(0, height + 0.42, 0.58);
  g.add(statusBar);

  // Twin beveled sliding leaves
  const leafW = width / 2;
  const makeLeaf = (side: -1 | 1) => {
    const leaf = new THREE.Group();
    leaf.position.set(side * (leafW / 2), height / 2, 0.06);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(leafW - 0.08, height - 0.12, 0.38), leafMat);
    slab.castShadow = true;
    slab.receiveShadow = true;
    leaf.add(slab);
    // Recessed reinforcement bar across center
    const bar = new THREE.Mesh(new THREE.BoxGeometry(leafW - 0.35, 0.34, 0.46), frameMat);
    bar.position.y = 0.05;
    leaf.add(bar);
    // Viewport porthole glass slit
    const slit = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 0.48, 16),
      new THREE.MeshStandardMaterial({ color: 0x0f2536, emissive: 0x4fc3f7, emissiveIntensity: 0.35, roughness: 0.12 }),
    );
    slit.rotation.x = Math.PI / 2;
    slit.position.set(side * -0.18, 0.95, 0.02);
    leaf.add(slit);
    // Heavy brass spin-wheel bulkhead lock handle on each leaf
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.07, 8, 18), brassMat);
    wheel.position.set(side * -0.58, 0.05, 0.28);
    leaf.add(wheel);
    for (let s = 0; s < 3; s++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.07, 0.07), brassMat);
      spoke.position.copy(wheel.position);
      spoke.rotation.z = (s * Math.PI) / 3;
      leaf.add(spoke);
    }
    return leaf;
  };

  const leftLeaf = makeLeaf(-1);
  const rightLeaf = makeLeaf(1);
  g.add(leftLeaf);
  g.add(rightLeaf);
  parent.add(g);

  const update = (dt: number, open: boolean, elapsed: number) => {
    const shift = open ? leafW * 0.88 : 0;
    leftLeaf.position.x = THREE.MathUtils.damp(leftLeaf.position.x, -leafW / 2 - shift, 4.5, dt);
    rightLeaf.position.x = THREE.MathUtils.damp(rightLeaf.position.x, leafW / 2 + shift, 4.5, dt);
    if (open) {
      statusMat.color.setHex(0x69f0ae);
      statusMat.emissive.setHex(0x00e676);
      statusMat.emissiveIntensity = 1.0 + Math.sin(elapsed * 3.5) * 0.2;
    } else {
      statusMat.color.setHex(0xff5252);
      statusMat.emissive.setHex(0xd50000);
      statusMat.emissiveIntensity = 0.75 + Math.sin(elapsed * 5) * 0.2;
    }
  };

  return { group: g, leftLeaf, rightLeaf, update };
}

/**
 * Containment pedestal with visual CHARGE / LOCK reaction:
 * - While locked (uncharged): dim amber-red cage ring hugs closely.
 * - Once charged / unlocked: rings expand, glow bright, spin dynamically, and shimmer!
 */
export function createPickupPedestal(
  parent: THREE.Group,
  textures: TextureBundle,
  x: number,
  z: number,
  colorHex: number,
  height = 1.25,
) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const baseMat = new THREE.MeshStandardMaterial({
    map: textures.circuitMetalMap,
    roughness: 0.36,
    metalness: 0.78,
  });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.22, height, 16), baseMat);
  base.position.y = height / 2;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const collarMat = new THREE.MeshStandardMaterial({
    color: 0xff7043,
    emissive: 0xff5252,
    emissiveIntensity: 0.55,
    roughness: 0.25,
  });
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.1, 10, 24), collarMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = height + 0.02;
  g.add(collar);

  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xff7043,
    wireframe: true,
    transparent: true,
    opacity: 0.52,
  });
  const lockCage = new THREE.Mesh(new THREE.OctahedronGeometry(1.18, 0), ringMat);
  lockCage.position.y = height + 1.05;
  g.add(lockCage);

  const haloMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
  });
  const halo = new THREE.Mesh(new THREE.TorusGeometry(1.28, 0.08, 8, 28), haloMat);
  halo.rotation.x = Math.PI / 2;
  halo.position.y = height + 0.4;
  g.add(halo);

  parent.add(g);

  const update = (ready: boolean, collected: boolean, elapsed: number) => {
    g.visible = true;
    lockCage.visible = !collected;
    halo.visible = !collected;
    if (collected) {
      collarMat.color.setHex(0x69f0ae);
      collarMat.emissive.setHex(0x00e676);
      collarMat.emissiveIntensity = 0.4;
      return;
    }
    if (ready) {
      collarMat.color.setHex(colorHex);
      collarMat.emissive.setHex(colorHex);
      collarMat.emissiveIntensity = 1.2 + Math.sin(elapsed * 5) * 0.35;
      ringMat.color.setHex(colorHex);
      ringMat.opacity = 0.18;
      lockCage.scale.setScalar(1.38 + Math.sin(elapsed * 4) * 0.08);
      lockCage.rotation.y = elapsed * 2.2;
      lockCage.rotation.x = elapsed * 1.1;
      haloMat.opacity = 0.72 + Math.sin(elapsed * 5) * 0.2;
      halo.position.y = height + 0.45 + Math.sin(elapsed * 3.5) * 0.28;
      halo.scale.setScalar(1.05 + Math.sin(elapsed * 4) * 0.08);
    } else {
      collarMat.color.setHex(0xff7043);
      collarMat.emissive.setHex(0xd84315);
      collarMat.emissiveIntensity = 0.45;
      ringMat.color.setHex(0xff7043);
      ringMat.opacity = 0.62;
      lockCage.scale.setScalar(0.96);
      lockCage.rotation.y = elapsed * 0.35;
      haloMat.opacity = 0;
    }
  };

  return { group: g, update };
}

/**
 * Cute "Kids Sequel to Event Horizon" Portal of Fire — spinning stylized magma
 * rings, warm golden-orange flame iris, and cheerful bouncing ember sparks.
 */
export function createCuteFirePortal(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  scale = 1,
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(scale);

  const ringMatA = new THREE.MeshStandardMaterial({
    color: 0xff7043,
    emissive: 0xff5722,
    emissiveIntensity: 1.0,
    metalness: 0.55,
    roughness: 0.25,
  });
  const ringMatB = new THREE.MeshStandardMaterial({
    color: 0xffd54f,
    emissive: 0xffab00,
    emissiveIntensity: 1.15,
    metalness: 0.4,
    roughness: 0.2,
  });
  const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.22, 12, 36), ringMatA);
  const ringMid = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.14, 10, 32), ringMatB);
  g.add(ringOuter, ringMid);

  const vortexDisk = new THREE.Mesh(
    new THREE.CircleGeometry(2.05, 32),
    new THREE.MeshBasicMaterial({
      color: 0xff9100,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    }),
  );
  g.add(vortexDisk);

  // Cute friendly cartoon eyes & smile glowing in the fire center!
  [-0.45, 0.45].forEach((ex) => {
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0x3e1208 }),
    );
    eye.position.set(ex, 0.25, 0.12);
    g.add(eye);
  });
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.06, 8, 16, Math.PI),
    new THREE.MeshBasicMaterial({ color: 0x3e1208 }),
  );
  smile.position.set(0, -0.08, 0.12);
  smile.rotation.z = Math.PI;
  g.add(smile);

  const embers: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const e = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.18, 0),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xffe082 : 0xff6e40 }),
    );
    const a = (i / 8) * Math.PI * 2;
    e.position.set(Math.cos(a) * 2.55, Math.sin(a) * 2.55, 0.18);
    g.add(e);
    embers.push(e);
  }

  parent.add(g);

  const update = (dt: number, active: boolean, elapsed: number) => {
    g.visible = active;
    if (!active) return;
    ringOuter.rotation.z += dt * 1.4;
    ringMid.rotation.z -= dt * 2.2;
    vortexDisk.scale.setScalar(0.96 + Math.sin(elapsed * 5) * 0.05);
    embers.forEach((em, idx) => {
      const a = elapsed * 2.1 + (idx / embers.length) * Math.PI * 2;
      em.position.set(Math.cos(a) * (2.5 + Math.sin(elapsed * 3 + idx) * 0.2), Math.sin(a) * 2.5, 0.22);
      em.rotation.z += dt * 3;
    });
  };

  return { group: g, update };
}

/**
 * Reusable 3D paved/stone/energy road strip between world (x1,z1) and (x2,z2)
 * with subtle kerbs and optional center dashes so straight paths, T-junctions,
 * and crossroads connect clearly to surrounding scenery.
 */
export function addRoadStrip(
  parent: THREE.Group,
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  options: {
    width?: number;
    colorHex?: number;
    kerbHex?: number;
    stripeHex?: number;
    map?: THREE.Texture;
    y?: number;
  } = {},
) {
  const width = options.width ?? 4.8;
  const y = options.y ?? 0.03;
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  if (len < 0.05) return;

  const g = new THREE.Group();
  g.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
  g.rotation.y = Math.atan2(dx, dz);

  const surfaceMat = new THREE.MeshStandardMaterial({
    map: options.map ?? null,
    color: options.colorHex ?? 0x3f4752,
    roughness: 0.88,
    metalness: 0.06,
  });
  const slab = new THREE.Mesh(new THREE.PlaneGeometry(width, len), surfaceMat);
  slab.rotation.x = -Math.PI / 2;
  slab.receiveShadow = true;
  g.add(slab);

  if (options.kerbHex !== undefined) {
    const kerbMat = new THREE.MeshStandardMaterial({ color: options.kerbHex, roughness: 0.72 });
    [-width / 2 - 0.16, width / 2 + 0.16].forEach((kx) => {
      const k = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, len), kerbMat);
      k.position.set(kx, 0.04, 0);
      g.add(k);
    });
  }

  if (options.stripeHex !== undefined) {
    const dashMat = new THREE.MeshBasicMaterial({ color: options.stripeHex });
    const count = Math.max(2, Math.floor(len / 3.4));
    for (let i = 0; i < count; i++) {
      const dzPos = -len / 2 + (i + 0.5) * (len / count);
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 1.5), dashMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(0, 0.015, dzPos);
      g.add(dash);
    }
  }

  parent.add(g);
  return g;
}

/**
 * Animated Sparkly Starlight Path (used in Dimension 4's 5-way Fair Crossroads
 * and outside DIM4_EXTERIOR so players see the shimmering trail back to the Tardigrade Lab).
 */
export function createSparklyPath(
  parent: THREE.Group,
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  width = 4.2,
) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.max(1, Math.hypot(dx, dz));
  const g = new THREE.Group();
  g.position.set((x1 + x2) / 2, 0.045, (z1 + z2) / 2);
  g.rotation.y = Math.atan2(dx, dz);

  const ribbon = new THREE.Mesh(
    new THREE.PlaneGeometry(width, len),
    new THREE.MeshStandardMaterial({
      color: 0xffe0b2,
      emissive: 0xffb74d,
      emissiveIntensity: 0.42,
      roughness: 0.28,
      metalness: 0.25,
    }),
  );
  ribbon.rotation.x = -Math.PI / 2;
  g.add(ribbon);

  const glowEdgeMat = new THREE.MeshBasicMaterial({ color: 0x80f0ff, transparent: true, opacity: 0.75 });
  [-width / 2, width / 2].forEach((ex) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, len), glowEdgeMat);
    rail.position.set(ex, 0.04, 0);
    g.add(rail);
  });

  // Animated floating sparkle diamonds & fairy orbs along the edges and center
  const sparkles: { mesh: THREE.Mesh; baseX: number; baseZ: number; phase: number }[] = [];
  const colors = [0xffd54f, 0x80f0ff, 0xff80ab, 0xb9f6ca];
  const stepCount = Math.max(8, Math.floor(len * 1.1));
  for (let i = 0; i < stepCount; i++) {
    const frac = (i + 0.5) / stepCount - 0.5;
    const bz = frac * len;
    const side = i % 3 === 0 ? 0 : i % 2 === 0 ? width * 0.46 : -width * 0.46;
    const mesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(i % 3 === 0 ? 0.2 : 0.26, 0),
      new THREE.MeshBasicMaterial({ color: colors[i % colors.length] }),
    );
    mesh.position.set(side, 0.5 + (i % 3) * 0.25, bz);
    g.add(mesh);
    sparkles.push({ mesh, baseX: side, baseZ: bz, phase: i * 0.75 });
  }

  parent.add(g);

  const update = (dt: number, elapsed: number) => {
    glowEdgeMat.opacity = 0.6 + Math.sin(elapsed * 3.5) * 0.22;
    sparkles.forEach((s) => {
      s.mesh.rotation.y += dt * 2.4;
      s.mesh.position.y = 0.48 + Math.sin(elapsed * 3.2 + s.phase) * 0.28;
      s.mesh.position.x = s.baseX + Math.cos(elapsed * 2.0 + s.phase) * 0.12;
      const sc = 0.78 + Math.sin(elapsed * 4.5 + s.phase) * 0.3;
      s.mesh.scale.setScalar(sc);
    });
  };

  return { group: g, update };
}

/**
 * Curved / wide panoramic HD backdrop mural positioned gracefully behind outdoor roads and hills.
 */
export function addPanoramicBackdrop(
  parent: THREE.Group,
  textures: TextureBundle,
  artPath: string,
  options: { width?: number; height?: number; y?: number; z?: number; opacity?: number } = {},
) {
  const tex = textures.loadArtTexture(artPath);
  const w = options.width ?? 116;
  const h = options.height ?? 44;
  const y = options.y ?? 16.5;
  const z = options.z ?? -48;
  // Slightly curved cylindrical arc so the panorama wraps naturally around peripheral edges!
  const geo = new THREE.CylinderGeometry(72, 72, h, 32, 1, true, Math.PI * 0.72, Math.PI * 0.56);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    side: THREE.BackSide,
    transparent: options.opacity !== undefined && options.opacity < 1,
    opacity: options.opacity ?? 1,
    fog: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0, y, z + 52);
  mesh.scale.set(w / 82, 1, 0.85);
  parent.add(mesh);
  return mesh;
}

/**
 * Multi-band colorful road highway with bright rainbow/neon border rails, painted asphalt bed,
 * and glowing dashed centerline so every road between activities feels playful and alive.
 */
export function addColorfulRoadRibbon(
  parent: THREE.Group,
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  options: {
    width?: number;
    roadHex?: number;
    leftBandHex?: number;
    rightBandHex?: number;
    stripeHex?: number;
    glowHex?: number;
    map?: THREE.Texture;
    y?: number;
  } = {},
) {
  const width = options.width ?? 5.6;
  const y = options.y ?? 0.035;
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  if (len < 0.05) return;

  const g = new THREE.Group();
  g.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
  g.rotation.y = Math.atan2(dx, dz);

  // Main textured surface
  const mainMat = new THREE.MeshStandardMaterial({
    map: options.map ?? null,
    color: options.roadHex ?? 0x354354,
    roughness: 0.72,
    metalness: 0.14,
  });
  const main = new THREE.Mesh(new THREE.PlaneGeometry(width, len), mainMat);
  main.rotation.x = -Math.PI / 2;
  main.receiveShadow = true;
  g.add(main);

  // Colorful shoulder racing ribbons + raised neon curb bumpers
  const leftBand = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, len),
    new THREE.MeshBasicMaterial({ color: options.leftBandHex ?? 0x00e5ff }),
  );
  leftBand.rotation.x = -Math.PI / 2;
  leftBand.position.set(-width / 2 + 0.34, 0.01, 0);
  g.add(leftBand);

  const rightBand = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, len),
    new THREE.MeshBasicMaterial({ color: options.rightBandHex ?? 0xff80ab }),
  );
  rightBand.rotation.x = -Math.PI / 2;
  rightBand.position.set(width / 2 - 0.34, 0.01, 0);
  g.add(rightBand);

  const railMat = new THREE.MeshStandardMaterial({
    color: options.glowHex ?? 0xffd54f,
    emissive: options.glowHex ?? 0xffd54f,
    emissiveIntensity: 0.45,
    roughness: 0.35,
  });
  [-width / 2 - 0.15, width / 2 + 0.15].forEach((kx) => {
    const kerb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, len), railMat);
    kerb.position.set(kx, 0.05, 0);
    g.add(kerb);
  });

  // Glowing dashed center markers + alternating roadside studs
  const dashMat = new THREE.MeshBasicMaterial({ color: options.stripeHex ?? 0xffe082 });
  const count = Math.max(3, Math.floor(len / 3.0));
  for (let i = 0; i < count; i++) {
    const bz = -len / 2 + (i + 0.5) * (len / count);
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 1.5), dashMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(0, 0.016, bz);
    g.add(dash);
  }

  parent.add(g);
  return g;
}

/**
 * Cheerful roadside brass/chrome automaton engineer (Dim 1 Prof. Volt / Dim 2 Bamm-Bot).
 */
export function createRoadsideAutomaton(
  bodyHex = 0x4fc3f7,
  trimHex = 0xffd54f,
  flagHex = 0xff7043,
) {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: bodyHex, metalness: 0.72, roughness: 0.25 });
  const trimMat = new THREE.MeshStandardMaterial({
    color: trimHex,
    emissive: trimHex,
    emissiveIntensity: 0.35,
    metalness: 0.8,
    roughness: 0.22,
  });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.68, 0.36, 12), trimMat);
  base.position.y = 0.18;
  g.add(base);
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 1.15, 10), bodyMat);
  torso.position.y = 0.92;
  torso.castShadow = true;
  g.add(torso);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.58, 0.62), trimMat);
  head.position.y = 1.84;
  head.castShadow = true;
  g.add(head);
  [-0.18, 0.18].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    eye.position.set(ex, 1.88, 0.32);
    g.add(eye);
  });
  const armGroup = new THREE.Group();
  armGroup.position.set(0.56, 1.38, 0);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.85, 8), trimMat);
  arm.position.y = 0.38;
  armGroup.add(arm);
  const flag = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.24, 0),
    new THREE.MeshBasicMaterial({ color: flagHex }),
  );
  flag.position.y = 0.86;
  armGroup.add(flag);
  g.add(armGroup);

  const update = (elapsed: number, active: boolean) => {
    armGroup.rotation.z = -0.35 + Math.sin(elapsed * (active ? 5.5 : 2.6)) * 0.4;
    head.rotation.y = Math.sin(elapsed * 1.4) * 0.2;
  };
  return { group: g, update };
}

/**
 * Adorable goggle-wearing Cartoon Fire Imp ("Emberling") for Dimension 5's Cozy Inferno T-Road!
 */
export function createCuteFireImp() {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xff7043,
    emissive: 0xff5722,
    emissiveIntensity: 0.45,
    roughness: 0.32,
  });
  const hornMat = new THREE.MeshStandardMaterial({ color: 0xffe082, roughness: 0.3 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.68, 16, 14), bodyMat);
  body.scale.set(1.0, 1.18, 0.92);
  body.position.y = 0.86;
  body.castShadow = true;
  g.add(body);
  [-0.28, 0.28].forEach((hx) => {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.45, 8), hornMat);
    horn.position.set(hx, 1.72, 0.04);
    horn.rotation.z = -hx * 0.7;
    g.add(horn);
    const goggle = new THREE.Mesh(
      new THREE.TorusGeometry(0.16, 0.045, 8, 14),
      new THREE.MeshStandardMaterial({ color: 0x80f0ff, emissive: 0x00e5ff, emissiveIntensity: 0.65 }),
    );
    goggle.position.set(hx * 0.75, 1.12, 0.56);
    g.add(goggle);
  });
  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 8), hornMat);
  staff.position.set(0.75, 0.95, 0.2);
  g.add(staff);
  const marshmallow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.24, 10),
    new THREE.MeshBasicMaterial({ color: 0xfff8e1 }),
  );
  marshmallow.position.set(0.75, 1.72, 0.2);
  g.add(marshmallow);

  const update = (elapsed: number, active: boolean) => {
    g.position.y = Math.abs(Math.sin(elapsed * (active ? 5.2 : 2.8))) * 0.22;
    staff.rotation.z = Math.sin(elapsed * 3.0) * 0.18;
  };
  return { group: g, update };
}

/**
 * Geometric Origami / Clockwork Owl guide (used for Dim 4 Origami Archimedes & Dim 6 Chronos Owl).
 */
export function createClockworkOwl(bodyHex = 0xffd54f, eyeHex = 0x80f0ff) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: bodyHex,
    emissive: bodyHex,
    emissiveIntensity: 0.22,
    metalness: 0.52,
    roughness: 0.35,
    flatShading: true,
  });
  const torso = new THREE.Mesh(new THREE.OctahedronGeometry(0.78, 0), mat);
  torso.scale.set(0.9, 1.25, 0.85);
  torso.position.y = 1.1;
  g.add(torso);
  const head = new THREE.Mesh(new THREE.OctahedronGeometry(0.46, 0), mat);
  head.position.y = 2.05;
  g.add(head);
  [-0.18, 0.18].forEach((ex) => {
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 10, 10),
      new THREE.MeshBasicMaterial({ color: eyeHex }),
    );
    eye.position.set(ex, 2.08, 0.38);
    g.add(eye);
  });
  const wingMat = new THREE.MeshStandardMaterial({ color: eyeHex, metalness: 0.65, roughness: 0.25 });
  const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.16, 0.52), wingMat);
  wingL.position.set(-0.78, 1.22, 0);
  const wingR = wingL.clone();
  wingR.position.x = 0.78;
  g.add(wingL, wingR);

  const update = (elapsed: number, active: boolean) => {
    const flap = Math.sin(elapsed * (active ? 6.5 : 3.2)) * 0.38;
    wingL.rotation.z = flap;
    wingR.rotation.z = -flap;
    head.rotation.y = Math.sin(elapsed * 1.8) * 0.25;
  };
  return { group: g, update };
}

/**
 * Floating illustrated theoretical-part sprite billboard with subtle halo ring.
 * Uses AdditiveBlending against dark-background generated artwork so sprites glow
 * cleanly right inside 3D scenes without box seams.
 */
export function createTheoreticalSprite(
  parent: THREE.Group,
  textures: TextureBundle,
  url: string,
  x: number,
  y: number,
  z: number,
  scale = 1.85,
  haloHex = 0x80f0ff,
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);

  const tex = textures.loadArtTexture(url);
  const spriteMat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    opacity: 0.96,
  });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(scale, scale, 1);
  g.add(sprite);

  // Soft backing glow plate for crisp readability against bright daylight scenes
  const haloMat = new THREE.MeshBasicMaterial({
    color: haloHex,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
  });
  const halo = new THREE.Mesh(new THREE.RingGeometry(scale * 0.42, scale * 0.54, 28), haloMat);
  g.add(halo);

  parent.add(g);

  const baseY = y;
  const update = (elapsed: number, active = true, pulseSpeed = 2.6) => {
    g.position.y = baseY + Math.sin(elapsed * pulseSpeed + x * 0.5) * (active ? 0.16 : 0.05);
    const s = scale * (active ? 1 + Math.sin(elapsed * 3.4) * 0.05 : 0.86);
    sprite.scale.set(s, s, 1);
    spriteMat.opacity = active ? 0.98 : 0.62;
    haloMat.opacity = active ? 0.28 + Math.sin(elapsed * 4) * 0.12 : 0.1;
    halo.rotation.z = elapsed * (active ? 1.1 : 0.35);
  };
  return { group: g, sprite, update };
}

