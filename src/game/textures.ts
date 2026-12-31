import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeColorTex(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  maxAniso = 4,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

function finalizeLinearTex(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  return tex;
}

export interface TextureBundle {
  concreteMap: THREE.CanvasTexture;
  concreteBump: THREE.CanvasTexture;
  asphaltMap: THREE.CanvasTexture;
  grassMap: THREE.CanvasTexture;
  labFloorMap: THREE.CanvasTexture;
  hazardMap: THREE.CanvasTexture;
  steamTex: THREE.CanvasTexture;
  shadowTex: THREE.CanvasTexture;
  windshieldEyesTex: THREE.CanvasTexture;
  woodMap: THREE.CanvasTexture;
  crackedPlateTex: THREE.CanvasTexture;
  repairedPlateTex: THREE.CanvasTexture;
  makeSignTexture: (title: string, subtitle: string, bg: string, fg: string, accent: string) => THREE.CanvasTexture;
  dispose: () => void;
}

export function createTextureBundle(maxAniso: number): TextureBundle {
  const created: THREE.CanvasTexture[] = [];
  const track = (t: THREE.CanvasTexture) => {
    created.push(t);
    return t;
  };

  // 1. Weathered architectural cast concrete for the Tardigrade Facility
  const [cCanvas, cCtx] = makeCanvas(512, 512);
  cCtx.fillStyle = '#8b908c';
  cCtx.fillRect(0, 0, 512, 512);
  // Subtle horizontal formwork bands
  for (let y = 0; y < 512; y += 64) {
    cCtx.fillStyle = y % 128 === 0 ? 'rgba(65,72,68,0.16)' : 'rgba(220,225,220,0.08)';
    cCtx.fillRect(0, y, 512, 64);
    cCtx.fillStyle = 'rgba(42,48,46,0.34)';
    cCtx.fillRect(0, y, 512, 2);
  }
  // Vertical seam joints & tie holes
  for (let x = 0; x < 512; x += 128) {
    cCtx.fillStyle = 'rgba(45,50,48,0.28)';
    cCtx.fillRect(x, 0, 2, 512);
    for (let y = 32; y < 512; y += 64) {
      cCtx.fillStyle = 'rgba(40,45,42,0.45)';
      cCtx.beginPath();
      cCtx.arc(x + 22, y, 3.2, 0, Math.PI * 2);
      cCtx.arc(x + 106, y, 3.2, 0, Math.PI * 2);
      cCtx.fill();
    }
  }
  // Grain & aggregate speckles
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = Math.random() * 2.1 + 0.4;
    const light = Math.random() > 0.5;
    cCtx.fillStyle = light ? 'rgba(235,238,232,0.08)' : 'rgba(45,50,47,0.1)';
    cCtx.fillRect(x, y, r, r);
  }
  // Vertical rain streak weathering near seams
  for (let i = 0; i < 24; i++) {
    const x = Math.random() * 512;
    const grad = cCtx.createLinearGradient(0, 0, 0, 240 + Math.random() * 220);
    grad.addColorStop(0, 'rgba(55, 62, 56, 0.2)');
    grad.addColorStop(1, 'rgba(55, 62, 56, 0)');
    cCtx.fillStyle = grad;
    cCtx.fillRect(x, 0, 4 + Math.random() * 14, 480);
  }
  const concreteMap = track(finalizeColorTex(cCanvas, 2, 2, maxAniso));

  // Concrete bump map
  const [cbCanvas, cbCtx] = makeCanvas(512, 512);
  cbCtx.fillStyle = '#808080';
  cbCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) {
    cbCtx.fillStyle = '#484848';
    cbCtx.fillRect(0, y, 512, 3);
  }
  for (let x = 0; x < 512; x += 128) {
    cbCtx.fillStyle = '#505050';
    cbCtx.fillRect(x, 0, 3, 512);
  }
  for (let i = 0; i < 3800; i++) {
    const v = 90 + Math.floor(Math.random() * 80);
    cbCtx.fillStyle = `rgb(${v},${v},${v})`;
    cbCtx.fillRect(Math.random() * 512, Math.random() * 512, 2.5, 2.5);
  }
  const concreteBump = track(finalizeLinearTex(cbCanvas, 2, 2));

  // 2. Asphalt road texture
  const [aCanvas, aCtx] = makeCanvas(256, 512);
  aCtx.fillStyle = '#3c434d';
  aCtx.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 3600; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 512;
    const shade = 48 + Math.floor(Math.random() * 44);
    aCtx.fillStyle = `rgba(${shade},${shade + 4},${shade + 10},0.45)`;
    aCtx.fillRect(x, y, 2, 2);
  }
  // White shoulder edges
  aCtx.fillStyle = '#d9dfe3';
  aCtx.fillRect(10, 0, 7, 512);
  aCtx.fillRect(239, 0, 7, 512);
  // Warm dashed center line
  aCtx.fillStyle = '#f2c14e';
  for (let y = 18; y < 512; y += 96) {
    aCtx.fillRect(123, y, 10, 50);
  }
  const asphaltMap = track(finalizeColorTex(aCanvas, 1, 3, maxAniso));

  // 3. Soft grass / campus turf
  const [gCanvas, gCtx] = makeCanvas(256, 256);
  gCtx.fillStyle = '#5f8a52';
  gCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const hue = Math.random();
    gCtx.fillStyle =
      hue > 0.65 ? '#6e9c5d' : hue > 0.3 ? '#517846' : '#79995a';
    gCtx.fillRect(x, y, 2 + Math.random() * 2, 3 + Math.random() * 3);
  }
  const grassMap = track(finalizeColorTex(gCanvas, 14, 14, maxAniso));

  // 4. Lab interior industrial tiled floor
  const [lfCanvas, lfCtx] = makeCanvas(512, 512);
  lfCtx.fillStyle = '#334252';
  lfCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) {
    for (let x = 0; x < 512; x += 64) {
      const alt = ((x / 64 + y / 64) & 1) === 0;
      lfCtx.fillStyle = alt ? '#3a4b5c' : '#314050';
      lfCtx.fillRect(x + 2, y + 2, 60, 60);
      // subtle corner rivets
      lfCtx.fillStyle = 'rgba(20,28,36,0.5)';
      lfCtx.fillRect(x + 6, y + 6, 3, 3);
      lfCtx.fillRect(x + 55, y + 6, 3, 3);
      lfCtx.fillRect(x + 6, y + 55, 3, 3);
      lfCtx.fillRect(x + 55, y + 55, 3, 3);
    }
  }
  const labFloorMap = track(finalizeColorTex(lfCanvas, 5, 5, maxAniso));

  // 5. Industrial yellow/charcoal hazard stripes
  const [hCanvas, hCtx] = makeCanvas(256, 64);
  hCtx.fillStyle = '#2b3036';
  hCtx.fillRect(0, 0, 256, 64);
  hCtx.fillStyle = '#e5a92b';
  for (let x = -64; x < 320; x += 48) {
    hCtx.beginPath();
    hCtx.moveTo(x, 64);
    hCtx.lineTo(x + 24, 64);
    hCtx.lineTo(x + 48, 0);
    hCtx.lineTo(x + 24, 0);
    hCtx.closePath();
    hCtx.fill();
  }
  const hazardMap = track(finalizeColorTex(hCanvas, 2, 1, maxAniso));

  // 6. Soft billowing steam puff texture
  const [sCanvas, sCtx] = makeCanvas(128, 128);
  const sGrad = sCtx.createRadialGradient(64, 64, 8, 64, 64, 62);
  sGrad.addColorStop(0, 'rgba(246, 249, 252, 0.92)');
  sGrad.addColorStop(0.42, 'rgba(226, 234, 240, 0.58)');
  sGrad.addColorStop(0.75, 'rgba(208, 218, 226, 0.18)');
  sGrad.addColorStop(1, 'rgba(208, 218, 226, 0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 128, 128);
  const steamTex = track(finalizeColorTex(sCanvas, 1, 1, 1));
  steamTex.wrapS = THREE.ClampToEdgeWrapping;
  steamTex.wrapT = THREE.ClampToEdgeWrapping;

  // 7. Soft contact shadow decal texture
  const [shCanvas, shCtx] = makeCanvas(128, 128);
  const shGrad = shCtx.createRadialGradient(64, 64, 10, 64, 64, 60);
  shGrad.addColorStop(0, 'rgba(10, 14, 22, 0.62)');
  shGrad.addColorStop(0.6, 'rgba(10, 14, 22, 0.24)');
  shGrad.addColorStop(1, 'rgba(10, 14, 22, 0)');
  shCtx.fillStyle = shGrad;
  shCtx.fillRect(0, 0, 128, 128);
  const shadowTex = track(finalizeColorTex(shCanvas, 1, 1, 1));
  shadowTex.wrapS = THREE.ClampToEdgeWrapping;
  shadowTex.wrapT = THREE.ClampToEdgeWrapping;

  // 8. Expressive windshield eyes for Sparky
  const [wCanvas, wCtx] = makeCanvas(512, 220);
  const wGrad = wCtx.createLinearGradient(0, 0, 0, 220);
  wGrad.addColorStop(0, '#c8eeff');
  wGrad.addColorStop(1, '#7fc8f0');
  wCtx.fillStyle = wGrad;
  wCtx.fillRect(0, 0, 512, 220);
  // diagonal glare
  wCtx.fillStyle = 'rgba(255,255,255,0.28)';
  wCtx.beginPath();
  wCtx.moveTo(40, 0);
  wCtx.lineTo(130, 0);
  wCtx.lineTo(70, 220);
  wCtx.lineTo(-10, 220);
  wCtx.closePath();
  wCtx.fill();
  // Two friendly cartoon eyes
  const drawEye = (cx: number, cy: number) => {
    wCtx.fillStyle = '#ffffff';
    wCtx.beginPath();
    wCtx.ellipse(cx, cy, 56, 62, 0, 0, Math.PI * 2);
    wCtx.fill();
    wCtx.lineWidth = 7;
    wCtx.strokeStyle = '#1f2d3d';
    wCtx.stroke();
    // Iris
    wCtx.fillStyle = '#255c99';
    wCtx.beginPath();
    wCtx.ellipse(cx, cy + 8, 28, 34, 0, 0, Math.PI * 2);
    wCtx.fill();
    // Pupil
    wCtx.fillStyle = '#121c26';
    wCtx.beginPath();
    wCtx.ellipse(cx, cy + 10, 15, 19, 0, 0, Math.PI * 2);
    wCtx.fill();
    // Sparkle highlights
    wCtx.fillStyle = '#ffffff';
    wCtx.beginPath();
    wCtx.arc(cx - 11, cy - 10, 9, 0, Math.PI * 2);
    wCtx.arc(cx + 12, cy + 18, 4.5, 0, Math.PI * 2);
    wCtx.fill();
    // Friendly eyelid arch matching purple truck body
    wCtx.fillStyle = '#7b3eb5';
    wCtx.beginPath();
    wCtx.ellipse(cx, cy - 42, 62, 28, 0, Math.PI * 0.92, Math.PI * 2.08);
    wCtx.fill();
  };
  drawEye(172, 118);
  drawEye(340, 118);
  const windshieldEyesTex = track(finalizeColorTex(wCanvas, 1, 1, maxAniso));
  windshieldEyesTex.wrapS = THREE.ClampToEdgeWrapping;
  windshieldEyesTex.wrapT = THREE.ClampToEdgeWrapping;

  // 9. Warm wood grain for Springy Garage
  const [wdCanvas, wdCtx] = makeCanvas(256, 256);
  wdCtx.fillStyle = '#6c4938';
  wdCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    wdCtx.fillStyle = y % 64 === 0 ? 'rgba(130,88,65,0.35)' : 'rgba(55,34,24,0.22)';
    wdCtx.fillRect(0, y, 256, 32);
    wdCtx.fillStyle = 'rgba(32,18,12,0.45)';
    wdCtx.fillRect(0, y, 256, 2);
  }
  const woodMap = track(finalizeColorTex(wdCanvas, 3, 2, maxAniso));

  // 10. Cracked ceramic Regressive Reasoner plate
  const [cpCanvas, cpCtx] = makeCanvas(256, 256);
  cpCtx.fillStyle = '#4c4642';
  cpCtx.fillRect(0, 0, 256, 256);
  // Concentric technical grooves
  cpCtx.strokeStyle = '#6e655d';
  cpCtx.lineWidth = 4;
  cpCtx.beginPath();
  cpCtx.arc(128, 128, 108, 0, Math.PI * 2);
  cpCtx.stroke();
  cpCtx.beginPath();
  cpCtx.arc(128, 128, 72, 0, Math.PI * 2);
  cpCtx.stroke();
  // Glowing jagged crack across the plate!
  cpCtx.strokeStyle = '#191412';
  cpCtx.lineWidth = 10;
  cpCtx.lineJoin = 'round';
  cpCtx.beginPath();
  cpCtx.moveTo(28, 42);
  cpCtx.lineTo(94, 96);
  cpCtx.lineTo(118, 134);
  cpCtx.lineTo(164, 152);
  cpCtx.lineTo(226, 214);
  cpCtx.stroke();
  cpCtx.strokeStyle = '#ff9100';
  cpCtx.lineWidth = 4;
  cpCtx.beginPath();
  cpCtx.moveTo(28, 42);
  cpCtx.lineTo(94, 96);
  cpCtx.lineTo(118, 134);
  cpCtx.lineTo(164, 152);
  cpCtx.lineTo(226, 214);
  cpCtx.stroke();
  // Branch crack
  cpCtx.strokeStyle = '#191412';
  cpCtx.lineWidth = 6;
  cpCtx.beginPath();
  cpCtx.moveTo(118, 134);
  cpCtx.lineTo(82, 198);
  cpCtx.stroke();
  const crackedPlateTex = track(finalizeColorTex(cpCanvas, 1, 1, maxAniso));

  // 11. Repaired pristine ceramic plate
  const [rpCanvas, rpCtx] = makeCanvas(256, 256);
  const rpGrad = rpCtx.createRadialGradient(128, 128, 12, 128, 128, 128);
  rpGrad.addColorStop(0, '#fff7e8');
  rpGrad.addColorStop(0.55, '#ead8ba');
  rpGrad.addColorStop(1, '#c9ab7a');
  rpCtx.fillStyle = rpGrad;
  rpCtx.fillRect(0, 0, 256, 256);
  rpCtx.strokeStyle = '#8d6e32';
  rpCtx.lineWidth = 5;
  rpCtx.beginPath();
  rpCtx.arc(128, 128, 108, 0, Math.PI * 2);
  rpCtx.stroke();
  rpCtx.strokeStyle = '#4fc3f7';
  rpCtx.lineWidth = 6;
  rpCtx.beginPath();
  rpCtx.arc(128, 128, 72, 0, Math.PI * 2);
  rpCtx.stroke();
  const repairedPlateTex = track(finalizeColorTex(rpCanvas, 1, 1, maxAniso));

  const makeSignTexture = (
    title: string,
    subtitle: string,
    bg: string,
    fg: string,
    accent: string,
  ) => {
    const [sc, sctx] = makeCanvas(768, 224);
    sctx.fillStyle = bg;
    sctx.fillRect(0, 0, 768, 224);
    // Border inset
    sctx.strokeStyle = accent;
    sctx.lineWidth = 10;
    sctx.strokeRect(14, 14, 740, 196);
    // Corner rivets
    sctx.fillStyle = accent;
    [
      [34, 34],
      [734, 34],
      [34, 190],
      [734, 190],
    ].forEach(([rx, ry]) => {
      sctx.beginPath();
      sctx.arc(rx, ry, 6, 0, Math.PI * 2);
      sctx.fill();
    });
    sctx.fillStyle = fg;
    sctx.textAlign = 'center';
    sctx.textBaseline = 'middle';
    sctx.font = '700 54px "Fredoka", "Nunito", sans-serif';
    sctx.fillText(title, 384, subtitle ? 92 : 112);
    if (subtitle) {
      sctx.fillStyle = accent;
      sctx.font = '700 28px "JetBrains Mono", monospace';
      sctx.fillText(subtitle, 384, 158);
    }
    const tex = track(finalizeColorTex(sc, 1, 1, maxAniso));
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  };

  return {
    concreteMap,
    concreteBump,
    asphaltMap,
    grassMap,
    labFloorMap,
    hazardMap,
    steamTex,
    shadowTex,
    windshieldEyesTex,
    woodMap,
    crackedPlateTex,
    repairedPlateTex,
    makeSignTexture,
    dispose: () => {
      created.forEach((t) => t.dispose());
    },
  };
}
