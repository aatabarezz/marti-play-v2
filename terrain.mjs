import * as T from 'three';

const groundMaterial=new T.MeshLambertMaterial({color:0xffffff,vertexColors:true});
const developed=new T.Color(0xb3a399);
const inland=new T.Color(0x777e5d), upland=new T.Color(0x596e52), coast=new T.Color(0xb49f79);

function geometry(spec,heights,indices,urban) {
  const {x,z,step,width,height}=spec;
  const positions=new Float32Array(width*height*3), colors=new Float32Array(positions.length);
  const color=new T.Color();
  for(let row=0;row<height;row++) for(let col=0;col<width;col++) {
    const i=row*width+col, elevation=Math.max(.3,heights[i]);
    positions.set([x+col*step,elevation,z+row*step],i*3);
    color.copy(inland).lerp(upland,T.MathUtils.smoothstep(elevation,35,230));
    color.lerp(coast,1-T.MathUtils.smoothstep(elevation,1,28));
    if(urban?.[i]) color.lerp(developed,T.MathUtils.smoothstep(urban[i],0,75)*.84);
    color.toArray(colors,i*3);
  }
  const mesh=new T.BufferGeometry();
  mesh.setAttribute('position',new T.BufferAttribute(positions,3));
  mesh.setAttribute('color',new T.BufferAttribute(colors,3));
  mesh.setIndex(indices);
  mesh.computeVertexNormals();
  return mesh;
}

export function localTerrain(tile,size) {
  const {step,heights}=tile, cells=size/step, width=cells+1;
  const faces=[], land=new Uint8Array(cells*cells);
  for(let i=0;i<tile.land.length;i+=4) {
    const [x,z,w]=tile.land.slice(i,i+3);
    const row=z/step;
    for(let col=x/step;col<(x+w)/step;col++) {
      land[row*cells+col]=1;
      const a=row*width+col;
      faces.push(a,a+width,a+1,a+1,a+width,a+width+1);
    }
  }
  function sample(x,z) {
    const col=Math.floor(x/step),row=Math.floor(z/step);
    if(col<0 || row<0 || col>=cells || row>=cells || !land[row*cells+col]) return 0;
    const a=row*width+col,u=x/step-col,v=z/step-row;
    const nw=heights[a],ne=heights[a+1],sw=heights[a+width],se=heights[a+width+1];
    return u+v<=1 ? nw+(ne-nw)*u+(sw-nw)*v : se+(sw-se)*(1-u)+(ne-se)*(1-v);
  }
  const mesh=new T.Mesh(geometry({x:0,z:0,step,width,height:width},heights,faces,tile.urban),groundMaterial);
  return {mesh,sample};
}

export function distantTerrain(scene,world) {
  const size=world.size;
  const batches=[], view=new T.Frustum(), projection=new T.Matrix4();
  const [west,north,east,south]=world.bounds.map(value=>Math.floor(value/size));
  const columns=east-west+1,rows=south-north+1;
  const data=new Uint8Array(columns*rows);
  const loaded=new T.DataTexture(data,columns,rows,T.RedFormat);
  loaded.needsUpdate=true;
  function set(id,ready) {
    const [x,z]=id.split('_').map(Number);
    data[(z-north)*columns+x-west]=ready?255:0;
    loaded.needsUpdate=true;
  }
  function hideWhereDetailed(material) {
    material.onBeforeCompile=shader=>{
      shader.uniforms.localTiles={value:loaded};
      shader.uniforms.tileOrigin={value:new T.Vector2(west,north)};
      shader.uniforms.tileCount={value:new T.Vector2(columns,rows)};
      shader.uniforms.tileSize={value:size};
      shader.vertexShader='varying vec2 distantXZ;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>',`
        #include <begin_vertex>
        #ifdef USE_INSTANCING
          distantXZ=(instanceMatrix*vec4(position,1.)).xz;
        #else
          distantXZ=position.xz;
        #endif`);
      shader.fragmentShader=`
        varying vec2 distantXZ;
        uniform sampler2D localTiles;
        uniform vec2 tileOrigin, tileCount;
        uniform float tileSize;
      `+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
        #include <clipping_planes_fragment>
        vec2 index=floor(distantXZ/tileSize)-tileOrigin;
        vec2 maskUV=(index+.5)/tileCount;
        if(all(greaterThan(maskUV,vec2(0.))) && all(lessThan(maskUV,vec2(1.))) &&
           texture2D(localTiles,maskUV).r>.5) discard;
      `);
    };
  }
  // Separate regional quadrants so Three.js can cull terrain and buildings behind the camera.
  // The terrain batches share attributes and retain normals across quadrant edges.
  const quadrant=(col,row,width,height)=>Number(col>=Math.floor(width/2))+
    2*Number(row>=Math.floor(height/2));
  function aggregateBuildings(spec,heights,urban) {
    const clusters=Array.from({length:4},()=>[]);
    const {width,height,step,x,z}=spec;
    for(let row=0;row<height-1;row++) for(let col=0;col<width-1;col++) {
      const a=row*width+col,b=a+1,c=a+width,d=c+1;
      const [nw,ne,sw,se]=[heights[a],heights[b],heights[c],heights[d]];
      if(Math.min(nw,ne,sw,se)<3) continue;
      const cover=(urban[a]+urban[b]+urban[c]+urban[d])/4;
      const count=Math.min(8,Math.floor((cover-31)/8));
      if(count<=0) continue;
      let seed=(Math.imul(col,73428767)^Math.imul(row,912931))>>>0;
      const next=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
      for(let i=0;i<count;i++) {
        const u=.09+.82*next(),v=.09+.82*next(),h=4+9*next();
        const y=u+v<=1 ? nw+(ne-nw)*u+(sw-nw)*v : se+(sw-se)*(1-u)+(ne-se)*(1-v);
        clusters[quadrant(col,row,width,height)].push([x+(col+u)*step,y+h/2-1,z+(row+v)*step,12+22*next(),h,10+18*next(),next()]);
      }
    }
    const material=new T.MeshLambertMaterial({color:0xffffff});
    hideWhereDetailed(material);
    const box=new T.BoxGeometry();
    const pose=new T.Object3D(), color=new T.Color();
    const dark=new T.Color(0x8d7568), light=new T.Color(0xc1b3a0);
    return clusters.filter(batch=>batch.length).map(batch=>{
      const mesh=new T.InstancedMesh(box,material,batch.length);
      for(const [i,[x,y,z,w,h,d,tone]] of batch.entries()) {
        pose.position.set(x,y,z);pose.scale.set(w,h,d);
        pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);
        mesh.setColorAt(i,color.copy(dark).lerp(light,tone));
      }
      return mesh;
    });
  }
  async function show() {
    const response=await fetch('./'+world.skyline.url);
    if(!response.ok) throw Error('Skyline '+response.status);
    const spec=world.skyline, buffer=await response.arrayBuffer();
    const count=spec.width*spec.height;
    if(buffer.byteLength!==count*spec.bytesPerSample) throw Error('Invalid skyline grid');
    const view=new DataView(buffer);
    const heights=Float32Array.from({length:count},(_,i)=>view.getInt16(i*2,true)*spec.scale);
    const urban=new Uint8Array(buffer,count*2,count);
    const faces=Array.from({length:4},()=>[]);
    const add=(batch,a,b,c)=>{
      if(heights[a]>=0 || heights[b]>=0 || heights[c]>=0) batch.push(a,b,c);
    };
    for(let row=0;row<spec.height-1;row++) for(let col=0;col<spec.width-1;col++) {
      const a=row*spec.width+col;
      const batch=faces[quadrant(col,row,spec.width,spec.height)];
      add(batch,a,a+spec.width,a+1);
      add(batch,a+1,a+spec.width,a+spec.width+1);
    }
    const material=groundMaterial.clone();
    hideWhereDetailed(material);
    const surface=geometry(spec,heights,faces.flat(),urban);
    const point=new T.Vector3();
    const backdrop=faces.filter(batch=>batch.length).map(batch=>{
      const part=new T.BufferGeometry();
      for(const [name,attribute] of Object.entries(surface.attributes)) part.setAttribute(name,attribute);
      part.setIndex(batch);
      part.boundingBox=new T.Box3();
      const positions=part.getAttribute('position');
      for(const index of batch) part.boundingBox.expandByPoint(point.fromBufferAttribute(positions,index));
      part.boundingSphere=part.boundingBox.getBoundingSphere(new T.Sphere());
      return new T.Mesh(part,material);
    });
    const buildings=aggregateBuildings(spec,heights,urban);
    for(const mesh of buildings) mesh.computeBoundingBox();
    batches.push(...backdrop,...buildings);
    scene.add(...batches);
  }
  function cull(camera) {
    if(!batches.length) return;
    camera.updateMatrixWorld();
    view.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    for(const mesh of batches) {
      mesh.visible=view.intersectsBox(mesh.boundingBox || mesh.geometry.boundingBox);
    }
  }
  return {set,show,cull};
}
