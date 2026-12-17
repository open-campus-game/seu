import * as T from '../../../vendor/three.module.min.js'

// Read the same repeating sRGB weather mask as the paving shader.
let weatherMask
export function wetPatch(x,z){
 if(!weatherMask||x>108&&x<120&&Math.abs(z-175)<2.6||
    x>120&&x<152&&Math.abs(Math.abs(z-175)-7)<1.9)return false
 function sample(scale){
  const u=Math.floor(x*scale*512)&511,v=511-(Math.floor(z*scale*512)&511)
  const srgb=weatherMask[(u+v*512)*4]/255
  return ((srgb+.055)/1.055)**2.4
 }
 return sample(.071)+.14*sample(.37)<.78
}

// Seeded, tileable surfaces. Units are metres; keep these independent of the
// vegetation generator so that changing a texture never moves a campus tree.
export function finishes(texture,grain,{turf,pavers,aggregate},wet=false){
 let state=1902
 const rand=()=>((state=state*16807%2147483647)/2147483647)
 function stonework(brick){
  return texture(1024,1024,ctx=>{
   const w=brick?128:256,h=brick?48+16:128
   ctx.fillStyle=brick?'#cebdb3':'#9f9fa0'
   ctx.fillRect(0,0,1024,1024)
   for(let j=0;j<1024/h;j++)for(let i=-1;i<1024/w;i++){
    const x=i*w+(j%2)*w/2,y=j*h
    const v=Math.round((brick?193:224)+rand()*(brick?60:26))
    ctx.fillStyle='rgb('+v+','+(v-2)+','+(v-4)+')'
    ctx.fillRect(x,y,w-(brick?5:1.6),h-(brick?5:1.6))
    ctx.fillStyle='#35262244';ctx.fillRect(x,y,w-2,brick?3:1)
    ctx.fillStyle='#fffef985';ctx.fillRect(x,y+h-(brick?8:4),w-3,2)
   }
   for(let i=0;i<2300;i++){
    ctx.fillStyle=rand()>.5?'#47444008':'#fffff711'
    ctx.fillRect(rand()*1024,rand()*1024,rand()*13,rand()*105)
   }
   for(let i=0;i<68000;i++){
    ctx.fillStyle=rand()>.5?'#544b4130':'#ffffff64'
    ctx.fillRect(rand()*1024,rand()*1024,rand()*3.5,rand()*3.5)
   }
  })
 }
 const weather=texture(512,512,ctx=>{
  ctx.fillStyle='#e9e7e4';ctx.fillRect(0,0,512,512)
  for(let i=0;i<460;i++){
   const x=rand()*512,y=rand()*512,r=rand()*58+5
   const spot=ctx.createRadialGradient(x,y,0,x,y,r)
   spot.addColorStop(0,rand()>.5?'#5949343a':'#fffee791')
   spot.addColorStop(1,'#97796500')
   ctx.fillStyle=spot;ctx.fillRect(x-r,y-r,r*2,r*2)
  }
 })
 if(wet)weatherMask=weather.image.getContext("2d").getImageData(0,0,512,512).data
 const cut=stonework(false),brick=stonework(true)
 const blocks=new Set([0x9b9994,0xb39889,0xa4a19b,0x9e9c96,0xb7bbb2,0xbdbeb9,0x94938f,0xbcbab3,0xe3e2dc,0xd5c8a6,0xaa9987])
 const cement=new Set([0xaaa99e,0xbdb9aa,0xb99e89,0xaca497,0xa69486])
 const ceramic=texture(512,512,ctx=>{
  ctx.fillStyle='#a9a398'
  ctx.fillRect(0,0,512,512)
  for(let i=0;i<16;i++)for(let j=0;j<16;j++){
   const v=227+(i*17+j*13+i*j*7)%23
   ctx.fillStyle='rgb('+v+','+v+','+(v-3)+')'
   ctx.fillRect(i*32,j*32,31,31)
   ctx.fillStyle='#fff9e973'
   ctx.fillRect(i*32,j*32,31,1)
  }
 })
 const wood=texture(512,512,ctx=>{
  ctx.fillStyle='#efdec7';ctx.fillRect(0,0,512,512)
  for(let i=0;i<2800;i++){
   ctx.fillStyle=rand()>.5?'#42271b24':'#fff9ec45'
   ctx.fillRect(rand()*512,rand()*512,rand()*2,rand()*172)
  }
 })
 // A low-contrast canopy surrounding the site for reflections in glazing.
 const reflection=texture(1024,256,ctx=>{
  const sky=ctx.createLinearGradient(0,0,0,256)
  sky.addColorStop(0,'#303934');sky.addColorStop(.43,'#879287')
  sky.addColorStop(.52,'#dce2dc');sky.addColorStop(1,'#799eb4')
  ctx.fillStyle=sky;ctx.fillRect(0,0,1024,256)
  for(let i=0;i<40;i++){
   const x=rand()*1024,y=104+rand()*66
   ctx.fillStyle='#303836b0';ctx.fillRect(x,0,3,y)
   for(let j=0;j<240;j++){
    ctx.fillStyle=rand()>.45?'#333f38a0':'#49584788'
    ctx.beginPath();ctx.arc(x+rand()*55-27,y+rand()*37-18,rand()*5,0,7);ctx.fill()
   }
  }
 })
 return (color,map=grain)=>{
  const masonry=blocks.has(color),glazing=color===0x314044
  const grass=color===0x829354||color===0x899952
  if(grass)map=turf
  if(color===0xb5ac9d)map=pavers
  if(color===0x908c85)map=aggregate
  const outdoor=[0x829354,0xa9694b,0x899952,0x98735d].includes(color)
  if(color===0x986854||color===0x696b73)map=brick
  if(masonry)map=cut
  if(color===0xc4c1b6||color===0xeeeae1)map=ceramic
  if(color===0x49352a||color===0x634833)map=wood
  const scale=map===ceramic?.39:grass?.16:map===pavers?.21:map===aggregate?.31:color===0x696b73?.57:map===brick?.45:map===cut?.24:map===wood?.66:.22
  const mat=new T.MeshStandardMaterial({color,map,roughness:glazing?.24:color===0xeeeae1?.54:.84})
  if(masonry||map===brick||cement.has(color)){
   mat.bumpMap=map
   mat.bumpScale=map===brick?.013:masonry?.019:.009
   mat.roughness=.92
  }
  if(color===0xffdf9d)mat.emissive.setHex(0xffce82)
  if(grass)mat.color.setHex(color===0x829354?0x899948:0x80954b)
  if(color===0x696b73)mat.color.setHex(0x81848c)
  if(glazing)mat.color.setHex(0x26383e)
  const oldWhitewash=color===0xf7f5ec
  if(oldWhitewash)mat.emissive.setHex(0x484641)
  if(color===0x5387ac)mat.roughness=.52
  mat.customProgramCacheKey=()=>[oldWhitewash,color===0x716450,scale,glazing,masonry,map===brick,outdoor].join(',')
  mat.onBeforeCompile=shader=>{
   shader.uniforms.wear={value:weather}
   shader.uniforms.garden={value:reflection}
   shader.vertexShader='varying vec3 worldPoint;\n'+shader.vertexShader
   shader.fragmentShader='varying vec3 worldPoint;uniform sampler2D garden;uniform sampler2D wear;\n'+shader.fragmentShader
   shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
    vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
    worldPoint=p;
    vec3 n=abs(normalize(mat3(instanceMatrix)*normal));
    vMapUv=(n.y>.8?p.xz:n.x>.8?p.zy:p.xy)*${scale};
    #ifdef USE_BUMPMAP
     vBumpMapUv=vMapUv;
    #endif
   `)
   if(oldWhitewash)shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
    'diffuseColor.rgb*=mix(vec3(1.),texture2D(map,vMapUv).rgb,.065);')
   if(grass)shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
    vec2 patchUV=worldPoint.xz;
    vec3 blades=texture2D(map,vMapUv).rgb;
    vec3 clumps=texture2D(map,mat2(.73,.68,-.68,.73)*patchUV*.047).rgb;
    float patchTone=texture2D(wear,patchUV*.024).r;
    diffuseColor.rgb*=mix(blades,clumps,.32)*1.38;
    diffuseColor.rgb*=mix(vec3(.7,.79,.78),vec3(1.25,1.11,.96),smoothstep(.44,.97,patchTone));`)
   shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float y=worldPoint.y;
    ${oldWhitewash?`
     vec2 wall=vec2(worldPoint.x+worldPoint.z,y);
     float grime=texture2D(wear,wall*vec2(.51,.36)).r;
     float smudge=texture2D(wear,wall*vec2(2.3,1.27)).r;
     float dirt=(1.-smoothstep(.38,.83,grime*.69+smudge*.31));
     diffuseColor.rgb*=mix(vec3(1.),vec3(.95,.94,.92),dirt);
    `:''}
    ${color===0x716450?`
      vec2 bark=vec2((worldPoint.x+worldPoint.z)*.58,worldPoint.y*.22);
      float veins=texture2D(wear,bark).r+.19*texture2D(wear,bark*3.7).r;
      diffuseColor.rgb*=mix(vec3(.47,.49,.47),vec3(1.92,1.89,1.97),smoothstep(.82,.9,veins));
    `:''}
    ${outdoor?`
     vec2 lawn=worldPoint.xz*.037;
     diffuseColor.rgb*=.39+.72*texture2D(wear,lawn).rgb+.08*texture2D(wear,lawn*5.).rgb;` : ''}
    ${!glazing&&!outdoor&&!oldWhitewash?`
     vec2 age=vec2((worldPoint.x+worldPoint.z)*.077,y*.058);
     float marks=texture2D(wear,age).r;
     float rain=texture2D(wear,age*vec2(5.,.73)).r;
     diffuseColor.rgb*=.51+.4*marks+.14*rain;
     diffuseColor.rgb*=mix(vec3(.8,.82,.71),vec3(1.),smoothstep(.08,1.65,y+marks*.44));`:''}
    #ifdef USE_BUMPMAP
     float runOff=texture2D(wear,vMapUv*vec2(2.9,.19)).r;
     float chips=texture2D(map,vMapUv*3.71).r;
     diffuseColor.rgb*=.74+.19*runOff+.15*chips;
     diffuseColor.rgb*=mix(vec3(.75,.73,.66),vec3(1.),smoothstep(.05,1.15,y+.23*runOff));
    #endif
    if(y>.03)diffuseColor.rgb*=.74+.26*smoothstep(0.,1.84,y);
    ${masonry||map===brick?`
     float stains=texture2D(map,vMapUv*vec2(2.4,.29)).r;
     diffuseColor.rgb*=.87+.2*stains;
     float recess=0.;
     if(abs(worldPoint.z-125.)<.3)recess=1.-smoothstep(5.9,7.2,abs(worldPoint.x+54.));
     if(abs(worldPoint.z-56.5)<.3)recess=1.-smoothstep(5.9,7.2,abs(worldPoint.x-102.));
     diffuseColor.rgb*=1.-.29*recess*(1.-smoothstep(9.,11.,y));
    `:''}`)
   // Local warm pools from the gallery lamps without extra dynamic lights per column.
   if(wet)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    if(abs(worldPoint.x)<16. && worldPoint.z>43. && worldPoint.z<274.){
      vec3 v=vec3(abs(worldPoint.x)-6.75,worldPoint.y-4.32,mod(worldPoint.z-41.,26.)-13.);
      if(worldPoint.x<0. && abs(worldPoint.z-184.)<13.)v.xy-=vec2(1.24,-.18);
      outgoingLight+=diffuseColor.rgb*vec3(1.,.55,.18)*15./(1.+dot(v,v));
    }
    if(worldPoint.x>106. && worldPoint.x<154. && abs(worldPoint.z-175.)<10. && worldPoint.y<4.){
      vec3 d=worldPoint-vec3(116.,2.04,175.);
      vec3 lamp=vec3(abs(d.x)-3.44,d.y,abs(d.z)-2.23);
      vec3 hall=vec3(mod(d.x-20.,4.88)-2.44,d.y-1.2,abs(d.z)-5.43);
      float pool=1.4/(1.+dot(lamp,lamp)*1.7)+1.3/(1.+dot(hall,hall));
      outgoingLight+=diffuseColor.rgb*vec3(1.,.56,.23)*pool;
    }
    #include <opaque_fragment>`)
   if(wet&&(color===0xb5ac9d||color===0x908c85))shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 roadUV=worldPoint.xz;
     float pooling=texture2D(wear,roadUV*.071).r+.14*texture2D(wear,roadUV*.37).r;
     float puddle=1.-smoothstep(.72,.87,pooling);
     if(roadUV.x>108. && roadUV.x<120. && abs(roadUV.y-175.)<2.6)puddle*=.10;
     if(roadUV.x>120. && roadUV.x<152. && abs(abs(roadUV.y-175.)-7.)<1.9)puddle*=.22;
     vec3 ray=normalize(worldPoint-cameraPosition);
     float ripple=.035*texture2D(wear,roadUV*vec2(.4,7.)).r;
     vec2 reflectedUV=vec2(atan(ray.z,ray.x)*.159+.5,.52+ray.y*.5+ripple);
     vec3 glow=texture2D(garden,reflectedUV).rgb*vec3(.21,.42,.73);
     outgoingLight=mix(outgoingLight*vec3(.68,.79,.94),glow,puddle*.66*(1.-abs(ray.y)));
     if(abs(roadUV.x)<7. && roadUV.y>43. && roadUV.y<274. && cameraPosition.y<5.){
      vec2 mirror=roadUV+(roadUV-cameraPosition.xz)*4.32/max(1.,cameraPosition.y);
      vec2 d=vec2(abs(mirror.x)-6.75,mod(mirror.y-41.,26.)-13.);
      if(mirror.x<0. && abs(mirror.y-184.)<13.)d.x-=1.24;
      d.x+=.63*(pooling-.78);
      outgoingLight+=vec3(.86,.41,.105)*(.18+.82*puddle)/(1.+3.8*d.x*d.x+.073*d.y*d.y);
     }
     #include <opaque_fragment>`)
   if(glazing)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 wNormal=inverseTransformDirection(normal,viewMatrix);
     vec3 incident=normalize(worldPoint-cameraPosition);
     vec3 ray=reflect(incident,wNormal);
     vec2 uv=vec2(atan(ray.z,ray.x)*.3183+.5,.48-ray.y*.29);
     float facing=abs(dot(incident,wNormal));
     vec3 reflected=texture2D(garden,uv).rgb*vec3(.69,.78,.87);
     reflected*=.87+.13*sin(dot(floor(worldPoint.xz*.645),vec2(77.2,11.3)));
     outgoingLight=mix(outgoingLight,reflected,.18+.29*pow(1.-facing,2.));
     #include <opaque_fragment>`)
  }
  return mat
 }
}
