import * as THREE from 'three';

// Measure sustained motion only. Ignore idle gaps and one-off frame stalls.
// A slow device can step down during a drag, then try full speed on a later
// gesture. Never reallocate a larger target in the middle of a swipe.
export function motionBudget(limit) {
  let previous = 0,
    slow = 0,
    fast = 0,
    reduced = false;
  return (moving, now) => {
    if (!moving) {
      if (fast >= 30) reduced = false;
      previous = slow = fast = 0;
      return limit;
    }
    const elapsed = now - previous;
    if (previous && elapsed < 150) {
      slow = elapsed > 23 ? slow + 1 : Math.max(0, slow - 1);
      fast = elapsed < 20 ? fast + 1 : 0;
      if (slow >= 5) reduced = true;
    }
    previous = now;
    return reduced ? Math.round(limit * 0.68) : limit;
  };
}

// Single depth-aware pass. Accentuate creases and contact shadows only after
// the camera settles, using the scene's own depth buffer rather than a second
// traversal with replacement materials.
export function createFinish(renderer) {
  const quadScene = new THREE.Scene();
  const quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const buffer = new THREE.WebGLRenderTarget(1, 1, {
    type: renderer.extensions.has('EXT_color_buffer_float') ? THREE.HalfFloatType : THREE.UnsignedByteType,
    depthTexture: new THREE.DepthTexture(1, 1, THREE.UnsignedIntType)
  });
  const uniforms = {
    colorImage: { value: buffer.texture },
    depthImage: { value: buffer.depthTexture },
    invProj: { value: new THREE.Matrix4() },
    pixel: { value: new THREE.Vector2() },
    still: { value: false },
    strength: { value: 1.0 }
  };
  const finish = new THREE.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      varying vec2 vUv;
      void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform sampler2D colorImage;
      uniform highp sampler2D depthImage;
      uniform mat4 invProj;
      uniform vec2 pixel;
      uniform bool still;
      uniform float strength;
      vec3 point(vec2 xy) {
        float z = texture2D(depthImage,xy).x;
        vec4 p = invProj * vec4(xy*2.-1.,z*2.-1.,1.);
        return p.xyz / p.w;
      }
      vec3 slope(vec3 p, vec2 d) {
        vec3 a=point(vUv+d)-p, b=p-point(vUv-d);
        return abs(a.z)<abs(b.z) ? a : b;
      }
      float contact(){
        vec3 p=point(vUv);
        if(p.z < -440.) return 1.;
        vec3 n=normalize(cross(slope(p,vec2(pixel.x,0.)),slope(p,vec2(0.,pixel.y))));
        float radius=clamp(-p.z*.047,.7,4.3);
        float span=clamp(radius/(-p.z*invProj[1][1]*2.),pixel.y*4.,.06);
        float occ=0.;
        float angle=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))*6.2832;
        vec2 dir=vec2(cos(angle),sin(angle));
        for(int i=0;i<20;i++){
          float r=(float(i)+.5)/20.;
          dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
          vec2 st=vUv+vec2(pixel.x/pixel.y,1.)*dir*(span*r*r+pixel.y*1.25);
          vec3 delta=point(st)-p;
          float len=max(length(delta),.0001);
          occ+=max(0.,dot(n,delta)/len-.11)*(1.-smoothstep(.05*radius,radius*1.6,len));
        }
        return clamp(1.-occ*.108*strength,.48,1.);
      }
      void main(){
        vec3 c=texture2D(colorImage,vUv).rgb;
        if(still){
          vec3 a=texture2D(colorImage,vUv+vec2(pixel.x,0.)).rgb;
          vec3 b=texture2D(colorImage,vUv-vec2(pixel.x,0.)).rgb;
          vec3 d=texture2D(colorImage,vUv+vec2(0.,pixel.y)).rgb;
          vec3 e=texture2D(colorImage,vUv-vec2(0.,pixel.y)).rgb;
          vec3 mean=(a+b+d+e)*.25;
          float edge=smoothstep(.09,.44,length(mean-c));
          // Recover fine relief on stone without sharpening silhouettes.
          c=mix(c+clamp(c-mean,-.04,.04)*.26,mean,edge*.38);
          c*=contact();
        }
        c*=1.05-.32*dot(vUv-.5,vUv-.5);
        float luma = dot(c,vec3(.2126,.7152,.0722));
        c = mix(vec3(luma),c,1.07);
        c = max(c,vec3(0.));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
  quadScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), finish));
  const size = new THREE.Vector2();
  // Limit fill cost while dragging on high-DPI touchscreens. The next
  // settled frame always restores full resolution and contact shadows.
  const budget = motionBudget(matchMedia('(pointer: coarse)').matches ? 475000 : 590000);
  return function draw(scene, camera, moving) {
    renderer.getDrawingBufferSize(size);
    const motionPixels = budget(moving, performance.now());
    const scale = moving ? Math.min(1, Math.sqrt(motionPixels / (size.x * size.y))) : 1;
    const w = Math.max(1, Math.floor(size.x * scale)),
      h = Math.max(1, Math.floor(size.y * scale));
    buffer.setSize(w, h);
    uniforms.pixel.value.set(1 / w, 1 / h);
    uniforms.invProj.value.copy(camera.projectionMatrixInverse);
    uniforms.still.value = !moving;
    renderer.setRenderTarget(buffer);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(quadScene, quadCamera);
  };
}
