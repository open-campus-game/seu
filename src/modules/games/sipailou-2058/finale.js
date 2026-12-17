import * as T from '../../../../vendor/three.module.min.js'
import {bake,contact} from '../../../shared/surface-detail.js'

const ease=T.MathUtils.smoothstep
const sides=[-1,1]
// Blender exports the hangars and lower armour as separate collections.
// Preserve the baked atlas coordinates when splitting them from the static hull.
export function combatHull(source){
 const scene=source.clone(),hull=new T.Group()
 for(const side of sides){
  const pod=new T.Group()
  pod.name='bay'+side
  for(const node of [...scene.children]){
   if(['Hangar','Ventral'].some(part=>node.name.startsWith(part+side+'_')))pod.add(node)
  }
  if(pod.children.length)hull.add(bake(pod))
  const wing=new T.Group()
  wing.name='wing'+side
  for(const node of [...scene.children]){
   if(node.name.startsWith('Wing'+side+'_'))wing.add(node)
  }
  if(wing.children.length)hull.add(bake(wing))
 }
 hull.add(bake(scene))
 return hull
}

function local(e,x,y,z){
 return new T.Vector3(x,y,z).multiplyScalar(e.scale).applyQuaternion(e.mesh.quaternion).add(e.p)
}

function rig(e){
 const root=e.mesh.children[0]
 if(e.rig?.root===root)return e.rig
 const bays=sides.map(side=>root.getObjectByName('bay'+side))
 const wings=sides.map(side=>root.getObjectByName('wing'+side))
 const lamps=[]
 root.traverse(o=>{
  if(!o.isSprite)return
  const x=o.position.x
  lamps.push({o,x,size:o.scale.clone(),bay:Math.abs(x)>1?bays[Number(x>0)]:null})
 })
 return e.rig={root,bays,wings,lamps}
}

export function flagshipSequence({audio,opts,trace,scraps,debris,scene,floor,pan,say}){
 const wreck=[]
 let falling=null,age=0,index=0,sky=null
 function restore(){
  if(sky){scene.fog.color.copy(sky);sky=null}
 }
 function reset(){
  falling?.mesh.removeFromParent();falling?.shadow.removeFromParent()
  for(const part of wreck){
   part.mesh.removeFromParent()
   part.shadow.removeFromParent()
  }
  wreck.length=0
  falling=null;restore()
 }
 function phase(e,n){
  e.changed=e.age
  audio.signal(n)
  if(n===3&&!opts.steady&&scene.fog)sky=scene.fog.color.clone()
 }
 function pose(e,n){
  const {bays,wings,lamps}=rig(e),t=e.age,elapsed=t-(e.changed??0)
  const deploy=ease(t,3.8,6)
  const release=n===2?ease(elapsed,0,.55)*(1-ease(elapsed,1.15,2.3)):0
  const reverse=n===3?ease(elapsed,0,.72):0
  const descent=ease(t,.65,6)
  // Keep the skyline silhouette until the ship clears the roof.
  e.mesh.scale.setScalar(T.MathUtils.lerp(16,e.scale,ease(t,1.7,5.95)))
  e.p.y=51-42.8*descent+.28*Math.sin(t*1.5)
  e.p.z=24+23*descent
  e.shadow.scale.set(4.6*e.mesh.scale.x+e.p.y*.35,3*e.mesh.scale.x+e.p.y*.33,1)
  if(t<6)e.mesh.rotation.y=.68*(1-ease(t,1,6))
  if(!e.online&&t>=6){
   e.online=true;audio.announce('alert');say('黑钟进入射程 · 开火',2)
   audio.signal(0)
  }
  if(sky){
   scene.fog.color.copy(sky).lerp(cold,Math.sin(Math.PI*Math.min(1,elapsed/1.9))*.8)
   if(elapsed>=1.9)restore()
  }
  for(const [i,bay] of bays.entries()){
   if(!bay)continue
   const s=sides[i],broken=n===3&&i===0
   const lift=.055*deploy+.145*release
   if(wings[i])wings[i].rotation.z=s*(.038*deploy-.065*release)
   bay.position.set(s*(.09*deploy+.24*release),lift,release*.13)
   bay.rotation.z=s*(.045*deploy+.09*release-(broken?.17*reverse:0))
  }
  for(const {o,x,size,bay} of lamps){
   const lit=ease(t,.1+Math.abs(x)*.73,.7+Math.abs(x)*.73)
   const dim=n===3&&x< -1?.12:1
   const pulse=opts.steady?0:.35*Math.sin(t*5)
   o.scale.copy(size).multiplyScalar(lit*dim*(1+release*.68+reverse*(x===0?1.34+pulse:.15)))
   if(bay)o.position.set(x,-.019,.728).applyQuaternion(bay.quaternion).add(bay.position)
  }
  if(opts.steady)return
  if(t>4.75&&t<7.4&&t>=(e.washAt??0)){
   e.washAt=t+.082
   for(const s of sides){
    const p=local(e,s*(.86+(t-4.75)*.41),0,Math.sin(t*17)*.67)
    p.y=floor(p.x,p.z)+.07
    trace.puff(p,1.85,0xa5b3ba,.56)
    debris.emit(p,4,0x98b7c7,2.6,.023)
   }
  }
  if(n>=2&&t>=(e.leakAt??0)){
   e.leakAt=t+.145
   const p=local(e,-1.7,n===3?-.12:.18,.74)
   trace.puff(p,n===3?2.6:1.65,0x232632,1.44)
   if(n===3)debris.emit(p,5,0xff983e,3.1,.025)
  }
 }
 const forward=new T.Vector3()
 const cold=new T.Color(0x8586cd)
 function collapse(e){
  restore()
  falling=e;age=index=0
  e.startY=e.p.y
  say('黑钟失去升力 · 时间信号正在恢复',3.1)
  audio.signal(4)
 }
 const blasts=[[.08,-1.72,.16,.7],[.56,1.58,-.06,.8],[1.15,-.82,0,.94],
  [1.63,.84,0,.98],[2.24,0,-.22,1.36]]
 function step(dt){
  if(!falling)return
  age+=dt
  const e=falling,{bays,wings,lamps}=rig(e)
  const drop=ease(age,.28,2.75)
  e.p.y=e.startY-1.15*drop
  e.mesh.rotation.z=-.155*drop
  e.mesh.rotation.x=.19*drop
  if(e.core)e.core.rotation.z+=dt*3*(1-drop)
  // Once detached the pieces have new local transforms under their tumble pivots.
  if(e.mesh.parent)for(const [i,bay] of bays.entries()){
   if(!bay)continue
   const f=ease(age,.09+i*.47,1.72+i*.42)
   bay.position.x=sides[i]*(.09+f*.47)
   bay.position.y=-f*.37
   bay.rotation.z=-sides[i]*f*.39

   if(wings[i]){
    const w=ease(age,1.13+.46*i,2.29+.18*i)
    wings[i].position.set(sides[i]*w*.39,-w*.36,-w*.19)
    wings[i].rotation.z=-sides[i]*w*.42

   }
  }
  for(const {o,x} of lamps)o.visible=age<(x===0?2.24:Math.abs(x)>1?.1:1.15)+(x>0?.47:0)
  while(index<blasts.length&&age>=blasts[index][0]){
   const [,x,y,z]=blasts[index++],p=local(e,x,y,z)
   p.y=Math.max(1,p.y)
   p.addScaledVector(forward.set(0,0,1).applyQuaternion(e.mesh.quaternion),1.25)
   if(index===blasts.length)audio.blast(pan(p))
   else audio.impact(true,pan(p))
   if(!opts.steady){
    const last=index===blasts.length
    trace.flare(p,last?16:8)
    for(let j=0;j<6;j++){
     const q=p.clone()
     q.x+=Math.sin(j*2.4)*1.22
     q.y+=Math.cos(j*2.4)*.84+.45
     q.z+=Math.sin(j*3.7)*.65
     trace.puff(q,last?7:4,0x312e33,1.18+j*.132)
     trace.puff(q,last?5.1:3.3,j%2?0xff7f2a:0xffcd74,.33+j*.058)
    }
    debris.emit(p,44,0xff9f41,8,.056)
    scraps.scatter(p,1.64)
   }
  }
  if(age>=2.24&&e.mesh.parent){
   // Detach the actual armour in world coordinates, then tumble around each piece's centre.
   for(const [i,node] of [...bays,...wings].entries()){
    if(!node)continue
    const pivot=new T.Group()
    node.updateWorldMatrix(true,true)
    const bounds=new T.Box3().setFromObject(node)
    bounds.getCenter(pivot.position)
    const size=bounds.getSize(new T.Vector3()),shadow=contact()
    shadow.scale.set(size.x*1.4,size.z*1.4,1)
    scene.add(shadow)
    scene.add(pivot);pivot.attach(node)
    wreck.push({mesh:pivot,shadow,bounds,side:sides[i%2],speed:2+i,vy:3+i*.7})
   }
   e.mesh.removeFromParent();e.shadow.removeFromParent()
  }
  for(const piece of wreck){
   const {mesh,side,speed}=piece,p=mesh.position
   if(piece.landed){
    if(!opts.steady&&age>piece.next){
     trace.puff(p,1.6,0x393841,1.6)
     debris.emit(p,3,0xff8326,2,.022)
     piece.next=age+.36
    }
    continue
   }
   piece.vy-=13*dt
   p.y+=piece.vy*dt;p.x+=side*speed*dt;p.z+=speed*dt
   mesh.rotation.z+=side*dt*.83;mesh.rotation.x+=dt*.22*speed
   const bottom=piece.bounds.setFromObject(mesh).min.y
   const ground=floor(p.x,p.z)
   piece.shadow.position.set(p.x,ground+.06,p.z)
   if(bottom<=ground)p.y+=ground-bottom
   if(bottom<=ground&&piece.vy<0){
    piece.landed=true;piece.next=age+.2
    audio.impact(true,pan(p))
    if(!opts.steady)trace.puff(p,4,0x73665c,1.3)
   }
  }
  if(age>=4.4&&!e.silent){
   e.silent=true;audio.finish(true);say('信号恢复 · 校园重新响起钟声',3)
  }
  if(age>=6.8){
   falling=null
  }
 }
 return {reset,phase,pose,collapse,step,get falling(){return !!falling},get fallTime(){return age}}
}
