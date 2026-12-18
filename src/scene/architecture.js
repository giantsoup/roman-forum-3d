import * as THREE from 'three';

export function block(parent, mat, x,y,z,w,h,d) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), mat);
  mesh.position.set(x,y,z);
  parent.add(mesh);
  return mesh;
}

// Build the edge as a continuous scalloped contour. Holes touching an
// exterior edge can leave spurious triangles in an extruded shape.
export function arcade(width, height, depth, count, mat, opening = .78, spring = .57) {
  const shape = new THREE.Shape();
  const span = width/count;
  const radius = Math.min(span*opening/2, height*(.95-spring));
  shape.moveTo(-width/2,0);
  for(let i=0;i<count;i++) {
    const center = -width/2 + (i+.5)*span;
    shape.lineTo(center-radius, 0);
    shape.lineTo(center-radius, height*spring);
    shape.absarc(center,height*spring,radius,Math.PI,0,true);
    shape.lineTo(center+radius,0);
  }
  shape.lineTo(width/2,0);
  shape.lineTo(width/2,height);
  shape.lineTo(-width/2,height);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape,{depth,curveSegments:6,bevelEnabled:false});
  geo.translate(0,0,-depth/2);
  const uv = geo.attributes.uv;
  for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)/14,uv.getY(i)/14);
  return new THREE.Mesh(geo,mat);
}

export function amphitheatre(group, ancient, mats) {
  const n = 40;
  const arc = Math.PI*2/n;
  const ring = i => new THREE.Vector3(20*Math.cos(i*arc),0,16*Math.sin(i*arc));
  const bay = arcade(1, 1.13, .36, 1, mats.now.travertine,.69,.57);
  for(let i=0; i<n; i++) {
    const start = ring(i), end = ring(i+1);
    const middle = start.clone().lerp(end,.5);
    const angle = -Math.atan2(end.z-start.z,end.x-start.x);
    const width = start.distanceTo(end);
    const full = middle.z<-.5;
    for(let level=0;level<3;level++) {
      const present = full || level<2;
      const layer = present ? group : ancient;
      const mat = present ? mats.now.travertine : mats.ancient.travertine;
      const part = bay.clone();
      part.material = mat;
      part.scale.set(width+.06,3.6/1.13,3.5);
      part.position.set(middle.x,level*3.6,middle.z);
      part.rotation.y = angle;
      layer.add(part);
      block(layer,mat,middle.x,level*3.6+3.56,middle.z,width+.18,.25,1.62).rotation.y = angle;
    }
    const layer = full ? group : ancient;
    const mat = full ? mats.now.travertine : mats.ancient.travertine;
    block(layer,mat,middle.x,12.14,middle.z,width+.12,2.76,1.24).rotation.y = angle;
    block(layer,mat,middle.x,13.55,middle.z,width+.19,.3,1.7).rotation.y = angle;
    if(i%2===0) {
      block(layer,mat,start.x,12.2,start.z,.45,2.7,1.57).rotation.y = angle;
      block(ancient,mats.ancient.travertine,start.x,15,start.z,.12,3,.12);
    }
  }
  for(let i=0;i<7;i++) {
    const r=.49+.052*i;
    const steps = new THREE.Mesh(new THREE.RingGeometry(1-.062/r,1,40),mats.now.travertineDark);
    steps.scale.set(20*r,1,16*r);
    steps.position.y=1+i*.88;
    // Open seating rings leave the central arena visible.
    steps.geometry.rotateX(-Math.PI/2);
    group.add(steps);
  }
}

export function basilicaVaults(group, mats) {
  const vault = arcade(24,13,6.2,3,mats.now.brick,.86,.63);
  vault.position.set(0,1.2,-3.6);
  group.add(vault);
  const trim = mats.now.concreteCore;
  const shade = mats.now.brickDark;
  for(const x of [-8,0,8]) {
    // Octagonal coffers under the barrel vaults.
    for(let i=0;i<9;i++) {
      const a = (i+.5)*Math.PI/9;
      for(let j=0;j<5;j++) {
        const panel = new THREE.Mesh(new THREE.RingGeometry(.35,.54,8),trim);
        panel.position.set(x+3.36*Math.cos(a),9.39+3.36*Math.sin(a),-1.19-j*1.21);
        panel.rotation.order='ZXY';
        panel.rotation.z=a-Math.PI/2;
        panel.rotation.x=Math.PI/2;
        group.add(panel);
      }
    }
    if(x!==0) {
      for(const y of [1.2,5.95]) {
        const windows = arcade(8,4.75,.75,3,shade,.65,.62);
        windows.position.set(x,y,-6.9);
        group.add(windows);
      }
      block(group,shade,x,12.4,-6.9,8,3.4,.75);
    } else {
      const apse = new THREE.Mesh(new THREE.CylinderGeometry(3.8,3.8,11.2,16,1,true,Math.PI/2,Math.PI),shade.clone());
      apse.material.side = THREE.DoubleSide;
      apse.position.set(0,6.8,-6.5);
      group.add(apse);
      block(group,shade,0,12.9,-6.9,8,2.5,.8);
      for(let i=-2;i<=2;i++) {
        const a=i*.55;
        block(group,trim,3.64*Math.sin(a),5.4,-6.5-3.64*Math.cos(a),.44,7.9,.42).rotation.y=-a;
      }
    }
  }
  for(const x of [-11.6,-4,4,11.6]) {
    block(group,shade,x,5.28,-.38,1,8.2,.59);
    block(group,trim,x,9.36,-.38,1.32,.4,.82);
  }
  block(group,shade,0,14.4,-3.6,24.3,.46,6.55);
}

// Draw letters into a tiny local texture so the inscriptions remain legible
// when zoomed in, without loading fonts or extruding individual glyphs.
export function inscription(parent, lines, width, height, y, z) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = Math.max(72,Math.round(768*height/width));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f6eedb';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lineHeight = canvas.height/(lines.length+.38);
  ctx.font = 'bold '+Math.round(lineHeight*.86)+'px Georgia, serif';
  ctx.fillStyle = '#6a5441';
  lines.forEach((line,i)=>ctx.fillText(line,384,lineHeight*(i+.72),708));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(width,height),new THREE.MeshLambertMaterial({map:texture}));
  panel.position.set(0,y,z);
  if (z<0) panel.rotation.y=Math.PI;
  parent.add(panel);
}

export function decorateArch(g,width,height,depth,triple,mat,trim) {
  for(const sign of [1,-1]) {
    const front = sign*(depth/2+.06);
    const r=width*(triple?.14:.21), spring=height*(triple?.42:.45);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r+.1,.115,5,22,Math.PI),trim);
    rim.position.set(0,spring,front);
    g.add(rim);
    block(g,trim,0,spring+r+.15,front,.43,.5,.29);
    for (const side of [-1,1]) {
      block(g,trim,side*(r+.1),spring/2,front,.17,spring,.16);
      const supports = triple ? [.175,.418] : [.28,.443];
      for (const factor of supports) {
        const x = width*factor*side;
        block(g,trim,x,height*.063,sign*(depth/2+.23),.95,height*.126,.95);
        block(g,mat,x,height*.13,sign*(depth/2+.23),1.03,.14,1.02);
        block(g,trim,x,height*.735,sign*(depth/2+.23),1.12,.56,1.16);
        block(g,mat,x,height*.777,sign*(depth/2+.23),1.24,.19,1.26);
      }
      if(triple) {
        const x = side*width*.31;
        block(g,trim,x,height*.573,front,1.88,1.88,.14);
        block(g,mat,x,height*.573,front+sign*.08,1.7,1.69,.11);
        if (width>11.4) for(const j of [-1,1]) {
          const disk = new THREE.Mesh(new THREE.CylinderGeometry(.375,.375,.15,14),trim);
          disk.rotation.x = Math.PI/2;
          disk.position.set(x+j*.42,height*.597,front+sign*.19);
          g.add(disk);
        }
        if (width<11.4) for(let i=-2;i<=2;i++) {
          block(g,trim,x+i*.29,height*.59,front+sign*.16,.18,.59+Math.cos(i)*.19,.14).rotation.z=i*.14;
        }
        block(g,trim,x,height*.524,front+sign*.17,1.58,.16,.18);
      }
    }
    block(g,trim,0,height*.691,front,width+.22,.13,.41);
    for(let i=-9;i<=9;i++) block(g,mat,i*width/19,height*.704,front,.18,.16,.34);
    block(g,mat,0,height*.974,front,width+.1,.14,.34);
  }
}
