import * as T from 'three';

const hash=`
float noiseKey(vec2 p) {
  vec3 a=fract(vec3(p.xyx)*.1031);
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
float carved(float field, float aa) {
  return 1.-smoothstep(-aa,aa,field);
}
`;

export function facadeMaterial(windowLight) {
  const material=new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide});
  material.onBeforeCompile=shader=>{
    shader.vertexShader=`
      attribute vec2 wallUV;
      attribute vec4 wallSpec;
      varying vec2 facadeUV;
      varying vec4 facadeSpec;
      varying float facadeDepth;
    `+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      facadeUV=wallUV;
      facadeSpec=wallSpec;
      facadeDepth=-mvPosition.z;
    `);
    shader.uniforms.windowLight=windowLight;
    shader.fragmentShader=`
      uniform float windowLight;
      varying vec2 facadeUV;
      varying vec4 facadeSpec;
      varying float facadeDepth;
      ${hash}
    `+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      totalEmissiveRadiance+=windowEmission;
    `).replace('#include <color_fragment>',`
      #include <color_fragment>
      float lengthM=max(.1,facadeSpec.x), floors=facadeSpec.y, seed=facadeSpec.z;
      float variation=noiseKey(vec2(seed,48.));
      float character=facadeSpec.w;
      bool timber=character>.5 && character<1.5;
      bool historic=character>1.5 && character<2.5;
      bool stone=character>2.5 && character<3.5;
      vec3 plaster=mix(vec3(.45,.36,.29),vec3(.71,.60,.48),variation);
      if(timber || historic) {
        vec3 ochre=vec3(.66,.43,.22), burgundy=vec3(.40,.16,.12);
        vec3 sage=vec3(.33,.44,.39), cream=vec3(.72,.60,.45);
        plaster=variation<.23 ? sage : variation<.43 ? burgundy :
          variation<.65 ? ochre : cream;
        if(timber) plaster*=.83+.16*variation;
      }
      if(stone) plaster=mix(vec3(.44,.31,.24),vec3(.68,.58,.43),variation);
      if(character>3.5) plaster=vec3(.47,.43,.37);
      float u=facadeUV.x, story=facadeUV.y, floorLevel=floor(story);
      float setback=1.-smoothstep(.6,2.6,floors-story);
      vec3 color=plaster*(.96 + .04*smoothstep(0.,floors,story));
      vec3 windowEmission=vec3(0.);
      float viewDetail=1.-smoothstep(100.,mix(340.,480.,windowLight),facadeDepth);
      if(viewDetail>.01) {
        float vertical=fract(story);
        float aa=max(.015,min(.11,fwidth(story)*.65));
        float band=1.-smoothstep(.024,.024+aa,min(vertical,1.-vertical));
        float topShade=smoothstep(.91,.99,vertical)*setback;
        color*=1.-(timber?.11:.06)*band*viewDetail;
        color=mix(color,color*.69,topShade*viewDetail*.55);
        if(timber) {
          float boards=fract(story*12.);
          float seam=1.-smoothstep(.035,.18,min(boards,1.-boards));
          color*=1.-.16*seam*(1.-smoothstep(.065,.18,fwidth(story)))*viewDetail;
        }
        // Margins at wall corners keep windows off shared edges and narrow returns.
        float widthHint=timber ? 2.12 : 2.55 + variation*.44;
        float count=floor(max(0.,(lengthM-.85)/widthHint)+.5);
        if(count>=1. && lengthM>1.8 && character<3.5 && story>0. && story<floors) {
          float line=(u-.35)/max(1.,lengthM-.7)*count;
          float column=floor(line);
          float center=abs(fract(line)-.5);
          float v=vertical;
          float fill=timber ? .247 : historic ? .219 : .202;
          float widthAA=max(.013,min(.10,fwidth(line)*.63));
          float edge=max((center-fill)/max(.28,widthAA/aa),
            max(.23-v,v-.79));
          float opening=carved(edge,aa);
          float surround=carved(max(center-fill-.046,max(.192-v,v-.83)),aa);
          float sill=carved(max(center-fill-.068,abs(v-.217)-.022),aa);
          float header=carved(max(center-fill-.05,abs(v-.794)-.021),aa);
          float lively=noiseKey(vec2(seed+floorLevel*7.13,column+2.));
          vec3 trim=timber ? mix(vec3(.21,.18,.14),vec3(.67,.58,.44),variation) :
            mix(plaster*.64,vec3(.70,.63,.49),.75);
          color=mix(color,trim,max(surround,max(sill,header))*.96*viewDetail);
          vec3 glass=mix(vec3(.023,.029,.029),vec3(.118,.15,.159),lively*lively);
          glass*=.83+.17*smoothstep(.28,.72,v);
          color=mix(color,glass,opening*.96*viewDetail);
          float verticalRail=carved(center-.016,widthAA);
          float horizontalRail=carved(abs(v-.54)-.017,aa);
          color=mix(color,trim,max(verticalRail,horizontalRail)*opening*viewDetail*.82);
          bool door=floorLevel<1. && (timber || historic) && lively>.72;
          if(!door && lively>.73 && column>=0. && column<count) {
            float frame=max(verticalRail,horizontalRail);
            vec3 lamp=mix(vec3(1.,.49,.16),vec3(.79,.73,.51),variation);
            windowEmission=lamp*windowLight*opening*(1.-frame*.94)*viewDetail
              *mix(.55,1.12,noiseKey(vec2(seed+77.,floorLevel+column*13.)));
          }
          if(door) {
            float doorMask=carved(max(center-.20,max(.032-v,v-.72)),aa);
            float jamb=carved(max(center-.242,max(.013-v,v-.76)),aa);
            color=mix(color,trim,jamb*viewDetail*.85);
            color=mix(color,mix(vec3(.082,.069,.048),plaster*.36,lively),doorMask*viewDetail);
          }
        }
        float plinth=(1.-smoothstep(.11,.25,story))*viewDetail;
        color=mix(color,mix(color*.68,vec3(.30,.28,.25),.4),plinth*.76);
      }
      diffuseColor.rgb*=color;
    `);
  };
  return material;
}

export function tiledRoofMaterial() {
  const material=new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide});
  material.onBeforeCompile=shader=>{
    shader.vertexShader=`
      attribute vec2 roofFinish;
      varying vec3 roofPosition;
      varying vec2 roofStyle;
      varying float roofDepth;
    `+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      roofPosition=position;
      roofStyle=roofFinish;
      roofDepth=-mvPosition.z;
    `);
    shader.fragmentShader=`
      varying vec3 roofPosition;
      varying vec2 roofStyle;
      varying float roofDepth;
      ${hash}
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float seed=roofStyle.x;
      float tone=noiseKey(vec2(seed,17.));
      float finish=roofStyle.y;
      vec3 clay=mix(vec3(.28,.087,.054),vec3(.57,.242,.148),tone);
      vec3 flatRoof=mix(vec3(.25,.24,.22),vec3(.51,.46,.39),tone);
      vec3 zinc=mix(vec3(.16,.195,.215),vec3(.37,.39,.38),tone);
      vec3 color=finish<.5 ? flatRoof : finish<1.5 ? clay : zinc;
      float detail=1.-smoothstep(44.,150.,roofDepth);
      vec3 dx=dFdx(roofPosition),dy=dFdy(roofPosition);
      vec3 norm=cross(dx,dy);
      if(detail>.01 && finish>.5) {
        vec2 slope=length(norm.xz)>0.000001 ? normalize(norm.xz) : vec2(0.,1.);
        vec2 axis=vec2(-slope.y,slope.x), p=roofPosition.xz;
        float course=dot(p,slope)*2.05, row=floor(course);
        float tooth=dot(p,axis)*3.0+mod(row,2.)*.5;
        float courseAA=clamp(fwidth(course),.03,.3), tileAA=clamp(fwidth(tooth),.035,.3);
        float breakLine=1.-smoothstep(.03,.03+courseAA,fract(course));
        float tileLine=1.-smoothstep(.035,.035+tileAA,abs(fract(tooth)-.5));
        float roughness=noiseKey(vec2(row+seed,floor(tooth)));
        float weather=finish<1.5 ? .13*breakLine+.095*tileLine : .23*tileLine;
        color*=1.+detail*((roughness-.5)*.15-weather);
      }
      diffuseColor.rgb*=color;
    `);
  };
  return material;
}
