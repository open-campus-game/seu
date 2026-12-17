import * as T from '../vendor/three.module.min.js'
import {GLTFLoader} from '../vendor/GLTFLoader.js'

export const profiles={
 high:{label:'高',ratio:1.35,shadow:2048,range:48},
 medium:{label:'中',ratio:1,shadow:1024,range:32},
 low:{label:'低',ratio:.76,shadow:0,range:21}
}
// Explicit choices win, then a ?quality= override for low-power devices and
// automated tests, then the fallback or pointer heuristic.
export function level(value,fallback){
 if(Object.hasOwn(profiles,value))return value
 if(typeof location!=='undefined'){
  const query=new URLSearchParams(location.search).get('quality')
  if(Object.hasOwn(profiles,query))return query
 }
 return fallback??(matchMedia('(any-pointer:coarse)').matches?'medium':'high')
}

// Cache one shared geometry per distant model. Keep the articulated model
// attached for seamless returns to close range and for late asset arrivals.
export function distanceModels(canvas){
 const templates=new Map()
 new GLTFLoader().load('./games/sipailou-2058/assets/models/distant-units.glb',({scene})=>{
  const paint=new T.MeshLambertMaterial({vertexColors:true,emissive:0x121b20})
  for(const kind of [0,2,3]){
   const mesh=scene.getObjectByName('Far'+kind)
   if(!mesh?.geometry?.hasAttribute('color'))continue
   mesh.material=paint;templates.set(kind,mesh)
  }
  canvas.dataset.distance=String(templates.size)
 },undefined,()=>{canvas.dataset.distance='fallback'})
 return (e,range,d)=>{
  if(!templates.has(e.kind))return
  const near=e.mesh.children[0]
  const threshold=range*(e.kind===3?1.28:1)
  const far=d>threshold+(e.distant?-2:2)
  if(far&&e.proxy?.parent!==e.mesh){
   e.proxy=templates.get(e.kind).clone()
   e.mesh.add(e.proxy)
  }
  e.distant=far
  near.visible=!far
  if(e.proxy){
   e.proxy.visible=far
   if(far&&e.kind===0)e.proxy.position.y=.018*Math.sin(e.age*13)
  }
 }
}

// Keep the largest facade pieces first. Varying instance count avoids new
// geometry buffers and preserves the original campus collision rectangles.
export function facadeDetail(){
 const sets=[]
 function prepare(mesh,matrices){
  if(!mesh.geometry.isBoxGeometry&&mesh.geometry.type!=='BoxGeometry')return
  if(matrices.length<30)return
  const large=[],windows=[],trim=[]
  for(const matrix of matrices){
   const m=matrix.elements
   const a=Math.hypot(m[0],m[1],m[2]),b=Math.hypot(m[4],m[5],m[6]),c=Math.hypot(m[8],m[9],m[10])
   const area=Math.max(a*b,b*c,a*c)
   const list=area>6||Math.max(a,b,c)>7?large:area>.53?windows:trim
   list.push(matrix)
  }
  let i=0
  for(const group of [large,windows,trim])for(const m of group)mesh.setMatrixAt(i++,m)
  mesh.computeBoundingSphere()
  sets.push({mesh,full:i,medium:large.length+windows.length,coarse:large.length})
 }
 function update(pos,preset,overview){
  const limit=preset==='high'?110:preset==='medium'?65:34
  for(const {mesh,full,medium,coarse} of sets){
   const {center,radius}=mesh.boundingSphere
   const distance=overview?0:pos.distanceTo(center)-radius
   mesh.count=distance<limit?full:distance<limit*2.8?medium:coarse
  }
 }
 return {prepare,update}
}
