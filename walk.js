import {stabilizer} from './stability.js'
import {finishBenches} from './repair-finish.js'
import {repairPaper} from './repair-paper.js'
import {profiles,level,facadeDetail} from './quality.js'
import {avenue} from './avenue.js'
import {loadGate} from './gate.js'
import {sound} from './sound.js'
import {storage,readJSON} from './storage.js'
import {gallery} from './courtyard.js'
import {courtSigns} from './court-signs.js'
import {perimeter,connections,wallPath} from './perimeter.js'
import {layPaths,meadow,surfaces,path} from './landscape.js'
import {gymFloor} from './gym.js'
import {grounds} from './grounds.js'
import {centers as labels} from './district.js'
import {memory} from './memory.js'
import {finishes} from './materials.js'
import * as T from './vendor/three.module.min.js'
import {geometry} from './geometry.js'
import {GLTFLoader} from './vendor/GLTFLoader.js'
import {sites} from './buildings.js'
import {auditorium} from './auditorium.js'
import {campaign} from './campaign.js'
const exploring=!!location.hash
let preset=level(readJSON('sip.options',v=>v&&typeof v==='object')?.quality)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(63,1,.13,680)
const surfaceCanvas=document.createElement('canvas')
const context=surfaceCanvas.getContext('webgl2',{antialias:true,alpha:false})||
 surfaceCanvas.getContext('webgl2',{antialias:false,alpha:false})
if(!context)throw new Error('WebGL 2 unavailable')
const renderer=new T.WebGLRenderer({canvas:surfaceCanvas,context})
const canvas=renderer.domElement
document.body.prepend(canvas)
renderer.setPixelRatio(Math.min(profiles[preset].ratio,devicePixelRatio))
function resize(){
 const view=window.visualViewport
 const w=Math.round(view?.width||innerWidth),h=Math.round(view?.height||innerHeight)
 const ui=document.querySelector('main').style
 ui.setProperty('--vw',w+'px')
 ui.setProperty('--vh',h+'px')
 ui.setProperty('--vx',(view?.offsetLeft||0)+'px')
 ui.setProperty('--vy',(view?.offsetTop||0)+'px')
 renderer.setSize(w,h)
 camera.aspect=w/h
 camera.zoom=Math.min(1,Math.max(.58,camera.aspect))
 camera.updateProjectionMatrix()
}
onresize=resize;resize()
scene.background=new T.Color(0xcfe0e4)
scene.fog=new T.FogExp2(0xe3eaf0,.0033)
const sky=new T.Mesh(new T.SphereGeometry(540,32,18),new T.ShaderMaterial({
 side:T.BackSide,vertexShader:'varying float h; void main(){h=position.y/540.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 uniforms:{memory:{value:false},night:{value:!exploring}},
 fragmentShader:`varying float h;
 uniform bool memory,night;
 void main(){
  vec3 blue=mix(vec3(.94,.9,.8),vec3(.29,.57,.8),smoothstep(-.08,.65,h));
  vec3 old=mix(vec3(.96,.9,.77),vec3(.28,.59,.69),smoothstep(-.04,.72,h));
  vec3 dusk=mix(vec3(.82,.49,.38),vec3(.19,.34,.5),smoothstep(-.08,.16,h));
  dusk=mix(dusk,vec3(.032,.065,.16),smoothstep(.12,.56,h));
  gl_FragColor=vec4(night?dusk:(memory?old:blue),1.);
 }`
}))
scene.add(sky)
const room=auditorium(scene)
const ambient=new T.HemisphereLight(0xe2edff,0xb4b3ac,1.85)
scene.add(ambient)
const houseLights=[]
for(const [x,y,z,power,radius,color] of [[-1,10,-4,355,23,0xffdfb1],[-1,8,-12,218,13,0xffceb1],[-1,3.5,15,34,8,0xffe3b7]]){
 const lamp=new T.PointLight(color,power,radius)
 lamp.position.set(x,y,z);lamp.userData.power=power;lamp.intensity=0
 scene.add(lamp);houseLights.push(lamp)
}
const sun=new T.DirectionalLight(0xfff5e6,2.35)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-54,right:54,top:54,bottom:-54,near:1,far:260})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.setScalar(profiles[preset].shadow||1024);sun.shadow.normalBias=.049;sun.shadow.bias=-.0002
scene.add(sun,sun.target)
renderer.shadowMap.enabled=!!profiles[preset].shadow;renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
let seed=1931
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function texture(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h
 paint(c.getContext('2d',{willReadFrequently:w===768}))
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
 return tex
}
function surface(){
 return texture(512,512,ctx=>{
  ctx.fillStyle='#efeff0';ctx.fillRect(0,0,512,512)
  for(let i=0;i<36000;i++){
   ctx.fillStyle=rand()>.5?'#4c37211a':'#fff9ed77'
   ctx.fillRect(rand()*512,rand()*512,rand()*4,rand()*3)
  }
 })
}
const grain=surface()
// Keep the previous tree layout independent of changes to the pavement textures.
seed=893356306
const stone=finishes(texture,grain,surfaces(texture),!exploring)
const {api,batches,blocks,steps,signs}=geometry()
gallery(api);courtSigns(scene,texture)
const repairTickets=repairPaper(scene,texture)
const {box,orb,cyl}=api
api.part(-1)
const turf=0x829354,pave=0xb5ac9d
box(-69,-.56,-26,482,1.1,252,turf)
box(84,-.56,-177,176,1.1,50,turf)
box(-9,-.56,193,362,1.1,186,turf)
box(0,-.56,296,120,1.1,20,turf)
box(0,-1.39,48,3400,.28,3400,0xa8977e)
const roads=[]
function road(...r){roads.push(r)}
road(0,165,12,281);road(0,293,120,20);road(0,280,30,16)
road(-1,34,62,27);road(-38,-31,46,7);road(35,-31,42,7)
road(41,72,224,7);road(12,143,196,8)
road(-54,137,24,24);road(60,131,23,27);road(102,65,27,17)
road(127,-23,23,20);road(106,-15,112,6)
for(const x of [-64,58])road(x,13,6,117)
for(const x of [-15,15])road(x,106,4,66)
road(91,-12,5,64);road(102,77,6,26);road(126,-11,6,20);road(-49,25,6,26);road(45,25,6,26);road(142.5,47.5,5,59)
// Secondary roads and walks. Keep the library and the field clear.
const lanes=[
 [-147,81,260,6],[-212.5,-25,4,210],[-112,-1,5,197],[-164,50,105,5],
 [-157,-103,113,4],[105,223,39,5],[104,186,20,4],[122,231,5,13],[73,-119,35,4],[6,-146,7,67],[-75,-109,88,4],[-50,-109,115,6],[3,-123,6,107],[6,-71,91,5],
 [55,-142,90,6],[83,-79,5,121],[164,-42,5,243],
 [-19,182,36,8],[-67,221,134,6],[-96,176,5,185],[-79,232,165,5],
 [60,232,120,5],[104,181,5,201],[63,175,97,5],[123,219,51,4],
 [73,276,146,5],[-60,275,120,5],[160,211,4,150],[128,138,60,4],
 [-246,-70,4,161],[-235,-38,46,4],[-74,42,128,5],[-132,186,69,5],
 [61,208,6,64],[-29,178,5,84],[124,220,6,32],[126,131,9,22],[-212,60,31,6],[-215,-75,9,26],[-150,176,6,34],[58,-155,7,30]
]
for(const lane of lanes)road(...lane)
connections(road)
road(115,175,18,4)
for(const side of [-1,1]){
 road(136,175+side*5.96,33,6.4)
 road(136+side*13.65,175,5.64,18)
}
road(136,175,8,18)
perimeter(api)
layPaths(box,roads)
const avenueProps=avenue(scene,!exploring,grounds(api),()=>{
 canvas.dataset.lamps='ready'
 renderer.shadowMap.needsUpdate=true
 dirty=true
})
const leaves=texture(256,256,ctx=>{
 for(let i=0;i<470;i++){
  const a=rand()*Math.PI*2,r=Math.sqrt(rand())*116
  const v=125+rand()*110
  ctx.fillStyle='rgb('+v+','+v+','+v+')'
  ctx.beginPath();ctx.ellipse(128+r*Math.sin(a),128+r*Math.cos(a),2+rand()*7,1+rand()*3,a,0,7);ctx.fill()
 }
})
const canopy=new T.PlaneGeometry(),crowns=[]
const shade=texture(128,128,ctx=>{
 const g=ctx.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#231a10c0');g.addColorStop(.35,'#231a1060');g.addColorStop(1,'#231a1000')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
})
const roots=[]
function tree(x,z,k,court=false){
 if(x>94&&x<122&&z>-10&&z<12)return
 if(!court&&x>106&&x<158&&z>165&&z<185)return
 if(!court&&sites.some(([,a,b],i)=>{
  const [u,v]=labels[i]
  const t=T.MathUtils.clamp(((x-a)*(u-a)+(z-b)*(v-b))/Math.max(1,(u-a)**2+(v-b)**2),0,1)
  return Math.hypot(x-a-t*(u-a),z-b-t*(v-b))<7
 }))return
 if(roads.some(([u,v,w,d])=>Math.abs(x-u)<w/2+.65&&Math.abs(z-v)<d/2+.65))return
 if(x>-211&&x< -116&&z> -101&&z<45)return
 if(z>145&&z<234&&x>23&&x<97&&Math.abs(x-61)<27)return
 if(x< -27&&x> -40&&z>154&&z<208)return
 if(Math.abs(z-143)<4||Math.abs(z-72)<4||Math.abs(z-34)<13&&Math.abs(x)<32)return
 if(x>24&&x<101&&z>238&&z<266||x>107&&x<145&&z>235&&z<275)return
 if(!court&&blocks.some(([a,b,w,d])=>Math.abs(a-x)<w/2+1&&Math.abs(b-z)<d/2+1))return
 api.block(x,z,.65*k,.65*k)
 roots.push([x,z,k])
 cyl(x,.48*k,z,.45*k,.7*k,.96*k,0x716450)
 const bark=0x716450
 cyl(x,3.2*k,z,.24*k,.49*k,6.4*k,bark)
 const color=[0x82913c,0x667b37,0xa29b38,0xb78932,0x647832][Math.floor(rand()*5)]
 for(let j=0;j<6;j++){
  const a=j*1.047+rand(),h=(4.9+rand()*2.7)*k
  const dx=Math.sin(a)*2*k,dz=Math.cos(a)*2*k
  box(x+dx*.5,h,z+dz*.5,.31*k,5*k,.32*k,bark,0,a,.46)
  for(let i=0;i<9;i++){
   let s=(2+rand()*2.6)*k
   crowns.push([x+dx+(rand()-.5)*4*k,h+(1.3+rand()*3.4)*k,z+dz+(rand()-.5)*4*k,s,color])
  }
 }
}
for(const s of [-1,1]){
 for(let z=54;z<281;z+=13)tree(s*(9+rand()),z,1.1+rand()*.42)
 for(let z=150;z<280;z+=8)for(let j=0;j<3;j++)tree(s*(22+rand()*60),z,.74+rand()*.71)
 for(let z=12;z<134;z+=13)tree(s*18,z,1.14)
 tree(11*s,288,1.42);tree(16*s,296,1.25)
 for(let x=-94;x<170;x+=10)tree(x,s===1?152:-66,1.1+rand()*.45)
}
for(let i=0;i<95;i++){
 const x=rand()*276-103,z=rand()*190-55
 if(Math.abs(x)>22&&Math.abs(z-72)>6&&Math.abs(z+15)>5)tree(x,z,.84+rand()*.6)
}
for(const x of [26,93])for(let z=155;z<233;z+=14)tree(x,z,1.15)
for(let i=0;i<320;i++){
 const x=-310+rand()*476,z=-200+rand()*476
 if((z>96&&x< -186)||(z< -150&&x<0))continue
 if(x< -102||z< -55||z>142&&Math.abs(x)>86)tree(x,z,.77+rand()*.54)
}
for(let i=-300;i<172;i+=9){
 if(i>0)tree(i,-199,.94+rand()*.5)
 else rand()
 if(i< -110)tree(i,-140,1.17)
}
for(let j=-189;j<284;j+=9){
 tree(172,j,1.2)
 if(j> -150)tree(j>95?-188:-308,j,1.26)
}
for(let x=-88;x<=88;x+=11)tree(x,316,1.2)
for(let i=-3;i<=3;i++){tree(180,74+i*9,1.03);tree(-318,28+i*9,1.05)}
for(let i=-200;i<-118;i+=13)tree(i,45,1.04)
// Low stone planters at the sides of the library steps. Use the same leaf
// texture as the canopy and keep the central walk clear.
const treeSeed=seed
tree(128.4,175,.72,true);tree(143.6,175,.83,true)
for(const s of [-1,1]){
 const x=-54+s*8.1,z=131.67
 api.block(x,z,1.32,1.32)
 cyl(x,.16,z,.45,.61,.32,0x85817b,24)
 cyl(x,.51,z,.69,.37,.43,0x9a9288,28)
 cyl(x,.77,z,.75,.75,.14,0xb5aca1,28)
 cyl(x,.85,z,.67,.67,.04,0x463c32,24)
 for(let i=0;i<90;i++){
  const a=rand()*Math.PI*2,r=rand()*.68
  crowns.push([x+r*Math.sin(a),1.23+rand()*.3-r*r*.69,z+r*Math.cos(a),.3+rand()*.38,i%4===0?0xacc363:0x5b8138])
 }
}
seed=treeSeed
// Low, clipped planting beds leave the side doors and staircase clear.
for(const end of [-1,1]){
 for(const [offset,length] of [[18.6,10.4],[6.45,5.9]]){
  const z=-75+end*offset
  const x=offset>10?-217.91:-218.36
  box(x,.071,z,1.48,.158,length,0x584837)
  box(x+.76,.103,z,.13,.216,length+.19,0x999281)
  api.block(x,z,1.41,length)
  for(let i=0;i<length*39;i++){
   const u=rand()*1.13-.56,v=(rand()-.5)*length
   crowns.push([x+u,.54+rand()*.24-u*u*.31,z+v,.42+rand()*.53,
    [0x59652e,0x69782e,0x763f21,0x435726][i%4]])
  }
 }
 tree(-216.12,-75+end*19.65,1.13)
}
seed=treeSeed
const grass=meadow(scene,roads,[...blocks,[108,1,26,21],[62.5,252,75,26],[126,255,36,38]])
const shadows=new T.InstancedMesh(canopy,new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}),roots.length)
roots.forEach(([x,z,k],i)=>shadows.setMatrixAt(i,new T.Matrix4().makeRotationX(-Math.PI/2).scale(new T.Vector3(k*6,k*6,1)).setPosition(x,.028,z)))
scene.add(shadows)
const foliage=new T.InstancedMesh(canopy,new T.MeshLambertMaterial({map:leaves,alphaTest:.47,side:T.DoubleSide}),crowns.length)
crowns.forEach(([x,y,z,s,c],i)=>{
 foliage.setColorAt(i,new T.Color(c))
 foliage.setMatrixAt(i,new T.Matrix4().makeRotationFromEuler(new T.Euler(rand()*3,rand()*6,rand()*3)).scale(new T.Vector3(s,s,1)).setPosition(x,y,z))
})
foliage.castShadow=foliage.receiveShadow=true;scene.add(foliage)
const plaques=new Image()
plaques.src='./models/plaques.png'
for(const [char,x,y,z,w,h,style] of signs){
 const gold=style?.startsWith('gold')||style==='vertical'||style==='bronze'||style==='ink-north'
 const map=texture(256,288,ctx=>{
  if(!gold){ctx.fillStyle='#172821';ctx.fillRect(0,0,256,288)}
  ctx.font='bold 208px Kaiti SC, STKaiti, KaiTi, serif';ctx.textAlign='center'
  if(gold){ctx.shadowBlur=5;ctx.shadowOffsetY=5;ctx.shadowColor='#3b2417'}
  ctx.fillStyle=style==='ink-north'?'#272721':style==='bronze'?'#593b26':'#ecd080';ctx.fillText(char,128,217)
 })
 if(!style)plaques.addEventListener('load',()=>{
  const i='东南大学'.indexOf(char)
  map.image.getContext('2d').drawImage(plaques,128*i,0,128,144,0,0,256,288)
  map.needsUpdate=true
  dirty=true
 },{once:true})
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:gold}))
 if(style==='gold-west')m.rotation.y=-Math.PI/2
 if(style==='gold-north'||style==='ink-north')m.rotation.y=Math.PI
 if(style==='vertical')m.rotation.y=Math.PI/2
 m.position.set(x,y,z);scene.add(m)
}
const mats=new Map()
const repairFallback=[],fallback=[],basicGate=[],facades=facadeDetail()
for(const {id,g,c,matrices} of batches.values()){
 if(!mats.has(c)){
  const mat=stone(c)
 
  mats.set(c,mat)
 }
 const mesh=new T.InstancedMesh(g,mats.get(c),matrices.length)
 matrices.forEach((m,i)=>mesh.setMatrixAt(i,m))
 if(id>1)facades.prepare(mesh,matrices)
 mesh.receiveShadow=true;mesh.castShadow=c!==pave&&c!==path&&c!==turf
 scene.add(mesh)
 if(id===-22)repairFallback.push(mesh)
 if(id===1)fallback.push(mesh)
 if(id===0)basicGate.push(mesh)
}
let workshopModel
function inWorkshop(x,z){
 return (x>116.4&&x<121&&z>-9.5&&z< -5)||(x>115.8&&x<=116.4&&z>-8.54&&z< -7)
}
new GLTFLoader().load('./models/repair-room.glb',({scene:props})=>{
 props.position.set(116.5,0,-9.5)
 props.traverse(mesh=>{
  if(!mesh.isMesh)return
  mesh.castShadow=mesh.receiveShadow=true
 })
 finishBenches(props,texture)
 props.add(repairTickets)
 repairTickets.position.copy(props.position).negate()
 repairTickets.visible=true
 workshopModel=props
 scene.add(props)
 for(const mesh of repairFallback)mesh.visible=false
 canvas.dataset.repair='ready'
 renderer.shadowMap.needsUpdate=true
 dirty=true
},undefined,()=>{canvas.dataset.repair='fallback'})
const $=q=>document.querySelector(q),dialog=$('dialog'),keys=new Set()
let yaw,pitch,dirty=true,near=0,drag=null,framed=false
canvas.dataset.quality=preset
function quality(value){
 preset=level(value)
 const {ratio,shadow}=profiles[preset]
 renderer.setPixelRatio(Math.min(ratio,devicePixelRatio))
 renderer.shadowMap.enabled=!!shadow
 if(shadow&&sun.shadow.mapSize.x!==shadow){
  sun.shadow.map?.dispose()
  sun.shadow.map=null
  sun.shadow.mapSize.setScalar(shadow)
 }
 renderer.shadowMap.needsUpdate=true
 canvas.dataset.quality=preset
 dirty=true
}
const pos=camera.position
const look=memory(renderer,scene,camera,sky,ambient,sun)
const walkOptions=readJSON('sip.options',v=>v&&typeof v==='object'&&!Array.isArray(v))||{}
const gyro=exploring?stabilizer(walkOptions,()=>{
 storage.setItem('sip.options',JSON.stringify(walkOptions))
 if(gyro.on&&framed){framed=false;camera.fov=63;camera.updateProjectionMatrix()}
 dirty=true
}):null
$('#stability').onclick=()=>{
 panel('<h2>漫游设置</h2>')
 $('article').append(gyro.panel(true))
}
let nostalgic=false,overview=false
const aerial=new T.PerspectiveCamera(46,1,100,1700)
function bird(on){
 overview=on
 document.body.classList.toggle('aerial',on)
 $('#bird').firstChild.data=on?'步行':'俯瞰'
 $('#bird').setAttribute('aria-pressed',String(on))
 dirty=true
}
function style(on){
 nostalgic=on
 look.switchStyle(on)
 $('#style').firstChild.data=on?'梦核':'清晰'
 $('#style').setAttribute('aria-pressed',String(on))
 dirty=true
}
style(false)
$('#style').onclick=()=>style(!nostalgic)
$('#bird').onclick=()=>bird(!overview)
function visit(i){
 bird(false)
 const [,x,z]=sites[i]
 pos.set(x,1.65,i===1?110:z);yaw=sites[i][7]??0;pitch=i===1?.128:i===0?.17:i===21?.04:i===8?.32:i===13?.51:i===14?.36:i===20?.12:i===15?.29:i>=23?.11:.22
 framed=i===1&&!gyro?.on
 camera.fov=framed?35:i===7?82:i===14?80:i===13?73:63;camera.updateProjectionMatrix()
 sun.target.position.set(999,0,999);dirty=true
 dialog.close()
}
function visitCourt(){
 visit(11)
 pos.set(122,1.65,171)
 yaw=-1.78
 pitch=.24
 camera.fov=79
 camera.updateProjectionMatrix()
}
function visitLinked(){
 if(location.hash==='#jinling-office'){
  visit(7)
  pos.set(165,1.65,1);yaw=Math.PI/2;pitch=.22
  camera.fov=90;camera.updateProjectionMatrix()
 }else if(location.hash==='#engineering-south'){
  visit(11)
  pos.set(124,1.65,219);yaw=0;pitch=.12
 }else if(location.hash==='#lecture'){
  visit(12)
  pos.set(46.4,1.65,245.25);yaw=Math.PI/2;pitch=-.08
 }else if(location.hash==='#classrooms'){
  visit(12)
  pos.set(16,1.65,252);yaw=-Math.PI/2;pitch=.14
 }else if(location.hash==='#patio'){
  visit(10)
  pos.set(117,1.65,254);yaw=-1.7;pitch=.19
 }else if(location.hash==='#bridge'){
  visit(10)
  pos.set(104,1.65,244);yaw=Math.PI;pitch=.24
 }else if(location.hash==='#liuyuan'){
  visit(24)
  pos.set(-221,1.65,30);yaw=1.07;pitch=.31
 }else if(location.hash==='#yifu'){
  visit(13)
  pos.set(126,1.65,139);yaw=.18;pitch=.59
  camera.fov=78;camera.updateProjectionMatrix()
 }else if(location.hash==='#gate-inside'){
  visit(0)
  pos.set(0,1.65,265);yaw=Math.PI;pitch=.19
 }else if(location.hash==='#jianxiong-rear'){
  visit(6)
  pos.set(87,1.65,13);yaw=Math.atan2(-15,-12.5);pitch=.14
 }else if(location.hash==='#textbook'){
  visit(7)
  pos.set(119.12,1.65,-7.78);yaw=0;pitch=-.67
  camera.fov=34;camera.updateProjectionMatrix()
 }else if(location.hash==='#repair-desk'||location.hash==='#repair-bench'){
  visit(7)
  const north=location.hash==='#repair-desk'
  pos.set(118.67,1.65,-7.27);yaw=north?-.08:Math.PI+.22;pitch=-.31
  camera.fov=62;camera.updateProjectionMatrix()
 }else if(location.hash==='#workshop-seats'){
  visit(7)
  pos.set(118.78,1.65,-7.29);yaw=-1.66;pitch=-.66
  camera.fov=79;camera.updateProjectionMatrix()
 }else if(location.hash==='#workshop'){
  visit(7)
  pos.set(116.12,1.65,-7.83);yaw=-1.69;pitch=-.21
  camera.fov=81;camera.updateProjectionMatrix()
 }else if(location.hash==='#repair'){
  visit(7)
  pos.set(128,1.65,-11);yaw=1.98;pitch=.23
  camera.fov=62;camera.updateProjectionMatrix()
 }else if(location.hash==='#tube'){
  visit(7)
  pos.set(114.5,1.65,-16);yaw=Math.PI;pitch=.06
 }else if(location.hash==='#court')visitCourt()
 else visit(linkedSite())
}
function linkedSite(){
 const slug=location.hash.slice(1)
 const historic={mengfang:4,zhongda:5,jianxiong:6,jinling:7,dongnan:10,zhongshan:12,wusi:16,nangao:18}
 if(Object.hasOwn(historic,slug))return historic[slug]
 if(slug==='engineering')return 11
 if(slug==='east')return 23
 if(slug==='west')return 24
 if(slug==='hall')return 1
 if(slug==='gym')return 15
 if(slug==='field')return 21
 if(slug==='library')return 8
 return 0
}
visitLinked()
if(location.hash==='#overview')bird(true)
let gateModel
const interiorMeshes=[]
loadGate(grain,!exploring,gate=>{
 gateModel=gate
 for(const mesh of basicGate)scene.remove(mesh)
 scene.add(gate)
 renderer.shadowMap.needsUpdate=true
 canvas.dataset.gate='ready'
 dirty=true
})
new GLTFLoader().load('./models/hall.glb',({scene:hall})=>{
 hall.traverse(obj=>{
  if(!obj.isMesh)return
  if(/^(观众席|内厅|内顶|舞台)/.test(obj.name))interiorMeshes.push(obj)
  obj.castShadow=obj.receiveShadow=true
  const mat=obj.material
  if(!mat.map){
   mat.map=grain
   if(['limestone','base','granite','trim','joint'].includes(mat.name)){
    mat.bumpMap=grain;mat.bumpScale=.018;mat.roughness=.91
    mat.color.multiplyScalar(.89)
   }
   mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 localP;\n'+shader.vertexShader
    shader.fragmentShader='varying vec3 localP;\n'+shader.fragmentShader
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float x=abs(localP.x+1.);
      float y=localP.y, z=localP.z;
      // Ambient occlusion under the cornice, near the recessed doors and the base.
      float porch=(1.-smoothstep(8.6,9.2,x))*smoothstep(19.9,20.6,z);
      float depth=1.-smoothstep(20.6,24.5,z);
      float entrance=(1.-smoothstep(3.8,4.2,y))*depth;
      float colonnade=smoothstep(4.9,5.1,y)*(1.-smoothstep(14.6,15.,y))*depth;
      float occlusion=1.-porch*(.57*entrance+.27*colonnade);
      occlusion*=.64+.36*smoothstep(0.,1.45,y);
      occlusion*=1.-.27*exp(-abs(y-4.26)*3.)-.18*exp(-abs(y-15.8)*3.);
      float variation=texture2D(map,vMapUv*.17).r;
      diffuseColor.rgb*=occlusion*(.89+.17*variation);
      #ifdef USE_BUMPMAP
       vec2 courses=vMapUv*vec2(2.3,5.2);
       courses.x+=.5*mod(floor(courses.y),2.);
       vec2 seam=abs(fract(courses)-.5);
       vec2 aa=max(vec2(.001),fwidth(vMapUv)*vec2(2.3,5.2));
       vec2 joint=smoothstep(vec2(.488)-aa,vec2(.5)+aa,seam)*(1.-smoothstep(vec2(.035),vec2(.19),aa));
       float mineral=texture2D(map,vMapUv*vec2(3.6,.55)).r;
       diffuseColor.rgb*=.74+.27*mineral-.23*max(joint.x,joint.y);
      #endif
    `)
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
     localP=position;vec3 n=abs(normal);
     vMapUv=(n.y>.8?position.xz:n.x>.8?position.zy:position.xy)*.34;
     #ifdef USE_BUMPMAP
      vBumpMapUv=vMapUv;
     #endif
    `)
   }
  }
 })
 for(const m of fallback)scene.remove(m)
 scene.add(hall)
 room.setup(hall)
 if(location.hash==='#inside')visitInterior()
 // Allow walking under the front portico, keeping the offline fallback's
 // original solid collision until the new model has actually loaded.
 const old=blocks.findIndex(([x,z,w])=>x===-1&&z===22.75&&w===18)
 if(old>=0)blocks.splice(old,1)
 for(const x of [-9.04,-3.68,1.68,7.04])api.block(x,23.32,1.96,2.22)
 renderer.shadowMap.needsUpdate=true
 dirty=true
 canvas.dataset.hall='ready'
 if(dialog.open&&$('article svg'))map()
},undefined,error=>{canvas.dataset.hall='failed';console.warn('大礼堂精细模型加载失败，沿用基础模型',error)})
window.addEventListener('hashchange',()=>{
 if(!exploring||!location.hash){location.reload();return}
 if(location.hash==='#inside'&&canvas.dataset.hall==='ready')visitInterior()
 else if(location.hash==='#overview')bird(true)
 else visitLinked()
})
function visitInterior(){
 bird(false)
 framed=false
 if(!room.open)room.toggle()
 pos.set(-1,2.3,5.85);yaw=0;pitch=.19;camera.fov=70
 camera.updateProjectionMatrix();dirty=true;dialog.close()
}
function panel(content){
 resetInput();$('article').innerHTML=content;dialog.showModal()
}
function map(){
 const outline=blocks.filter(([x,z,w,d])=>w*d>48&&Math.abs(x)<308).map(([x,z,w,d])=>
  `<rect x="${x-w/2}" y="${z-d/2}" width="${w}" height="${d}" fill="#b5b49e"/>`).join('')
 const paths=roads.map(([x,z,w,d])=>`<rect x="${x-w/2}" y="${z-d/2}" width="${w}" height="${d}"/>`).join('')
 const pins=labels.map(([x,z],i)=>{
  const w=i<4?43:sites[i][0].length>4?79:58
  const shift=({2:-6,3:6,5:-7,8:-2,12:-4,13:6,15:-7,20:-3,23:-14,24:16})[i]||0
  return `<g data-i="${i}" transform="translate(${x+shift} ${z})"><rect x="${-w/2}" y="-12" width="${w}" height="24" rx="3"/><text fill="white" text-anchor="middle" y="4" font-size="11">${sites[i][0]}</text></g>`
 }).join('')
 panel(`<h2>四牌楼 · 校园图</h2><svg viewBox="-319 -214 500 531" fill="#654e3f">
 <path d="M-305 -149H0V-199H167V280H-186V96H-305Z" fill="#e3e5cd"/>
 <rect x="-209" y="-98" width="91" height="142" rx="44" fill="#b4be91" stroke="#b98a67" stroke-width="6"/>
 <svg x="0" y="0" overflow="visible" fill="#fffaf0">${paths}</svg>

 ${outline}<path d="${wallPath}" stroke="#776452" fill="none" stroke-width="2"/><text x="-305" y="-175">↑ 北</text>${pins}
 <path pointer-events="none" transform="translate(${pos.x} ${pos.z}) rotate(${-yaw*180/Math.PI})" d="M0 -11L7 8L0 5L-7 8Z" fill="#cf562f" stroke="white"/></svg>点选地点前往，橙色箭头为当前位置。<br><a id="credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">地图数据 © OpenStreetMap 贡献者</a>`)
 function shortcut(label,action){
  const enter=document.createElement('button')
  enter.textContent=label
  enter.style.cssText='display:block;float:none;font-size:16px;color:#874425;padding:4px 0'
  enter.onclick=action
  $('article').append(enter)
 }
 if(canvas.dataset.hall==='ready')shortcut('进入大礼堂观众厅 →',visitInterior)
 shortcut('进入前工院内院 →',visitCourt)
 document.querySelectorAll('g').forEach(g=>g.onclick=()=>visit(+g.dataset.i))
}
function story(){
 const [name,,,year,note]=sites[near]
 panel('<h2>'+name+'</h2>'+year+'<p>'+note+'</p>')
}
$('#doorHint').onclick=()=>{room.toggle();dirty=true}
$('#guide').onclick=map;$('#story').onclick=story
$('main').hidden=!exploring
$('.home').onclick=()=>location.hash=''
onkeydown=e=>{
 if(!exploring)return
 if(e.code==='Escape'&&!dialog.open){location.hash='';return}
 if(dialog.open){if(['KeyM','KeyE'].includes(e.code))dialog.close();return}
 keys.add(e.code)
 if(e.repeat)return
 if(e.code==='KeyM')map()
 if(e.code==='KeyE'){
  if(room.entrance(pos.x,pos.z)&&(!room.open||Math.abs(pos.z-20.51)>1.45)){room.toggle();dirty=true}
  else story()
 }
 if(e.code==='KeyB')bird(!overview)
 if(e.code==='KeyF')style(!nostalgic)
 if(e.code==='KeyH')$('main').hidden=!$('main').hidden
}
onkeyup=e=>keys.delete(e.code)
const pad=$('#pad'),rush=$('#rush')
let stick=null,forward=0,steer=0,slow=false
function releasePad(){
 stick=null
 forward=steer=0
 pad.querySelector('i').style.transform=''
}
function resetInput(){
 keys.clear()
 drag=null
 releasePad()

}
onblur=resetInput
document.addEventListener('visibilitychange',()=>{if(document.hidden)resetInput()})
if(exploring){
 slow=storage.getItem('sip.walk.slow')==='1'
 rush.setAttribute('aria-pressed',String(slow))
}
rush.onclick=()=>{
 slow=!slow
 if(exploring)storage.setItem("sip.walk.slow",slow?"1":"0")
 rush.setAttribute('aria-pressed',String(slow))
}
function movePad(e){
 if(stick!==e.pointerId)return
 const r=pad.getBoundingClientRect(),radius=r.width*.32
 const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
 const scale=Math.max(1,radius,Math.hypot(x,y))
 const axis=n=>Math.sign(n)*T.MathUtils.clamp((Math.abs(n)/scale-.18)/.82,0,1)
 steer=-axis(x)
 forward=-axis(y)
 pad.querySelector('i').style.transform='translate('+x*radius/scale+'px,'+y*radius/scale+'px)'
}
pad.onpointerdown=e=>{
 if(stick!==null&&pad.hasPointerCapture(stick)&&!e.isPrimary)return
 releasePad()
 stick=e.pointerId
 try{pad.setPointerCapture(stick)}catch{releasePad();return}
 movePad(e)
}
pad.onpointermove=e=>{
 if(stick===e.pointerId&&!e.buttons){releasePad();return}
 movePad(e)
}
function endStick(e){
 if(stick===e.pointerId)releasePad()
}
pad.onlostpointercapture=endStick
for(const type of ['pointerup','pointercancel'])window.addEventListener(type,endStick,true)
window.addEventListener('pagehide',resetInput)
window.addEventListener('touchend',e=>{if(!e.touches.length)releasePad()},{passive:true})
canvas.onpointerdown=e=>{
 if(!exploring||drag)return
 drag=[e.clientX,e.clientY,e.pointerId]
 canvas.setPointerCapture(e.pointerId)
}
canvas.onlostpointercapture=e=>{if(drag?.[2]===e.pointerId)drag=null}
canvas.onpointermove=e=>{
 if(drag?.[2]!==e.pointerId)return
 const dx=e.clientX-drag[0],dy=e.clientY-drag[1],scale=gyro.pointer(dx,dy)
 yaw-=dx*scale
 pitch=T.MathUtils.clamp(pitch-dy*scale,-1.4,1.4)
 drag=[e.clientX,e.clientY,e.pointerId];dirty=true
}
canvas.onwheel=e=>{
 if(!exploring)return
 framed=false
 camera.fov=T.MathUtils.clamp(camera.fov+e.deltaY*.05,30,85);camera.updateProjectionMatrix();dirty=true
}
function free(x,z){
 const allowed=room.pass(pos,x,z)
 if(allowed!==null)return allowed
 return x>(Math.abs(z-28)<4?-315:z>96?-186:-305)&&x<(Math.abs(z-74)<4?177:167)&&z>(x<0?-149:-199)&&z<305&&(z<280||Math.abs(x)<25)&&!blocks.some(([a,b,w,d])=>Math.abs(a-x)<w/2+.28&&Math.abs(b-z)<d/2+.28)
}
function floor(x,z){
 if(x< -213.9)return gymFloor(x,z)
 if(room.inside(x,z)||room.entrance(x,z)&&z<=21)return room.floor(x,z)
 for(const [a,b,w,d,h,n,orientation] of steps){
  const east=orientation==='east',u=east?z-b:x-a,v=east?x-a:z-b
  if(Math.abs(u)<w/2&&v>=0&&v<d+n*.37)return h*Math.min(1,1-Math.floor((v-d)/.37)/n)
 }
 return 0
}
let ambience
if(exploring){
 ambience=sound(walkOptions,true)
 for(const event of ['pointerdown','keydown'])addEventListener(event,ambience.play)
 window.addEventListener('blur',ambience.stop)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)ambience.stop()})
}
const game=exploring?null:campaign({quality,foliage,avenueProps,roots,roads,scene,camera,canvas,renderer,keys,blocks,room,free,floor,resetInput,
 input:()=>({forward,steer,slow}),point:(a,b)=>{yaw=a;pitch=b;camera.rotation.set(b,a,0,'YXZ')}})
if(game){
 style(false)
 scene.fog.color.setHex(0x587784);scene.fog.density=.004
 ambient.color.setHex(0x8ec3ff);ambient.groundColor.setHex(0x6977af)
 sun.color.setHex(0xffb06e)

}
let last=0
function frame(t){
 requestAnimationFrame(frame)
 const dt=Math.min((t-last)/1000,.06);last=t
 if(game){
  if(!game.tick(dt)&&!dirty)return
  dirty=true
 }
 const down=(a,b)=>+(keys.has(a)||keys.has(b))
 const turn=game?0:down('KeyA','ArrowLeft')-down('KeyD','ArrowRight')||steer
 const v=game?0:down('KeyW','ArrowUp')-down('KeyS','ArrowDown')||forward
 if((turn||v)&&overview)bird(false)
 if(turn){
  yaw+=gyro.turn(turn)*dt*Math.PI/2
  dirty=true
 }
 if(room.update(dt)){dirty=true;renderer.shadowMap.needsUpdate=true}
 if(v){
  const prevX=pos.x,prevZ=pos.z
  const stride=dt*(slow||down('ShiftLeft','ShiftRight')?1.4:(inWorkshop(pos.x,pos.z)?2.2:room.inside(pos.x,pos.z)?4:12))
  const count=Math.ceil(stride/.13)
  for(let step=0;step<count;step++){
   const speed=v*stride/count
   const x=pos.x-speed*Math.sin(yaw),z=pos.z-speed*Math.cos(yaw)
   if(free(x,pos.z))pos.x=x
   if(free(pos.x,z))pos.z=z
  }
  if(Math.hypot(prevX-pos.x,prevZ-pos.z)>.001)ambience.step(slow||!!down('ShiftLeft','ShiftRight'),
   inWorkshop(pos.x,pos.z)?'stone':room.inside(pos.x,pos.z)?'hall':near===21?'track':roads.some(([x,z,w,d])=>Math.abs(pos.x-x)<w/2&&Math.abs(pos.z-z)<d/2)?'stone':'grass')
  if(framed){
   const approach=T.MathUtils.smoothstep(110-pos.z,0,68)
   camera.fov=35+28*approach
   camera.updateProjectionMatrix()
   if(approach===1)framed=false
  }
  pos.y=1.65+floor(pos.x,pos.z);dirty=true
 }
 if(!dirty)return
 dirty=false
 const distance=i=>i===1&&Math.abs(pos.x+1)<6&&pos.z<=112&&pos.z>=23?0:Math.min(Math.hypot(labels[i][0]-pos.x,labels[i][1]-pos.z),Math.hypot(sites[i][1]-pos.x,sites[i][2]-pos.z))
 near=sites.reduce((best,_,i)=>distance(i)<distance(best)?i:best,0)
 const indoors=room.inside(pos.x,pos.z)
 ambience?.scene(false,false,indoors)
 ambience?.campus(pos.x,pos.z)
 facades.update(pos,preset,overview)
 if(workshopModel)workshopModel.visible=!overview&&Math.hypot(pos.x-118.7,pos.z+7.3)<36
 const showInside=indoors||Math.hypot(pos.x+1,pos.z)<65
 for(const mesh of interiorMeshes)mesh.visible=showInside
 if(gateModel)gateModel.visible=overview||Math.hypot(pos.x,pos.z-283)<(preset==='low'?180:360)
 grass(pos,indoors||overview||preset==='low')
 if(indoors)near=1
 $('#spot').textContent=indoors?(pos.z>10?'大礼堂 · 门厅':pos.y>3?'大礼堂 · 舞台':'大礼堂 · 观众厅'):sites[near][0]
 if(!indoors&&pos.x>119.9&&pos.x<152.5&&pos.z>165.5&&pos.z<184.5)$('#spot').textContent='前工院 · 内院'
 if(inWorkshop(pos.x,pos.z))$('#spot').textContent='东大家电维修部'
 const prompt=$('#doorHint')
 prompt.hidden=!room.entrance(pos.x,pos.z)||room.open&&Math.abs(pos.z-20.51)<=1.45
 prompt.textContent=(pad.offsetWidth?'':'E　')+(room.open?'关门':'开启大礼堂正门')
 const shelter=indoors||room.entrance(pos.x,pos.z)?1-T.MathUtils.smoothstep(pos.z,18.8,23.5):0
 for(const lamp of houseLights)lamp.intensity=lamp.userData.power*shelter
 ambient.intensity=game?1.05-.17*shelter:1.85-.91*shelter
 sun.intensity=(game?1.65:2.35)*(1-shelter)
 const focusZ=near===15?-75:pos.z>58&&pos.z<125&&Math.abs(pos.x)<14&&Math.cos(yaw)>.85?42:pos.z-10
 if(Math.hypot(sun.target.position.x-pos.x,sun.target.position.z-focusZ)>18){
  sun.target.position.set(pos.x,0,focusZ);sun.position.copy(sun.target.position).add(new T.Vector3(48,83,76))
  renderer.shadowMap.needsUpdate=true
 }
 sky.position.copy(pos);camera.rotation.set(pitch,yaw,0,'YXZ')
 if(!overview){
  look.render(nostalgic,indoors)
  game?.draw()
 }else{
  aerial.aspect=camera.aspect
  const factor=Math.max(1,1.06/camera.aspect)
  aerial.far=1500*factor
  aerial.position.set(-67,578*factor,78+302*factor)
  aerial.lookAt(-67,0,78)
  aerial.updateProjectionMatrix()
  const density=scene.fog.density
  scene.fog.density=.00017/factor
  sky.position.copy(aerial);sky.visible=false
  ambient.intensity=1.38;sun.intensity=2.84
  sun.target.position.set(-66,0,48)
  sun.position.set(373,620,485)
  Object.assign(sun.shadow.camera,{left:-370,right:370,top:370,bottom:-370,far:1450})
  sun.shadow.camera.updateProjectionMatrix()
  renderer.shadowMap.needsUpdate=true
  $('#spot').textContent='四牌楼 · 俯瞰'
  prompt.hidden=true
  look.render(nostalgic,false,aerial)
  sky.visible=true;scene.fog.density=density
  Object.assign(sun.shadow.camera,{left:-54,right:54,top:54,bottom:-54,far:260})
  sun.shadow.camera.updateProjectionMatrix()
  sun.target.position.set(999,0,999)
 }
}
window.onresize=()=>{releasePad();resize();dirty=true}
window.visualViewport?.addEventListener('resize',window.onresize)
window.visualViewport?.addEventListener('scroll',window.onresize)
window.dispatchEvent(new Event('campus-ready'))
requestAnimationFrame(frame)
