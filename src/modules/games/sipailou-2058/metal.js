import * as T from '../../../../vendor/three.module.min.js'

// Repeating finish atlas. R = machining marks, G = mottling, B = fine scratches.
// Mipmaps keep all three from sparkling when the camera moves.
let atlas
function finishMap(){
 if(atlas)return atlas
 const size=512,data=new Uint8Array(size*size*4)
 let seed=5825
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const field=Array.from({length:1024},rand)
 const at=(x,y)=>field[(x&31)+32*(y&31)]
 for(let y=0;y<size;y++){
  const streak=rand()
  for(let x=0;x<size;x++){
   const i=(x+size*y)*4,u=x>>4,v=y>>4,a=(x&15)/16,b=(y&15)/16
   data[i]=255*(.68*rand()+.32*streak)
   data[i+1]=255*((1-b)*((1-a)*at(u,v)+a*at(u+1,v))+b*((1-a)*at(u,v+1)+a*at(u+1,v+1)))
   data[i+3]=255
  }
 }
 for(let j=0;j<940;j++){
  const x=rand()*size,y=rand()*size,slope=(rand()-.5)*(j%3?.32:3),len=3+rand()**3*49
  for(let i=0;i<len;i++)data[4*(((x+i)&511)+512*((y+i*slope)&511))+2]=235*Math.sin(i*Math.PI/len)*(.4+.6*rand())
 }
 atlas=new T.DataTexture(data,size,size)
 atlas.wrapS=atlas.wrapT=T.RepeatWrapping
 atlas.generateMipmaps=true
 atlas.minFilter=T.LinearMipmapLinearFilter
 atlas.magFilter=T.LinearFilter
 atlas.needsUpdate=true
 return atlas
}

export function metalFinish(mat,close=false){
 mat.customProgramCacheKey=()=>close?'field-view':'field-armor'
 mat.onBeforeCompile=shader=>{
  shader.uniforms.finishAtlas={value:finishMap()}
  shader.uniforms.detailScale={value:close?3.4:.84}
  const varying='varying vec3 fieldP; varying vec3 fieldN;\n'
  shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   fieldP=position;
   fieldN=normal;`)
  shader.fragmentShader=varying+'uniform sampler2D finishAtlas; uniform float detailScale;\n'+shader.fragmentShader
   .replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    vec3 w=pow(abs(normalize(fieldN)),vec3(5.));
    w/=max(.001,w.x+w.y+w.z);
    vec3 uvw=fieldP*detailScale;
    vec3 marks=texture2D(finishAtlas,uvw.zy).rgb*w.x
              +texture2D(finishAtlas,uvw.zx).rgb*w.y
              +texture2D(finishAtlas,uvw.xy).rgb*w.z;
    // Chamfered faces catch broken strips of bare alloy. Keep the broad
    // panels matte and fade out fine marks below the pixel footprint.
    float plane=max(w.x,max(w.y,w.z));
    float bevel=1.-smoothstep(.63,.995,plane);
    float chip=smoothstep(.43,.78,.65*marks.g+.35*marks.r);
    float rubbed=bevel*(.19+.81*chip);
    float wear=clamp(marks.b*smoothstep(.13,.65,marks.g)+rubbed,0.,1.);
    roughnessFactor=clamp(roughnessFactor+.21*(marks.g-.5)+.14*(marks.r-.5)-.14*wear,.22,.86);
    diffuseColor.rgb*=.85+.18*marks.g+.12*marks.r;
    // Contact shading from Blender masks dirt in recessed seams.
    float grime=0.;
    #ifdef USE_COLOR
     grime=(1.-smoothstep(.17,.74,vColor.r))*(.23+.4*marks.g);
    #endif
    float film=smoothstep(.32,.78,marks.g)*smoothstep(-.28,.84,inverseTransformDirection(vNormal,viewMatrix).y)*(1.-grime);
    roughnessFactor=clamp(roughnessFactor+.12*grime-.126*film,.18,.89);
    diffuseColor.rgb*=mix(vec3(1.),vec3(.43,.36,.28),grime)*(1.-.072*film);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.39,.41,.4),wear*.60);`)
   .replace('#include <opaque_fragment>',`
    // Broad cool skylight broken by the avenue canopy, plus warm reflected paving.
    vec3 viewDir=normalize(vViewPosition);
    vec3 reflected=reflect(-viewDir,normal);
    float grazing=pow(1.-clamp(dot(normal,viewDir),0.,1.),3.);
    float sky=smoothstep(-.18,.52,reflected.y);
    float strip=exp(-abs(reflected.y-.46)*(9.-roughnessFactor*8.));
    vec3 skyColor=mix(vec3(.108,.075,.048),vec3(.29,.39,.49),sky);
    float spec=(.045+metalnessFactor*.24+grazing*.54)*(1.-roughnessFactor*.74);
    float glint=pow(max(0.,dot(reflected,normalize(vec3(-.47,.74,.48)))),12.);
    outgoingLight+=film*vec3(.16,.21,.24)*(strip*.27+glint*.48+grazing*.18);
    outgoingLight+=skyColor*spec*(.57+.28*marks.g+strip*.88);
    outgoingLight+=vec3(.73,.79,.84)*(.25*glint+.15*grazing+.06)*rubbed;
    outgoingLight+=diffuseColor.rgb*(.13+.23*max(normal.y,0.));
    #include <opaque_fragment>`)
 }
 return mat
}

export function owlFinish(mat){
 mat.color.setHex(0xe3e6e3)
 mat.emissive.setHex(0xff963e)
 mat.emissiveIntensity=.53
 const finishOwl=metalFinish(mat).onBeforeCompile
 mat.customProgramCacheKey=()=>'owl-alloy'
 mat.onBeforeCompile=shader=>{
  finishOwl(shader)
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   float panelLuma=dot(diffuseColor.rgb,vec3(.28,.59,.13));
   diffuseColor.rgb=mix(panelLuma*vec3(.84,.94,1.),diffuseColor.rgb,.36)*smoothstep(-.25,.42,panelLuma);`).replace('#include <opaque_fragment>',`
   outgoingLight+=diffuseColor.rgb*vec3(.13,.105,.085)+vec3(.046,.065,.08)*grazing;
   #include <opaque_fragment>`)
 }
}
