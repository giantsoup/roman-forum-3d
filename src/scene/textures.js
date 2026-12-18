import * as THREE from 'three';

// All maps are imported as data URIs, including in the standalone file.
export const maps = {};

export async function loadTextures(progress) {
  const images = import.meta.glob('../textures/*.webp', { eager: true, query: '?inline', import: 'default' });
  const loader = new THREE.TextureLoader();
  const files = Object.entries(images);
  const pending = new Set(files.map(([path]) => path.split('/').pop()));
  progress(0, files.length, [...pending]);
  await Promise.all(
    files.map(async ([path, uri]) => {
      const file = path.split('/').pop();
      const name = file.replace('.webp', '');
      const texture = await loader.loadAsync(uri).catch(() => {
        throw new Error(file);
      });
      texture.name = name;
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      texture.anisotropy = name === 'sky' ? 1 : ['basalt', 'paving', 'tile', 'field'].includes(name) ? 4 : 2;
      if (!name.endsWith('-n')) texture.colorSpace = THREE.SRGBColorSpace;
      maps[name] = texture;
      pending.delete(file);
      progress(files.length - pending.size, files.length, [...pending]);
    })
  );
}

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
    map: repeated(map) ?? null,
    ...(normalMap
      ? { normalMap: repeated(normalMap), normalScale: new THREE.Vector2(strength, strength) }
      : {})
  };
}
