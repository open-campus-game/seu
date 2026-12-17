import * as T from '../../../../vendor/three.module.min.js'

// Fold the broken lip upward. The bevel and the torn edge expose lighter alloy.
function tornPlate(){
 const outline=new T.Shape()
 outline.moveTo(-.5,-.34)
 for(const [x,y] of [[-.39,-.49],[.31,-.49],[.48,-.28],[.26,-.16],[.43,-.04],
  [.18,.16],[.24,.2],[.05,.49],[-.42,.49],[-.5,.41]])outline.lineTo(x,y)
 outline.closePath()
 const hole=new T.Path()
 hole.absarc(-.31,.27,.064,0,2*Math.PI,false)
 outline.holes.push(hole)
 const g=new T.ExtrudeGeometry(outline,{depth:.18,bevelSize:.021,bevelThickness:.085,
  bevelSegments:1,steps:1,curveSegments:4})
 g.rotateX(-Math.PI/2)
 const p=g.attributes.position,colors=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const lip=Math.max(0,z-.27)
  p.setY(i,y-.4+lip*2.7+Math.max(0,x-.14)*.48)
  const tone=y<0?.48:x>.15||y>.18?2.35:lip>0?1.48:1
  colors.push(tone,tone,tone)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals()
 return g
}

// One reusable batch for detached plating. Resting scraps never enter navigation.
export function wreckage(world,small,floor,onLand){
 const slots=Array.from({length:small?24:56},()=>({
  p:new T.Vector3(),v:new T.Vector3(),size:new T.Vector3(),life:0
 }))
 const mat=new T.MeshStandardMaterial({metalness:.36,roughness:.41,vertexColors:true})
 const batch=new T.InstancedMesh(tornPlate(),mat,slots.length)
 batch.count=0;batch.frustumCulled=false
 batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
 world.add(batch)
 const pose=new T.Object3D(),color=new T.Color()
 const paints=[0x616d67,0x44535d,0x8f9997,0x343e43,0x626c70]
 let cursor=0,seed=761
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function scatter(p,scale){
  const k=Math.min(2,scale),n=Math.round((small?5:8)*k)
  for(let i=0;i<n;i++){
   const s=slots[cursor++%slots.length],a=6.283*(i+rand())/n
   const speed=(.75+rand()*2.7)*k
   s.p.copy(p)
   s.v.set(Math.cos(a)*speed,1+rand()*3,Math.sin(a)*speed)
   s.size.set(.12+.27*rand(),.045+.08*rand(),.065+.17*rand()).multiplyScalar(k)
   s.angle=a;s.spin=4+rand()*7;s.tilt=0;s.life=4.6+rand()*2
   s.paint=paints[i%paints.length];s.contacts=0
  }
 }
 function step(dt){
  let count=0
  for(const s of slots){
   if(s.life<=0||(s.life-=dt)<=0)continue
   if(s.contacts<2){
    s.v.y-=dt*13
    s.p.addScaledVector(s.v,dt)
    s.angle+=s.spin*dt*.52;s.tilt+=s.spin*dt
    const surface=floor(s.p.x,s.p.z)+.012
    const ground=surface+s.size.y*.485
    if(s.p.y<=ground&&s.v.y<0){
     s.p.y=ground
     if(!s.contacts)onLand(new T.Vector3(s.p.x,surface,s.p.z))
     s.contacts++;s.v.multiplyScalar(.38);s.v.y*=-.68
     s.tilt=0;s.spin*=.24
    }
   }
   pose.position.copy(s.p)
   pose.rotation.set(s.tilt,s.angle,s.tilt*.38,'YXZ')
   pose.scale.copy(s.size).multiplyScalar(Math.min(1,s.life*1.8))
   pose.updateMatrix()
   batch.setMatrixAt(count,pose.matrix)
   batch.setColorAt(count++,color.setHex(s.paint))
  }
  batch.count=count
  if(count){batch.instanceMatrix.needsUpdate=true;batch.instanceColor.needsUpdate=true}
 }
 function clear(){for(const s of slots)s.life=0;batch.count=0}
 return {scatter,step,clear,get count(){return batch.count}}
}
