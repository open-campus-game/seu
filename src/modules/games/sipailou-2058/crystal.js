import * as T from '../../../../vendor/three.module.min.js'
import {GLTFLoader} from '../../../../vendor/GLTFLoader.js'
import {glowMap} from '../../../content/seu/avenue.js'

// Faux internal reflection using the cut faces, with no screen copy or refraction pass.
function cut(tint){
 const m=new T.MeshStandardMaterial({color:tint,metalness:.16,roughness:.18,flatShading:true})
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 crystalPoint;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\ncrystalPoint=position;')
  s.fragmentShader='varying vec3 crystalPoint;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 eye=normalize(vViewPosition);
   vec3 ray=reflect(-eye,normal);
   float rim=pow(1.-abs(dot(normal,eye)),2.);
   float band=pow(max(0.,1.-abs(ray.y-.23)*1.52),5.);
   vec3 inside=crystalPoint+refract(-eye,normal,.62)*.18;
   float vein=pow(.5+.5*cos(inside.y*29.+abs(inside.x)*21.+inside.z*19.),4.);
   float heart=1.-smoothstep(.02,.31,length(crystalPoint.xy));
   outgoingLight=outgoingLight*.36+diffuseColor.rgb*(.22+heart*.88+vein*.68+ray.y*.28);
   outgoingLight+=mix(diffuseColor.rgb,vec3(1.),.58)*(rim*.94+band*.88+vein*.18);
   #include <opaque_fragment>`)
 }
 return m
}
export function crystals(canvas,floor){
 const map=glowMap(),templates=[],waiting=new Set()
 for(const color of [0x23ecd9,0xffb039]){
  const stone=cut(color),light=new T.MeshBasicMaterial({color})
  const glow=new T.SpriteMaterial({map,color,transparent:true,depthWrite:false,opacity:.54,blending:T.AdditiveBlending})
  const halo=new T.MeshBasicMaterial({map,color,transparent:true,depthWrite:false,opacity:.56,blending:T.AdditiveBlending})
  templates.push({stone,light,glow,halo,model:new T.Mesh(new T.OctahedronGeometry(.32),stone)})
 }
 const plane=new T.PlaneGeometry(1,1)
 let ready=false
 new GLTFLoader().load('./assets/games/sipailou-2058/models/clock-crystal.glb',({scene})=>{
  for(const t of templates){
   t.model=scene.clone()
   t.model.traverse(o=>{
    if(!o.isMesh)return
    if(o.material.name==='Crystal')o.material=t.stone
    if(o.material.name==='Index')o.material=t.light
   })
  }
  for(const {body,t} of waiting)if(body.parent.parent)body.clear().add(t.model.clone())
  waiting.clear();ready=true;canvas.dataset.crystal='ready'
 },undefined,()=>{waiting.clear();ready=true;canvas.dataset.crystal='fallback'})
 return (world,x,y,z,gold=false)=>{
  const t=templates[Number(gold)],mesh=new T.Group(),body=new T.Group()
  const sprite=new T.Sprite(t.glow),pool=new T.Mesh(plane,t.halo)
  pool.rotation.x=-Math.PI/2;pool.position.y=(gold?floor(x,z):0)-y+.036
  pool.scale.setScalar(gold?3:1.68)
  sprite.scale.setScalar(gold?3.8:2.1)
  body.scale.setScalar(gold?1.84:1)
  body.add(t.model.clone());mesh.add(body,sprite,pool)
  mesh.position.set(x,y,z);world.add(mesh)
  if(!ready)waiting.add({body,t})
  return {mesh,update(time,steady){
   const phase=time*2.6+x*.51+z
   body.position.y=steady?0:Math.sin(phase)*(gold?.13:.058)
   sprite.position.y=body.position.y
   body.rotation.y=steady?.36:time*1.44+x
   body.rotation.z=steady?0:.078*Math.sin(phase*.5)
   pool.scale.setScalar((gold?3:1.68)*(steady?1:1+.1*Math.cos(phase)))
  }}
 }
}
