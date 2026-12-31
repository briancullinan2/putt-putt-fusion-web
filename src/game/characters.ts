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
 * Multi-part procedural 3D model of Sparky (cute classic purple pickup truck).
 * Grounded flush at y = 0, facing +Z by default (rotates smoothly along drive paths).
 */
export function createSparkyModel(textures: TextureBundle): SparkyRig {
  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: 0x7b3eb5,
    roughness: 0.24,
    metalness: 0.16,
    clearcoat: 0.88,
    clearcoatRoughness: 0.15,
  });

  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x4e2178,
    roughness: 0.4,
    metalness: 0.2,
  });

  const bedLinerMat = new THREE.MeshStandardMaterial({
    color: 0x2b2433,
    roughness: 0.9,
    metalness: 0.08,
  });

  const woodRailMat = new THREE.MeshStandardMaterial({
    color: 0xb6824e,
    roughness: 0.72,
    metalness: 0.06,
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

  // Lower pickup truck chassis & cab silhouette (extruded along X, rotated so +X -> +Z front)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-1.52, 0.32); // rear bottom
  hullShape.lineTo(1.48, 0.32);  // front bottom
  hullShape.quadraticCurveTo(1.56, 0.34, 1.56, 0.56);
  hullShape.quadraticCurveTo(1.55, 0.94, 1.32, 1.0); // rounded front nose
  hullShape.lineTo(0.76, 1.04);  // hood top -> windshield base
  hullShape.lineTo(0.62, 1.04);
  hullShape.lineTo(0.62, 0.86);  // step slightly so bed/cab read distinctly
  hullShape.lineTo(-1.46, 0.86); // lower pickup bed side base
  hullShape.quadraticCurveTo(-1.56, 0.82, -1.56, 0.56);
  hullShape.quadraticCurveTo(-1.56, 0.34, -1.52, 0.32);

  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 1.52,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.09,
    bevelThickness: 0.09,
  });
  hullGeo.center();
  hullGeo.rotateY(-Math.PI / 2);

  const hull = new THREE.Mesh(hullGeo, paintMat);
  hull.position.set(0, 0.72, 0);
  hull.castShadow = true;
  hull.receiveShadow = true;
  bodyGroup.add(hull);

  // Upright vintage pickup cab block (shifted slightly forward of center)
  const cabShape = new THREE.Shape();
  cabShape.moveTo(-0.34, 0.0);
  cabShape.lineTo(0.72, 0.0);
  cabShape.quadraticCurveTo(0.74, 0.68, 0.42, 0.88);
  cabShape.lineTo(-0.24, 0.88);
  cabShape.quadraticCurveTo(-0.38, 0.84, -0.38, 0.64);
  cabShape.lineTo(-0.34, 0.0);

  const cabGeo = new THREE.ExtrudeGeometry(cabShape, {
    depth: 1.38,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.08,
    bevelThickness: 0.08,
  });
  cabGeo.center();
  cabGeo.rotateY(-Math.PI / 2);

  const cab = new THREE.Mesh(cabGeo, paintMat);
  cab.position.set(0, 1.4, 0.16);
  cab.castShadow = true;
  cab.receiveShadow = true;
  bodyGroup.add(cab);

  // Side cab windows (left & right)
  [-0.79, 0.79].forEach((sx) => {
    const sideWin = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.46), glassMat);
    sideWin.position.set(sx, 1.47, 0.14);
    sideWin.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    bodyGroup.add(sideWin);
  });

  // Open pickup truck bed floor (dark bed liner)
  const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.12, 1.32), bedLinerMat);
  bedFloor.position.set(0, 0.88, -0.92);
  bedFloor.receiveShadow = true;
  bodyGroup.add(bedFloor);

  // Raised purple pickup bed side walls
  [-0.75, 0.75].forEach((wx) => {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.48, 1.38), paintMat);
    sideWall.position.set(wx, 1.09, -0.92);
    sideWall.castShadow = true;
    sideWall.receiveShadow = true;
    bodyGroup.add(sideWall);

    // Classic wooden stake-bed side rails on top of each bed wall!
    const railPostF = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 0.09), chromeMat);
    railPostF.position.set(wx, 1.42, -0.44);
    bodyGroup.add(railPostF);
    const railPostR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 0.09), chromeMat);
    railPostR.position.set(wx, 1.42, -1.4);
    bodyGroup.add(railPostR);
    const woodRail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 1.18), woodRailMat);
    woodRail.position.set(wx, 1.52, -0.92);
    woodRail.castShadow = true;
    bodyGroup.add(woodRail);
  });

  // Rear pickup tailgate with embossed panel & chrome latches
  const tailgate = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.48, 0.15), paintMat);
  tailgate.position.set(0, 1.09, -1.56);
  tailgate.castShadow = true;
  tailgate.receiveShadow = true;
  bodyGroup.add(tailgate);

  const tailgateInset = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.24, 0.06), darkTrimMat);
  tailgateInset.position.set(0, 1.12, -1.62);
  bodyGroup.add(tailgateInset);

  const tailgateHandle = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.08), chromeMat);
  tailgateHandle.position.set(0, 1.24, -1.65);
  bodyGroup.add(tailgateHandle);

  // Cute cargo tucked inside the open pickup bed: yellow toolbox + rolled blueprint tube
  const toolbox = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.3, 0.38),
    new THREE.MeshStandardMaterial({ color: 0xe5a92b, roughness: 0.42, metalness: 0.3 }),
  );
  toolbox.position.set(-0.22, 1.08, -0.6);
  toolbox.castShadow = true;
  bodyGroup.add(toolbox);

  const blueprintTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.12, 0.88, 12),
    new THREE.MeshStandardMaterial({ color: 0x4fc3f7, roughness: 0.5, metalness: 0.08 }),
  );
  blueprintTube.rotation.z = Math.PI / 2;
  blueprintTube.rotation.y = 0.22;
  blueprintTube.position.set(0.12, 1.06, -1.16);
  blueprintTube.castShadow = true;
  bodyGroup.add(blueprintTube);

  // Cream racing stripe band wrapping the lower flanks
  const stripeGeo = new THREE.BoxGeometry(1.74, 0.13, 2.75);
  const stripe = new THREE.Mesh(stripeGeo, creamMat);
  stripe.position.set(0, 0.68, -0.02);
  bodyGroup.add(stripe);

  // Sculpted hood crown
  const hoodCrown = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.14, 0.94), darkTrimMat);
  hoodCrown.position.set(0, 1.1, 0.98);
  hoodCrown.castShadow = true;
  bodyGroup.add(hoodCrown);

  // Flared purple wheel fenders (front & rear pickup arches)
  [
    [-0.84, 0.96],
    [0.84, 0.96],
    [-0.84, -0.92],
    [0.84, -0.92],
  ].forEach(([fx, fz]) => {
    const fender = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 0.24, 16, 1, false, 0, Math.PI),
      darkTrimMat,
    );
    fender.rotation.z = Math.PI / 2;
    fender.position.set(fx, 0.46, fz);
    bodyGroup.add(fender);
  });

  // Cute upright windshield with painted friendly purple-eyelid eyes facing +Z
  const windshield = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.52), eyeGlassMat);
  windshield.position.set(0, 1.48, 0.65);
  windshield.rotation.x = -0.22;
  bodyGroup.add(windshield);

  // Rear cab window facing -Z over the open truck bed
  const rearWin = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.42), glassMat);
  rearWin.position.set(0, 1.5, -0.31);
  rearWin.rotation.y = Math.PI;
  bodyGroup.add(rearWin);

  // Cream pickup cab roof cap & tiny yellow antenna beacon
  const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.09, 0.86), creamMat);
  roofTrim.position.set(0, 1.88, 0.12);
  bodyGroup.add(roofTrim);

  // Little amber roof cab marker lights
  [-0.36, 0, 0.36].forEach((lx) => {
    const marker = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xffd54f, emissive: 0xffa726, emissiveIntensity: 0.45, roughness: 0.3 }),
    );
    marker.position.set(lx, 1.94, 0.44);
    bodyGroup.add(marker);
  });

  const antennaStem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.52, 8), chromeMat);
  antennaStem.position.set(0.55, 2.1, -0.18);
  antennaStem.rotation.z = -0.14;
  bodyGroup.add(antennaStem);

  const antennaBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xffd54f, emissive: 0xffa726, emissiveIntensity: 0.4, roughness: 0.3 }),
  );
  antennaBall.position.set(0.59, 2.36, -0.18);
  bodyGroup.add(antennaBall);

  // Chrome front & rear bumpers
  const frontBumper = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 1.58, 6, 12), chromeMat);
  frontBumper.rotation.z = Math.PI / 2;
  frontBumper.position.set(0, 0.44, 1.6);
  frontBumper.castShadow = true;
  bodyGroup.add(frontBumper);

  const rearBumper = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 1.58, 6, 12), chromeMat);
  rearBumper.rotation.z = Math.PI / 2;
  rearBumper.position.set(0, 0.44, -1.64);
  rearBumper.castShadow = true;
  bodyGroup.add(rearBumper);

  // Friendly smiling grille arc on front
  const smileGeo = new THREE.TorusGeometry(0.32, 0.045, 8, 18, Math.PI);
  const smile = new THREE.Mesh(smileGeo, chromeMat);
  smile.position.set(0, 0.72, 1.58);
  smile.rotation.z = Math.PI;
  bodyGroup.add(smile);

  // Rear license plate
  const plateMat = new THREE.MeshStandardMaterial({ color: 0xffd54f, roughness: 0.42, metalness: 0.25 });
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.05), plateMat);
  plate.position.set(0, 0.66, -1.61);
  bodyGroup.add(plate);

  // Rear taillights on pickup corners (super readable when driving away into the tardigrade!)
  [-0.64, 0.64].forEach((tx) => {
    const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.12, 14), chromeMat);
    bezel.rotation.x = Math.PI / 2;
    bezel.position.set(tx, 0.78, -1.58);
    bodyGroup.add(bezel);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.14, 14), taillightMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(tx, 0.78, -1.6);
    bodyGroup.add(lens);
  });

  // Round headlights (flash brightly on honk!)
  const headlightMats: THREE.MeshStandardMaterial[] = [];
  [-0.56, 0.56].forEach((hx) => {
    const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.22, 0.22, 16), chromeMat);
    housing.rotation.x = Math.PI / 2;
    housing.position.set(hx, 0.84, 1.52);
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
    lens.position.set(hx, 0.84, 1.62);
    bodyGroup.add(lens);
  });

  // Side cab mirrors
  [-0.86, 0.86].forEach((mx) => {
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.18, 6), chromeMat);
    stalk.rotation.z = Math.PI / 2;
    stalk.position.set(mx, 1.32, 0.42);
    bodyGroup.add(stalk);
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.08), chromeMat);
    mirror.position.set(mx + Math.sign(mx) * 0.09, 1.35, 0.42);
    bodyGroup.add(mirror);
  });

  // Rear brass exhaust tailpipe
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.36, 12), brassMat);
  exhaust.rotation.x = Math.PI / 2;
  exhaust.position.set(-0.46, 0.34, -1.72);
  bodyGroup.add(exhaust);

  // 4 chunky cartoon wheels with chrome hubcaps (grounded so bottom sits at y = 0)
  const wheels: THREE.Object3D[] = [];
  const wheelCoords: [number, number][] = [
    [-0.86, 0.96],
    [0.86, 0.96],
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
