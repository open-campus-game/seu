import * as T from '../../../../vendor/three.module.min.js'
import {glowMap} from '../../../content/seu/avenue.js'

// Fixed pools recycle the oldest effect and keep all materials across restarts.
export function traces(world,small){
 const map=glowMap(),ring=new T.RingGeometry(.46,.5,30),disc=new T.CircleGeometry(.5,9)
 const pools=[]
 function pool(count,geometry){
  const slots=Array.from({length:small?count/2:count},()=>{
   const options={transparent:true,depthWrite:false}
   const mesh=geometry?new T.Mesh(geometry,new T.MeshBasicMaterial(options)):
    new T.Sprite(new T.SpriteMaterial({...options,map}))
   mesh.visible=false
   world.add(mesh)
   return {mesh}
  })
  pools.push(...slots)
  let index=0
  return (p,size,color,duration,opacity)=>{
   const slot=slots[index++%slots.length],m=slot.mesh
   Object.assign(slot,{size,duration,opacity,life:duration})
   m.visible=true;m.position.copy(p);m.scale.setScalar(size)
   m.material.color.setHex(color);m.material.opacity=opacity
   return m
  }
 }
 const rings=pool(16,ring),marks=pool(24,disc),clouds=pool(40)
 const flashes=pool(4)
 function flare(p,size,duration=.57){
  const m=flashes(p,size,0xff9b39,duration,.96)
  m.material.blending=T.AdditiveBlending
 }
 function ripple(p){
  const m=rings(p,.15,0xc4e2ed,.64,.55)
  m.rotation.x=-Math.PI/2
 }
 function scar(p,wall,dir){
  const m=marks(p,wall?.105:.18,wall?0x292725:0x39291f,3,.68)
  m.rotation.set(-Math.PI/2,0,0)
  if(wall){
   m.position.addScaledVector(dir,-.025)
   m.lookAt(m.position.x-dir.x,m.position.y,m.position.z-dir.z)
  }
 }
 function puff(p,size,color=0x41484e,life=.86){
  clouds(p,size,color,life,.77)
 }
 function step(dt){
  for(const slot of pools){
   const {mesh:m,size,duration,opacity}=slot
   if(!m.visible)continue
   slot.life-=dt
   if(slot.life<=0){m.visible=false;continue}
   const f=slot.life/duration
   m.material.opacity=opacity*f
   if(m.isSprite){
    m.position.y+=dt*.85;m.position.x+=dt*.32
    m.scale.setScalar(size*(1+2.1*(1-f)))
   }else if(m.geometry===ring)m.scale.setScalar(size+1.24*(1-f))
  }
 }
 return {step,ripple,scar,puff,flare,clear:()=>{for(const {mesh} of pools)mesh.visible=false}}
}
