import * as THREE from 'three';

// All maps are imported as data URIs, including in the standalone file.
const images = import.meta.glob('../textures/*.webp', { eager: true, query: '?inline', import: 'default' });
const loader = new THREE.TextureLoader();
const pending = [];
export const maps = {};
for (const [path, uri] of Object.entries(images)) {
  const name = path.split('/').pop().replace('.webp', '');
  let texture;
  pending.push(
    new Promise((resolve, reject) => {
      texture = loader.load(
        uri,
        () => resolve(),
        undefined,
        () => reject(new Error(name))
      );
    })
  );
  texture.name = name;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = name === 'sky' ? 1 : 4;
  if (!name.endsWith('-n')) texture.colorSpace = THREE.SRGBColorSpace;
  maps[name] = texture;
}
export const texturesReady = Promise.all(pending);

export function surface(name, strength = 0.5, x = 1, y = x) {
  const map = maps[name];
  const normalMap = maps[name + '-n'];
  function repeated(tex) {
    if (!tex || (x === 1 && y === 1)) return tex;
    const result = tex.clone();
    result.repeat.set(x, y);
    return result;
  }
  return {
    map: repeated(map),
    ...(normalMap
      ? { normalMap: repeated(normalMap), normalScale: new THREE.Vector2(strength, strength) }
      : {})
  };
}
