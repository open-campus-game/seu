import {metalFinish} from './metal.js'
import {GLTFLoader} from '../../../../vendor/GLTFLoader.js'
import {glowMap} from '../../../content/seu/avenue.js'
import * as T from '../../../../vendor/three.module.min.js'
import {shell,bake} from '../../../shared/surface-detail.js'
const steel=0x637c93,graphite=0x303d50,copper=0xb77645
const black=0x182338,white=0xe9e3cd
const shapes={
 plate:new T.BoxGeometry(),case:shell(),disc:new T.CylinderGeometry(.5,.5,1,32),gem:new T.OctahedronGeometry(.7),
 ring:new T.TorusGeometry(.5,.037,10,52),pod:new T.IcosahedronGeometry(.56,3),
 bell:new T.CylinderGeometry(.56,.32,1,32,1,true)
}
const palette=new Map()
export function part(parent,shape,color,x,y,z,w,h=w,d=w){
 if(!palette.has(color))palette.set(color,[black,white,0x435573,steel,graphite,copper].includes(color)
  ?new T.MeshStandardMaterial({color,metalness:color===white?.16:.38,roughness:.37,side:T.DoubleSide})
  :new T.MeshBasicMaterial({color,fog:false}))
 const m=new T.Mesh(shapes[shape],palette.get(color))
 m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m)
 return m
}
// View models share geometry and materials. Render after the campus to avoid clipping into walls.
export function cockpit(renderer){
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(54,1,.01,5)
 scene.add(new T.HemisphereLight(0xe2faff,0x537391,2))
 const light=new T.DirectionalLight(0xffe5af,2.5)
 light.position.set(-2,4,2);scene.add(light)
 const names=['swift','comet','fan']
 const guns=names.map(()=>{
  const g=new T.Group()
  part(g,'case',graphite,0,0,0,.18,.145,.615)
  scene.add(g)
  return g
 })
 const loader=new GLTFLoader(),ready=new Set()
 const ambient=new T.DirectionalLight(0xd2e2ef,1.3)
 ambient.position.set(3,1,-4);scene.add(ambient)
 names.forEach((name,i)=>loader.load('./assets/games/sipailou-2058/models/field-'+name+'.glb',({scene:model})=>{
  const g=guns[i]
  g.clear().add(bake(model))
  model.traverse(o=>{
   if(!o.isMesh)return
   if(!['Chalk','Rubber'].includes(o.material.name))metalFinish(o.material,true)
  })
  ready.add(i)
  renderer.domElement.dataset.props=String(ready.size)
 },undefined,e=>console.warn('保留基础装备',e)))
 const effects=shotEffects(scene)
 let lastKick=0,round=0
 let previous=-1,changedAt=0
 return (n,kick,bob,reload,now,steady,motion=1)=>{
  eye.aspect=renderer.domElement.width/renderer.domElement.height;eye.updateProjectionMatrix()
  guns.forEach((g,i)=>g.visible=i===n)
  const gun=guns[n]
  if(n!==previous){changedAt=now;previous=n}
  const dip=motion*Math.sin(reload*Math.PI/1.2)
  const swap=steady?0:motion*Math.max(0,1-(now-changedAt)*4.5)**2
  const fired=kick===1&&lastKick<1&&!steady
  if(fired)round++
  lastKick=kick
  const auto=n===0,side=Math.sin(round*2.4)
  const recoil=motion*(auto?kick*kick:kick)
  gun.position.set(Math.min(.322,eye.aspect*.265)+side*recoil*.006,-.346+bob-dip*.102-swap*.24,-.843+recoil*.052)
  gun.rotation.set(.099+recoil*(auto?.053:.079),.225+side*recoil*.008,-.094-dip*.46-swap*.34+side*recoil*.017)
  effects(gun,n,round,now,fired,steady)
  renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,eye);renderer.autoClear=true
 }
}

// Bake billows once. The bright lobes and drifting smoke use separate envelopes.
function puffMap(seed,smoke){
 const size=96,pixels=new Uint8Array(size*size*4)
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const field=Float32Array.from({length:1024},rand)
 const at=(x,y)=>field[(x&31)+32*(y&31)]
 const smooth=x=>x*x*(3-2*x)
 function noise(x,y){
  const i=Math.floor(x),j=Math.floor(y),a=smooth(x-i),b=smooth(y-j)
  return (1-b)*((1-a)*at(i,j)+a*at(i+1,j))+b*((1-a)*at(i,j+1)+a*at(i+1,j+1))
 }
 const clamp=x=>Math.min(1,Math.max(0,x))
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const x=i/size*2-1,y=j/size*2-1,r=Math.hypot(x,y)
  const a=noise(3*x,3*y),b=noise(6*x+a,6*y-a),c=noise(14*x+b,14*y)
  const swirl=.49*a+.31*b+.2*c
  const density=clamp((1-r)*1.47+(swirl-.62)*1.48)
  const fade=1-smooth(clamp(r*1.4-.4))
  const k=(i+j*size)*4
  pixels[k]=smoke?180:255
  pixels[k+1]=smoke?185:Math.round(46+179*density)
  pixels[k+2]=smoke?192:Math.round(5+109*density*density)
  pixels[k+3]=Math.round(255*fade*(smoke?swirl*density:density*density))
 }
 const tex=new T.DataTexture(pixels,size,size)
 tex.colorSpace=T.SRGBColorSpace
 tex.magFilter=T.LinearFilter
 tex.minFilter=T.LinearMipmapLinearFilter
 tex.generateMipmaps=true
 tex.needsUpdate=true
 return tex
}

function shotEffects(scene){
 const lamp=new T.PointLight(0xffb360,0,1.15,1.6)
 scene.add(lamp)
 function sprite(map,add){
  const s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,
    blending:add?T.AdditiveBlending:T.NormalBlending}))
  s.visible=false
  scene.add(s)
  return s
 }
 const glow=sprite(glowMap(),true)
 glow.material.color.set(0xff7928)
 const plumes=Array.from({length:3},(_,i)=>sprite(puffMap(2189+193*i,false),true))
 const smokeMap=puffMap(10611,true)
 const smoke=Array.from({length:4},()=>({sprite:sprite(smokeMap,false),born:-1,origin:new T.Vector3(),drift:0}))
 const tip=new T.Vector3()
 let last=-1,shotAt=-1
 return (gun,n,round,now,fired,steady)=>{
  const auto=n===0
  if(last!==n||steady){
   for(const p of smoke)p.born=-1
   shotAt=-1
   last=n
  }
  if(fired){
   shotAt=now
   tip.set(0,auto?.038:.018,auto?-.82:-.65)
   gun.localToWorld(tip)
   const puff=smoke[round%smoke.length]
   puff.born=now
   puff.drift=Math.sin(round*4.3)
   puff.origin.copy(tip)
   puff.sprite.material.rotation=round*2.34
  }
  const age=now-shotAt
  const hot=Math.max(0,1-age/(auto?.034:.054))**2
  const energy=(auto?.75:1)*(.91+.25*Math.sin(round*1.97))
  lamp.intensity=.24*hot*energy
  glow.visible=hot>.005
  if(glow.visible){
   lamp.position.copy(tip)
   lamp.position.y+=.075
   glow.position.copy(tip)
   glow.scale.setScalar(.45*energy)
   glow.material.opacity=.25*hot
  }
  for(const [i,p] of plumes.entries()){
   p.visible=hot>.005
   if(!p.visible)continue
   const roll=Math.sin(round*2.2+i*4.17)
   const scale=(auto?.172:.21)*(.94+.28*roll)*(1+age*14)
   // All layers start ahead of the silhouette and retain scene depth testing.
   p.position.set(roll*.012*i,.036+.013*i+roll*.012,-(auto?.917:.72)-i*.087-age*2.1)
   gun.localToWorld(p.position)
   p.material.rotation=round*1.4+i*2.2
   p.material.opacity=hot*energy*(.91-i*.21)
   p.scale.set(scale,scale*(.79+.19*roll),1)
  }
  for(const p of smoke){
   const t=now-p.born,s=p.sprite
   s.visible=t<.32&&t>0
   if(!s.visible)continue
   s.position.copy(p.origin)
   s.position.x+=t*(-.18+.12*p.drift)
   s.position.y+=t*.48
   s.position.z-=t*.48
   s.scale.setScalar(.11+t*.92)
   s.material.opacity=.36*Math.min(t*26,1)*(1-t/.32)**2
  }
 }
}
