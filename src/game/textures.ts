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
  footprintScarTex: THREE.CanvasTexture;
  sandstoneMap: THREE.CanvasTexture;
  brickMap: THREE.CanvasTexture;
  foamStarMap: THREE.CanvasTexture;
  circuitMetalMap: THREE.CanvasTexture;
  terracottaTileMap: THREE.CanvasTexture;
  spectrumTex: THREE.CanvasTexture;
  brushedMetalTex: THREE.CanvasTexture;
  leverGaugeTex: THREE.CanvasTexture;
  obsidianMarbleTex: THREE.CanvasTexture;
  stainedGlassTex: THREE.CanvasTexture;
  parchmentGridTex: THREE.CanvasTexture;
  coherenceMistTex: THREE.CanvasTexture;
  wetwareBTreeTex: THREE.CanvasTexture;
  reptileScaleTex: THREE.CanvasTexture;
  makeSignTexture: (title: string, subtitle: string, bg: string, fg: string, accent: string) => THREE.CanvasTexture;
  loadArtTexture: (relativePath: string, offsetX?: number, repeatX?: number) => THREE.Texture;
  dispose: () => void;
}

export function createTextureBundle(maxAniso: number): TextureBundle {
  const created: THREE.Texture[] = [];
  const artLoader = new THREE.TextureLoader();
  const track = <T extends THREE.Texture>(t: T): T => {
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

  // 12. Faded grass depressed couch-like footprint + narrow spidery Lichtenberg scar in the middle!
  const [fpCanvas, fpCtx] = makeCanvas(512, 512);
  fpCtx.clearRect(0, 0, 512, 512);
  // Outer soft faded yellowed-grass halo
  const halo = fpCtx.createRadialGradient(256, 256, 60, 256, 256, 240);
  halo.addColorStop(0, 'rgba(138, 128, 76, 0.92)');
  halo.addColorStop(0.55, 'rgba(146, 134, 82, 0.72)');
  halo.addColorStop(0.82, 'rgba(128, 130, 82, 0.34)');
  halo.addColorStop(1, 'rgba(128, 130, 82, 0)');
  fpCtx.fillStyle = halo;
  fpCtx.beginPath();
  fpCtx.ellipse(256, 256, 198, 224, 0, 0, Math.PI * 2);
  fpCtx.fill();

  // Depressed oval body imprint (like moving a giant couch off the lawn)
  fpCtx.fillStyle = 'rgba(72, 66, 42, 0.42)';
  fpCtx.beginPath();
  fpCtx.ellipse(256, 256, 122, 162, 0, 0, Math.PI * 2);
  fpCtx.fill();
  fpCtx.strokeStyle = 'rgba(182, 168, 108, 0.45)';
  fpCtx.lineWidth = 6;
  fpCtx.stroke();

  // 8 stubby depressed tardigrade leg footprints (4 per side!)
  [158, 224, 290, 356].forEach((ly) => {
    [-1, 1].forEach((side) => {
      const lx = 256 + side * (ly === 158 || ly === 356 ? 128 : 148);
      fpCtx.fillStyle = 'rgba(54, 48, 30, 0.72)';
      fpCtx.beginPath();
      fpCtx.ellipse(lx, ly, 30, 24, side * 0.2, 0, Math.PI * 2);
      fpCtx.fill();
      fpCtx.strokeStyle = 'rgba(188, 174, 114, 0.52)';
      fpCtx.lineWidth = 3;
      fpCtx.stroke();
    });
  });

  // Narrow spidery Lichtenberg lightning scar right in the middle!
  const drawBranch = (x: number, y: number, angle: number, len: number, width: number, depth: number) => {
    if (depth <= 0 || len < 6) return;
    const steps = 4;
    let cx = x;
    let cy = y;
    let ca = angle;
    for (let s = 0; s < steps; s++) {
      ca += (Math.random() - 0.5) * 0.7;
      const nx = cx + Math.cos(ca) * (len / steps);
      const ny = cy + Math.sin(ca) * (len / steps);
      // Charred soot edge
      fpCtx.strokeStyle = 'rgba(22, 18, 16, 0.85)';
      fpCtx.lineWidth = width + 2.5;
      fpCtx.lineCap = 'round';
      fpCtx.beginPath();
      fpCtx.moveTo(cx, cy);
      fpCtx.lineTo(nx, ny);
      fpCtx.stroke();
      // Faint electric mineral inner line
      fpCtx.strokeStyle = 'rgba(130, 210, 240, 0.52)';
      fpCtx.lineWidth = Math.max(0.8, width * 0.45);
      fpCtx.beginPath();
      fpCtx.moveTo(cx, cy);
      fpCtx.lineTo(nx, ny);
      fpCtx.stroke();
      cx = nx;
      cy = ny;
      if (s === 1 || s === 2) {
        drawBranch(cx, cy, ca + (Math.random() > 0.5 ? 0.65 : -0.65), len * 0.56, width * 0.62, depth - 1);
      }
    }
  };
  for (let i = 0; i < 6; i++) {
    drawBranch(256, 256, (i / 6) * Math.PI * 2 + 0.18, 92 + Math.random() * 28, 3.6, 3);
  }
  const fpGlow = fpCtx.createRadialGradient(256, 256, 2, 256, 256, 28);
  fpGlow.addColorStop(0, 'rgba(20, 18, 16, 0.95)');
  fpGlow.addColorStop(0.5, 'rgba(120, 215, 255, 0.48)');
  fpGlow.addColorStop(1, 'rgba(120, 215, 255, 0)');
  fpCtx.fillStyle = fpGlow;
  fpCtx.beginPath();
  fpCtx.arc(256, 256, 28, 0, Math.PI * 2);
  fpCtx.fill();

  const footprintScarTex = track(finalizeColorTex(fpCanvas, 1, 1, maxAniso));
  footprintScarTex.wrapS = THREE.ClampToEdgeWrapping;
  footprintScarTex.wrapT = THREE.ClampToEdgeWrapping;

  // 13. Warm layered sandstone for Flintstones × Jetsons mesas & quarry vaults
  const [ssCanvas, ssCtx] = makeCanvas(512, 512);
  ssCtx.fillStyle = '#c88b63';
  ssCtx.fillRect(0, 0, 512, 512);
  const bands = ['#d99f73', '#be7d55', '#cf9369', '#a96c4a', '#dda980'];
  for (let y = 0; y < 512; y += 36) {
    ssCtx.fillStyle = bands[(y / 36) % bands.length];
    ssCtx.fillRect(0, y, 512, 36);
    ssCtx.fillStyle = 'rgba(72, 38, 22, 0.18)';
    ssCtx.fillRect(0, y, 512, 4);
  }
  for (let i = 0; i < 3200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ssCtx.fillStyle = Math.random() > 0.5 ? 'rgba(255,232,205,0.12)' : 'rgba(65,32,18,0.14)';
    ssCtx.fillRect(x, y, 3, 2);
  }
  const sandstoneMap = track(finalizeColorTex(ssCanvas, 3, 2, maxAniso));

  // 14. Weathered Wardenclyffe masonry brick
  const [brCanvas, brCtx] = makeCanvas(512, 512);
  brCtx.fillStyle = '#3b332f';
  brCtx.fillRect(0, 0, 512, 512);
  const brickColors = ['#7c4a3c', '#895342', '#6e4338', '#915b49', '#643d34'];
  for (let row = 0; row < 16; row++) {
    const y = row * 32;
    const offset = (row % 2) * 32;
    for (let col = -1; col < 9; col++) {
      const x = col * 64 + offset;
      brCtx.fillStyle = brickColors[(row * 7 + col * 3 + 10) % brickColors.length];
      brCtx.fillRect(x + 2, y + 2, 60, 28);
      brCtx.fillStyle = 'rgba(255,220,190,0.08)';
      brCtx.fillRect(x + 2, y + 2, 60, 4);
    }
  }
  const brickMap = track(finalizeColorTex(brCanvas, 3, 2, maxAniso));

  // 15. Cosmic nebula & luminous quantum foam bubbles
  const [fmCanvas, fmCtx] = makeCanvas(512, 512);
  const fmBg = fmCtx.createLinearGradient(0, 0, 512, 512);
  fmBg.addColorStop(0, '#0c1026');
  fmBg.addColorStop(0.5, '#192147');
  fmBg.addColorStop(1, '#261438');
  fmCtx.fillStyle = fmBg;
  fmCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 160; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 1 + Math.random() * 2.2;
    fmCtx.fillStyle = i % 3 === 0 ? 'rgba(130,220,255,0.8)' : 'rgba(255,244,218,0.82)';
    fmCtx.beginPath();
    fmCtx.arc(x, y, r, 0, Math.PI * 2);
    fmCtx.fill();
  }
  for (let i = 0; i < 65; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 6 + Math.random() * 22;
    const g = fmCtx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, i % 2 === 0 ? 'rgba(100,220,255,0.25)' : 'rgba(206,147,216,0.22)');
    g.addColorStop(0.85, 'rgba(140,210,255,0.08)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    fmCtx.fillStyle = g;
    fmCtx.beginPath();
    fmCtx.arc(x, y, r, 0, Math.PI * 2);
    fmCtx.fill();
  }
  const foamStarMap = track(finalizeColorTex(fmCanvas, 2, 1, maxAniso));

  // 16. Dark brushed alloy panels with cyan/gold circuit seams
  const [cmCanvas, cmCtx] = makeCanvas(512, 512);
  cmCtx.fillStyle = '#1b2433';
  cmCtx.fillRect(0, 0, 512, 512);
  for (let py = 0; py < 4; py++) {
    for (let px = 0; px < 4; px++) {
      const x = px * 128;
      const y = py * 128;
      cmCtx.fillStyle = (px + py) % 2 === 0 ? '#212d3f' : '#1d2738';
      cmCtx.fillRect(x + 4, y + 4, 120, 120);
      cmCtx.strokeStyle = 'rgba(128, 240, 255, 0.34)';
      cmCtx.lineWidth = 2;
      cmCtx.strokeRect(x + 6, y + 6, 116, 116);
      cmCtx.strokeStyle = 'rgba(255, 213, 79, 0.28)';
      cmCtx.beginPath();
      cmCtx.moveTo(x + 22, y + 64);
      cmCtx.lineTo(x + 106, y + 64);
      cmCtx.stroke();
      cmCtx.fillStyle = '#607d8b';
      [
        [x + 14, y + 14],
        [x + 114, y + 14],
        [x + 14, y + 114],
        [x + 114, y + 114],
      ].forEach(([rx, ry]) => {
        cmCtx.beginPath();
        cmCtx.arc(rx, ry, 3, 0, Math.PI * 2);
        cmCtx.fill();
      });
    }
  }
  const circuitMetalMap = track(finalizeColorTex(cmCanvas, 2, 2, maxAniso));

  // 17. Sun-baked terracotta promenade tiles for New Bedrock
  const [ttCanvas, ttCtx] = makeCanvas(512, 512);
  ttCtx.fillStyle = '#8b5742';
  ttCtx.fillRect(0, 0, 512, 512);
  const tPalette = ['#d89770', '#c8835e', '#e1a980', '#cf8d68'];
  for (let ty = 0; ty < 8; ty++) {
    for (let tx = 0; tx < 8; tx++) {
      ttCtx.fillStyle = tPalette[(tx * 3 + ty * 5) % tPalette.length];
      ttCtx.fillRect(tx * 64 + 3, ty * 64 + 3, 58, 58);
      ttCtx.strokeStyle = 'rgba(72, 36, 22, 0.26)';
      ttCtx.lineWidth = 2;
      ttCtx.strokeRect(tx * 64 + 5, ty * 64 + 5, 54, 54);
    }
  }
  const terracottaTileMap = track(finalizeColorTex(ttCanvas, 4, 4, maxAniso));

  // 18. Prismatic 4-quadrant spectrometer calibration plate (matches alien lab graphic!)
  const [spCanvas, spCtx] = makeCanvas(256, 256);
  const gTL = spCtx.createLinearGradient(0, 0, 128, 128);
  gTL.addColorStop(0, '#ff1744');
  gTL.addColorStop(1, '#ffea00');
  spCtx.fillStyle = gTL;
  spCtx.fillRect(0, 0, 128, 128);
  const gTR = spCtx.createLinearGradient(128, 0, 256, 128);
  gTR.addColorStop(0, '#d500f9');
  gTR.addColorStop(1, '#ff9100');
  spCtx.fillStyle = gTR;
  spCtx.fillRect(128, 0, 128, 128);
  const gBL = spCtx.createLinearGradient(0, 128, 128, 256);
  gBL.addColorStop(0, '#00e5ff');
  gBL.addColorStop(1, '#00e676');
  spCtx.fillStyle = gBL;
  spCtx.fillRect(0, 128, 128, 128);
  const gBR = spCtx.createLinearGradient(128, 128, 256, 256);
  gBR.addColorStop(0, '#2979ff');
  gBR.addColorStop(1, '#64ffda');
  spCtx.fillStyle = gBR;
  spCtx.fillRect(128, 128, 128, 128);
  spCtx.strokeStyle = '#ffffff';
  spCtx.lineWidth = 6;
  spCtx.strokeRect(3, 3, 250, 250);
  spCtx.beginPath();
  spCtx.moveTo(128, 0);
  spCtx.lineTo(128, 256);
  spCtx.moveTo(0, 128);
  spCtx.lineTo(256, 128);
  spCtx.stroke();
  const spectrumTex = track(finalizeColorTex(spCanvas, 1, 1, maxAniso));
  spectrumTex.wrapS = THREE.ClampToEdgeWrapping;
  spectrumTex.wrapT = THREE.ClampToEdgeWrapping;

  // 19. Brushed steel plate with rivets & subtle bevel grooves (for blast doors & lever housings)
  const [bmCanvas, bmCtx] = makeCanvas(512, 512);
  bmCtx.fillStyle = '#5a6672';
  bmCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 2) {
    const shade = 78 + Math.floor(Math.random() * 28);
    bmCtx.fillStyle = `rgba(${shade},${shade + 8},${shade + 16},0.28)`;
    bmCtx.fillRect(0, y, 512, 1.5);
  }
  bmCtx.strokeStyle = 'rgba(20, 26, 32, 0.55)';
  bmCtx.lineWidth = 8;
  bmCtx.strokeRect(20, 20, 472, 472);
  bmCtx.strokeStyle = 'rgba(210, 224, 236, 0.25)';
  bmCtx.lineWidth = 3;
  bmCtx.strokeRect(28, 28, 456, 456);
  // Corner industrial rivets
  for (let i = 44; i <= 468; i += 60) {
    [44, 468].forEach((pos) => {
      bmCtx.fillStyle = '#2c353e';
      bmCtx.beginPath();
      bmCtx.arc(i, pos, 5, 0, Math.PI * 2);
      bmCtx.arc(pos, i, 5, 0, Math.PI * 2);
      bmCtx.fill();
      bmCtx.fillStyle = '#9aa8b6';
      bmCtx.beginPath();
      bmCtx.arc(i - 1.5, pos - 1.5, 2, 0, Math.PI * 2);
      bmCtx.arc(pos - 1.5, i - 1.5, 2, 0, Math.PI * 2);
      bmCtx.fill();
    });
  }
  const brushedMetalTex = track(finalizeColorTex(bmCanvas, 1, 1, maxAniso));

  // 20. Unmistakable lever quadrant gauge ("OFF" -> "PULL" -> "ON")
  const [lgCanvas, lgCtx] = makeCanvas(256, 256);
  lgCtx.fillStyle = '#1e2630';
  lgCtx.fillRect(0, 0, 256, 256);
  const zones: Array<[number, number, string]> = [
    [Math.PI, Math.PI * 1.33, '#ff5252'],
    [Math.PI * 1.33, Math.PI * 1.66, '#ffd54f'],
    [Math.PI * 1.66, Math.PI * 2, '#69f0ae'],
  ];
  zones.forEach(([a0, a1, col]) => {
    lgCtx.strokeStyle = col;
    lgCtx.lineWidth = 24;
    lgCtx.beginPath();
    lgCtx.arc(128, 178, 86, a0, a1);
    lgCtx.stroke();
  });
  lgCtx.fillStyle = '#fff8eb';
  lgCtx.font = '700 26px "JetBrains Mono", monospace';
  lgCtx.textAlign = 'center';
  lgCtx.fillText('OFF', 48, 212);
  lgCtx.fillText('PULL', 128, 62);
  lgCtx.fillText('ON', 208, 212);
  const leverGaugeTex = track(finalizeColorTex(lgCanvas, 1, 1, maxAniso));
  leverGaugeTex.wrapS = THREE.ClampToEdgeWrapping;
  leverGaugeTex.wrapT = THREE.ClampToEdgeWrapping;

  // 21. Obsidian & gold veined marble (Spider Queen's Vatican)
  const [omCanvas, omCtx] = makeCanvas(512, 512);
  omCtx.fillStyle = '#1b1024';
  omCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 28; i++) {
    omCtx.strokeStyle = i % 3 === 0 ? 'rgba(218,175,78,0.42)' : 'rgba(138,86,184,0.28)';
    omCtx.lineWidth = 1.5 + Math.random() * 3.5;
    omCtx.beginPath();
    let vx = Math.random() * 512;
    let vy = Math.random() * 512;
    omCtx.moveTo(vx, vy);
    for (let s = 0; s < 6; s++) {
      vx += (Math.random() - 0.5) * 110;
      vy += Math.random() * 85;
      omCtx.lineTo(vx, vy);
    }
    omCtx.stroke();
  }
  const obsidianMarbleTex = track(finalizeColorTex(omCanvas, 3, 3, maxAniso));

  // 22. Gothic arachnid stained-glass rose window (Spider Queen's Vatican)
  const [sgCanvas, sgCtx] = makeCanvas(512, 512);
  sgCtx.fillStyle = '#120819';
  sgCtx.fillRect(0, 0, 512, 512);
  const sgCols = ['#d500f9', '#ffd54f', '#ff1744', '#651fff', '#ff9100'];
  for (let r = 230; r > 30; r -= 42) {
    for (let i = 0; i < 12; i++) {
      const a0 = (i / 12) * Math.PI * 2;
      const a1 = ((i + 1) / 12) * Math.PI * 2;
      sgCtx.fillStyle = sgCols[(i + Math.floor(r / 42)) % sgCols.length];
      sgCtx.beginPath();
      sgCtx.moveTo(256, 256);
      sgCtx.arc(256, 256, r, a0, a1);
      sgCtx.closePath();
      sgCtx.fill();
      sgCtx.strokeStyle = '#120819';
      sgCtx.lineWidth = 6;
      sgCtx.stroke();
    }
  }
  // Spider-web filigree concentric rings
  sgCtx.strokeStyle = '#ffd54f';
  sgCtx.lineWidth = 3;
  [70, 120, 175, 228].forEach((r) => {
    sgCtx.beginPath();
    sgCtx.arc(256, 256, r, 0, Math.PI * 2);
    sgCtx.stroke();
  });
  const stainedGlassTex = track(finalizeColorTex(sgCanvas, 1, 1, maxAniso));
  stainedGlassTex.wrapS = THREE.ClampToEdgeWrapping;
  stainedGlassTex.wrapT = THREE.ClampToEdgeWrapping;

  // 23. Origami parchment grid paper (Paper Fairy Dimension)
  const [pgCanvas, pgCtx] = makeCanvas(512, 512);
  pgCtx.fillStyle = '#f6eedc';
  pgCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i++) {
    pgCtx.fillStyle = Math.random() > 0.5 ? 'rgba(180,150,110,0.08)' : 'rgba(255,255,255,0.22)';
    pgCtx.fillRect(Math.random() * 512, Math.random() * 512, 4, 2);
  }
  pgCtx.strokeStyle = 'rgba(108, 138, 186, 0.28)';
  pgCtx.lineWidth = 2;
  for (let g = 0; g <= 512; g += 32) {
    pgCtx.beginPath();
    pgCtx.moveTo(g, 0);
    pgCtx.lineTo(g, 512);
    pgCtx.moveTo(0, g);
    pgCtx.lineTo(512, g);
    pgCtx.stroke();
  }
  // Diagonal fold creases
  pgCtx.strokeStyle = 'rgba(165, 135, 95, 0.28)';
  pgCtx.lineWidth = 3;
  pgCtx.beginPath();
  pgCtx.moveTo(0, 0);
  pgCtx.lineTo(512, 512);
  pgCtx.moveTo(512, 0);
  pgCtx.lineTo(0, 512);
  pgCtx.stroke();
  const parchmentGridTex = track(finalizeColorTex(pgCanvas, 4, 4, maxAniso));

  // 24. Swirling teal-white quantum foam & Mist of Coherence ripple surface
  const [cm2Canvas, cm2Ctx] = makeCanvas(512, 512);
  cm2Ctx.fillStyle = '#113044';
  cm2Ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const rad = 12 + Math.random() * 34;
    const gr = cm2Ctx.createRadialGradient(x, y, 2, x, y, rad);
    gr.addColorStop(0, 'rgba(150, 245, 255, 0.42)');
    gr.addColorStop(0.65, 'rgba(80, 195, 235, 0.14)');
    gr.addColorStop(1, 'rgba(17, 48, 68, 0)');
    cm2Ctx.fillStyle = gr;
    cm2Ctx.beginPath();
    cm2Ctx.arc(x, y, rad, 0, Math.PI * 2);
    cm2Ctx.fill();
    cm2Ctx.strokeStyle = 'rgba(220, 252, 255, 0.26)';
    cm2Ctx.lineWidth = 2;
    cm2Ctx.beginPath();
    cm2Ctx.arc(x, y, rad * 0.7, 0, Math.PI * 2);
    cm2Ctx.stroke();
  }
  const coherenceMistTex = track(finalizeColorTex(cm2Canvas, 3, 3, maxAniso));

  // 25. Organic luminous biological B-Tree wetware floor/panel texture (Aeons Conservatory)
  const [wtCanvas, wtCtx] = makeCanvas(512, 512);
  wtCtx.fillStyle = '#081f24';
  wtCtx.fillRect(0, 0, 512, 512);
  wtCtx.strokeStyle = 'rgba(100, 255, 218, 0.46)';
  wtCtx.lineWidth = 3;
  const drawBTree = (x: number, y: number, len: number, ang: number, depth: number) => {
    if (depth <= 0) {
      wtCtx.fillStyle = '#ffe082';
      wtCtx.beginPath();
      wtCtx.arc(x, y, 5, 0, Math.PI * 2);
      wtCtx.fill();
      return;
    }
    const nx = x + Math.cos(ang) * len;
    const ny = y + Math.sin(ang) * len;
    wtCtx.beginPath();
    wtCtx.moveTo(x, y);
    wtCtx.lineTo(nx, ny);
    wtCtx.stroke();
    drawBTree(nx, ny, len * 0.68, ang - 0.55, depth - 1);
    drawBTree(nx, ny, len * 0.68, ang, depth - 1);
    drawBTree(nx, ny, len * 0.68, ang + 0.55, depth - 1);
  };
  drawBTree(256, 480, 96, -Math.PI / 2, 4);
  const wetwareBTreeTex = track(finalizeColorTex(wtCanvas, 2, 2, maxAniso));

  // 26. Emerald-jade hexagonal reptilian cryo-medical tiles
  const [rsCanvas, rsCtx] = makeCanvas(512, 512);
  rsCtx.fillStyle = '#0f2b29';
  rsCtx.fillRect(0, 0, 512, 512);
  const drawHex = (cx: number, cy: number, r: number, fill: string) => {
    rsCtx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const hx = cx + Math.cos(a) * r;
      const hy = cy + Math.sin(a) * r;
      if (i === 0) rsCtx.moveTo(hx, hy);
      else rsCtx.lineTo(hx, hy);
    }
    rsCtx.closePath();
    rsCtx.fillStyle = fill;
    rsCtx.fill();
    rsCtx.strokeStyle = 'rgba(100, 255, 218, 0.35)';
    rsCtx.lineWidth = 2.5;
    rsCtx.stroke();
  };
  for (let row = 0; row < 10; row++) {
    for (let col = 0; col < 10; col++) {
      const cx = col * 62 + (row % 2) * 31;
      const cy = row * 54;
      drawHex(cx, cy, 28, (row + col) % 3 === 0 ? '#184e48' : '#143c38');
    }
  }
  const reptileScaleTex = track(finalizeColorTex(rsCanvas, 3, 3, maxAniso));

  const loadArtTexture = (relativePath: string, offsetX = 0, repeatX = 1): THREE.Texture => {
    const tex = artLoader.load(relativePath, (loaded) => {
      loaded.needsUpdate = true;
    });
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.offset.set(offsetX, 0);
    tex.repeat.set(repeatX, 1);
    tex.anisotropy = maxAniso;
    return track(tex);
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
    footprintScarTex,
    sandstoneMap,
    brickMap,
    foamStarMap,
    circuitMetalMap,
    terracottaTileMap,
    spectrumTex,
    brushedMetalTex,
    leverGaugeTex,
    obsidianMarbleTex,
    stainedGlassTex,
    parchmentGridTex,
    coherenceMistTex,
    wetwareBTreeTex,
    reptileScaleTex,
    makeSignTexture,
    loadArtTexture,
    dispose: () => {
      created.forEach((t) => t.dispose());
    },
  };
}
