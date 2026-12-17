import {combatHull} from './finale.js'
import {shipFinishes,highlightShip} from './flagship.js'
import {metalFinish,owlFinish} from './metal.js'
import {GLTFLoader} from '../../../../vendor/GLTFLoader.js'
import * as T from '../../../../vendor/three.module.min.js'
import {shell,bake} from '../../../shared/surface-detail.js'

const plate=shell(),drum=new T.CylinderGeometry(.5,.5,1,20)
// Pressed plates with clipped corners and a narrow polished rim.
const profile=new T.Shape()
profile.moveTo(-.32,.5)
for(const [x,y] of [[.32,.5],[.5,.3],[.42,-.32],[.23,-.5],[-.23,-.5],[-.42,-.32],[-.5,.3]])profile.lineTo(x,y)
profile.closePath()
const shield=new T.ExtrudeGeometry(profile,{depth:.86,bevelThickness:.07,bevelSize:.048,bevelSegments:2})
shield.center()
const light=new T.MeshBasicMaterial({color:0xffba52})
function alloy(color,roughness=.4){
 const mat=new T.MeshStandardMaterial({color,metalness:.42,roughness})
 return metalFinish(mat)
}
const armor=alloy(0x66736d),silver=alloy(0x929c9a,.31),joint=alloy(0x232c31,.52)
const brass=alloy(0x667375,.34),blue=alloy(0x465359)
const cache=new Map()
export function alien(kind){
 if(!cache.has(kind))cache.set(kind,build(kind))
 return cache.get(kind).clone()
}
function build(kind){
 const body=new T.Group(),moving=[]
 let parent=body
 function piece(mat,x,y,z,w,h,d,shape=plate){
  const o=new T.Mesh(shape,mat)
  o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o)
  return o.rotation
 }
 function hub(mat,x,y,z,r,d){
  piece(mat,x,y,z,r,d,r,drum).x=Math.PI/2
 }
 function vent(x,y,z,width){
  piece(joint,x,y,z,width,.17,.04)
  for(let i=-2;i<=2;i++)piece(silver,x+i*width*.17,y,z+.024,.022,.14,.022).z=-.25
 }
 function optic(y,z,w){
  piece(joint,0,y,z,w,.16,.09)
  piece(light,0,y,z+.05,w*.82,.055,.02)
  for(const s of [-1,1])hub(brass,s*w*.49,y,z+.05,.046,.035)
 }
 const sides=[-1,1]
 if(kind===0){
  piece(armor,0,.095,0,1.08,.42,1.39,shield)
  hub(light,0,.105,.706,.11,.05)
  for(let i=0;i<4;i++){
   const a=(i+.5)*Math.PI/2
   piece(blue,.64*Math.sin(a),-.226,.64*Math.cos(a),.137,.79,.138).set(-.62,a,0,'YXZ')
  }
 }else if(kind===3){
  piece(blue,0,-.12,0,1.72,.59,2.15)
  piece(armor,0,.05,.81,1.45,.42,.74).x=-.47
  piece(joint,0,.26,0,1.32,.18,1.32,drum)
  piece(armor,0,.47,-.08,1.37,.51,1.29,shield)
  piece(silver,-.21,.76,-.21,.65,.12,.62,drum)
  hub(blue,0,.56,1.62,.31,2.19)
  hub(brass,0,.56,2.72,.335,.098)
  vent(0,.02,1.24,.62)
  for(const s of sides){
   piece(joint,s*.91,-.29,0,.49,.72,2.44)
   piece(blue,s*.47,-.09,1.19,.34,.29,.18,shield)
   hub(silver,s*.47,-.08,1.29,.155,.043)

   piece(blue,s*.53,.464,.575,.28,.34,.16,shield)
   for(let i=-1;i<=1;i++)piece(silver,s*.53,.47+i*.077,.67,.2,.028,.03)
   piece(armor,s*.92,.11,0,.59,.19,2.57)
   piece(brass,s*.92,.117,1.29,.42,.07,.025)
   for(let i=0;i<6;i++)piece(blue,s*.91,-.57+i*.111,1.23,.46,.052,.063)
   for(let i=-2;i<=2;i++){
    for(const [x,r,m] of [[1.16,.49,blue],[1.2,.26,silver],[1.23,.12,brass]])
     piece(m,s*x,-.34,i*.45,r,.065,r,drum).z=Math.PI/2
   }
  }
 }else{
  const flagship=kind===4
  piece(joint,0,0,0,.83,.52,2.18)
  piece(silver,0,.1,.58,.9,.45,1.25,shield).x=.13
  piece(blue,0,.33,.14,.62,.29,.83)
  optic(.27,.59,.58)
  optic(.02,1.206,.73)
  for(const s of sides){
   piece(blue,s*.91,.015,-.16,1.48,.18,.83).y=s*.31
   piece(silver,s*1.48,.09,-.42,.34,.16,.66).z=s*.32
   piece(brass,s*1.32,.1,-.32,.085,.19,.64).y=s*.31
   piece(blue,s*.34,.31,-.89,.1,.62,.54).z=-s*.32
   piece(armor,s*.85,0,.02,.49,.5,1.36)
   hub(joint,s*.85,0,.704,.45,.09)
   hub(brass,s*.85,0,.754,.35,.052)
   hub(joint,s*.85,0,.78,.29,.038)
   hub(light,s*.85,0,.81,.14,.04)
   if(flagship){
    piece(blue,s*1.12,-.13,-.22,1.08,.42,1.76).y=s*.18
    for(let i=0;i<5;i++){
     piece(silver,s*1.22,.13,-.94+i*.36,.81,.24,.324).z=-s*.18
     piece(brass,s*1.637,.08,-.94+i*.36,.045,.09,.21)
    }
    piece(armor,s*1.75,-.07,-.35,.4,.53,1.72)
    // Recessed nacelle intakes and layered leading edges.
    piece(joint,s*1.75,-.07,.53,.34,.41,.08,shield)
    for(let i=-2;i<=2;i++)piece(silver,s*1.75,i*.065-.07,.58,.26,.024,.035)
    piece(blue,s*1.75,-.26,.09,.51,.17,1.24,shield)
    for(let i=0;i<3;i++){
     const x=1.17+i*.17,z=.746-i*.04
     piece(armor,s*x,-.127,z,.153,.32,.13,shield)
     hub(brass,s*x,-.21,z+.078,.042,.025)
    }
    piece(joint,s*1.35,-.078,.837,.44,.06,.05)
    piece(light,s*1.35,-.078,.864,.31,.016,.018)
    piece(blue,s*1.22,.26,-.29,.23,.32,.66,shield).z=-s*.29
    piece(brass,s*1.23,.27,.063,.13,.048,.022)
    piece(silver,s*1.97,.04,-.66,.09,.68,.69,shield).z=-s*.45
    piece(blue,s*.51,.51,-.64,.24,.51,.63)
    piece(light,s*.51,.61,-.313,.18,.036,.04)
   }
  }
  if(flagship){
   piece(armor,0,.5,-.35,1.02,.31,1.09)
   piece(silver,0,.71,-.5,.77,.17,.58)
   hub(blue,0,-.27,1.04,.68,.24)
   hub(joint,0,-.27,1.18,.48,.08)
   hub(brass,0,-.27,1.217,.39,.04)
   hub(joint,0,-.27,1.24,.325,.038)
   hub(light,0,-.27,1.265,.24,.04)
   parent=new T.Group();parent.name='core'
   for(let i=0;i<7;i++){
    const a=i*Math.PI*2/7
    piece(brass,.277*Math.sin(a),.277*Math.cos(a),0,.18,.09,.08).z=-a
   }
   bake(parent);parent.position.set(0,-.27,1.22);moving.push(parent)
  }
 }
 bake(body)
 for(const o of moving)body.add(o)
 return body
}
// The imported treads share one mesh with the grille. Move the tread pattern
// around the lower hull only, with independent travel for each side.
function bindTracks(e){
 const tread=e.cabin.parent.children.find(o=>o.material===joint)
 if(!tread)return
 const mat=metalFinish(joint.clone()),compile=mat.onBeforeCompile
 e.belts=new T.Vector2()
 mat.customProgramCacheKey=()=> 'rhino-belts'
 mat.onBeforeCompile=shader=>{
  compile(shader)
  shader.uniforms.travel={value:e.belts}
  shader.fragmentShader='uniform vec2 travel;\n'+shader.fragmentShader.replace('#include <metalnessmap_fragment>',`
   if(abs(fieldP.x)<.74 && fieldP.y<0.){
    vec2 pt=fieldP.zy+vec2(0.,.35);
    float shift=fieldP.x<0.?travel.x:travel.y;
    float endCap=smoothstep(1.05,1.58,abs(pt.x));
    float halfRun=mix(abs(pt.x),1.75-pt.y,endCap);
    float path=sign(pt.x)*halfRun;
    if(pt.y<=0.)path=3.5-sign(pt.x)*mix(abs(pt.x),1.75+pt.y,endCap);
    float phase=(path-shift)*8.;
    float edge=abs(fract(phase)-.5);
    float band=(1.-smoothstep(.13,.24,edge))*(1.-smoothstep(.25,.85,fwidth(phase)));
    diffuseColor.rgb+=vec3(.105,.112,.117)*band;
    roughnessFactor-=.14*band;
   }
   #include <metalnessmap_fragment>`)
 }
 tread.material=mat
 e.trackMaterial=mat
}
const direction=new T.Vector3(),bend=new T.Vector3(),segment=new T.Vector3()
function stride(e,dt,travel,yawStep,floor){
 const {mesh,p}=e
 const motion=travel+.52*Math.abs(yawStep)
 e.gait=(e.gait??e.phase)+motion*6.45
 e.lift=T.MathUtils.damp(e.lift??0,motion>.0001?1:0,18,dt)
 mesh.rotation.z=T.MathUtils.damp(mesh.rotation.z,
  -.017*Math.sin(e.gait)*e.lift-T.MathUtils.clamp(yawStep/Math.max(dt,.001),-3,3)*.024,10,dt)
 const cos=Math.cos(mesh.rotation.y),sin=Math.sin(mesh.rotation.y)
 for(const {hip,knee,foot,rest,upper,lower,a,b,offset} of e.legs){
  const phase=(e.gait+offset)%(2*Math.PI)
  const swing=phase<Math.PI
  const u=(phase%Math.PI)/Math.PI
  const reach=(swing?u*u*(3-2*u)-.5:.5-u)*.48*e.lift
  const target=foot.position.copy(rest)
  const turn=yawStep/Math.max(motion,.001)
  target.z+=reach*(travel/Math.max(motion,.001)-rest.x*turn)
  target.x+=reach*turn*rest.z
  const ground=floor(p.x+target.x*cos+target.z*sin,p.z+target.z*cos-target.x*sin)
  target.y+=T.MathUtils.clamp(ground+e.height-p.y,-.06,.13)
  if(swing)target.y+=.118*Math.sin(phase)**2*e.lift
  foot.quaternion.copy(mesh.quaternion).invert()
  target.applyAxisAngle(up,mesh.rotation.y).applyQuaternion(foot.quaternion)
  foot.quaternion.multiply(yawQuat.setFromAxisAngle(up,mesh.rotation.y))
  // Two rigid links, bending outward along the rest pose's knee plane.
  direction.subVectors(target,hip.position)
  const d=T.MathUtils.clamp(direction.length(),.12,a+b-.001)
  direction.normalize()
  const along=(a*a-b*b+d*d)/(2*d)
  bend.copy(upper).addScaledVector(direction,-upper.dot(direction)).normalize()
  knee.position.copy(hip.position).addScaledVector(direction,along)
   .addScaledVector(bend,Math.sqrt(Math.max(0,a*a-along*along)))
  hip.quaternion.setFromUnitVectors(upper,segment.subVectors(knee.position,hip.position).normalize())
  knee.quaternion.setFromUnitVectors(lower,segment.subVectors(target,knee.position).normalize())
 }
}
const up=new T.Vector3(0,1,0),yawQuat=new T.Quaternion()
export function animateEnemy(e,walking,dt,t,travel,yawStep,floor,aim){
 if(e.legs.length&&!e.distant)stride(e,dt,travel,yawStep,floor)
 if(e.belts){
  e.belts.x=(e.belts.x+travel/e.scale+.61*yawStep)%7
  e.belts.y=(e.belts.y+travel/e.scale-.61*yawStep)%7
 }
 if(e.cabin){
  e.cabin.rotation.y=T.MathUtils.damp(e.cabin.rotation.y,e.cabin.rotation.y+Math.atan2(Math.sin(aim-e.cabin.rotation.y),Math.cos(aim-e.cabin.rotation.y)),4,dt)
  const speed=travel/Math.max(dt,.001)
  e.cabin.parent.rotation.x=T.MathUtils.damp(e.cabin.parent.rotation.x,
   T.MathUtils.clamp(((e.speed??0)-speed)*.012,-.045,.045),9,dt)
  e.speed=speed
 }
 if(e.core)e.core.rotation.z+=(e.reverse?2:-.52)*dt
 if(e.kind===2){
  const bank=T.MathUtils.clamp(-yawStep/Math.max(dt,.001)*.115,-.48,.48)
  e.mesh.rotation.z=T.MathUtils.damp(e.mesh.rotation.z,bank+.055*Math.sin(t*1.6),6,dt)
  const size=1+Math.min(15,e.p.y)*.055
  e.shadow.scale.set(3.4*e.scale*size,2.63*e.scale*size,1)
  e.shadow.material.opacity=1/(size*size)
 }
}
// Merge static Blender collections by finish, preserving the animated pivots.
export async function loadArmada(fleet,canvas,bell,enemies){
 const loader=new GLTFLoader()
 const assets=[[0,'iron-guard',['Hip','Leg','Foot'].flatMap(part=>[0,1,2,3].map(i=>part+i))],[2,'night-owl',[]],
  [3,'iron-rhino',['Cabin']],[4,'black-flagship',['Core']]]
 let count=0
 await Promise.all(assets.map(async ([kind,name,nodes])=>{
  try{
   const [{scene},finish]=await Promise.all([loader.loadAsync('./assets/games/sipailou-2058/models/'+name+'.glb'),
    kind===4?shipFinishes().catch(err=>{console.warn('旗舰使用实时光照',err);return null}):null])
   const coatings=finish||{Steel:blue,Plate:armor,Alloy:silver,Recess:joint,Trim:brass,Lens:light}
   scene.traverse(o=>{
    if(kind===2&&o.isMesh){
     owlFinish(o.material)
    }
    if(o.isMesh&&coatings[o.material.name]){
     const finish=coatings[o.material.name]
     if(finish!==light&&o.geometry.hasAttribute('color')){
      finish.vertexColors=true
     }
     o.material=finish
    }
   })
   const joints=nodes.map(key=>{
    const pivot=scene.getObjectByName(key)
    if(!pivot)throw Error('Missing '+key)
    pivot.removeFromParent()
    const origin=pivot.position.clone()
    pivot.position.setScalar(0)
    bake(pivot)
    pivot.position.copy(origin)
    pivot.name=key.toLowerCase()
    return pivot
   })
   const combat=kind===4?combatHull(scene):null
   const model=bake(scene)
   for(const pivot of joints)model.add(pivot)
   const template=new T.Group()
   template.add(...model.children.slice())
   if(kind===4){
    highlightShip(template)
    canvas.dataset.flagship=finish?'baked':'live'
   }
   if(combat){
    combat.add(...joints.map(j=>j.clone()))
    highlightShip(combat)
   }
   const live=combat||template
   fleet.set(kind,live)
   if(kind===4)bell.clear().add(template.clone())
   for(const e of enemies)if(e.kind===kind){
    e.mesh.clear().add(live.clone())
    bindJoints(e)
   }
   canvas.dataset.swarm=String(++count)
  }catch(error){console.warn('保留备用装甲模型',name,error)}
 }))
}
export function bindJoints(e){
 e.legs=[]
 if(e.kind===0)for(let i=0;i<4;i++){
  const hip=e.mesh.getObjectByName('hip'+i)
  if(!hip)continue
  const knee=e.mesh.getObjectByName('leg'+i),foot=e.mesh.getObjectByName('foot'+i)
  const upper=knee.position.clone().sub(hip.position),lower=foot.position.clone().sub(knee.position)
  e.legs.push({hip,knee,foot,rest:foot.position.clone(),a:upper.length(),b:lower.length(),
   upper:upper.normalize(),lower:lower.normalize(),offset:i===0||i===3?0:Math.PI})
 }
 e.core=e.mesh.getObjectByName('core')
 e.cabin=e.mesh.getObjectByName('cabin')
 if(e.cabin)bindTracks(e)
}
