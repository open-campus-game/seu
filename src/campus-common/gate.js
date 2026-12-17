import {GLTFLoader} from '../../vendor/GLTFLoader.js'
import {mergeGeometries} from '../../vendor/BufferGeometryUtils.js'
import * as T from '../../vendor/three.module.min.js'

// Export is in gate-local metres. Batch matching finishes without changing the editable source.
export function loadGate(grain,night,ready){
 new GLTFLoader().load('./assets/campus-common/models/south-gate.glb',({scene})=>{
  scene.updateMatrixWorld(true)
  const batches=new Map(),gate=new T.Group()
  scene.traverse(o=>{
   if(!o.isMesh)return
   if(!batches.has(o.material))batches.set(o.material,[])
   batches.get(o.material).push(o.geometry.applyMatrix4(o.matrixWorld))
  })
  for(const [mat,list] of batches){
   if(['Limestone','Travertine','Joint','Granite'].includes(mat.name)){
    mat.map=grain;mat.bumpMap=grain;mat.bumpScale=.016;mat.roughness=.9
    mat.onBeforeCompile=shader=>{
     shader.vertexShader='varying vec3 stoneP;\n'+shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
      stoneP=position;
      vMapUv=(abs(normal.y)>.8?position.xz:abs(normal.x)>.8?position.zy:position.xy)*.31;vBumpMapUv=vMapUv;`)
     shader.fragmentShader='varying vec3 stoneP;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 p=stoneP;
      float stain=texture2D(map,p.xy*vec2(.63,.085)).r;
      outgoingLight*=mix(.55,1.,smoothstep(.0,1.6,p.y))*(.76+.30*stain);
      // Courtyard bounce and actual stone courses from blender/campus-common/south-gate.blend.
      vec3 stoneN=inverseTransformDirection(normal,viewMatrix);
      float back=(1.-smoothstep(-.48,-.08,p.z))*smoothstep(.05,.65,-stoneN.z);
      vec2 span=vec2(2.02,.62);
      vec2 edge=abs(fract((p.xy-vec2(0.,6.055))/span+.5)-.5)*span;
      float shaft=abs(fract((p.y-.895)/.953+.5)-.5)*.953;
      vec2 aa=max(fwidth(p.xy),vec2(.002));
      vec2 joint=(1.-smoothstep(vec2(.003),vec2(.013)+aa,edge))*min(vec2(1.),.024/aa);
      float pier=(1.-smoothstep(.004,.014+aa.y,shaft))*min(1.,.024/aa.y);
      float seams=p.y>6.24&&p.y<8.45?max(joint.x,joint.y):
                  p.y>.85&&p.y<5.71?pier:0.;
      seams*=1.-smoothstep(7.96,8.14,abs(p.x));
      float ledge=.30*exp(-abs(p.y-5.72)*5.)+.23*exp(-abs(p.y-8.43)*6.)
                 +.18*exp(-abs(p.y-3.48)*6.)*step(8.,abs(p.x));
      float pores=texture2D(map,p.xy*1.47).r;
      float wash=texture2D(map,p.xy*vec2(.21,.038)).r;
      float rake=max(0.,dot(stoneN,normalize(vec3(-.91,.31,-.29))));
      outgoingLight+=back*diffuseColor.rgb*vec3(.97,.95,.89)*(.075+.54*rake);
      outgoingLight*=mix(1.,(.64+.22*wash+.20*pores)*(1.-.37*seams-ledge),back);
      vec3 lightDelta=vec3(min(abs(abs(p.x)-1.08),abs(abs(p.x)-4.87)),p.y-5.,p.z-.91);
      outgoingLight+=diffuseColor.rgb*vec3(1.,.26,.045)*${night?'.76':'.12'}/(.6+dot(lightDelta,lightDelta));
      #include <opaque_fragment>`)
    }
   }
   if(mat.name==='Silk'){
    mat.onBeforeCompile=shader=>{
     shader.vertexShader='varying vec3 silkP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsilkP=position;')
     shader.fragmentShader='varying vec3 silkP;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      float height=abs(silkP.y-4.99);
      float light=pow(max(dot(normal,normalize(vViewPosition)),0.),1.8);
      outgoingLight*=.55+.68*light;
      outgoingLight+=vec3(1.,.185,.016)*light*(1.-smoothstep(.0,.4,height));
      #include <opaque_fragment>`)
    }
    mat.customProgramCacheKey=()=>'silk'
   }
   const mesh=new T.Mesh(mergeGeometries(list),mat)
   mesh.castShadow=mesh.receiveShadow=true;gate.add(mesh)
   for(const g of list)g.dispose()
  }
  gate.position.z=283
  ready(gate)
 },undefined,e=>console.warn('南门精细模型未加载，使用基础门楼',e))
}
