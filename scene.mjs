import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const stone=new T.MeshLambertMaterial({color:0xe2c49f});
const roof=new T.MeshLambertMaterial({color:0x5e7776});
const dark=new T.MeshLambertMaterial({color:0x404c52});
const feather=new T.MeshLambertMaterial({color:0xfff7dd});
function model(group,geometry,material,x,y,z) {
  const mesh=new T.Mesh(geometry,material);
  mesh.position.set(x,y,z);
  group.add(mesh);
  return mesh;
}
const box=(g,w,h,d,x,y,z,m=stone)=>model(g,new T.BoxGeometry(w,h,d),m,x,y,z);
const column=(g,top,bottom,h,x,y,z,m=stone)=>model(g,new T.CylinderGeometry(top,bottom,h,9),m,x,y,z);
function dome(g,r,h,x,y,z) {
  const mesh=model(g,new T.SphereGeometry(r,16,8,0,Math.PI*2,0,Math.PI/2),roof,x,y,z);
  mesh.scale.y=h/r;
}
function line(g,points,material) {
  g.add(new T.Line(new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...p))),material));
}
function batchLandmark(group) {
  const batches=new Map();
  for(const mesh of [...group.children]) {
    if(!mesh.isMesh) continue;
    mesh.updateMatrix();
    const geometry=mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    geometry.applyMatrix4(mesh.matrix);
    if(!batches.has(mesh.material)) batches.set(mesh.material,[]);
    batches.get(mesh.material).push(geometry);
    group.remove(mesh);
    mesh.geometry.dispose();
  }
  for(const [material,geometry] of batches) {
    group.add(new T.Mesh(mergeGeometries(geometry),material));
    geometry.forEach(part=>part.dispose());
  }
}
export function landmark(item) {
  const g=new T.Group();
  g.position.set(item.position[0],0,item.position[1]);
  switch(item.kind) {
    case 'dome': {
      const wide=item.id==='hagia';
      const w=wide?72:63,d=wide?60:52,h=wide?37:28;
      box(g,w,h,d,0,h/2,0); dome(g,wide?16:13,wide?19:15,0,h,0);
      for(const x of [-1,1]) {
        dome(g,10,8,x*w*.31,h-10,0);
        for(const z of (wide?[-1,1]:[-1,0,1])) {
          column(g,1.5,2.1,h+15,x*(w/2+5),(h+15)/2,z*(d/2+4));
          column(g,0,2.1,7,x*(w/2+5),h+18.5,z*(d/2+4),roof);
        }
      }
      break;
    }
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
      for(let i=0;i<5;i++) {
        box(g,22,10,17,i*17-32,5,Math.sin(i)*29);
        dome(g,8,5,i*17-32,10,Math.sin(i)*29);
      }
      box(g,14,20,14,-24,10,-45);
      column(g,0,9,10,-24,25,-45,roof);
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
