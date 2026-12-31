import * as THREE from 'three';
import type { TextureBundle } from './textures';

export interface SparkyRig {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  wheels: THREE.Object3D[];
  headlightMats: THREE.MeshStandardMaterial[];
  shadowPlane: THREE.Mesh;
  exhaustOrigin: THREE.Vector3;
}

/**
 * Multi-part procedural 3D model of Sparky (Putt-Putt style friendly coral coupe).
 * Grounded flush at y = 0, facing +Z by default (rotates smoothly along drive paths).
 */
export function createSparkyModel(textures: TextureBundle): SparkyRig {
  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: 0xff6e40,
    roughness: 0.24,
    metalness: 0.14,
    clearcoat: 0.85,
    clearcoatRoughness: 0.16,
  });

  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0xd84315,
    roughness: 0.42,
    metalness: 0.18,
  });

  const creamMat = new THREE.MeshStandardMaterial({
    color: 0xfff3dc,
    roughness: 0.35,
    metalness: 0.08,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xd8e0e6,
    roughness: 0.18,
    metalness: 0.92,
  });

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x22262c,
    roughness: 0.88,
    metalness: 0.05,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a456,
    roughness: 0.3,
    metalness: 0.86,
  });

  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xd32f2f,
    emissive: 0x6e0000,
    emissiveIntensity: 0.6,
    roughness: 0.28,
    metalness: 0.1,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x9ad7f5,
    roughness: 0.12,
    metalness: 0.1,
    clearcoat: 0.9,
  });

  const eyeGlassMat = new THREE.MeshStandardMaterial({
    map: textures.windshieldEyesTex,
    roughness: 0.16,
    metalness: 0.06,
  });

  // Lower sculpted chassis via beveled ExtrudeGeometry (side profile extruded along X)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-1.35, 0.32);
  hullShape.lineTo(1.32, 0.32);
  hullShape.quadraticCurveTo(1.5, 0.34, 1.5, 0.56);
  hullShape.quadraticCurveTo(1.48, 0.92, 1.15, 0.98);
  hullShape.lineTo(0.66, 1.04);
  hullShape.quadraticCurveTo(0.55, 1.62, 0.16, 1.72);
  hullShape.lineTo(-0.76, 1.72);
  hullShape.quadraticCurveTo(-1.14, 1.64, -1.26, 1.06);
  hullShape.quadraticCurveTo(-1.46, 0.98, -1.48, 0.58);
  hullShape.quadraticCurveTo(-1.48, 0.34, -1.35, 0.32);

  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 1.54,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.1,
    bevelThickness: 0.1,
  });
  hullGeo.center();
  // Extrude is in XY with depth along Z -> rotate so car faces +Z
  hullGeo.rotateY(-Math.PI / 2);

  const hull = new THREE.Mesh(hullGeo, paintMat);
  hull.position.y = 1.02;
  hull.castShadow = true;
  hull.receiveShadow = true;
  bodyGroup.add(hull);

  // Cream racing stripe band wrapping the lower flanks
  const stripeGeo = new THREE.BoxGeometry(1.76, 0.15, 2.55);
  const stripe = new THREE.Mesh(stripeGeo, creamMat);
  stripe.position.set(0, 0.74, -0.02);
  bodyGroup.add(stripe);

  // Rounded front hood crown
  const hoodCrown = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.16, 0.92), darkTrimMat);
  hoodCrown.position.set(0, 1.06, 0.88);
  hoodCrown.castShadow = true;
  bodyGroup.add(hoodCrown);

  // Cute Windshield with painted friendly eyes facing +Z
  const windshield = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.54), eyeGlassMat);
  windshield.position.set(0, 1.38, 0.55);
  windshield.rotation.x = -0.34;
  bodyGroup.add(windshield);

  // Rear window facing -Z (so when Sparky drives away in 2.5D toward the tardigrade, rear reads clearly!)
  const rearWin = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 0.44), glassMat);
  rearWin.position.set(0, 1.38, -1.07);
  rearWin.rotation.y = Math.PI;
  rearWin.rotation.x = -0.36;
  bodyGroup.add(rearWin);

  // Chrome roof luggage/antenna accent & cheerful yellow roof beacon
  const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.08, 0.96), creamMat);
  roofTrim.position.set(0, 1.76, -0.26);
  bodyGroup.add(roofTrim);

  const antennaStem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.52, 8), chromeMat);
  antennaStem.position.set(0.55, 1.98, -0.58);
  antennaStem.rotation.z = -0.14;
  bodyGroup.add(antennaStem);

  const antennaBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xffd54f, emissive: 0xffa726, emissiveIntensity: 0.35, roughness: 0.3 }),
  );
  antennaBall.position.set(0.59, 2.24, -0.58);
  bodyGroup.add(antennaBall);

  // Chrome front & rear bumpers
  const frontBumper = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 1.56, 6, 12), chromeMat);
  frontBumper.rotation.z = Math.PI / 2;
  frontBumper.position.set(0, 0.44, 1.56);
  frontBumper.castShadow = true;
  bodyGroup.add(frontBumper);

  const rearBumper = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 1.56, 6, 12), chromeMat);
  rearBumper.rotation.z = Math.PI / 2;
  rearBumper.position.set(0, 0.44, -1.56);
  rearBumper.castShadow = true;
  bodyGroup.add(rearBumper);

  // Friendly smiling grille arc on front
  const smileGeo = new THREE.TorusGeometry(0.32, 0.045, 8, 18, Math.PI);
  const smile = new THREE.Mesh(smileGeo, chromeMat);
  smile.position.set(0, 0.72, 1.54);
  smile.rotation.z = Math.PI;
  bodyGroup.add(smile);

  // Rear license plate "SPARKY"
  const plateMat = new THREE.MeshStandardMaterial({ color: 0xffd54f, roughness: 0.42, metalness: 0.25 });
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.05), plateMat);
  plate.position.set(0, 0.66, -1.54);
  bodyGroup.add(plate);

  // Rear taillights (super readable when driving away into the building!)
  [-0.58, 0.58].forEach((tx) => {
    const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.12, 14), chromeMat);
    bezel.rotation.x = Math.PI / 2;
    bezel.position.set(tx, 0.74, -1.49);
    bodyGroup.add(bezel);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.14, 14), taillightMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(tx, 0.74, -1.51);
    bodyGroup.add(lens);
  });

  // Round headlights (flash brightly on honk!)
  const headlightMats: THREE.MeshStandardMaterial[] = [];
  [-0.56, 0.56].forEach((hx) => {
    const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.22, 0.22, 16), chromeMat);
    housing.rotation.x = Math.PI / 2;
    housing.position.set(hx, 0.86, 1.44);
    bodyGroup.add(housing);

    const hMat = new THREE.MeshStandardMaterial({
      color: 0xfff3b0,
      emissive: 0xffc107,
      emissiveIntensity: 0.55,
      roughness: 0.18,
      metalness: 0.1,
    });
    headlightMats.push(hMat);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 16), hMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(hx, 0.86, 1.54);
    bodyGroup.add(lens);
  });

  // Side fenders / mirrors
  [-0.92, 0.92].forEach((mx) => {
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.18, 6), chromeMat);
    stalk.rotation.z = Math.PI / 2;
    stalk.position.set(mx, 1.24, 0.42);
    bodyGroup.add(stalk);
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.08), chromeMat);
    mirror.position.set(mx + Math.sign(mx) * 0.08, 1.27, 0.42);
    bodyGroup.add(mirror);
  });

  // Rear brass exhaust tailpipe
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.36, 12), brassMat);
  exhaust.rotation.x = Math.PI / 2;
  exhaust.position.set(-0.46, 0.34, -1.66);
  bodyGroup.add(exhaust);

  // 4 chunky cartoon wheels with chrome hubcaps (grounded so bottom sits at y = 0)
  const wheels: THREE.Object3D[] = [];
  const wheelCoords: [number, number][] = [
    [-0.86, 0.92],
    [0.86, 0.92],
    [-0.86, -0.92],
    [0.86, -0.92],
  ];
  const tireRadius = 0.36;
  wheelCoords.forEach(([wx, wz]) => {
    const wheelPivot = new THREE.Group();
    wheelPivot.position.set(wx, tireRadius, wz);

    const tire = new THREE.Mesh(new THREE.CylinderGeometry(tireRadius, tireRadius, 0.28, 20), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    tire.receiveShadow = true;
    wheelPivot.add(tire);

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.31, 16), creamMat);
    hub.rotation.z = Math.PI / 2;
    wheelPivot.add(hub);

    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), chromeMat);
    cap.scale.set(0.65, 1, 1);
    cap.position.x = Math.sign(wx) * 0.14;
    wheelPivot.add(cap);

    // Wheel spoke notch so rotation is clearly visible!
    const notch = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 0.28), darkTrimMat);
    wheelPivot.add(notch);

    group.add(wheelPivot);
    wheels.push(wheelPivot);
  });

  // Soft grounded contact shadow decal
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.8, 3.9),
    new THREE.MeshBasicMaterial({
      map: textures.shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.58,
    }),
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.02;
  group.add(shadowPlane);

  return {
    group,
    bodyGroup,
    wheels,
    headlightMats,
    shadowPlane,
    exhaustOrigin: new THREE.Vector3(-0.46, 0.36, -1.85),
  };
}

export interface ScientistRig {
  group: THREE.Group;
  waveArm: THREE.Group;
  head: THREE.Group;
}

/**
 * Multi-part procedural 3D character for Dr. Marina Petrov inside the Zero-Point Facility.
 */
export function createScientistModel(textures: TextureBundle): ScientistRig {
  const group = new THREE.Group();

  const coatMat = new THREE.MeshStandardMaterial({ color: 0xf1f4f7, roughness: 0.72, metalness: 0.02 });
  const slacksMat = new THREE.MeshStandardMaterial({ color: 0x2f4358, roughness: 0.8, metalness: 0.05 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x2a2623, roughness: 0.65, metalness: 0.1 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6b89c, roughness: 0.68, metalness: 0.02 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x3f2d24, roughness: 0.85, metalness: 0.04 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0x4fc3f7, roughness: 0.4, metalness: 0.25 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd9b36c, roughness: 0.3, metalness: 0.85 });

  // Ground shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.5),
    new THREE.MeshBasicMaterial({
      map: textures.shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.5,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  group.add(shadow);

  // Shoes & legs
  [-0.2, 0.2].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.9, 12), slacksMat);
    leg.position.set(lx, 0.55, 0);
    leg.castShadow = true;
    group.add(leg);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.4), shoeMat);
    shoe.position.set(lx, 0.08, 0.08);
    shoe.castShadow = true;
    group.add(shoe);
  });

  // Lab coat skirt & torso
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.54, 0.88, 16), coatMat);
  skirt.position.set(0, 1.24, 0);
  skirt.castShadow = true;
  group.add(skirt);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.92, 16), coatMat);
  torso.position.set(0, 2.02, 0);
  torso.castShadow = true;
  group.add(torso);

  // Inner teal sweater V-neck & lanyard badge
  const sweater = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.58, 0.18), accentMat);
  sweater.position.set(0, 2.1, 0.3);
  group.add(sweater);

  const badge = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.21, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xffd54f, roughness: 0.45 }),
  );
  badge.position.set(0.18, 2.15, 0.39);
  group.add(badge);

  // Left arm holding a clipboard
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.48, 2.34, 0);
  const lSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.72, 10), coatMat);
  lSleeve.position.set(0, -0.32, 0.12);
  lSleeve.rotation.x = -0.55;
  leftArm.add(lSleeve);
  const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), skinMat);
  lHand.position.set(0, -0.62, 0.34);
  leftArm.add(lHand);
  const clipboard = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.44, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x6d4c41, roughness: 0.75 }),
  );
  clipboard.position.set(0.06, -0.56, 0.46);
  clipboard.rotation.set(-0.7, 0.2, 0);
  leftArm.add(clipboard);
  const paper = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.36, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xfff8eb, roughness: 0.9 }),
  );
  paper.position.copy(clipboard.position);
  paper.rotation.copy(clipboard.rotation);
  paper.translateZ(0.01);
  leftArm.add(paper);
  group.add(leftArm);

  // Right arm (animated wave / gesture!)
  const waveArm = new THREE.Group();
  waveArm.position.set(0.48, 2.34, 0);
  const rSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.74, 10), coatMat);
  rSleeve.position.set(0.1, -0.32, 0.06);
  rSleeve.rotation.z = 0.28;
  waveArm.add(rSleeve);
  const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), skinMat);
  rHand.position.set(0.2, -0.66, 0.12);
  waveArm.add(rHand);
  group.add(waveArm);

  // Head group
  const head = new THREE.Group();
  head.position.set(0, 2.74, 0);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.22, 10), skinMat);
  neck.position.y = -0.18;
  head.add(neck);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 16), skinMat);
  cranium.castShadow = true;
  head.add(cranium);

  // Hair cap + neat bun
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.335, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
  hairCap.position.y = 0.05;
  hairCap.rotation.x = -0.25;
  head.add(hairCap);
  const hairBun = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), hairMat);
  hairBun.position.set(0, 0.18, -0.3);
  head.add(hairBun);

  // Round brass scientist glasses
  [-0.12, 0.12].forEach((gx) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.018, 8, 16), brassMat);
    rim.position.set(gx, 0.02, 0.29);
    head.add(rim);
    const pupil = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0x1e2833 }),
    );
    pupil.position.set(gx, 0.02, 0.3);
    head.add(pupil);
  });
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.018, 0.018), brassMat);
  bridge.position.set(0, 0.02, 0.3);
  head.add(bridge);

  group.add(head);

  return { group, waveArm, head };
}
