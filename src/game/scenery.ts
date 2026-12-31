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
