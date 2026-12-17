import * as T from '../../../../vendor/three.module.min.js'
import {bake,contact} from '../../../shared/surface-detail.js'
import {glowMap} from '../../../content/seu/avenue.js'

// A fallen bicycle on the verge. Batch small parts by finish once at load.
function bicycle(){
 const g=new T.Group(),up=new T.Vector3(0,1,0)
 const frame=new T.MeshStandardMaterial({color:0x487c78,metalness:.46,roughness:.48})
 const dark=new T.MeshStandardMaterial({color:0x232930,roughness:.81})
 const silver=new T.MeshStandardMaterial({color:0x9aabae,metalness:.5,roughness:.4})
 const tube=new T.CylinderGeometry(1,1,1,7)
 function rod(a,b,width,mat=frame){
  const m=new T.Mesh(tube,mat),d=new T.Vector3().subVectors(b,a)
  m.position.lerpVectors(a,b,.5);m.scale.set(width,d.length(),width)
  m.quaternion.setFromUnitVectors(up,d.normalize());g.add(m)
 }
 const v=(x,z,y=.085)=>new T.Vector3(x,y,z)
 const rear=v(-.53,0),front=v(.53,0),seat=v(-.19,.51),hub=v(-.07,-.045),stem=v(.36,.5)
 for(const c of [rear,front]){
  for(const [r,w,mat] of [[.33,.023,dark],[.302,.011,silver]]){
   const m=new T.Mesh(new T.TorusGeometry(r,w,6,32),mat)
   m.position.copy(c);m.rotation.x=Math.PI/2;g.add(m)
  }
  for(let i=0;i<10;i++)rod(c,v(c.x+.3*Math.sin(i*.6283),.3*Math.cos(i*.6283)),.003,silver)
 }
 for(const [a,b] of [[rear,seat],[rear,hub],[hub,seat],[hub,stem],[seat,stem],[stem,front]])rod(a,b,.019)
 rod(seat,v(-.22,.62),.017,silver);rod(v(-.3,.62),v(-.1,.62),.042,dark)
 rod(stem,v(.32,.64),.016,silver);rod(v(.32,.64,.03),v(.32,.64,.35),.015,silver)
 rod(hub,v(.05,-.13,.19),.015,silver);rod(v(.05,-.13,.19),v(.05,-.13,.29),.026,dark)
 bake(g)
 const shadow=contact()
 shadow.scale.set(2.47,1.52,1);shadow.position.set(0,.027,.12);g.add(shadow)
 return g
}
export function roadside(world){
 const bike=bicycle()
 bike.position.set(-5.38,0,182);bike.rotation.y=1.37
 world.add(bike)
 const smoke=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
  transparent:true,depthWrite:false,map:glowMap(),color:0x202532,opacity:.56
 }),24)
 smoke.frustumCulled=false;world.add(smoke)
 const pose=new T.Object3D()
 let patrol,clock=0
 return (dt,camera,quiet,inside,scout)=>{
  if(!quiet)clock+=dt
  const p=camera.position
  smoke.visible=!inside
  if(!inside){
   for(let i=0;i<24;i++){
    const f=(clock*.041+(i%12)/12)%1
    const x=i<12?-238:191,z=i<12?-115:-62
    pose.position.set(x+32*f*f+Math.sin(11*f)*4,9+66*f,z)
    pose.quaternion.copy(camera.quaternion)
    pose.scale.setScalar((32+68*f)*Math.min(1,f*9,(1-f)*5))
    pose.updateMatrix();smoke.setMatrixAt(i,pose.matrix)
   }
   smoke.instanceMatrix.needsUpdate=true
  }
  if(!patrol&&scout){patrol=scout.clone();world.add(patrol)}
  if(!patrol)return
  patrol.visible=!inside&&!quiet
  const a=clock*.072-1.1
  patrol.position.set(186*Math.sin(a),68+5*Math.sin(3*a),85+158*Math.cos(a))
  patrol.rotation.set(.04*Math.cos(3*a),Math.atan2(186*Math.cos(a),-158*Math.sin(a)),-.18)
 }
}
