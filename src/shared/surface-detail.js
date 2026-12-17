import * as T from '../../vendor/three.module.min.js'
import {mergeGeometries} from '../../vendor/BufferGeometryUtils.js'

// Round an inset cube with a constant edge radius in local space.
export function shell(){
 const g=new T.BoxGeometry(1,1,1,4,4,4)
 const {position,normal}=g.attributes
 const p=new T.Vector3(),core=new T.Vector3(),n=new T.Vector3()
 for(let i=0;i<position.count;i++){
  p.fromBufferAttribute(position,i)
  for(const axis of ['x','y','z'])if(Math.abs(p[axis])===.25)p[axis]*=1.62
  core.copy(p).clampScalar(-.405,.405)
  n.subVectors(p,core).normalize()
  p.copy(core).addScaledVector(n,.095)
  position.setXYZ(i,p.x,p.y,p.z);normal.setXYZ(i,n.x,n.y,n.z)
 }
 return g
}

// Bake each immutable model once. Clones reuse its buffers and materials.
export function bake(group){
 const batches=new Map()
 group.updateMatrixWorld(true)
 group.traverse(o=>{
  if(!o.isMesh)return
  if(!batches.has(o.material))batches.set(o.material,[])
  const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
  batches.get(o.material).push(g.applyMatrix4(o.matrixWorld))
 })
 group.clear()
 for(const [material,list] of batches){
  group.add(new T.Mesh(mergeGeometries(list),material))
  for(const g of list)g.dispose()
 }
 return group
}
let shade
export function contact(){
 if(!shade){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=96
  const c=canvas.getContext('2d'),blur=c.createRadialGradient(48,48,0,48,48,48)
  blur.addColorStop(0,'#000510c0');blur.addColorStop(.55,'#00051070');blur.addColorStop(1,'#00051000')
  c.fillStyle=blur;c.fillRect(0,0,96,96)
  shade=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false}))
  shade.rotation.x=-Math.PI/2
 }
 return shade.clone()
}
