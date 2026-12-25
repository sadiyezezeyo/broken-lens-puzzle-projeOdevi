import * as THREE from 'three';

let cachedGradientMap: THREE.DataTexture | null = null;

/** 4 kademeli cel-shading (Toon) ışık geçiş dokusu */
export function getToonGradientMap(): THREE.DataTexture {
  if (cachedGradientMap) return cachedGradientMap;

  const colors = new Uint8Array([
    65, 65, 65, 255,
    130, 130, 130, 255,
    200, 200, 200, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(colors, 4, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;

  cachedGradientMap = tex;
  return tex;
}
