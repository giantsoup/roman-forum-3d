import * as THREE from 'three';
import { maps } from './textures.js';

const presets = {
  day: {
    sky: 0xb2d7ff,
    earth: 0xffdfbf,
    sun: 0xffedd4,
    fog: 0xc1d7e9,
    power: 3.03,
    bounce: 1.05,
    position: [78, 104, 56],
    exposure: 1.15
  },
  sunset: {
    sky: 0xd0dcff,
    earth: 0xf1b783,
    sun: 0xffbc77,
    fog: 0xf8c7aa,
    power: 3.05,
    bounce: 0.99,
    position: [-109, 42, 79],
    exposure: 1.22
  }
};

export function createLighting(scene, renderer) {
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: { panorama: { value: maps.sky }, sunset: { value: 0 }, sunDir: { value: new THREE.Vector3() } },
    vertexShader: `
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position.z=gl_Position.w;
      }`,
    fragmentShader: `
      varying vec3 ray;
      uniform sampler2D panorama;
      uniform float sunset;
      uniform vec3 sunDir;
      void main(){
        vec3 d=normalize(ray);
        float u=atan(d.z,d.x)-atan(sunDir.z,sunDir.x);
        float v=asin(clamp(d.y,0.,1.))*.63662;
        vec3 sky=texture2D(panorama,vec2(.60+u*.159155,clamp(.035+v*(1.+.70*sunset),.002,.997))).rgb;
        float sun=max(0.,dot(sunDir,d));
        vec3 day=mix(sky*vec3(.34,.79,1.56),vec3(.72,.82,.94),.36*exp(-9.*v));
        vec3 dusk=mix(sky*vec3(.72,.55,.67),vec3(1.26,.48,.21),.61*exp(-4.*v));
        // Fade the lower edge into the haze instead of stretching the last row of clouds.
        vec3 haze=mix(vec3(.54,.68,.82),vec3(1.,.68,.48),sunset);
        vec3 air=mix(haze,mix(day,dusk,sunset),smoothstep(-.08,.10,d.y));
        gl_FragColor=vec4(air+vec3(1.,.73,.43)*(pow(sun,18.)*.48+pow(sun,480.)*3.),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), skyMat);
  dome.frustumCulled = false;
  dome.renderOrder = 3;
  const hemi = new THREE.HemisphereLight();
  const sun = new THREE.DirectionalLight();
  const rim = new THREE.DirectionalLight(0xb0ceff, 0.34);
  rim.position.set(-45, 35, -90);
  sun.castShadow = true;
  const resolution = Math.min(renderer.capabilities.maxTextureSize, 2048);
  sun.shadow.mapSize.set(resolution, resolution);
  sun.shadow.bias = -0.00011;
  sun.shadow.normalBias = 0.047;
  sun.shadow.radius = 2.0;
  scene.add(dome, hemi, sun, sun.target, rim);
  scene.fog = new THREE.Fog(0xe1e6e5, 80, 300);
  let preset = presets.day;
  function setLight(key) {
    preset = presets[key];
    hemi.color.set(preset.sky);
    hemi.groundColor.set(preset.earth);
    hemi.intensity = preset.bounce;
    sun.color.set(preset.sun);
    sun.intensity = preset.power;
    skyMat.uniforms.sunDir.value.fromArray(preset.position).normalize();
    skyMat.uniforms.sunset.value = Number(key === 'sunset');
    scene.fog.color.set(preset.fog);
    renderer.toneMappingExposure = preset.exposure;
    renderer.shadowMap.needsUpdate = true;
  }
  setLight('day');

  const center = new THREE.Vector3(Infinity, 0, 0);
  let lastRadius = 0;
  // Reuse static shadow maps during orbit. Tighten the light frustum for details.
  function frame(camera, target, moving) {
    const distance = camera.position.distanceTo(target);
    // Keep the far side of the valley legible in the high overview.
    scene.fog.near = Math.max(25, distance * 0.99);
    scene.fog.far = distance + 207 + Math.min(140, distance * 0.55);
    const radius = distance > 96 ? 135 : Math.max(30, Math.ceil(distance / 15) * 15 + 12);
    if (
      lastRadius &&
      !renderer.shadowMap.needsUpdate &&
      (moving || (radius === lastRadius && center.distanceTo(target) < radius * 0.28))
    )
      return;
    lastRadius = radius;
    center.copy(target);
    sun.target.position.copy(center);
    sun.position.fromArray(preset.position).normalize().multiplyScalar(205).add(center);
    Object.assign(sun.shadow.camera, {
      left: -radius,
      right: radius,
      top: radius,
      bottom: -radius,
      near: 5,
      far: 405
    });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = radius * 0.00068;
    renderer.shadowMap.needsUpdate = true;
  }
  return { setLight, frame };
}
