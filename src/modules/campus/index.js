import {stabilizer} from '../../shared/stability.js'
import {profiles,level} from '../../shared/quality.js'
import {storage,readJSON} from '../../shared/storage.js'
import {buildCampusWorld} from '../../content/seu/world.js'
import {wallPath} from '../../content/seu/perimeter.js'
import {sites} from '../../content/seu/buildings.js'
import {centers as labels} from '../../content/seu/district.js'
import {sound} from './audio.js'
import * as T from '../../../vendor/three.module.min.js'

export function mount(ctx){
 const container=ctx.container
 const styleLink=document.createElement('link')
 styleLink.rel='stylesheet';styleLink.href='./src/modules/campus/styles.css'
 document.head.append(styleLink)
 container.innerHTML=`<main hidden><i id="walkDot" aria-hidden="true"></i><button id="doorHint" hidden style="position:fixed;bottom:108px;left:50%;transform:translateX(-50%);padding:12px 20px;background:#f5ead4f5;border-radius:6px"></button><div class="toolbar"><header><div><b>漫步东南大学</b><small>开放校园 · 四牌楼</small></div><span id="spot">南大门</span></header>
<nav><button class="home">主菜单</button><button id="bird">俯瞰<span> · B</span></button><button id="stability" aria-label="陀螺稳定系统">稳定</button><button id="guide">校园图<span>　M</span></button><button id="story">建筑志<span>　E</span></button></nav></div>
<footer><span><kbd>W S</kbd>　前后</span><span><kbd>A D</kbd>　转向</span><span><kbd>Shift</kbd>　慢走</span>拖动环视　滚轮变焦<span><kbd>H</kbd>　隐藏界面</span></footer>
<div id="pad" aria-label="上下前后走，左右转向"><span style="top:3%">▲</span><span style="bottom:3%">▼</span><span style="left:5%">◀</span><span style="right:5%">▶</span><i></i></div>
<button id="rush" aria-pressed="false">慢走</button><div id="tip">滑动画面环视</div></main>
<dialog><button onclick="this.parentNode.close()" aria-label="关闭">×</button><article></article></dialog>`
 const slug=ctx.route?.spot||''
 let dirty=true
 const canvas=document.createElement('canvas')
 container.prepend(canvas)
 const context=canvas.getContext('webgl2',{antialias:true,alpha:false})||canvas.getContext('webgl2',{antialias:false,alpha:false})
 if(!context)throw new Error('WebGL 2 unavailable')
 const renderer=new T.WebGLRenderer({canvas,context})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(63,1,.13,680)
 let preset=level(readJSON('oc.seu.campus.options',v=>v&&typeof v==='object')?.quality??readJSON('sip.options',v=>v&&typeof v==='object')?.quality)
 renderer.setPixelRatio(Math.min(profiles[preset].ratio,devicePixelRatio))
 function resize(){
  const view=window.visualViewport
  const w=Math.round(view?.width||innerWidth),h=Math.round(view?.height||innerHeight)
  const ui=container.querySelector('main').style
  ui.setProperty('--vw',w+'px');ui.setProperty('--vh',h+'px')
  ui.setProperty('--vx',(view?.offsetLeft||0)+'px');ui.setProperty('--vy',(view?.offsetTop||0)+'px')
  renderer.setSize(w,h);camera.aspect=w/h
  camera.zoom=Math.min(1,Math.max(.58,camera.aspect));camera.updateProjectionMatrix()
 }
 addEventListener('resize',resize);resize()
 const world=buildCampusWorld({scene,camera,renderer,canvas,battle:false,preset,
  onDirty:()=>{dirty=true},
  onLamps:()=>{renderer.shadowMap.needsUpdate=true;dirty=true},
  onRepair:()=>{renderer.shadowMap.needsUpdate=true;dirty=true},
  onGate:()=>{renderer.shadowMap.needsUpdate=true;dirty=true},
  onHall:()=>{renderer.shadowMap.needsUpdate=true;dirty=true;if(slug==='inside'&&canvas.dataset.hall==='ready')visitInterior();if(dialog.open&&dialog.querySelector('article svg'))map()}
 })
 const {sky,room,ambient,sun,houseLights,blocks,roads,inWorkshop,free,floor}=world
 const pos=camera.position
const $=q=>container.querySelector(q),dialog=$('dialog'),keys=new Set()
let yaw,pitch,near=0,drag=null,framed=false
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
const walkOptions=readJSON('oc.seu.campus.options',v=>v&&typeof v==='object'&&!Array.isArray(v))||readJSON('sip.options',v=>v&&typeof v==='object'&&!Array.isArray(v))||{}
const gyro=stabilizer(walkOptions,()=>{
 storage.setItem('oc.seu.campus.options',JSON.stringify(walkOptions))
 if(gyro.on&&framed){framed=false;camera.fov=63;camera.updateProjectionMatrix()}
 dirty=true
})
$('#stability').onclick=()=>{
 panel('<h2>漫游设置</h2>')
 $('article').append(gyro.panel(true))
}
let overview=false
const aerial=new T.PerspectiveCamera(46,1,100,1700)
function bird(on){
 overview=on
 document.body.classList.toggle('aerial',on)
 $('#bird').firstChild.data=on?'步行':'俯瞰'
 $('#bird').setAttribute('aria-pressed',String(on))
 dirty=true
}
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
 if(slug==='jinling-office'){
  visit(7)
  pos.set(165,1.65,1);yaw=Math.PI/2;pitch=.22
  camera.fov=90;camera.updateProjectionMatrix()
 }else if(slug==='engineering-south'){
  visit(11)
  pos.set(124,1.65,219);yaw=0;pitch=.12
 }else if(slug==='lecture'){
  visit(12)
  pos.set(46.4,1.65,245.25);yaw=Math.PI/2;pitch=-.08
 }else if(slug==='classrooms'){
  visit(12)
  pos.set(16,1.65,252);yaw=-Math.PI/2;pitch=.14
 }else if(slug==='patio'){
  visit(10)
  pos.set(117,1.65,254);yaw=-1.7;pitch=.19
 }else if(slug==='bridge'){
  visit(10)
  pos.set(104,1.65,244);yaw=Math.PI;pitch=.24
 }else if(slug==='liuyuan'){
  visit(24)
  pos.set(-221,1.65,30);yaw=1.07;pitch=.31
 }else if(slug==='yifu'){
  visit(13)
  pos.set(126,1.65,139);yaw=.18;pitch=.59
  camera.fov=78;camera.updateProjectionMatrix()
 }else if(slug==='gate-inside'){
  visit(0)
  pos.set(0,1.65,265);yaw=Math.PI;pitch=.19
 }else if(slug==='jianxiong-rear'){
  visit(6)
  pos.set(87,1.65,13);yaw=Math.atan2(-15,-12.5);pitch=.14
 }else if(slug==='textbook'){
  visit(7)
  pos.set(119.12,1.65,-7.78);yaw=0;pitch=-.67
  camera.fov=34;camera.updateProjectionMatrix()
 }else if(slug==='repair-desk'||slug==='repair-bench'){
  visit(7)
  const north=slug==='repair-desk'
  pos.set(118.67,1.65,-7.27);yaw=north?-.08:Math.PI+.22;pitch=-.31
  camera.fov=62;camera.updateProjectionMatrix()
 }else if(slug==='workshop-seats'){
  visit(7)
  pos.set(118.78,1.65,-7.29);yaw=-1.66;pitch=-.66
  camera.fov=79;camera.updateProjectionMatrix()
 }else if(slug==='workshop'){
  visit(7)
  pos.set(116.12,1.65,-7.83);yaw=-1.69;pitch=-.21
  camera.fov=81;camera.updateProjectionMatrix()
 }else if(slug==='repair'){
  visit(7)
  pos.set(128,1.65,-11);yaw=1.98;pitch=.23
  camera.fov=62;camera.updateProjectionMatrix()
 }else if(slug==='tube'){
  visit(7)
  pos.set(114.5,1.65,-16);yaw=Math.PI;pitch=.06
 }else if(slug==='court')visitCourt()
 else visit(linkedSite())
}
function linkedSite(){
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
if(slug==='overview')bird(true)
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
 container.querySelectorAll('g').forEach(g=>g.onclick=()=>visit(+g.dataset.i))
}
function story(){
 const [name,,,year,note]=sites[near]
 panel('<h2>'+name+'</h2>'+year+'<p>'+note+'</p>')
}
$('#doorHint').onclick=()=>{room.toggle();dirty=true}
$('#guide').onclick=map;$('#story').onclick=story
$('main').hidden=false
$('.home').onclick=()=>ctx.navigate('#/')
const onKeyDown=e=>{
 if(e.code==='Escape'&&!dialog.open){ctx.navigate('#/');return}
 if(dialog.open){if(['KeyM','KeyE'].includes(e.code))dialog.close();return}
 keys.add(e.code)
 if(e.repeat)return
 if(e.code==='KeyM')map()
 if(e.code==='KeyE'){
  if(room.entrance(pos.x,pos.z)&&(!room.open||Math.abs(pos.z-20.51)>1.45)){room.toggle();dirty=true}
  else story()
 }
 if(e.code==='KeyB')bird(!overview)
 if(e.code==='KeyH')$('main').hidden=!$('main').hidden
}
const onKeyUp=e=>keys.delete(e.code)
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
const onVisibility=()=>{if(document.hidden)resetInput()}
addEventListener('blur',resetInput)
document.addEventListener('visibilitychange',onVisibility)
slow=(storage.getItem('oc.seu.campus.slow')??storage.getItem('sip.walk.slow'))==='1'
rush.setAttribute('aria-pressed',String(slow))
rush.onclick=()=>{
 slow=!slow
 storage.setItem('oc.seu.campus.slow',slow?'1':'0')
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
const onTouchEnd=e=>{if(!e.touches.length)releasePad()}
for(const type of ['pointerup','pointercancel'])addEventListener(type,endStick,true)
addEventListener('pagehide',resetInput)
addEventListener('touchend',onTouchEnd,{passive:true})
canvas.onpointerdown=e=>{
 if(drag)return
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
 framed=false
 camera.fov=T.MathUtils.clamp(camera.fov+e.deltaY*.05,30,85);camera.updateProjectionMatrix();dirty=true
}
let ambience=sound(walkOptions)
const onFirstInput=()=>{ambience.play()}
for(const event of ['pointerdown','keydown'])addEventListener(event,onFirstInput)
const stopAudio=()=>ambience.stop()
const stopAudioHidden=()=>{if(document.hidden)ambience.stop()}
addEventListener('blur',stopAudio)
document.addEventListener('visibilitychange',stopAudioHidden)
let last=0,raf=0
function frame(t){
 raf=requestAnimationFrame(frame)
 const dt=Math.min((t-last)/1000,.06);last=t
 const down=(a,b)=>+(keys.has(a)||keys.has(b))
 const turn=down('KeyA','ArrowLeft')-down('KeyD','ArrowRight')||steer
 const v=down('KeyW','ArrowUp')-down('KeyS','ArrowDown')||forward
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
 world.updateVisibility(pos,preset,overview,indoors)
 if(indoors)near=1
 $('#spot').textContent=indoors?(pos.z>10?'大礼堂 · 门厅':pos.y>3?'大礼堂 · 舞台':'大礼堂 · 观众厅'):sites[near][0]
 if(!indoors&&pos.x>119.9&&pos.x<152.5&&pos.z>165.5&&pos.z<184.5)$('#spot').textContent='前工院 · 内院'
 if(inWorkshop(pos.x,pos.z))$('#spot').textContent='东大家电维修部'
 const prompt=$('#doorHint')
 prompt.hidden=!room.entrance(pos.x,pos.z)||room.open&&Math.abs(pos.z-20.51)<=1.45
 prompt.textContent=(pad.offsetWidth?'':'E　')+(room.open?'关门':'开启大礼堂正门')
 const shelter=indoors||room.entrance(pos.x,pos.z)?1-T.MathUtils.smoothstep(pos.z,18.8,23.5):0
 for(const lamp of houseLights)lamp.intensity=lamp.userData.power*shelter
 ambient.intensity=1.85-.91*shelter
 sun.intensity=2.35*(1-shelter)
 const focusZ=near===15?-75:pos.z>58&&pos.z<125&&Math.abs(pos.x)<14&&Math.cos(yaw)>.85?42:pos.z-10
 if(Math.hypot(sun.target.position.x-pos.x,sun.target.position.z-focusZ)>18){
  sun.target.position.set(pos.x,0,focusZ);sun.position.copy(sun.target.position).add(new T.Vector3(48,83,76))
  renderer.shadowMap.needsUpdate=true
 }
 sky.position.copy(pos);camera.rotation.set(pitch,yaw,0,'YXZ')
 if(!overview){
  renderer.render(scene,camera)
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
  renderer.render(scene,aerial)
  sky.visible=true;scene.fog.density=density
  Object.assign(sun.shadow.camera,{left:-54,right:54,top:54,bottom:-54,far:260})
  sun.shadow.camera.updateProjectionMatrix()
  sun.target.position.set(999,0,999)
 }
}
const onResize=()=>{releasePad();resize();dirty=true}
addEventListener('resize',onResize)
window.visualViewport?.addEventListener('resize',onResize)
window.visualViewport?.addEventListener('scroll',onResize)
addEventListener('keydown',onKeyDown)
addEventListener('keyup',onKeyUp)
window.dispatchEvent(new Event('campus-ready'))
raf=requestAnimationFrame(frame)
 return {unmount(){
  cancelAnimationFrame(raf)
  ambience.stop()
  removeEventListener('resize',resize);removeEventListener('resize',onResize)
  window.visualViewport?.removeEventListener('resize',onResize)
  window.visualViewport?.removeEventListener('scroll',onResize)
  removeEventListener('keydown',onKeyDown);removeEventListener('keyup',onKeyUp)
  removeEventListener('blur',resetInput);document.removeEventListener('visibilitychange',onVisibility)
  removeEventListener('blur',stopAudio);document.removeEventListener('visibilitychange',stopAudioHidden)
  removeEventListener('pointerup',endStick,true);removeEventListener('pointercancel',endStick,true)
  removeEventListener('pagehide',resetInput);removeEventListener('touchend',onTouchEnd,{passive:true})
  removeEventListener('pointerdown',onFirstInput);removeEventListener('keydown',onFirstInput)
  document.body.classList.remove('aerial');delete document.body.dataset.stability
  renderer.dispose();renderer.forceContextLoss?.()
  styleLink.remove();container.innerHTML=''
 }}
}
