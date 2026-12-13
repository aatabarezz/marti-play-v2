import * as T from 'three';
import {downwind} from './conditions.mjs';

const air=`
uniform vec3 sun, moon;
uniform float clock, coverage, daylight, twilight, fogDensity;
uniform vec3 haze;
uniform vec2 wind;
vec3 skyLight(vec3 ray) {
  float height=pow(clamp(ray.y,0.,1.),.5);
  vec3 low=mix(vec3(.022,.032,.063),vec3(.43,.58,.69),daylight);
  low=mix(low,vec3(.68,.30,.12),twilight*pow(max(0.,dot(ray,sun)),3.));
  vec3 high=mix(vec3(.005,.012,.033),vec3(.047,.26,.53),daylight);
  return mix(low,high,height);
}
float hash21(vec2 p) {
  vec3 q=fract(vec3(p.xyx)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p) {
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),
    mix(hash21(i+vec2(0,1)),hash21(i+1.),f.x),f.y);
}
float cloudMask(vec2 p) {
  float field=.55*noise(p)+.28*noise(p*2.07)+.12*noise(p*4.17)+.05*noise(p*8.33);
  float edge=mix(.82,.16,coverage);
  return smoothstep(edge-.08,edge+.11,field)*smoothstep(.02,.16,coverage);
}
`;
const output=`
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`;
export const swell=`
vec3 waves(vec2 p) {
  p+=4.0*vec2(sin(p.y*.019+p.x*.008-clock*.12),sin(p.x*.022-p.y*.013+clock*.11));
  vec2 crosswind=vec2(-wind.y,wind.x);
  vec3 phase=vec3(dot(p,wind)*.23, dot(p,normalize(wind+.68*crosswind))*.37,
    dot(p,normalize(wind-.78*crosswind))*.54)-clock*vec3(1.5,1.9,2.3);
  return phase;
}
float seaHeight(vec2 p,vec2 center,float strength) {
  float fade=1.-smoothstep(70.,220.,length(p-center));
  float displacement=dot(sin(waves(p)),vec3(.24,.11,.055))*strength*fade;
  return min(.31,displacement)-.33;
}
`;

export function environment(scene) {
  const time={value:0}, wind={value:new T.Vector2(0,1)};
  const uniforms={
    clock:time,wind,sun:{value:new T.Vector3(0,1,0)},moon:{value:new T.Vector3(0,-1,0)},
    coverage:{value:0},daylight:{value:1},twilight:{value:0},fogDensity:{value:.00012},
    haze:{value:new T.Color()},waveStrength:{value:1},whitecaps:{value:0}
  };
  scene.fog=new T.FogExp2(0x9aafbd,.00012);
  const fill=new T.HemisphereLight(0xd3e5ff,0x74706c,1);
  const sunLight=new T.DirectionalLight(0xffe4bf,1);
  const moonLight=new T.DirectionalLight(0xb0caff,.2);
  scene.add(fill,sunLight,moonLight);

  const sky=new T.Mesh(new T.SphereGeometry(10000,24,12),new T.ShaderMaterial({
    uniforms,side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 local;
      void main(){local=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec3 local;
      ${air}
      void main(){
        vec3 ray=normalize(local);
        vec3 color=skyLight(ray);
        float sd=max(0.,dot(ray,sun)),md=max(0.,dot(ray,moon));
        color+=vec3(1.,.64,.3)*pow(sd,34.)*(.3+.6*twilight)*smoothstep(-.17,.01,sun.y);
        float above=smoothstep(-.006,.006,ray.y);
        color+=vec3(4.5,3.5,2.)*smoothstep(.999984,.999990,sd)*above;
        if(md>.99997 && ray.y>0.) {
          vec3 normal=normalize((ray-moon*md)/.005-moon*sqrt(max(0.,1.-(1.-md*md)/.000025)));
          float lit=max(0.,dot(normal,sun));
          color+=vec3(.56,.66,.85)*lit*smoothstep(.999986,.999990,md);
        }
        if(ray.y>.006 && coverage>.02) {
          vec2 p=ray.xz/(ray.y+.12)*1.9+wind*clock*.009;
          float mask=cloudMask(p)*smoothstep(.006,.19,ray.y);
          vec3 cloud=mix(vec3(.030,.043,.072),vec3(.76,.81,.86),daylight);
          cloud*=.76+.24*noise(p*1.6);
          cloud+=vec3(.23,.10,.045)*twilight*pow(sd,4.);
          color=mix(color,cloud,mask*.97);
        }
        color=mix(color,haze,(1.-smoothstep(-.01,.24,ray.y))*clamp(fogDensity*210.,.02,1.));
        gl_FragColor=vec4(color,1.);
        ${output}
      }`
  }));
  sky.renderOrder=-1;scene.add(sky);

  const water=new T.Mesh(new T.PlaneGeometry(2,2,112,112).rotateX(-Math.PI/2),new T.ShaderMaterial({
    uniforms,
    vertexShader:`
      uniform float clock, waveStrength;
      uniform vec2 wind;
      ${swell}
      varying vec3 world;
      void main(){
        vec2 grid=position.xz;
        vec2 center=round(cameraPosition.xz/8.)*8.;
        vec2 p=center+sign(grid)*pow(abs(grid),vec2(3.))*52000.;
        world=vec3(p.x,seaHeight(p,center,waveStrength),p.y);
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:`
      varying vec3 world;
      ${air}
      uniform float waveStrength, whitecaps;
      ${swell}
      vec2 channel(vec2 p) {
        // Approximate the southern Bosphorus axis in MARTI's east/south meter grid.
        float z=p.y;
        float upstream=-z;
        float x=5220.+350.*clamp((upstream-5232.)/1158.,0.,1.);
        x+=975.*clamp((upstream-6390.)/1308.,0.,1.);
        x-=145.*clamp((upstream-7698.)/1802.,0.,1.);
        x+=770.*clamp((upstream-9500.)/1000.,0.,1.);
        x-=987.*clamp((z+5232.)/1837.,0.,1.);
        x-=1377.*clamp((z+3395.)/1280.,0.,1.);
        x-=1260.*clamp((z+2115.)/1336.,0.,1.);
        x-=84.*clamp((z+779.)/1781.,0.,1.);
        return vec2(p.x-x,z);
      }
      void main(){
        vec2 p=world.xz;
        vec2 side=vec2(-wind.y,wind.x);
        vec2 diagonal=normalize(wind+.68*side),back=normalize(wind-.78*side);
        vec3 phase=waves(p);
        vec3 resolved=1.-smoothstep(vec3(.7),vec3(2.6),fwidth(phase));
        vec3 slope=cos(phase)*resolved*vec3(.055,.041,.030);
        float dist=length(cameraPosition-world);
        float fine=1.-smoothstep(120.,420.,dist);
        float longDetail=mix(1.,.025,smoothstep(220.,2700.,dist));
        vec2 surface=(wind*slope.x+diagonal*slope.y+back*slope.z)*longDetail;
        vec2 ripple=vec2(dot(p,diagonal)*2.9,dot(p,back)*4.3)-clock*vec2(4.3,5.2);
        vec2 rippleResolved=1.-smoothstep(vec2(.7),vec2(2.6),fwidth(ripple));
        surface+=fine*.032*(rippleResolved.x*sin(ripple.x+sin(phase.y))*diagonal+
          rippleResolved.y*sin(ripple.y+sin(phase.x))*back);
        vec3 n=normalize(vec3(-surface.x*waveStrength,1.,-surface.y*waveStrength));
        vec3 v=normalize(cameraPosition-world),reflection=reflect(-v,n);
        float fresnel=.035+.89*pow(1.-clamp(dot(n,v),0.,1.),4.);
        float crest=dot(sin(phase)*resolved,vec3(.53,.30,.17));
        vec3 deep=mix(vec3(.006,.015,.027),vec3(.012,.12,.144),daylight);
        deep*=1.+.23*crest*longDetail*waveStrength;
        vec3 reflected=skyLight(reflection);
        reflected=mix(reflected,mix(vec3(.022,.030,.050),vec3(.39,.44,.50),daylight),coverage*.43);
        vec3 color=mix(deep,reflected,fresnel);
        float sunGlint=pow(max(0.,dot(reflection,sun)),100.);
        float moonGlint=pow(max(0.,dot(reflection,moon)),160.);
        color+=vec3(2.1,1.32,.67)*sunGlint*smoothstep(-.035,.10,sun.y)*(1.-coverage*.82);
        color+=vec3(.30,.41,.63)*moonGlint*smoothstep(0.,.10,moon.y)*(1.-daylight)*(1.-coverage*.8);
        vec2 stream=channel(p);
        float current=(1.-smoothstep(320.,820.,abs(stream.x)))*
          smoothstep(-11200.,-10000.,stream.y)*(1.-smoothstep(-300.,2100.,stream.y));
        // Advect narrow streaks downstream at the assumed 1.5 m/s surface speed.
        float currentDetail=current*(1.-smoothstep(800.,2600.,dist));
        if(currentDetail>.001) {
          float downstream=stream.y-clock*1.5;
          vec2 bands=vec2(stream.x*.17,downstream*.015);
          float filament=smoothstep(.56,.86,noise(bands))*(.5+.5*noise(bands*.43));
          color+=filament*currentDetail*vec3(.036,.059,.063)*(.27+.73*daylight);
        }
        if(whitecaps>.001 && dist<1700.) {
          vec2 advected=p-vec2(-.34,.94)*clock*1.5*current;
          vec2 foamField=vec2(dot(advected,wind)*.19-clock*.35,dot(advected,side)*.10);
          float foamCoverage=smoothstep(.28,.76,noise(foamField));
          float mainCrest=dot(sin(phase-vec3(.27,.16,.10))*resolved,vec3(.67,.22,.11));
          float cap=smoothstep(.58,.93,mainCrest)*foamCoverage*whitecaps*(1.-smoothstep(420.,1700.,dist));
          color=mix(color,vec3(.79,.87,.88)*(.26+.74*daylight),cap*.9);
        }
        float fog=1.-exp(-pow(dist*fogDensity,2.));
        gl_FragColor=vec4(mix(color,haze,fog),1.);
        ${output}
      }`
  }));
  water.frustumCulled=false;scene.add(water);

  function updateSeaWind(speed) {
    uniforms.waveStrength.value=T.MathUtils.clamp(.65+speed*.12,.65,2.45);
    uniforms.whitecaps.value=T.MathUtils.smoothstep(speed,8,15);
  }

  function update(bodies,weather) {
    uniforms.sun.value.fromArray(bodies.sun.vector);
    uniforms.moon.value.fromArray(bodies.moon.vector);
    const day=T.MathUtils.smoothstep(bodies.sun.altitude,-11,9);
    const twilight=1-T.MathUtils.smoothstep(Math.abs(bodies.sun.altitude+1),1,13);
    wind.value.fromArray(downwind(weather.bearing));
    uniforms.coverage.value=weather.cloud;
    uniforms.daylight.value=day;
    uniforms.twilight.value=twilight;
    uniforms.fogDensity.value=1.98/T.MathUtils.clamp(weather.fog ? Math.min(1000,weather.visibility) :
      weather.visibility,160,45000);
    uniforms.haze.value.setRGB(.014+.39*day+.10*twilight,.025+.45*day,.054+.48*day);
    scene.fog.color.copy(uniforms.haze.value);scene.fog.density=uniforms.fogDensity.value;
    sunLight.position.copy(uniforms.sun.value).multiplyScalar(500);
    sunLight.color.setRGB(1,.88-.29*twilight,.73-.36*twilight);
    sunLight.intensity=2.1*T.MathUtils.smoothstep(bodies.sun.altitude,-1,12)*(1-weather.cloud*.68);
    moonLight.position.copy(uniforms.moon.value).multiplyScalar(500);
    moonLight.intensity=.25*(1-day)*T.MathUtils.smoothstep(bodies.moon.altitude,0,20)*
      (1-weather.cloud*.75);
    fill.intensity=.27+1.15*day;
  }
  return {time,sky,update,updateSeaWind,marineUniforms:uniforms};
}
