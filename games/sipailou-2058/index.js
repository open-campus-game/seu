import {profiles,level} from '../../utils/quality.js'
import {storage,readJSON} from '../../utils/storage.js'
import {buildCampusWorld} from '../../campus-common/world.js'
import {campaign} from './campaign.js'
import * as T from '../../vendor/three.module.min.js'

const template = `
<div id="pad" aria-label="移动与转向"><span style="top:3%">▲</span><span style="bottom:3%">▼</span><span style="left:5%">◀</span><span style="right:5%">▶</span><i></i></div>
<button id="rush" aria-pressed="false">慢走</button>
<section id="hud" hidden>
 <div id="mission"><span id="area"></span> <span id="order"></span></div>
 <div id="dispatch" role="status" hidden></div><div id="radio"></div>
 <button id="enableAudio" hidden>开启声音</button><button id="pause">Ⅱ</button><button id="lock">锁定视角</button>
 <div id="cross">＋</div><div id="bearing">▲</div>
 <div id="life"></div><button id="ammo"><span id="slot"></span><span id="supply"></span></button>
 <button class="touch" id="fire">射击</button><button class="touch" id="swap" aria-label="切换装备">⇄</button>
 <div id="wheel" hidden></div>
</section>
<section id="shade" hidden><div id="sheet"></div></section>
<dialog id="archive" aria-labelledby="assetName">
 <div class="assetHead"><small></small><button data-close aria-label="关闭图鉴">×</button></div>
 <h2 id="assetName"></h2>
 <div class="exhibit"></div>
 <p></p>
 <div class="assetNav"><button data-back>← 上一件</button><span>拖动旋转</span><button data-next>下一件 →</button></div>
</dialog>`

export function mount(ctx){
 const container=ctx.container
 const styleLink=document.createElement('link')
 styleLink.rel='stylesheet';styleLink.href='./games/sipailou-2058/styles.css'
 document.head.append(styleLink)
 container.innerHTML=template
 document.body.classList.add('battle')
 const canvas=document.createElement('canvas')
 container.prepend(canvas)
 const context=canvas.getContext('webgl2',{antialias:true,alpha:false})||canvas.getContext('webgl2',{antialias:false,alpha:false})
 if(!context)throw new Error('WebGL 2 unavailable')
 const renderer=new T.WebGLRenderer({canvas,context})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(63,1,.13,680)
 const stored=readJSON('oc.seu.2058.options',v=>v&&typeof v==='object'&&!Array.isArray(v))||readJSON('sip.options',v=>v&&typeof v==='object'&&!Array.isArray(v))||{}
 let preset=level(stored.quality)
 renderer.setPixelRatio(Math.min(profiles[preset].ratio,devicePixelRatio))
 canvas.dataset.quality=preset
 const $=q=>container.querySelector(q)
 let dirty=true
 const resize=()=>{
  const view=window.visualViewport
  const w=Math.round(view?.width||innerWidth),h=Math.round(view?.height||innerHeight)
  renderer.setSize(w,h);camera.aspect=w/h
  camera.zoom=Math.min(1,Math.max(.58,camera.aspect));camera.updateProjectionMatrix()
 }
 addEventListener('resize',resize);resize()
 let world
 const setDirty=()=>{dirty=true}
 world=buildCampusWorld({scene,camera,renderer,canvas,battle:true,preset,
  onDirty:setDirty,onLamps:()=>{renderer.shadowMap.needsUpdate=true;dirty=true},
  onRepair:()=>{renderer.shadowMap.needsUpdate=true;dirty=true},
  onGate:()=>{renderer.shadowMap.needsUpdate=true;dirty=true},
  onHall:()=>{renderer.shadowMap.needsUpdate=true;dirty=true}
 })
 const {sky,room,ambient,sun,houseLights,foliage,avenueProps,roots,roads,blocks,free,floor}=world
 const touch=matchMedia('(any-pointer:coarse)').matches
 scene.fog.color.setHex(0x587784);scene.fog.density=.004
 ambient.color.setHex(0x8ec3ff);ambient.groundColor.setHex(0x6977af)
 sun.color.setHex(0xffb06e)
 function quality(value){
  preset=level(value)
  const {ratio,shadow}=profiles[preset]
  renderer.setPixelRatio(Math.min(ratio,devicePixelRatio))
  renderer.shadowMap.enabled=!!shadow
  if(shadow&&sun.shadow.mapSize.x!==shadow){
   sun.shadow.map?.dispose();sun.shadow.map=null
   sun.shadow.mapSize.setScalar(shadow)
  }
  renderer.shadowMap.needsUpdate=true
  canvas.dataset.quality=preset
  dirty=true
 }
 const keys=new Set()
 const pad=$('#pad'),rush=$('#rush')
 let stick=null,forward=0,steer=0,slow=false
 function releasePad(){
  stick=null;forward=steer=0
  pad.querySelector('i').style.transform=''
 }
 function resetInput(){keys.clear();releasePad()}
 function movePad(e){
  if(stick!==e.pointerId)return
  const r=pad.getBoundingClientRect(),radius=r.width*.32
  const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
  const scale=Math.max(1,radius,Math.hypot(x,y))
  const axis=n=>Math.sign(n)*T.MathUtils.clamp((Math.abs(n)/scale-.18)/.82,0,1)
  steer=-axis(x);forward=-axis(y)
  pad.querySelector('i').style.transform='translate('+x*radius/scale+'px,'+y*radius/scale+'px)'
 }
 pad.onpointerdown=e=>{
  if(stick!==null&&pad.hasPointerCapture(stick)&&!e.isPrimary)return
  releasePad();stick=e.pointerId
  try{pad.setPointerCapture(stick)}catch{releasePad();return}
  movePad(e)
 }
 pad.onpointermove=e=>{
  if(stick===e.pointerId&&!e.buttons){releasePad();return}
  movePad(e)
 }
 const endStick=e=>{if(stick===e.pointerId)releasePad()}
 pad.onlostpointercapture=endStick
 const onUpStick=e=>endStick(e)
 for(const type of ['pointerup','pointercancel'])addEventListener(type,onUpStick,true)
 addEventListener('pagehide',resetInput)
 addEventListener('blur',resetInput)
 rush.onclick=()=>{slow=!slow;rush.setAttribute('aria-pressed',String(slow))}
 let viewYaw=0
 const game=campaign({quality,foliage,avenueProps,roots,roads,scene,camera,canvas,renderer,keys,blocks,room,free,floor,resetInput,
  input:()=>({forward,steer,slow}),
  point:(a,b)=>{viewYaw=a;camera.rotation.set(b,a,0,'YXZ')},
  exit:()=>ctx.navigate('#/'),walkTo:()=>ctx.navigate('#/walk')})
 let last=0,raf=0
 function frame(t){
  raf=requestAnimationFrame(frame)
  const dt=Math.min((t-last)/1000,.06);last=t
  if(!game.tick(dt)&&!dirty)return
  dirty=true
  if(room.update(dt)){dirty=true;renderer.shadowMap.needsUpdate=true}
  if(!dirty)return
  dirty=false
  const pos=camera.position
  const indoors=room.inside(pos.x,pos.z)
  world.updateVisibility(pos,preset,false,indoors)
  const shelter=indoors||room.entrance(pos.x,pos.z)?1-T.MathUtils.smoothstep(pos.z,18.8,23.5):0
  for(const lamp of houseLights)lamp.intensity=lamp.userData.power*shelter
  ambient.intensity=1.05-.17*shelter
  sun.intensity=1.65*(1-shelter)
  const focusZ=pos.z-10
  if(Math.hypot(sun.target.position.x-pos.x,sun.target.position.z-focusZ)>18){
   sun.target.position.set(pos.x,0,focusZ);sun.position.copy(sun.target.position).add(new T.Vector3(48,83,76))
   renderer.shadowMap.needsUpdate=true
  }
  sky.position.copy(pos)
  renderer.render(scene,camera)
  game.draw()
 }
 const onKeyUp=e=>keys.delete(e.code)
 addEventListener('keyup',onKeyUp)
 const onVis=()=>{if(document.hidden)resetInput()}
 document.addEventListener('visibilitychange',onVis)
 window.dispatchEvent(new Event('campus-ready'))
 game.start()
 const unlock=()=>{game.unlockAudio()}
 addEventListener('pointerdown',unlock);addEventListener('touchstart',unlock,{passive:true});addEventListener('touchend',unlock,{passive:true});addEventListener('mousedown',unlock);addEventListener('keydown',unlock)
 raf=requestAnimationFrame(frame)
 return {unmount(){
  cancelAnimationFrame(raf)
  game.dispose()
  removeEventListener('resize',resize)
  for(const type of ['pointerup','pointercancel'])removeEventListener(type,onUpStick,true)
  removeEventListener('pagehide',resetInput);removeEventListener('blur',resetInput)
  removeEventListener('touchend',unlock);removeEventListener('touchstart',unlock);removeEventListener('mousedown',unlock);removeEventListener('pointerdown',unlock);removeEventListener('keydown',unlock)
  removeEventListener('keyup',onKeyUp)
  document.removeEventListener('visibilitychange',onVis)
  document.body.classList.remove('battle','mirror')
  renderer.dispose();renderer.forceContextLoss?.()
  styleLink.remove();container.innerHTML=''
 }}
}
