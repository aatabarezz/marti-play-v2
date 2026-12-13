import * as THREE from 'three';
import {distantTerrain,localTerrain} from './terrain.mjs';

export function streamer(scene,world) {
  const available=new Set(world.tiles);
  const distant=world.skyline ? distantTerrain(scene,world) : null;
  let skylineState=distant?'pending':'unavailable';
  const loaded=new Map(), pending=new Map(), retry=new Map();
  const landMaterial=new THREE.MeshLambertMaterial({color:0xb6a47c});
  const roofMaterial=new THREE.MeshLambertMaterial({color:0x9b6954,side:THREE.DoubleSide});
  const cityMaterial=new THREE.MeshLambertMaterial({color:0xc2a58e,side:THREE.DoubleSide});
  const box=new THREE.BoxGeometry();
  const plane=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  const dummy=new THREE.Object3D();
  let errors=0;

  function instances(values,stride,mesh,transform) {
    for(let i=0;i<values.length;i+=stride) {
      transform(...values.slice(i,i+stride));
      dummy.updateMatrix();
      mesh.setMatrixAt(i/stride,dummy.matrix);
    }
    return mesh;
  }
  function make(tile) {
    const group=new THREE.Group();
    group.position.set(tile.origin[0],0,tile.origin[1]);
    if(tile.heights?.length) {
      const terrain=localTerrain(tile,world.size);
      group.add(terrain.mesh);
      group.userData.ground=terrain.sample;
    } else if(tile.land.length) {
      group.add(instances(tile.land,4,new THREE.InstancedMesh(plane,landMaterial,tile.land.length/4),
        (x,z,w,d)=>{dummy.position.set(x+w/2,.4,z+d/2);dummy.scale.set(w,1,d);}));
    }
    if(tile.detail) {
      for(const [vertices,material] of [[tile.city,cityMaterial],[tile.roofs,roofMaterial]]) {
        if(!vertices?.length) continue;
        const geometry=new THREE.BufferGeometry();
        geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
        geometry.computeVertexNormals();
        group.add(new THREE.Mesh(geometry,material));
      }
    } else if(tile.city.length) {
      const stride=tile.cityStride || 5;
      group.add(instances(tile.city,stride,new THREE.InstancedMesh(box,cityMaterial,tile.city.length/stride),
        (x,z,w,d,h,base=0)=>{dummy.position.set(x,base+h/2,z);dummy.scale.set(w,h,d);}));
    }
    return group;
  }
  function remove(group) {
    scene.remove(group);
    for (const mesh of group.children) {
      if(mesh.isInstancedMesh) mesh.dispose();
      else mesh.geometry.dispose();
    }
  }
  async function request(id,lod,controller) {
    try {
      const res=await fetch(`./tiles/${world.revision}/${id}-${lod}.json`,{signal:controller.signal});
      if (!res.ok) throw Error(`Tile ${res.status}`);
      const tile=await res.json();
      if (controller.signal.aborted) return;
      const group=make(tile);
      if (loaded.has(id)) remove(loaded.get(id).group);
      loaded.set(id,{group,lod}); scene.add(group);distant?.set(id,true);
      if(loaded.size>=5 && skylineState==='pending') {
        skylineState='loading';
        void distant.show().then(()=>{skylineState='ready';}).catch(error=>{
          skylineState='failed'; console.warn('Distant terrain unavailable',error);
        });
      }
      retry.delete(id);
    } catch(error) {
      if (error.name!=='AbortError') {errors++; retry.set(id,performance.now()+3000);}
    } finally {
      if (pending.get(id)?.controller===controller) pending.delete(id);
    }
  }
  function update(position) {
    const centerX=Math.floor(position.x/world.size), centerZ=Math.floor(position.z/world.size);
    const desired=new Map();
    for(let dx=-3;dx<=3;dx++) for(let dz=-3;dz<=3;dz++) {
      const ring=Math.max(Math.abs(dx),Math.abs(dz));
      if (ring>2 && Math.abs(dx)+Math.abs(dz)>4) continue;
      const id=`${centerX+dx}_${centerZ+dz}`;
      if (available.has(id)) desired.set(id,{ring,lod:ring<=1?'near':'far'});
    }
    for(const [id,{group}] of loaded) if(!desired.has(id)) {remove(group);loaded.delete(id);distant?.set(id,false);}
    for(const id of retry.keys()) if(!desired.has(id)) retry.delete(id);
    for(const [id,{controller,lod}] of pending) if(desired.get(id)?.lod!==lod) {controller.abort();pending.delete(id);}
    const queue=[...desired].sort(([,a],[,b])=>a.ring-b.ring);
    for(const [id,{lod}] of queue) {
      if (pending.size>=6) break;
      if (pending.has(id) || loaded.get(id)?.lod===lod || retry.get(id)>performance.now()) continue;
      const controller=new AbortController();
      pending.set(id,{controller,lod});
      void request(id,lod,controller);
    }
  }
  function groundAt(x,z) {
    const i=Math.floor(x/world.size),j=Math.floor(z/world.size);
    return loaded.get(`${i}_${j}`)?.group.userData.ground?.(x-i*world.size,z-j*world.size) || 0;
  }
  return {update,groundAt,stats:()=>({active:loaded.size,pending:pending.size,errors,skyline:skylineState,
    near:[...loaded.values()].filter(item=>item.lod==='near').length})};
}
