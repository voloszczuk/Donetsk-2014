import * as THREE from 'three';

export function createRuralTrackTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#4c463f';
  ctx.fillRect(0, 0, 512, 512);

  // Gravel & dry earth speckle
  let seed = 1337;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < 22000; i++) {
    const x = Math.floor(rand() * 512);
    const y = Math.floor(rand() * 512);
    const shade = 52 + Math.floor(rand() * 55);
    ctx.fillStyle = `rgb(${shade + 8},${shade + 2},${shade - 6})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Twin wheel ruts
  ctx.fillStyle = 'rgba(34, 30, 26, 0.45)';
  ctx.fillRect(118, 0, 56, 512);
  ctx.fillRect(338, 0, 56, 512);

  // Puddle patches
  ctx.fillStyle = 'rgba(88, 98, 104, 0.52)';
  ctx.beginPath();
  ctx.ellipse(230, 140, 62, 24, 0.15, 0, Math.PI * 2);
  ctx.ellipse(310, 390, 74, 28, -0.2, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createFacadeTexture(seed = 1): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const palettes = [
    ['#6c665f', '#cfd5db', '#e8be6a'],
    ['#5d5852', '#c5c9ce', '#f2cf8d'],
    ['#4f5459', '#b8c0c8', '#a8c4d9'],
    ['#6e6259', '#d6d0c7', '#e6b86a']
  ];
  const [wall, frame, lit] = palettes[Math.abs(seed) % palettes.length];

  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 256, 512);

  // Horizontal trim / masonry bands
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  for (let y = 0; y < 512; y += 64) {
    ctx.fillRect(0, y, 256, 6);
  }

  let rng = (Math.abs(seed) + 1) * 9973;
  const nextRand = () => {
    rng = (rng * 1664525 + 1013904223) % 4294967296;
    return rng / 4294967296;
  };

  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < 4; col++) {
      const x = 18 + col * 58;
      const y = 18 + row * 64;
      ctx.fillStyle = frame;
      ctx.fillRect(x - 2, y - 2, 42, 40);

      const isLit = nextRand() > 0.72;
      ctx.fillStyle = isLit ? lit : '#252a30';
      ctx.fillRect(x, y, 38, 36);
    }
  }

  // Lower yard/plinth band
  ctx.fillStyle = '#34373b';
  ctx.fillRect(0, 448, 256, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
