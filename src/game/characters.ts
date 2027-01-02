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

export interface WitchRig {
  group: THREE.Group;
  body: THREE.Group;
  vortexRing: THREE.Mesh;
  vortexHalo: THREE.Mesh;
  update: (dt: number, elapsed: number, phase: 'hidden' | 'entering' | 'idle' | 'leaving', progress: number) => void;
}

/**
 * Multi-part 3D Astrid the Lunar Witch with reverse-teleport Lichtenberg entrance/exit rings.
 */
export function createWitchModel(textures: TextureBundle): WitchRig {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);

  const cloakMat = new THREE.MeshStandardMaterial({ color: 0x3b1c6d, roughness: 0.45, metalness: 0.25 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xffd54f, emissive: 0xffa726, emissiveIntensity: 0.35, roughness: 0.28, metalness: 0.8 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xeadbf8, roughness: 0.55 });
  const cyanGlowMat = new THREE.MeshStandardMaterial({ color: 0x64ffda, emissive: 0x00e5ff, emissiveIntensity: 0.85, roughness: 0.2 });

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.7, 1.7),
    new THREE.MeshBasicMaterial({ map: textures.shadowTex, transparent: true, depthWrite: false, opacity: 0.45 }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  group.add(shadow);

  // Flowing starry cloak
  const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.82, 2.0, 14), cloakMat);
  skirt.position.y = 1.05;
  skirt.castShadow = true;
  body.add(skirt);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.08, 8, 18), cyanGlowMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.98;
  body.add(collar);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 14), skinMat);
  head.position.y = 2.36;
  body.add(head);

  [-0.1, 0.1].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), new THREE.MeshBasicMaterial({ color: 0x1a1030 }));
    eye.position.set(ex, 2.38, 0.29);
    body.add(eye);
  });

  // Cosmic Witch Hat
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.07, 18), cloakMat);
  brim.position.y = 2.62;
  body.add(brim);
  const crown = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.92, 14), cloakMat);
  crown.position.set(0, 3.08, -0.04);
  crown.rotation.x = -0.14;
  body.add(crown);
  const hatBand = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.045, 8, 16), trimMat);
  hatBand.rotation.x = Math.PI / 2;
  hatBand.position.y = 2.67;
  body.add(hatBand);

  // Brass Telescoping Spectrometer wand in hand
  const wand = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.05, 10), trimMat);
  wand.position.set(0.54, 1.78, 0.34);
  wand.rotation.set(0.7, 0, -0.35);
  body.add(wand);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), cyanGlowMat);
  orb.position.set(0.68, 2.18, 0.64);
  body.add(orb);

  // Reverse-teleport swirling vortex rings
  const vMat = new THREE.MeshBasicMaterial({ color: 0xb388ff, transparent: true, opacity: 0, side: THREE.DoubleSide });
  const vortexRing = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.09, 10, 32), vMat);
  vortexRing.rotation.x = Math.PI / 2;
  vortexRing.position.y = 0.22;
  group.add(vortexRing);

  const hMat = new THREE.MeshBasicMaterial({ color: 0x64ffda, transparent: true, opacity: 0, wireframe: true });
  const vortexHalo = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.55, 3.4, 16, 1, true), hMat);
  vortexHalo.position.y = 1.7;
  group.add(vortexHalo);

  const update = (
    dt: number,
    elapsed: number,
    phase: 'hidden' | 'entering' | 'idle' | 'leaving',
    progress: number,
  ) => {
    group.visible = phase !== 'hidden';
    if (phase === 'hidden') return;

    if (phase === 'entering') {
      // Opposite of teleport out: sparks converge -> snap materialize -> settle!
      const s = THREE.MathUtils.clamp(progress * 1.25, 0.08, 1.0);
      body.scale.setScalar(s);
      body.position.y = (1 - progress) * 1.2 + Math.sin(elapsed * 4) * 0.08;
      body.rotation.y = (1 - progress) * Math.PI * 3.0;
      vMat.opacity = Math.sin(progress * Math.PI) * 0.9;
      hMat.opacity = Math.sin(progress * Math.PI) * 0.55;
      vortexRing.scale.setScalar(2.1 - progress * 1.15);
      vortexHalo.rotation.y += dt * 4.5;
    } else if (phase === 'leaving') {
      const shrink = Math.max(0.02, 1 - progress);
      body.scale.setScalar(shrink);
      body.position.y = progress * 1.5;
      body.rotation.y += dt * 10.0;
      vMat.opacity = (1 - progress * 0.4) * 0.85;
      hMat.opacity = Math.sin(progress * Math.PI) * 0.65;
      vortexRing.scale.setScalar(0.9 + progress * 1.4);
      vortexHalo.rotation.y -= dt * 5.2;
    } else {
      body.scale.setScalar(1);
      body.position.y = Math.sin(elapsed * 2.4) * 0.1;
      body.rotation.y = Math.sin(elapsed * 0.9) * 0.18;
      vMat.opacity = 0.25 + Math.sin(elapsed * 3) * 0.1;
      hMat.opacity = 0;
      vortexRing.scale.setScalar(1.0);
    }
  };

  return { group, body, vortexRing, vortexHalo, update };
}

export interface RoboticAngelRig {
  group: THREE.Group;
  leftWing: THREE.Group;
  rightWing: THREE.Group;
  halo: THREE.Mesh;
  update: (dt: number, elapsed: number) => void;
}

/**
 * Astrid's transformed Robotic Angel form — silver-white chrome armor, cyan holographic wings, and floating halo.
 */
export function createRoboticAngelModel(): RoboticAngelRig {
  const group = new THREE.Group();
  const armorMat = new THREE.MeshPhysicalMaterial({
    color: 0xeaf2f8,
    roughness: 0.16,
    metalness: 0.88,
    clearcoat: 0.9,
  });
  const cyanMat = new THREE.MeshStandardMaterial({
    color: 0x80f0ff,
    emissive: 0x00e5ff,
    emissiveIntensity: 1.1,
    transparent: true,
    opacity: 0.82,
    roughness: 0.1,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xffd54f,
    emissive: 0xffa726,
    emissiveIntensity: 0.65,
    metalness: 0.85,
    roughness: 0.22,
  });

  const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.72, 1.55, 12), armorMat);
  lower.position.y = 0.85;
  group.add(lower);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.98, 0.56), armorMat);
  chest.position.y = 2.02;
  group.add(chest);

  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 1), cyanMat);
  core.position.set(0, 2.04, 0.29);
  group.add(core);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 14), armorMat);
  head.position.y = 2.8;
  group.add(head);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.13, 0.22), cyanMat);
  visor.position.set(0, 2.82, 0.22);
  group.add(visor);

  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.055, 10, 24), goldMat);
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 3.35;
  group.add(halo);

  const makeWing = (side: -1 | 1) => {
    const wg = new THREE.Group();
    wg.position.set(side * 0.45, 2.25, -0.24);
    for (let i = 0; i < 4; i++) {
      const feather = new THREE.Mesh(new THREE.BoxGeometry(1.55 - i * 0.22, 0.26, 0.06), i % 2 === 0 ? cyanMat : armorMat);
      feather.position.set(side * (0.85 - i * 0.08), 0.35 - i * 0.28, -0.05);
      feather.rotation.z = side * (0.34 - i * 0.18);
      wg.add(feather);
    }
    group.add(wg);
    return wg;
  };
  const leftWing = makeWing(-1);
  const rightWing = makeWing(1);

  const update = (dt: number, elapsed: number) => {
    const flap = Math.sin(elapsed * 3.8) * 0.18;
    leftWing.rotation.y = 0.28 + flap;
    rightWing.rotation.y = -0.28 - flap;
    halo.rotation.z += dt * 1.4;
    group.position.y = Math.sin(elapsed * 2.4) * 0.15;
  };

  return { group, leftWing, rightWing, halo, update };
}

/**
 * Beautiful mechanical Purple Translucent Transformer Pickup Truck that merges with the Robotic Angel!
 */
export function createTransformerTruckModel(): {
  group: THREE.Group;
  chestCore: THREE.Mesh;
  update: (dt: number, elapsed: number) => void;
} {
  const group = new THREE.Group();

  const purpleGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xb366ff,
    emissive: 0x6a1b9a,
    emissiveIntensity: 0.45,
    transparent: true,
    opacity: 0.68,
    roughness: 0.12,
    metalness: 0.28,
    clearcoat: 1.0,
  });
  const energonMat = new THREE.MeshStandardMaterial({
    color: 0x80f0ff,
    emissive: 0x00e5ff,
    emissiveIntensity: 1.2,
    roughness: 0.18,
  });
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x2c2246,
    metalness: 0.86,
    roughness: 0.26,
  });

  // Ground chassis + mechanical truck grille bumper
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.72, 3.2), purpleGlassMat);
  chassis.position.y = 0.88;
  group.add(chassis);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.92, 1.55), purpleGlassMat);
  cab.position.set(0, 1.62, 0.18);
  group.add(cab);

  // Transforming mecha shoulder pylons + glowing chest matrix
  [-1.25, 1.25].forEach((sx) => {
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.35, 0.72), purpleGlassMat);
    pylon.position.set(sx, 1.75, 0.1);
    pylon.rotation.z = sx > 0 ? -0.18 : 0.18;
    group.add(pylon);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.05, 0.12), energonMat);
    strip.position.set(sx * 1.04, 1.75, 0.46);
    group.add(strip);
  });

  const chestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 1), energonMat);
  chestCore.position.set(0, 1.52, 1.05);
  group.add(chestCore);

  // Glowing purple-cyan wheels
  [
    [-1.08, 1.02],
    [1.08, 1.02],
    [-1.08, -1.02],
    [1.08, -1.02],
  ].forEach(([wx, wz]) => {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.34, 16), frameMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(wx, 0.46, wz);
    group.add(wheel);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.05, 8, 16), energonMat);
    rim.rotation.y = Math.PI / 2;
    rim.position.set(wx + Math.sign(wx) * 0.18, 0.46, wz);
    group.add(rim);
  });

  const update = (dt: number, elapsed: number) => {
    chestCore.rotation.y += dt * 2.5;
    group.position.y = Math.sin(elapsed * 2.6 + 1) * 0.09;
  };

  return { group, chestCore, update };
}

export interface MorphRig {
  group: THREE.Group;
  update: (dt: number, elapsed: number, moveSpeed: number, wheelSpin: number) => void;
}

/**
 * Dimension 8 Morph: Rolling Meatball wrapped in colorful glowing string lights!
 */
export function createMeatballLightsModel(): MorphRig {
  const group = new THREE.Group();
  const roller = new THREE.Group();
  roller.position.y = 1.05;
  group.add(roller);

  const ballMat = new THREE.MeshStandardMaterial({
    color: 0x6d3b23,
    roughness: 0.86,
    metalness: 0.04,
  });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1.02, 24, 20), ballMat);
  ball.castShadow = true;
  roller.add(ball);

  // Herb/spice bumps so rolling is visibly tactile
  const speckMat = new THREE.MeshStandardMaterial({ color: 0x3b6e3c, roughness: 0.9 });
  const sauceMat = new THREE.MeshStandardMaterial({ color: 0xb71c1c, roughness: 0.45 });
  for (let i = 0; i < 18; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / 18);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const speck = new THREE.Mesh(
      new THREE.SphereGeometry(i % 3 === 0 ? 0.16 : 0.09, 8, 8),
      i % 3 === 0 ? sauceMat : speckMat,
    );
    speck.position.set(
      Math.sin(phi) * Math.cos(theta) * 0.98,
      Math.cos(phi) * 0.98,
      Math.sin(phi) * Math.sin(theta) * 0.98,
    );
    roller.add(speck);
  }

  // Twisting string-light wires & colorful twinkling bulbs wrapped around the meatball
  const wireMat = new THREE.MeshStandardMaterial({ color: 0x1e241f, roughness: 0.65 });
  const wire1 = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.025, 6, 32), wireMat);
  wire1.rotation.x = 0.6;
  const wire2 = new THREE.Mesh(new THREE.TorusGeometry(1.09, 0.025, 6, 32), wireMat);
  wire2.rotation.y = 0.8;
  wire2.rotation.z = 0.5;
  roller.add(wire1, wire2);

  const bulbColors = [0xff5252, 0xffd740, 0x69f0ae, 0x40c4ff, 0xe040fb, 0xff9100];
  const bulbs: THREE.MeshStandardMaterial[] = [];
  for (let i = 0; i < 18; i++) {
    const ang = (i / 18) * Math.PI * 2;
    const c = bulbColors[i % bulbColors.length];
    const bMat = new THREE.MeshStandardMaterial({
      color: c,
      emissive: c,
      emissiveIntensity: 1.4,
      roughness: 0.15,
    });
    bulbs.push(bMat);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), bMat);
    if (i < 9) {
      bulb.position.set(Math.cos(ang * 2) * 1.13, Math.sin(ang * 2) * 0.92, Math.sin(ang) * 0.62);
    } else {
      bulb.position.set(Math.sin(ang) * 0.62, Math.cos(ang * 2) * 0.92, Math.sin(ang * 2) * 1.13);
    }
    roller.add(bulb);
  }

  const update = (_dt: number, elapsed: number, moveSpeed: number, wheelSpin: number) => {
    roller.rotation.x = -wheelSpin * 0.55 - elapsed * (moveSpeed > 0.1 ? 1.5 : 0.4);
    roller.rotation.z = Math.sin(elapsed * 1.6) * 0.18;
    roller.position.y = 1.05 + Math.abs(Math.sin(elapsed * (moveSpeed > 0.1 ? 9 : 2.2))) * 0.14;
    bulbs.forEach((m, idx) => {
      m.emissiveIntensity = 0.8 + Math.max(0, Math.sin(elapsed * 5.2 + idx * 0.9)) * 1.4;
    });
  };

  return { group, update };
}

/**
 * Dimension 2 Morph: Adorable Jumping Puppy with floppy ears & wagging tail!
 */
export function createPuppyModel(): MorphRig {
  const group = new THREE.Group();
  const bodyRoot = new THREE.Group();
  group.add(bodyRoot);

  const furMat = new THREE.MeshStandardMaterial({ color: 0xe6b57e, roughness: 0.82 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfff3dc, roughness: 0.85 });
  const earMat = new THREE.MeshStandardMaterial({ color: 0x9c6239, roughness: 0.84 });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0x1d1a19, roughness: 0.3 });
  const collarMat = new THREE.MeshStandardMaterial({ color: 0xff5252, emissive: 0xaa2e25, emissiveIntensity: 0.3 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 1.52), furMat);
  torso.position.set(0, 0.85, 0);
  torso.castShadow = true;
  bodyRoot.add(torso);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), creamMat);
  chest.position.set(0, 0.82, 0.65);
  bodyRoot.add(chest);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.08, 8, 16), collarMat);
  collar.rotation.x = Math.PI / 2 - 0.3;
  collar.position.set(0, 1.12, 0.56);
  bodyRoot.add(collar);

  const head = new THREE.Group();
  head.position.set(0, 1.38, 0.74);
  bodyRoot.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 14), furMat);
  skull.castShadow = true;
  head.add(skull);

  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), creamMat);
  snout.position.set(0, -0.08, 0.42);
  head.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), noseMat);
  nose.position.set(0, -0.01, 0.62);
  head.add(nose);

  [-0.18, 0.18].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), noseMat);
    eye.position.set(ex, 0.12, 0.44);
    head.add(eye);
  });

  const leftEar = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.58, 0.34), earMat);
  leftEar.position.set(-0.48, -0.02, 0.04);
  leftEar.rotation.z = 0.32;
  const rightEar = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.58, 0.34), earMat);
  rightEar.position.set(0.48, -0.02, 0.04);
  rightEar.rotation.z = -0.32;
  head.add(leftEar, rightEar);

  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.62, 8), earMat);
  tail.position.set(0, 1.25, -0.82);
  tail.rotation.x = -0.6;
  bodyRoot.add(tail);

  const legs: THREE.Mesh[] = [];
  [
    [-0.32, 0.52],
    [0.32, 0.52],
    [-0.32, -0.52],
    [0.32, -0.52],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.56, 8), furMat);
    leg.position.set(lx, 0.32, lz);
    bodyRoot.add(leg);
    legs.push(leg);
  });

  const update = (_dt: number, elapsed: number, moveSpeed: number) => {
    const hopFreq = moveSpeed > 0.1 ? 10.5 : 5.4;
    const hop = Math.abs(Math.sin(elapsed * hopFreq));
    bodyRoot.position.y = hop * (moveSpeed > 0.1 ? 0.68 : 0.42);
    bodyRoot.rotation.x = Math.sin(elapsed * hopFreq) * 0.18;
    tail.rotation.z = Math.sin(elapsed * 14) * 0.65;
    leftEar.rotation.z = 0.32 + hop * 0.25;
    rightEar.rotation.z = -0.32 - hop * 0.25;
    legs.forEach((leg, i) => {
      leg.rotation.x = Math.sin(elapsed * hopFreq + (i < 2 ? 0 : Math.PI)) * 0.35;
    });
  };

  return { group, update };
}

/**
 * Dimension 3 Morph: Floating Wreath of colorful candles sticking straight upwards!
 */
export function createCandleWreathModel(): MorphRig {
  const group = new THREE.Group();
  const hover = new THREE.Group();
  hover.position.y = 1.65;
  group.add(hover);

  const wreathMat = new THREE.MeshStandardMaterial({
    color: 0x2e7d32,
    roughness: 0.72,
    metalness: 0.08,
  });
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: 0xffd54f,
    emissive: 0xffb300,
    emissiveIntensity: 0.35,
    metalness: 0.75,
    roughness: 0.25,
  });

  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.24, 14, 32), wreathMat);
  ring.rotation.x = Math.PI / 2;
  hover.add(ring);

  const trim = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.06, 8, 32), ribbonMat);
  trim.rotation.x = Math.PI / 2;
  trim.position.y = 0.12;
  hover.add(trim);

  const candleHexes = [0xff5252, 0xffd740, 0x69f0ae, 0x40c4ff, 0xe040fb, 0xff9100, 0xffffff];
  const flames: THREE.Mesh[] = [];
  candleHexes.forEach((hex, i) => {
    const ang = (i / candleHexes.length) * Math.PI * 2;
    const cx = Math.cos(ang) * 1.05;
    const cz = Math.sin(ang) * 1.05;
    const candle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.12, 0.72, 10),
      new THREE.MeshStandardMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: 0.25,
        roughness: 0.45,
      }),
    );
    candle.position.set(cx, 0.56, cz);
    hover.add(candle);

    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.1, 0.28, 8),
      new THREE.MeshBasicMaterial({ color: 0xffe082 }),
    );
    flame.position.set(cx, 1.06, cz);
    hover.add(flame);
    flames.push(flame);
  });

  const update = (dt: number, elapsed: number) => {
    hover.position.y = 1.65 + Math.sin(elapsed * 2.6) * 0.28;
    hover.rotation.y += dt * 0.9;
    flames.forEach((f, i) => {
      const s = 0.85 + Math.sin(elapsed * 12 + i * 1.3) * 0.25;
      f.scale.set(1, s, 1);
    });
  };

  return { group, update };
}

/**
 * Dimension 9 Morph: Starry Arcane Wizard matching Astrid the Lunar Witch!
 */
export function createWizardModel(): MorphRig {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);

  const robeMat = new THREE.MeshStandardMaterial({
    color: 0x283593,
    emissive: 0x1a237e,
    emissiveIntensity: 0.28,
    roughness: 0.48,
    metalness: 0.22,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xffd54f,
    emissive: 0xffb300,
    emissiveIntensity: 0.45,
    metalness: 0.82,
    roughness: 0.24,
  });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf0d2bc, roughness: 0.6 });
  const beardMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: 0.85 });
  const orbMat = new THREE.MeshStandardMaterial({
    color: 0x80f0ff,
    emissive: 0x00e5ff,
    emissiveIntensity: 1.5,
    roughness: 0.1,
  });

  const robe = new THREE.Mesh(new THREE.ConeGeometry(0.88, 2.35, 16), robeMat);
  robe.position.y = 1.18;
  body.add(robe);

  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.06, 8, 20), goldMat);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 1.25;
  body.add(belt);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 14), skinMat);
  head.position.y = 2.48;
  body.add(head);

  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.65, 10), beardMat);
  beard.rotation.x = Math.PI;
  beard.position.set(0, 2.15, 0.22);
  body.add(beard);

  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.07, 20), robeMat);
  brim.position.y = 2.75;
  body.add(brim);

  const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.22, 16), robeMat);
  hatCone.position.set(0, 3.32, -0.06);
  hatCone.rotation.x = -0.14;
  body.add(hatCone);

  const hatBand = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 8, 18), goldMat);
  hatBand.rotation.x = Math.PI / 2;
  hatBand.position.y = 2.8;
  body.add(hatBand);

  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 2.8, 8), goldMat);
  staff.position.set(0.76, 1.4, 0.25);
  body.add(staff);

  const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 1), orbMat);
  orb.position.set(0.76, 2.9, 0.25);
  body.add(orb);

  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(1.15, 0.04, 8, 32),
    goldMat,
  );
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 0.14;
  group.add(halo);

  const update = (dt: number, elapsed: number) => {
    body.position.y = Math.sin(elapsed * 2.4) * 0.14;
    orb.rotation.y += dt * 2.8;
    orb.position.y = 2.9 + Math.sin(elapsed * 4) * 0.08;
    halo.rotation.z += dt * 1.1;
  };

  return { group, update };
}



