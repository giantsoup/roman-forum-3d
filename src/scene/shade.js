import { BufferAttribute } from 'three';

// The baked value measures how much nearby masonry blocks the sky.
// Keep the moving sun and specular highlights independent of this shade.
function addShade(shader) {
  shader.vertexShader =
    'attribute float shelter; varying float vShelter;\n' +
    shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvShelter = shelter;');
  shader.fragmentShader =
    'varying float vShelter;\n' +
    shader.fragmentShader.replace(
      '#include <aomap_fragment>',
      `
      #include <aomap_fragment>
      reflectedLight.indirectDiffuse *= 1. - .57 * vShelter;
      reflectedLight.directDiffuse *= 1. - .17 * vShelter;
    `
    );
}

// The fountains reflect a strip of pale sky at grazing angles. Ripples
// are spatial only, so a parked camera still sleeps between interactions.
function shadeWater(shader) {
  addShade(shader);
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <normal_fragment_maps>',
    `
    #include <normal_fragment_maps>
    vec2 wave = vMapUv * vec2(95.,156.) + 27. * sampledDiffuseColor.rg;
    vec2 tilt = sin(wave + 1.9*sin(wave.yx*.32)) + .58*sin(wave.yx*2.4-wave);
    normal = normalize(normal + mat3(viewMatrix) * vec3(tilt.x,0.,tilt.y) * .069);
    float angle = 1. - saturate(dot(normal, normalize(vViewPosition)));
    totalEmissiveRadiance += vec3(.23,.36,.49) * (.052 + angle*angle*.65);
  `
  );
}

export function applyShade(root, bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let start = 0;
  root.traverse(({ geometry, material }) => {
    // Canvas inscription panels are added only in a browser.
    if (!material?.isMeshStandardMaterial) return;
    const count = geometry.attributes.position.count;
    if (view.getUint32(start, true) !== count) throw new Error('Rebuild monument shade');
    start += 4;
    const values = new Uint8Array(count);
    for (let i = 0; i < count; i++) {
      values[i] = ((bytes[start + (i >> 1)] >> (4 * (i & 1))) & 15) * 17;
    }
    start += Math.ceil(count / 2);
    geometry.setAttribute('shelter', new BufferAttribute(values, 1, true));
    material.onBeforeCompile = material.name === 'Pool' ? shadeWater : addShade;
  });
  if (start !== bytes.length) throw new Error('Unexpected monument shade data');
}
