import * as T from '../../../../vendor/three.module.min.js'

// Recycle one draw buffer across impact sparks, ion trails and fragments.
export function particles(parent,small){
 const count=small?112:256
 const mesh=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({blending:T.AdditiveBlending,depthWrite:false,transparent:true}),count)
 mesh.frustumCulled=false;mesh.count=0;parent.add(mesh)
 const slots=Array.from({length:count},()=>({p:new T.Vector3(),v:new T.Vector3(),life:0,color:new T.Color()}))
 const transform=new T.Object3D(),color=new T.Color()
 let cursor=0,seed=325
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function emit(at,n,tint,velocity,size){
  for(let i=0;i<(small?Math.ceil(n*.6):n);i++){
   const slot=slots[cursor++%count]
   slot.p.copy(at)
   slot.v.set(rand()-.5,rand()-.22,rand()-.5).normalize().multiplyScalar(velocity*(.37+.63*rand()))
   slot.life=slot.max=.17+.32*rand()
   slot.size=size*(.57+rand())
   slot.color.setHex(i%5===0?0xfff3dc:tint)
  }
 }
 function step(dt){
  let live=0
  for(const s of slots){
   if(s.life<=0)continue
   s.life=Math.max(0,s.life-dt)
   s.v.y-=dt*12;s.p.addScaledVector(s.v,dt)
   if(s.p.y<.08){s.p.y=.08;s.v.y=Math.abs(s.v.y)*.32}
   const f=s.life/s.max,r=s.size*f
   transform.position.copy(s.p)
   transform.lookAt(s.p.x+s.v.x,s.p.y+s.v.y,s.p.z+s.v.z)
   transform.scale.set(r,r,r*(1+s.v.length()*.6))
   transform.updateMatrix()
   mesh.setMatrixAt(live,transform.matrix)
   mesh.setColorAt(live++,color.copy(s.color).multiplyScalar(.3+.7*f))
  }
  mesh.count=live
  if(live){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
 }
 function clear(){for(const s of slots)s.life=0;mesh.count=0}
 return {emit,step,clear}
}
