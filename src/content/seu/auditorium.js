import * as T from '../../../vendor/three.module.min.js'

// Match the Blender model in hall.py. Coordinates here are in campus metres.
export function auditorium(scene){
 const hinges=[-1,1].map(side=>{
  const pivot=new T.Group()
  pivot.position.set(-1+side*1.2,0,20.51)
  scene.add(pivot)
  return pivot
 })
 let open=false,amount=0,ready=false
 const cols=[]
 for(let row=0;row<13;row++)for(let col=0;col<15;col++){
  const x=1.42+col*.66+(col>=8?.94:0),z=6.95-row*1.13-.016*x*x
  if(x+Math.abs(z+5)<=20.9)cols.push([x,z])
 }
 function setup(model){
  const leaves=[]
  model.traverse(o=>{
   if(!o.isMesh)return
   if(/^(左门|右门)/.test(o.name))leaves.push(o)
   if(/^(门厅|内厅|内顶|观众席|舞台)/.test(o.name)){
    o.castShadow=false
    o.receiveShadow=false
    o.material=o.material.clone()
    o.material.onBeforeCompile=shader=>{
     shader.vertexShader='varying vec3 hallP;\n'+shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
      hallP=position;
      vec3 n=abs(normal);
      vMapUv=(n.y>.8?position.xz:n.x>.8?position.zy:position.xy)*.39;`)
     shader.fragmentShader='varying vec3 hallP;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float x=abs(hallP.x+1.), z=hallP.z;
      float seating=smoothstep(.92,1.4,x)*(1.-smoothstep(10.,12.,x))*(1.-smoothstep(6.,8.,abs(z+.016*x*x)));
      float under=1.-smoothstep(.65,1.33,hallP.y);
      diffuseColor.rgb*=1.-.48*seating*under;
      diffuseColor.rgb*=.85+.15*smoothstep(.65,1.8,hallP.y);`)
    }
   }
  })
  for(const leaf of leaves)hinges[leaf.name.startsWith('左')?0:1].attach(leaf)
  ready=leaves.length>0
 }
 function toggle(){open=!open}
 function update(dt){
  const previous=amount
  amount=T.MathUtils.clamp(amount+(open?1:-1)*dt*1.6,0,1)
  if(previous===amount)return false
  const a=amount*amount*(3-2*amount)*Math.PI/2
  hinges[0].rotation.y=a
  hinges[1].rotation.y=-a
  return true
 }
 function inside(x,z){
  const a=Math.abs(x+1)
  return ready && (z>10.25 ? z<20.55&&a<6 : Math.max(a,Math.abs(z+5))<15.6&&a+Math.abs(z+5)<22)
 }
 function entrance(x,z){return ready&&Math.abs(x+1)<1.53&&z>17.6&&z<24.9}
 // Select the appropriate side of the wall using the previous position.
 function pass(pos,x,z){
  if(!ready)return null
  const a=Math.abs(x+1)
  if(a<6&&z>=20.08&&z<21.33)return a<1.04&&amount>.93
  if(!inside(pos.x,pos.z))return inside(x,z)?false:null
  if(z>=20.55)return a<1.04&&amount>.93
  if(z>=19&&a>1.05&&a<1.47&&amount>.05)return false
  if(z>10.7){
   if(a>5.47)return false
   return ![12,15,18].some(d=>Math.hypot(a-4.37,z-d)<.57)
  }
  if(z>9.86)return a<1.59
  if(a>14.74||z< -17.14||a+Math.abs(z+5)>21.16)return false
  if(z< -9.84-.041*a*a&&a>1.29&&z> -10.64-.041*a*a)return false
  if(z< -13.95&&a>6.78)return false
  if(z< -13.29&&z> -14.59&&Math.abs(a-5.45)<.89)return false
  return !cols.some(([u,v])=>Math.abs(a-u)<.41&&Math.abs(z-v)<.45)
 }
 function floor(x,z){
  if(!inside(x,z))return .65
  const a=Math.abs(x+1)
  if(a<1.55&&z< -8.33)return .65+.15*Math.min(6,Math.ceil((-8.33-z)/.351))
  return z< -10-.041*a*a?1.55:.65
 }
 return {setup,update,inside,entrance,toggle,pass,floor,get open(){return open}}
}
