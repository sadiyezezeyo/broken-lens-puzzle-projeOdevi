import * as THREE from 'three';

const cache = new Map<string, THREE.CanvasTexture>();

export function getSurfaceTexture(baseHex: string, speckHex: string, repeat = 10): THREE.CanvasTexture {
  const key = `${baseHex}-${speckHex}-${repeat}`;
  const existing = cache.get(key);
  if (existing) return existing;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  // Organic grain & variation
  for (let i = 0; i < 1600; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const y = (Math.cos(i * 78.233) * 24634.6345) % 1;
    const px = Math.abs(x) * size;
    const py = Math.abs(y) * size;
    const r = 1 + (i % 4);
    ctx.fillStyle = speckHex;
    ctx.globalAlpha = 0.08 + (i % 5) * 0.03;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}
