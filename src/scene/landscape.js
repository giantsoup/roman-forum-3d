import * as THREE from 'three';

// Seeded detail keeps the same landscape on every device.
function randomSeries(seed) {
  return () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
}

export function groundTexture() {
  const random = randomSeries(481);
  const tile = document.createElement('canvas');
  tile.width = tile.height = 256;
  const ctx = tile.getContext('2d');
  ctx.fillStyle = '#efede6';
  ctx.fillRect(0,0,256,256);
  for (let i=0; i<9000; i++) {
    const r = i < 340 ? random()*12 : random()*1.8;
    ctx.fillStyle = i%2 ? 'rgba(104,88,52,.12)' : 'rgba(255,255,248,.55)';
    ctx.beginPath();
    ctx.ellipse(random()*256,random()*256,r,r*.65,random()*3,0,Math.PI*2);
    ctx.fill();
  }
  const map = new THREE.CanvasTexture(tile);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(15,12);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

export function addSurroundings(group, height) {
  const random = randomSeries(9871);
  const tmp = new THREE.Object3D();
  const blocks = [];
  const roofs = [];
  const woods = [];
  const stones = [];
  const hills = [];
  const facade = document.createElement('canvas');
  facade.width=128;
  facade.height=128;
  const paint = facade.getContext('2d');
  paint.fillStyle='#fff9f1';
  paint.fillRect(0,0,128,128);
  for(let row=0;row<4;row++) {
    paint.fillStyle='#eaded1';
    paint.fillRect(0,row*32+30,128,2);
    for(let col=0;col<4;col++) {
      paint.fillStyle='#ad9989';
      paint.fillRect(10+32*col,8+32*row,12,17);
      paint.fillStyle='#e9d8c8';
      paint.fillRect(8+32*col,25+32*row,16,2);
    }
  }
  const windowMap = new THREE.CanvasTexture(facade);
  windowMap.colorSpace = THREE.SRGBColorSpace;
  function addBatch(items, geo, shadows = false) {
    const mesh = new THREE.InstancedMesh(geo,new THREE.MeshLambertMaterial({flatShading:true}),items.length);
    items.forEach(([x,y,z,w,h,d,angle,tint],i) => {
      tmp.position.set(x,y,z);
      tmp.scale.set(w,h,d);
      tmp.rotation.y = angle;
      tmp.updateMatrix();
      mesh.setMatrixAt(i,tmp.matrix);
      mesh.setColorAt(i,new THREE.Color(tint));
    });
    if (items === blocks) mesh.material.map = windowMap;
    mesh.receiveShadow = shadows;
    mesh.castShadow = shadows;
    group.add(mesh);
  }

  const apron = new THREE.Mesh(new THREE.CircleGeometry(395,56),new THREE.MeshLambertMaterial({color:0x959961}));
  apron.rotation.x = -Math.PI/2;
  apron.position.y = -.6;
  group.add(apron);
  // Atmospheric backdrop outside the archaeological model.
  for(let i=0;i<42;i++) {
    const a = i*2.4, r = 224+random()*100;
    hills.push([Math.cos(a)*r,-13,Math.sin(a)*r,78,22+random()*25,62,a, i%2?0x889e86:0xa2ad91]);
  }
  for(let i=0;i<470;i++) {
    const a = i*2.4, r = 1 + random()*.86;
    const x = 12+Math.cos(a)*r*142, z=28+Math.sin(a)*r*114;
    const w = 6+random()*9, d=5+random()*7, h=6+random()*12;
    const yaw = Math.round(a*4)/4;
    const tint=[0xcaad8e,0xe5cda7,0xc99470,0xd4bda0,0xcbb5a2][i%5];
    blocks.push([x,h/2-1,z,w,h,d,yaw,tint]);
    roofs.push([x,h-.35,z,w*.76,1.8,d*.76,yaw+Math.PI/4,0xad6950]);
  }
  for(let i=0;i<300;i++) {
    const a=i*2.399, r=.88+random()*.35;
    const x=10+Math.cos(a)*140*r, z=28+Math.sin(a)*105*r;
    if(z>88 && Math.abs(x)<50) continue;
    const size=1.6+random()*3.3;
    woods.push([x,Math.min(height(x,z),5),z,size,size*(.75+random()),size,a,[0x496541,0x63783c,0x395d43][i%3]]);
  }
  // Tumbled limestone blocks at the edges of excavated foundations.
  for(const [cx,cz,length] of [[-40,14,28],[-23,-16,17],[8,-17,12],[42,-6,10],[18,29,18],[-6,57,15],[39,45,13],[-58,-31,11],[-37,-40,18],[62,1,13]]) {
    for(let i=0;i<26;i++) {
      const x = cx+(random()-.5)*length, z=cz+(random()-.5)*4;
      const s=.25+random()*.84;
      stones.push([x,height(x,z)+s*.14,z,s*1.5,s*.62,s,random()*3,i%2?0xc1ad90:0xe4d4bc]);
    }
  }
  addBatch(stones,new THREE.BoxGeometry(),true);
  addBatch(woods,new THREE.IcosahedronGeometry(1,0));
  addBatch(hills,new THREE.IcosahedronGeometry(1,1));
  addBatch(blocks,new THREE.BoxGeometry());
  addBatch(roofs,new THREE.ConeGeometry(1,1,4));
}
