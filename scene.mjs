import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const stone=new T.MeshLambertMaterial({color:0xe2c49f});
const roof=new T.MeshLambertMaterial({color:0x5e7776});
const dark=new T.MeshLambertMaterial({color:0x404c52});
const brick=new T.MeshLambertMaterial({color:0xb8866c});
const sandstone=new T.MeshLambertMaterial({color:0xd6c6a8});
const lead=new T.MeshLambertMaterial({color:0x657077});
const gold=new T.MeshLambertMaterial({color:0xb9a05b});
const tileRoof=new T.MeshLambertMaterial({color:0x956651});
const feather=new T.MeshLambertMaterial({color:0xfff7dd});
function model(group,geometry,material,x,y,z) {
  const mesh=new T.Mesh(geometry,material);
  mesh.position.set(x,y,z);
  group.add(mesh);
  return mesh;
}
const box=(g,w,h,d,x,y,z,m=stone)=>model(g,new T.BoxGeometry(w,h,d),m,x,y,z);
const column=(g,top,bottom,h,x,y,z,m=stone)=>model(g,new T.CylinderGeometry(top,bottom,h,9),m,x,y,z);
function dome(g,r,h,x,y,z,material=lead) {
  const mesh=model(g,new T.SphereGeometry(r,24,12,0,Math.PI*2,0,Math.PI/2),material,x,y,z);
  mesh.scale.y=h/r;
}
function line(g,points,material) {
  g.add(new T.Line(new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...p))),material));
}
function arch(g, width, height, x, y, z, yaw=0) {
  const radius=width/2, spring=height-radius;
  const shape=new T.Shape();
  shape.moveTo(-radius,0);
  shape.lineTo(radius,0);
  shape.lineTo(radius,spring);
  shape.absarc(0,spring,radius,0,Math.PI,false);
  shape.lineTo(-radius,0);
  const panel=model(g,new T.ShapeGeometry(shape,7),dark,x,y,z);
  panel.rotation.y=yaw;
}

function minaret(g,{x,z,height,radius,balconies,material=sandstone}) {
  const cap=height*.17, shaft=height-cap;
  box(g,radius*2.5,6,radius*2.5,x,3,z,material);
  column(g,radius*.69,radius,shaft,x,shaft/2,z,material);
  for(const fraction of balconies) {
    const y=height*fraction;
    column(g,radius*1.38,radius*.84,1.3,x,y-.8,z,material);
    column(g,radius*1.42,radius*1.42,.72,x,y,z,material);
    column(g,radius*1.32,radius*1.37,.75,x,y+.55,z,material);
  }
  column(g,.1,radius*.91,cap,x,shaft+cap*.5,z,lead);
  column(g,.045,.13,1.1,x,height+.55,z,gold);
}

function drum(g,r,h,x,y,z,material) {
  column(g,r,r,h,x,y+h/2,z,material);
  for(let i=0;i<16;i++) {
    const angle=i*Math.PI/8, distance=r+.12;
    arch(g,r*.085,h*.72,x+Math.sin(angle)*distance,y+.45,z+Math.cos(angle)*distance,angle);
  }
}

function hagiaSophia(g) {
  g.rotation.y=Math.PI*46/180;
  box(g,73,8,84,0,-2,0,brick);
  box(g,67,22,76,0,11,0,brick);
  box(g,42,18,52,0,27,0,brick);
  for(const side of [-1,1]) {
    const z=side*29;
    column(g,19,19,22,0,11,z,brick);
    dome(g,19,13,0,22,z);
    for(const x of [-13,13]) {
      column(g,8,8,13,x,6.5,z+side*12,brick);
      dome(g,8,6,x,13,z+side*12);
    }
    for(const dz of [-23,0,23]) {
      box(g,9,26,10,side*30,13,dz,brick);
      box(g,7,9,8,side*26,29,dz,brick);
      arch(g,3.1,6,side*33.65,14,dz+7,side*Math.PI/2);
    }
    const facade=side*37.9;
    for(let x=-20;x<=20;x+=8) arch(g,2.5,6,x,15,facade,side<0?Math.PI:0);
  }
  drum(g,16.2,5,0,36,0,brick);
  dome(g,16.4,13.5,0,41,0);
  column(g,.05,.38,1.65,0,55,0,gold);
  minaret(g,{x:-35,z:-38,height:52,radius:2.05,balconies:[.61]});
  minaret(g,{x:35,z:-36,height:58,radius:2.35,balconies:[.62]});
  minaret(g,{x:-37,z:36,height:58,radius:2.3,balconies:[.62]});
  minaret(g,{x:36,z:35,height:53,radius:2,balconies:[.60],material:brick});
}

function sultanahmet(g) {
  g.rotation.y=Math.PI*39/180;
  box(g,68,7,71,0,-2,0,sandstone);
  box(g,62,14,65,0,7,0,sandstone);
  box(g,42,11,45,0,17,0,sandstone);
  drum(g,12,5.3,0,27,0,sandstone);
  dome(g,12.2,10.6,0,32.3,0);
  column(g,.03,.27,1.25,0,43.3,0,gold);
  for(const side of [-1,1]) {
    for(const [x,z] of [[side*18,0],[0,side*20]]) {
      drum(g,10,3,x,17,z,sandstone);
      dome(g,10.3,8.8,x,20,z);
    }
    for(const z of [-21,21]) {
      column(g,4.2,4.4,19,side*22,9.5,z,sandstone);
      dome(g,4.6,3.5,side*22,19,z);
      minaret(g,{x:side*31,z:z<0?-28:30,height:z<0?62:64,radius:1.32,balconies:[.40,.54,.68]});
    }
    box(g,7.6,6.4,49,side*27,3.2,-56,sandstone);
    for(let z=-76;z<=-37;z+=7.8) {
      dome(g,3.9,2.65,side*27,6.4,z);
      arch(g,2.9,4.1,side*23.16,1,z,-side*Math.PI/2);
    }
    minaret(g,{x:side*31,z:-83,height:55,radius:1.25,balconies:[.47,.63]});
  }
  box(g,55,6.4,8,0,3.2,-81,sandstone);
  for(let x=-23.4;x<24;x+=7.8) dome(g,3.9,2.65,x,6.4,-81);
  column(g,3.6,3.7,3,0,1.5,-54,sandstone);
  dome(g,3.8,2,0,3,-54);
}

function topkapi(g,parts={}) {
  const fallbacks={
    kitchens:[36,-1,139],council:[-43,0,59],justice:[-57,0,61],gate:[-73,-1,184],
    baghdad:[42,0,-131],mecidiye:[147,-4,-80],audience:[45,0,24],treasury:[113,-3,1]
  };
  function section(key) {
    const part=new T.Group();
    part.position.fromArray(parts[key]?.offset || fallbacks[key]);
    part.rotation.y=-.46;
    g.add(part);
    return part;
  }
  const kitchens=section('kitchens');
  box(kitchens,21,16,163,0,3,0,sandstone);
  for(let i=0;i<10;i++) {
    const z= -72+i*16;
    dome(kitchens,9,4,0,11,z);
    arch(kitchens,2.2,5.4,10.54,3.7,z,Math.PI/2);
    for(const x of [-3.9,3.9]) {
      column(kitchens,1.02,1.44,4.4,x,15.6,z,brick);
      column(kitchens,.18,1.22,1.6,x,18.6,z,tileRoof);
    }
  }
  const council=section('council');
  box(council,14,11,25,0,3.8,0,sandstone);
  for(const z of [-7,0,7]) dome(council,4.2,3.3,0,9.3,z);
  const justice=section('justice');
  box(justice,8.1,29,8.1,0,12.5,0,sandstone);
  box(justice,9.6,1.2,9.6,0,26.8,0,stone);
  column(justice,3.8,4.1,5.2,0,29.5,0,sandstone);
  column(justice,.16,4.2,9.6,0,36.9,0,lead);
  for(let i=0;i<8;i++) {
    const a=i*Math.PI/4;
    arch(justice,1.15,2.65,Math.sin(a)*3.91,27.1,Math.cos(a)*3.91,a);
  }
  const gate=section('gate');
  box(gate,22,10,10,0,2.5,0,sandstone);
  arch(gate,4.4,6.2,0,0,5.02);
  for(const x of [-9.5,9.5]) {
    column(gate,3.4,3.75,12,x,4.8,0,sandstone);
    column(gate,.09,3.65,6,x,13.8,0,lead);
  }
  for(const [role,w,d,h,domed] of [
    ['baghdad',16,19,7,true],['mecidiye',26,18,9,false],
    ['audience',22,18,6,false],['treasury',19,55,10,false]
  ]) {
    const part=section(role);
    box(part,w,h+4,d,0,(h-4)/2,0,sandstone);
    box(part,w+.9,.55,d+.9,0,h,0,stone);
    if(domed) dome(part,w*.45,4.5,0,h,0);
    else box(part,w*.88,1.3,d*.9,0,h+.68,0,tileRoof);
    for(const side of [-1,1]) for(let x= -w*.36;x<=w*.4;x+=4) {
      arch(part,1.45,2.65,x,h*.45,side*(d/2+.02),side<0?Math.PI:0);
    }
  }
}

function batchLandmark(group) {
  const batches=new Map();
  const meshes=[];
  group.traverse(object=>{if(object.isMesh) meshes.push(object);});
  group.updateMatrixWorld(true);
  const inverse=group.matrixWorld.clone().invert();
  for(const mesh of meshes) {
    const geometry=mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    geometry.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,mesh.matrixWorld));
    if(!batches.has(mesh.material)) batches.set(mesh.material,[]);
    batches.get(mesh.material).push(geometry);
    mesh.removeFromParent();
    mesh.geometry.dispose();
  }
  for(const child of [...group.children]) if(child.isGroup) group.remove(child);
  for(const [material,geometry] of batches) {
    group.add(new T.Mesh(mergeGeometries(geometry),material));
    geometry.forEach(part=>part.dispose());
  }
}
export function landmark(item) {
  const g=new T.Group();
  g.position.set(item.position[0],item.ground || 0,item.position[1]);
  switch(item.kind) {
    case 'dome':
      if(item.id==='hagia') hagiaSophia(g);
      else sultanahmet(g);
      break;
    case 'tower': {
      if(item.id==='maiden') {
        const quay=column(g,13,14,2.2,0,.9,0,dark);
        quay.scale.set(1.28,1,.75);
        box(g,24,.45,14,0,2,0);
        for(const z of [-6.5,6.5]) box(g,23,2.6,1,0,3.2,z);
        for(const x of [-11,11]) box(g,1,2.6,13,x,3.2,0);
        box(g,11,4.2,10,4.8,4.1,0);
        box(g,6.2,12.3,6.2,2.8,8.15,0);
        box(g,7.2,.65,7.2,2.8,14.35,0);
        column(g,3.2,3.4,1.4,2.8,15.3,0);
        column(g,2.6,2.6,2.6,2.8,17.1,0,dark);
        for(let i=0;i<8;i++) {
          const angle=i*Math.PI/4;
          column(g,.11,.11,2.7,2.8+2.58*Math.cos(angle),17.1,2.58*Math.sin(angle));
        }
        dome(g,3,2.35,2.8,18.55,0);
        column(g,.06,.16,1.1,2.8,21.4,0,dark);
        break;
      }
      const h=item.height,r=8;
      column(g,r,r*1.06,h*.72,0,h*.36,0);
      column(g,r*1.15,r,h*.11,0,h*.775,0,dark);
      column(g,0,r*1.22,h*.17,0,h*.915,0,roof);
      break;
    }
    case 'palace':
      topkapi(g,item.parts);
      break;
    case 'bridge': {
      const [[ax,az],[bx,bz]]=item.span;
      const dx=bx-ax,dz=bz-az,length=Math.hypot(dx,dz);
      g.position.set((ax+bx)/2,0,(az+bz)/2); g.rotation.y=-Math.atan2(dz,dx);
      box(g,length,4,34,0,63,0,dark);
      for(const x of [-length*.344,length*.344]) {
        for(const z of [-17,17]) box(g,9,165,8,x,82.5,z);
        box(g,8,7,42,x,143,0);
      }
      const cable=new T.LineBasicMaterial({color:0x665d56});
      for(const z of [-17,17]){
        const n=32;
        const points=Array.from({length:n+1},(_,i)=>{
          const x=(i/n-.5)*length,t=Math.abs(x/length);
          const y=t<=.344?67+98*(t/.344)**2:165-100*(t-.344)/.156;
          return [x,y,z];
        });
        line(g,points,cable);
        const ties=[];
        for(const [x,y,z] of points) ties.push(x,65,z,x,y,z);
        g.add(new T.LineSegments(new T.BufferGeometry().setAttribute('position',
          new T.Float32BufferAttribute(ties,3)),cable));
      }
      break;
    }
  }
  batchLandmark(g);
  return g;
}
export function gull() {
  const root=new T.Group(), shape=new T.Group();
  root.add(shape);
  const body=model(shape,new T.SphereGeometry(1,12,8),feather,0,0,0);
  body.scale.set(.36,.32,1.22);
  model(shape,new T.SphereGeometry(.32,10,8),feather,0,.15,-.91);
  const beak=model(shape,new T.ConeGeometry(.14,.45,6),new T.MeshLambertMaterial({color:0xe9ad4d}),0,.06,-1.28);
  beak.rotation.x=-Math.PI/2;
  const wings=[-1,1].map(side=>{
    const group=new T.Group();
    const geom=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([
      0,0,-.6, side*1.65,.14,-.48, side*1.43,.04,.51,
      0,0,-.6, side*1.43,.04,.51, 0,0,.85,
      side*1.65,.14,-.48, side*3.45,.36,.39, side*1.43,.04,.51
    ],3));
    geom.addGroup(0,6,0);geom.addGroup(6,3,1);geom.computeVertexNormals();
    const mat=feather.clone();mat.side=T.DoubleSide;
    const tips=dark.clone();tips.side=T.DoubleSide;
    group.add(new T.Mesh(geom,[mat,tips]));shape.add(group);
    return group;
  });
  return {root,shape,wings};
}


export function waterfront(features) {
  const group=new T.Group();
  const quay=new T.MeshLambertMaterial({color:0x838178,side:T.DoubleSide});
  const facade=new T.MeshLambertMaterial({color:0xd9cbb6,side:T.DoubleSide});
  const hardscape=[], buildings=[];
  for (const feature of features) {
    if (feature.area) {
      const [start,...rest]=feature.points;
      const shape=new T.Shape();
      shape.moveTo(start[0],-start[1]);
      for(const [x,z] of rest) shape.lineTo(x,-z);
      shape.closePath();
      const depth=({palace:17,terminal:7,breakwater:2,bridge:2})[feature.kind] ?? 1.1;
      const geometry=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}).rotateX(-Math.PI/2);
      if(feature.kind==='bridge') geometry.translate(0,5,0);
      else if(feature.ground) geometry.translate(0,feature.ground,0);
      (feature.kind==='palace'||feature.kind==='terminal'?buildings:hardscape).push(geometry);
      continue;
    }
    const width=feature.kind==='breakwater'?6:4;
    for(let i=1;i<feature.points.length;i++) {
      const [[x,z],[a,b]]=feature.points.slice(i-1,i+1);
      const length=Math.hypot(a-x,b-z);
      if(!length) continue;
      const box=new T.BoxGeometry(length+.25,1.4,width);
      const geometry=box.toNonIndexed().rotateY(-Math.atan2(b-z,a-x)).translate((x+a)/2,.5,(z+b)/2);
      box.dispose();
      hardscape.push(geometry);
    }
  }
  for(const [geometries,material] of [[hardscape,quay],[buildings,facade]]) {
    if (!geometries.length) continue;
    group.add(new T.Mesh(mergeGeometries(geometries),material));
    geometries.forEach(geometry=>geometry.dispose());
  }
  return group;
}
