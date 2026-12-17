import * as T from '../../../vendor/three.module.min.js'
import {campus,sites} from './buildings.js'
export function geometry(){
 const batches=new Map(),blocks=[],steps=[],signs=[]
 const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,10,8),cylinders=new Map()
 let id=0
 function draw(g,c,x,y,z,w,h,d,rz=0,ry=0,rx=0){
  const key=[id,g.id,c].join('/')
  if(!batches.has(key))batches.set(key,{id,g,c,matrices:[]})
  const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).scale(new T.Vector3(w,h,d)).setPosition(x,y,z)
  batches.get(key).matrices.push(m)
 }
 // Convex profiles extruded along a world-space axis, shared with Blender.
 function poly(points,delta,color){
  const ring=points.map(p=>new T.Vector3(...p)),axis=new T.Vector3(...delta)
  const normal=ring[1].clone().sub(ring[0]).cross(ring[2].clone().sub(ring[0]))
  if(normal.dot(axis)>0)ring.reverse()
  const n=ring.length,vertices=ring.concat(ring.map(p=>p.clone().add(axis)))
  const faces=[]
  for(let i=1;i<n-1;i++)faces.push(0,i,i+1,n,n+i+1,n+i)
  for(let i=0;i<n;i++){
   const j=(i+1)%n
   faces.push(i,n+i,j,j,n+i,n+j)
  }
  const g=new T.BufferGeometry().setFromPoints(vertices)
  g.setIndex(faces);g.computeVertexNormals()
  draw(g,color,0,0,0,1,1,1)
 }
 const api={poly,part:i=>id=i,block:(...a)=>blocks.push(a),step:(...a)=>steps.push(a),sign:(...a)=>signs.push(a),
 box:(x,y,z,w,h,d,c,...r)=>draw(cube,c,x,y,z,w,h,d,...r),
 orb:(x,y,z,w,h,d,c)=>draw(ball,c,x,y,z,w,h,d),
 cyl(x,y,z,a,b,h,c,n=12,angle=0){
  const key=[a/b,n,angle].join('/')
  if(!cylinders.has(key))cylinders.set(key,new T.CylinderGeometry(a/b,1,1,n,1,false,angle))
  draw(cylinders.get(key),c,x,y,z,b,h,b)
 }}
 campus(api)
 return {api,batches,blocks,steps,signs}
}
