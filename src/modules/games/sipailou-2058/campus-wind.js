import * as T from '../../../../vendor/three.module.min.js'
import {glowMap} from '../../../content/seu/avenue.js'

export function campusWind(world,foliage,avenue,roots,small){
 const wind={value:0}
 foliage.material.onBeforeCompile=shader=>{
  shader.uniforms.breeze=wind
  shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   vec3 centre=instanceMatrix[3].xyz;
   float phase=centre.x*.21+centre.z*.12;
   float sway=sin(breeze*1.26+phase)+.33*sin(breeze*3.1+phase*2.);
   vec3 offset=vec3(.115,.022,.046)*sway*smoothstep(2.,9.,centre.y);
   vec4 mvPosition=modelViewMatrix*(instanceMatrix*vec4(transformed,1.)+vec4(offset,0.));
   gl_Position=projectionMatrix*mvPosition;`)
 }
 const n=small?48:108
 const drift=new T.InstancedMesh(avenue.leaves.geometry,avenue.leaves.material,n)
 drift.frustumCulled=false
 drift.instanceMatrix.setUsage(T.DynamicDrawUsage)
 world.add(drift)
 const pose=new T.Object3D(),tint=new T.Color()
 const nearby=[]
 const mist=new T.InstancedMesh(new T.PlaneGeometry(1,1),
  new T.MeshBasicMaterial({map:glowMap(),transparent:true,depthWrite:false,
   color:0xffb571,blending:T.AdditiveBlending,opacity:.18,side:T.DoubleSide}),avenue.lamps.length)
 mist.frustumCulled=false
 world.add(mist)
 let lastX=Infinity,lastZ=Infinity
 return (dt,camera,quiet,inside)=>{
  const p=camera.position
  drift.visible=!inside&&!quiet;mist.visible=!inside
  if(!quiet)wind.value+=dt
  if(inside)return
  const t=wind.value
  if(Math.hypot(p.x-lastX,p.z-lastZ)>6){
   lastX=p.x;lastZ=p.z;nearby.length=0
   for(let i=0;i<roots.length;i++){
    const [x,z]=roots[i]
    if(Math.hypot(x-p.x,z-p.z)<37)nearby.push(i)
   }
  }
  let live=0
  if(!quiet)for(const i of nearby){
   const [x,z,k]=roots[i]
   for(let j=0;j<3&&live<n;j++){
    const id=i*3+j,a=id*2.39996
    const f=(t*(.096+.018*Math.sin(a))+id*.618034)%1
    const h=(1-f)*6.8*k
    const size=(.087+.021*Math.sin(a))*Math.min(1,12*f,12*(1-f))
    pose.position.set(x+2.9*Math.sin(a)+f*3.6+.78*Math.sin(2*t+a),h+.05,z+3*Math.cos(a)+.62*Math.cos(t+a))
    pose.rotation.set(.7*Math.sin(3*t+a),a+t,1.2*Math.sin(2.1*t+a))
    pose.scale.setScalar(size);pose.updateMatrix()
    drift.setMatrixAt(live,pose.matrix)
    drift.setColorAt(live++,tint.setHex(id%3===0?0xb96826:0xd39742))
   }
  }
  drift.count=live
  if(live){drift.instanceMatrix.needsUpdate=true;drift.instanceColor.needsUpdate=true}
  let lights=0
  for(const [x,z] of avenue.lamps){
   if(Math.hypot(x-p.x,z-p.z)>62)continue
   pose.position.set(x-(x<0&&z===184?.84:0)+.18*Math.sin(t*.7+z),2.85,z)
   pose.rotation.set(0,Math.atan2(p.x-x,p.z-z),0)
   pose.scale.set(5.3,6.8,1);pose.updateMatrix()
   mist.setMatrixAt(lights++,pose.matrix)
  }
  mist.count=lights;mist.instanceMatrix.needsUpdate=true
 }
}
