import {stabilizer} from '../../utils/stability.js'
import {profiles,distanceModels} from '../../utils/quality.js'
import {archive} from './archive.js'
import {crystals} from './crystal.js'
import {flagshipSequence} from './finale.js'
import {roadside} from './roadside.js'
import {wreckage} from './wreckage.js'
import {campusWind} from './campus-wind.js'
import {traces} from './traces.js'
import {wetPatch} from '../../campus-common/materials.js'
import {entrance,around,flyby} from './march.js'
import {hoverShip} from './flagship.js'
import {radar} from './radar.js'
import {particles} from './particles.js'
import {sound} from './audio.js'
import {alien,animateEnemy,loadArmada,bindJoints} from './swarm.js'
import {storage,readJSON} from '../../utils/storage.js'
import * as T from '../../vendor/three.module.min.js'
import {contact} from '../../utils/surface-detail.js'
import {onWeChatAudioReady} from '../../utils/game-audio.js'
import {part,cockpit} from './forms.js'
const $=id=>document.getElementById(id),V=T.Vector3
const names=['雨燕机枪','流星火箭筒','回廊霰弹枪']
const limits=[60,3,6],rates=[.095,.85,.58]
const places=['南大门','梧桐道','前工院','西操场','大礼堂','黑钟']
const starts=[[0,300,0],[0,249,0],[122,171.4,-Math.PI/2],[-163,4,0],[-1,49,0],[-1,78,0]]
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const touch=matchMedia('(any-pointer:coarse)').matches
const ac=new AbortController(),sig=ac.signal
const listen=(t,type,fn,opt)=>t.addEventListener(type,fn,opt===true?{capture:true,signal:sig}:{...(opt||{}),signal:sig})
export function campaign({quality,foliage,avenueProps,roots,roads,scene,camera,canvas,renderer,keys,blocks,room,free,floor,resetInput,input,point,exit,walkTo}){
 const pos=camera.position,drawGun=cockpit(renderer),world=new T.Group()
 scene.add(world)
 const bell=alien(4)
 bell.position.set(-1,53,0);bell.scale.setScalar(16);world.add(bell)
 const motes=new T.BufferGeometry(),dust=new Float32Array(touch?480:1200)
 for(let i=0;i<dust.length;i++)dust[i]=(Math.random()-.5)*(i%3===1?17:60)
 motes.setAttribute('position',new T.BufferAttribute(dust,3))
 const sparks=new T.Points(motes,new T.PointsMaterial({color:0xffcd80,size:.047}))
 world.add(sparks)
 const setView=(x,z,a,b=0,fov=72)=>{
  pos.set(x,1.65+floor(x,z),z);yaw=a;pitch=b;point(a,b)
  camera.fov=fov;camera.updateProjectionMatrix()
 }
 let yaw=0,pitch=0,state='home',time=0,elapsed=0,stage=0,done=0,wave=0,kills=0
 let hp,shield,hurt,gun,ammo,cool,reload,kick,held=false,queued=false,focus=false
 let drag=null,fireId=null,locked=false,notice=0,hit=0,bob=0,waiting=0
 const opts=readJSON('oc.seu.2058.options',v=>v&&typeof v==='object'&&!Array.isArray(v))||readJSON('sip.options',v=>v&&typeof v==='object'&&!Array.isArray(v))||{}
 const detail=distanceModels(canvas)
 const scope=radar($('hud'))
 const debris=particles(world,touch),trace=traces(world,touch)
 const paved=(x,z)=>roads.some(([a,b,w,d])=>Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2)
 function splash(p){
  debris.emit(p,9,0x99c9e3,2.5,.017)
  trace.ripple(p)
 }
 const backdrop=roadside(world)
 const breeze=campusWind(world,foliage,avenueProps,roots,touch)
 const scraps=wreckage(world,touch,floor,p=>{
  if(paved(p.x,p.z)&&wetPatch(p.x,p.z))trace.ripple(new V(p.x,floor(p.x,p.z)+.031,p.z))
  else if(dist(p,pos)<25)trace.puff(p,.29,0x9d907b,.27)
 })
 const crystal=crystals(canvas,floor)
 const enemies=[],effects=[],drops=[],portals=[]
 const fleet=new Map([0,2,3,4].map(k=>[k,alien(k)]))
 let scout
 loadArmada(fleet,canvas,bell,enemies).then(()=>{scout=fleet.get(2)})
 const unlocked=()=>[true,true,stage===2||!!(done&1)]
 const active=()=>state==='play'
 const audio=sound(opts,false,blocked=>{$('enableAudio').hidden=!blocked}),tone=audio.tone
 listen($('enableAudio'),'click',()=>{if(active())audio.play()})
 let stopWeChatAudio=()=>{}
 function waitForWeChatAudio(){
  stopWeChatAudio()
  stopWeChatAudio=onWeChatAudioReady(()=>{if(active())audio.play()})
 }
 const pan=p=>Math.sin(Math.atan2(p.x-pos.x,pos.z-p.z)+yaw)
 const finale=flagshipSequence({audio,opts,trace,scraps,debris,scene,floor,pan,say})
 const openArchive=archive($('archive'))
 if($('collection'))$('collection').onclick=openArchive
 const fmt=seconds=>[Math.floor(seconds/60),Math.floor(seconds%60)].map(v=>String(v).padStart(2,'0')).join(':')
 let dispatchTime=0
 function report(text){
  $('dispatch').textContent=text
  $('dispatch').hidden=false
  dispatchTime=2.15
 }
 const saveOptions=()=>storage.setItem('oc.seu.2058.options',JSON.stringify(opts))
 if(![0,1,2].includes(opts.stability)&&!opts.steady)opts.stability=1
 const gyro=stabilizer(opts,saveOptions,'./games/sipailou-2058/assets/audio/pa-stabilizer.mp3')
 function say(text,seconds=3){
  $('radio').textContent=text;notice=seconds
 }
 function release(){
  resetInput();held=queued=focus=false;drag=fireId=null
  closeWheel(false)
 }
 function sheet(title,body,buttons){
  release();document.exitPointerLock?.()
  $('shade').hidden=false
  $('sheet').scrollTop=0
  $('sheet').innerHTML='<h2>'+title+'</h2><p>'+body+'</p>'
  for(const [text,fn] of buttons){
   const btn=document.createElement('button')
   btn.textContent=text;btn.onclick=fn;$('sheet').append(btn)
  }
  $('sheet').querySelector('button').focus({preventScroll:true})
 }
 function settings(){
  document.body.classList.toggle('mirror',!!opts.mirror)
  function toggle(key,label){
   const text=()=>label+' · '+(opts[key]?'开':'关')
   return [text(),event=>{
    opts[key]=!opts[key]
    if(opts.mute)gyro.quiet()
    document.body.classList.toggle('mirror',!!opts.mirror)
    saveOptions();audio.mix()
    event.currentTarget.textContent=text()
   }]
  }
  sheet('操作与设置','方向键进退转身，Z / X 连射，C 切换。<br>W 或 F 前进，S 后退，A / D 或 Q / E 转向，J / K 连射，L 切换。Shift 慢走。<br>移动鼠标环视，锁定后 WASD 移动，左键射击，右键聚焦。滚轮或 1–3 选枪，R 换弹，P 暂停。<br>手机左杆跑动，按住射击拖动瞄准。长按切换后滑动选枪。',[['返回',()=>state==='home'?$('shade').hidden=true:pause()],toggle('easy','轻松模式'),toggle('mute','静音'),toggle('strafe','A/D 与左杆横移'),toggle('manual','关闭辅助瞄准'),toggle('mirror','左手射击')])
  const title=$('sheet').querySelector('h2')
  const back=$('sheet').querySelector('button')
  const bar=document.createElement('div')
  bar.className='settings-bar'
  title.before(bar)
  bar.append(back,title)
  bar.after(gyro.panel())
  back.focus({preventScroll:true})
  const tiers=document.createElement('div')
  tiers.className='tiers'
  tiers.textContent='画质'
  for(const [key,profile] of Object.entries(profiles)){
   const btn=document.createElement('button')
   btn.textContent=profile.label
   btn.dataset.quality=key
   btn.setAttribute('aria-pressed',String(canvas.dataset.quality===key))
   btn.onclick=()=>{
    opts.quality=key;saveOptions();quality(key)
    for(const item of tiers.children)item.setAttribute('aria-pressed',String(item===btn))
   }
   tiers.append(btn)
  }
  $('sheet').append(tiers)
  audio.controls($('sheet'),saveOptions)
  const credits=document.createElement('a')
  credits.href='./games/sipailou-2058/credits.html';credits.target='_blank';credits.rel='noopener'
  credits.textContent='模型来源与许可';credits.style.color='inherit'
  $('sheet').append(credits)
 }
 let mouseInput=matchMedia('(pointer:fine)').matches
 listen(document,'pointerdown',e=>{mouseInput=e.pointerType==='mouse'},true)
 function resume(){
  gyro.quiet()
  audio.play()
  $('shade').hidden=true;state='play';document.activeElement.blur()
  waitForWeChatAudio()
  if(mouseInput&&!locked)lockView()
 }
 function routeMap(){
  audio.stop();state='pause'
  const nodes=[[155,230],[155,177],[257,140],[52,62],[155,31],[155,83]]
  const color=i=>i===stage?'#ffc575':(i===2&&(done&1))||(i===3&&(done&2))?'#81efe3':'#294658'
  const diagram='<svg viewBox="0 0 310 255"><path d="M155 230V177L52 62L155 31L257 140L155 177M155 31V83" fill="none" stroke="#4b687d" stroke-width="2" stroke-dasharray="4 5"/>'+
   nodes.map(([u,v],i)=>'<rect x="'+(u-39)+'" y="'+(v-15)+'" width="78" height="30" rx="5" fill="'+color(i)+'"/><text x="'+u+'" y="'+(v+5)+'" text-anchor="middle" font-size="14" fill="'+(color(i)==='#294658'?'white':'#071525')+'">'+places[i]+'</text>').join('')+'</svg>'
  sheet('行动路线',diagram+'金色为当前任务，青色为已回收钟芯。<br>清空大道后进入任一金环。两处各击退两波，自动回收钟芯并传送。进入礼堂登台，迎战黑钟。',[['继续',resume],['返回',pause]])
 }
 function pause(){
  if(state!=='play'&&state!=='pause')return
  audio.stop();state='pause'
  sheet('行动暂停',places[stage]+'　／　钟芯 '+((done&1)+(done>>1))+' / 2　／　击退 '+kills+'<br>'+ $('mission').textContent,
   [['继续',resume],['行动路线',routeMap],['作战图鉴',openArchive],['操作与设置',settings],['重试本段',restore],['返回主菜单',()=>exit()]])
 }
 function end(won){
  state='end'
  if(won)bell.visible=false
  audio.scene(false,false,false);if(!won)audio.finish(false)
  setTimeout(()=>{if(state==='end')audio.stop()},won?4650:1190)
  const stats=[['行动用时',fmt(elapsed)],['击退',kills],['钟芯',((done&1)+(done>>1))+' / 2'],
   ['难度',opts.easy?'轻松':'标准']]
  const summary='<span class="results">'+stats.map(([title,n])=>
   '<span>'+title+'<strong>'+n+'</strong></span>').join('')+'</span>'
  sheet(won?'07:00　时间归位':'信号中断',(won?'你按下广播键。七分钟前，南大门外的你听见了自己的声音。<br>“进门，抬头。别让它敲完第三声。”':'生命耗尽。可从本段起点重新出发。')+summary,
   [[won?'再次突围':'重试本段',won?()=>start(0,0,0,0):restore],['漫步校园',()=>walkTo()],['返回主菜单',()=>exit()]])
 }
 let checkpoint=[0,0,0,0]
 function restore(){start(...checkpoint)}
 $('pause').onclick=pause
 setView(0,303,.0,.135,48)
 function clear(list){
  for(const obj of list){
   if(obj.kind===2)obj.shadow.material.dispose()
   obj.trackMaterial?.dispose()
   obj.mesh.removeFromParent();obj.shadow?.removeFromParent()
  }
  list.length=0
 }
 function start(index,flags=done,seconds=elapsed,count=kills){
  canvas.style.filter=''
  $('hud').classList.remove('cinematic')
  finale.reset();audio.signal(-1)
  dispatchTime=0;$('dispatch').hidden=true
  stage=index;done=flags;elapsed=seconds;kills=count
  checkpoint=[stage,done,elapsed,kills]
  debris.clear();trace.clear();scraps.clear()
  for(const list of [enemies,effects,drops,portals])clear(list)
  $('hud').hidden=false
  document.body.classList.add('battle')
  document.body.classList.toggle('mirror',!!opts.mirror)
  if(!active()){release();resume()}
  else queued=false
  camera.clearViewOffset()
  setView(...starts[stage])
  hp=100;shield=50;ammo=limits.slice();gun=[0,0,2,1,0,0][stage]
  wave=waiting=cool=kick=reload=hit=0;hurt=-10
  if(!room.open)room.toggle()
  if(stage===4){
   const reward=crystal(world,-1,3.15,-12,true)
   fx(reward.mesh,Infinity,()=>reward.update(time,opts.steady))
  }
  bell.visible=true;bell.position.set(-1,53,0);bell.scale.setScalar(16)
  say([touch?'左杆前进　按住射击拖动瞄准':'进门，抬头。别让它敲完第三声。　↑ + Z 或 W + J',
   '雨燕与流星可随时切换','回廊霰弹枪上线 · 击退两波敌人，自动回收钟芯','击退两波敌人，自动回收钟芯','门开了。沿中央过道登上舞台。','黑钟旗舰正在接近'][stage],5)
  if(stage===0)audio.announce('gate')
  if(stage===4)audio.announce('hall')
  tone(392,1.3,385)
  if(stage===0){
   // The patrol is already in the landscape when the gate comes into view.
   for(let i=0;i<3;i++)spawn(0,-9-i*2,258,[i-1,258+i])
  }
  if([2,3,5].includes(stage))nextWave()
  updateHUD()
 }
 function spawn(kind,x,z,via=null){
  const mesh=new T.Group().add(fleet.get(kind).clone()),scale=[1,0,1.17,1.65,8.5][kind]
  const height=scale*(kind===3?.655:kind===0?.555:1)
  mesh.scale.setScalar(scale)
  mesh.position.set(x,kind===2?15:kind===4?51:floor(x,z)+height,z)
  mesh.rotation.y=Math.atan2((via?.[0]??pos.x)-x,(via?.[1]??pos.z)-z)
  world.add(mesh)
  const health=[48,0,104,380,465][kind]
  const shadow=contact()
  if(kind===2)shadow.material=shadow.material.clone()
  shadow.scale.set(3.4*scale,2.63*scale,1)
  shadow.position.set(x,.061+floor(x,z),z);shadow.rotation.x=-Math.PI/2;world.add(shadow)
  const enemy={mesh,shadow,p:mesh.position,kind,scale,height,
   via:via&&new V(via[0],0,via[1]),age:0,hp:health,max:health,attack:1.6+Math.random()*1.6,
   wind:0,phase:Math.random()*6}
  bindJoints(enemy)
  enemies.push(enemy)
  return enemy
 }
 function arrive(kind,lanes){
  spawn(kind,...entrance(lanes,pos,yaw,free,clearSight,enemies))
 }
 function nextWave(){
  wave++;waiting=0

  if(stage===1){
   if(wave===2)say('时间又倒退了七分钟。集齐两枚钟芯，登台召唤黑钟。',4)
   const z=wave===1?201:155
   for(const j of [-1,1])arrive(0,[[j*12,z,[j*2,z+1]],[j*19,z,[j*2,z]],[j*18,z-3,[j*3,z-3]]])
   if(wave===2)arrive(3,[[0,z-13,[0,z-6]],[-22,143,[0,143]],[22,143,[0,143]]])
   spawn(2,3,z-22)
  }
  if(stage===2){
   const z=wave===2?178.65:171.35
   for(let i=0;i<4;i++){
    const lane=wave===2&&i%2?178.65:z
    arrive(0,[lane,350-lane].map(z=>[149-i*2,z,[136,z]]))
   }
   if(wave>1)spawn(2,149,178.65,[136,178.65])
  }
  if(stage===3){
   if(wave===1)spawn(3,-177,-49,[-155,-29])
   if(wave>1)for(const j of [-1,1]){
    spawn(2,-163+j*12,-48)
    arrive(0,[-29,-42,-13].map(z=>[-163+j*19,z,[-163+j*6,-24]]))
   }
  }
  if(stage===5){
   bell.visible=false
   const ship=spawn(4,-1,31)
   finale.phase(ship,1)
   say('钟芯归位 · 广场上空出现巨大信号',4.5)
  }
 }
 function portal(x,z,to){
  const mesh=part(world,'ring',0xffcf72,x,1.75,z,3.4)
  portals.push({mesh,to})
 }
 function advance(dt){
  // Progress depends on the actual stage, not a latitude elsewhere on campus.
  if(done===3&&stage!==5&&room.inside(pos.x,pos.z)&&pos.z< -10.6){
   start(5)
   return
  }
  if(stage===4){
   if(canvas.dataset.hall==='failed'&&Math.abs(pos.x+1)<10&&pos.z>19&&pos.z<29){start(5);say('礼堂信号中断 · 已折跃至广场');return}
   return
  }
  if(!wave){
   if(stage===0&&pos.z<281||stage===1&&pos.z<240){nextWave();say(stage===0?'巡行机 · 按住射击，跟随红色方向标':'清除大道上的蚀群，开启两侧金环',2)}
   return
  }
  if(enemies.length||finale.falling)return
  if(stage===2&&pos.x<108&&!portals.length)return
  if(portals.length){
   if(stage!==1){
    waiting-=dt
    if(waiting<=0){start(portals[0].to);return}
   }
   for(const {mesh,to} of portals)if(dist(mesh.position,pos)<2){start(to);return}
   return
  }
  if(stage===1&&wave===1&&pos.z>205)return
  waiting+=dt
  if(waiting<1.1)return
  // This checkpoint is on the same road. Keep the live position and heading.
  if(stage===0){
   report('✓　南大门已清理')
   stage=1;wave=waiting=0
   checkpoint=[stage,done,elapsed,kills]
   say('沿梧桐道前进 · 击退两波敌人开启金环',4)
   return
  }
  if(stage===5){end(true);return}
  if(wave<2){nextWave();return}
  if(stage===2||stage===3){
   done|=stage===2?1:2
   report('✓　'+places[stage]+'已完成　·　钟芯 '+(done===3?'2':'1')+' / 2')
   waiting=4
   say('钟芯已自动回收 · 进入金环可立即出发',4)
   const [x,z]=stage===2?[136,175]:[-163,-19]
   const next=done===3?4:stage===2?3:2
   portal(x,z,next)
   if(stage===2)portal(104,170,next)
  }else{
   report('✓　梧桐道已清理')
   portal(-4,166,3);portal(4,166,2)
   portal(-6,38,3);portal(6,38,2)
   say('跟随金色箭头进入任一金环 · 两处任务都要完成',6)
  }
  tone(660,.5,880)
 }
 // Segment against the same rectangular obstacles used by the campus movement code.
 function clearSight(a,b){
  const dx=b.x-a.x,dz=b.z-a.z
  for(const [x,z,w,d] of blocks){
   if(Math.abs(x-(a.x+b.x)/2)>(w+Math.abs(dx))/2||Math.abs(z-(a.z+b.z)/2)>(d+Math.abs(dz))/2)continue
   const tx=(x-a.x)/(dx||1e-8),tz=(z-a.z)/(dz||1e-8)
   const rx=w/2/Math.abs(dx||1e-8),rz=d/2/Math.abs(dz||1e-8)
   if(Math.max(0,tx-rx,tz-rz)<=Math.min(1,tx+rx,tz+rz))return false
  }
  return true
 }
 function fx(mesh,life,update,hostile=false){
  effects.push({mesh,life,update,hostile})
 }
 function burst(p,r,color){
  const m=part(world,'ring',color,p.x,p.y,p.z,r)
  m.rotation.x=Math.PI/2
  fx(m,.32,(_,life)=>m.scale.setScalar(.1+(1-life/.32)*r*2))
 }
 function damage(n){
  if(!enemies.length||time-hurt<.32||!active())return
  const priorShield=shield
  hurt=time;n*=opts.easy?.48:1
  hp-=Math.max(0,n-shield);shield=Math.max(0,shield-n);tone(117,.24,28)
  if(priorShield>0&&shield===0){
   say('护盾耗尽 · 脱离伤害 4 秒可恢复',2.2)
   tone(1290,.48,76,'triangle')
  }
  if(hp<=0)end(false)
 }
 function hitEnemy(e,value){
  if(!enemies.includes(e))return
  e.hp-=value;hit=.13
  audio.impact(e.hp<=0,pan(e.p))
  if(!opts.steady){
   const surface=e.p.clone().lerp(pos,Math.min(.64,e.scale*.8/Math.max(1,e.p.distanceTo(pos))))
   const scatter=value===59,blast=value===192
   debris.emit(surface,e.hp<=0?38:scatter?24:blast?32:12,0xffa339,scatter?7:5,.021)
   debris.emit(surface,scatter?8:4,0xffefbd,8,.014)
   trace.flare(surface,blast?2.6:scatter?1.45:.72,.105)
   if(scatter||blast||e.hp<=0)trace.puff(surface,1.15,0x69615b,.46)
  }
  if(e.kind===4&&e.hp<=0&&wave<3){
   wave++;e.hp=e.max;e.reverse=wave===3
   e.wind=0;e.attack=3.2;e.mesh.rotation.x=0
   finale.phase(e,wave)
   if(wave===2)for(const side of [-1,1]){
    const launch=new V(side*1.68,-.132,.94).multiplyScalar(e.scale).applyQuaternion(e.mesh.quaternion).add(e.p)
    const owl=spawn(2,launch.x,launch.z)
    owl.p.y=owl.launchY=launch.y
    owl.launchSide=side
    owl.launchPoint=launch
    owl.launchYaw=e.mesh.rotation.y
    owl.exit=new V(-1+side*3.6,3.25,55)
   }
   say(wave===2?'黑钟旗舰正在召唤夜枭 · 留意地面红圈':'舰艏转环逆行 · 摧毁时间核心',3)
   return
  }
  if(e.hp>0)return
  kills++
  if(e.kind===4){
   waiting=0
   enemies.splice(enemies.indexOf(e),1)
   for(const escort of enemies){
    if(!opts.steady)scraps.scatter(escort.p,escort.scale)
   }
   clear(enemies)
   focus=false
   finale.collapse(e)
   return
  }
  if(!opts.steady)scraps.scatter(e.p,e.scale)
  burst(e.p,e.scale,0xff9646)
  e.trackMaterial?.dispose()
  if(e.kind===2)e.shadow.material.dispose()
  e.shadow.removeFromParent();e.mesh.removeFromParent();enemies.splice(enemies.indexOf(e),1)
  if(kills%3===0||e.kind>=3){
   const {x,z}=e.p
   const item=crystal(world,x,.81,z)
   item.mesh.position.y+=floor(x,z)
   drops.push(item)
  }
 }
 function attack(e){
  if(e.kind===0){
   if(dist(pos,e.p)<2.5)damage(14)
   burst(e.p,1,0xff3267)
  }else{
   const r=e.kind===2?2.6:4.4
   say(e.kind===2?'浮雷 · 离开红圈':'重力波 · 离开红圈',1.2)
   const m=part(world,'ring',0xff3267,pos.x,.17+floor(pos.x,pos.z),pos.z,r*2,r*2,1)
   m.rotation.x=Math.PI/2
   fx(m,opts.easy?2:1.25,(_,life)=>{
    m.position.y=.16+.08*Math.sin(life*22)
    if(life<=0){
     if(dist(m.position,pos)<r)damage(e.kind===2?17:29)
     burst(m.position,r,0xffb845);tone(87,.3,24)
    }
   },true)
  }
 }
 // Two tree beds split the court into parallel paths with a central crossing.
 const courtNodes=[122,136,149].flatMap(x=>[171.35,178.65].map(z=>new V(x,0,z)))
 function detour(p){
  let best=Infinity,next=pos
  for(const a of courtNodes){
   if(dist(p,a)<.25||!clearSight(p,a))continue
   for(const b of courtNodes){
    const distance=dist(p,a)+dist(a,b)+dist(b,pos)
    if(distance<best&&clearSight(a,b)&&clearSight(b,pos)){best=distance;next=a}
   }
  }
  return next
 }
 function updateWorld(dt){
  debris.step(dt);trace.step(dt);scraps.step(dt);finale.step(dt)
  for(const obj of [...effects]){
   obj.life-=dt
   if((obj.hostile&&!enemies.length)||obj.update?.(dt,obj.life)||obj.life<=0){
    obj.mesh.removeFromParent();effects.splice(effects.indexOf(obj),1)
   }
  }
  for(const item of [...drops]){
   item.update(time,opts.steady)
   if(dist(item.mesh.position,pos)>2)continue
   const healed=Math.min(25,100-hp)
   hp+=healed;ammo[1]=limits[1];ammo[2]=limits[2]
   if(!opts.steady)debris.emit(item.mesh.position,13,0x73fce5,1.85,.021)
   item.mesh.removeFromParent();drops.splice(drops.indexOf(item),1);audio.pickup()
   if(notice<=0)say('补给晶体 · '+(healed>0?'生命 +'+Math.round(healed)+'，':'')+'备用弹药已补满',1.45)
  }
  const insideHall=room.inside(pos.x,pos.z)
  for(const e of enemies){
   const {p,mesh,kind:k,scale:s}=e,d=dist(pos,p),t=time+e.phase
   detail(e,profiles[canvas.dataset.quality].range,d)
   if(stage===0&&!wave)continue
   e.age+=dt
   if(!opts.steady&&e.hp<.38*e.max&&d<45&&e.age>=(e.smokeAt??0)){
    trace.puff(p,.92*s)
    e.smokeAt=e.age+.17
   }
   const flying=k===2||k===4
   if(k===2&&e.launchY!==undefined&&e.age<1.35){
    const f=T.MathUtils.smoothstep(e.age,.27,1.35)
    // Curve inwards above the plaza before descending between the trees.
    const origin=e.launchPoint,arc=Math.sin(Math.PI*f)
    const dx=e.exit.x-origin.x,dz=e.exit.z-origin.z
    p.copy(origin).lerp(e.exit,f)
    p.x+=e.launchSide*1.45*arc
    p.y+=arc*2.1
    const heading=Math.atan2(dx+e.launchSide*4.55*Math.cos(f*Math.PI),dz)
    mesh.rotation.y=e.launchYaw+wrap(heading-e.launchYaw)*Math.min(1,e.age*3)
    mesh.rotation.z=.34*e.launchSide*arc
    e.shadow.position.set(p.x,floor(p.x,p.z)+.061,p.z)
    continue
   }
   if(k===2&&!e.via&&stage!==2&&d<12&&e.attack>1.9&&!e.wind&&e.age>4&&(e.passAt??0)<=e.age){
    e.route=flyby(p,pos,stage===3?11:4,(a,b)=>free(b.x,b.z)&&!room.inside(b.x,b.z)&&clearSight(a,b))
    e.via=e.route.shift()
    e.routeActive=!!e.via
    if(e.via)audio.flyby(Math.sign(pan(e.via)-pan(p))||1)
    e.passAt=e.age+11
   }
   if(e.via&&(dist(p,e.via)<.48||!flying&&(d<5||e.age>6)||flying&&e.age>(e.passAt??13)-4)){
    e.via=e.route?.shift()??null
   }
   const visible=clearSight(p,pos)
   if(e.bypass&&(dist(p,e.bypass)<.45||e.age>e.retry))e.bypass=null
   const goal=e.bypass||e.via||(stage===2&&!visible?detour(p):pos)
   const heading=Math.atan2(goal.x-p.x,goal.z-p.z)
   const turn=dt*(k===3?1.35:4)
   const yawStep=T.MathUtils.clamp(wrap(heading-mesh.rotation.y),-turn,turn)
   mesh.rotation.y+=yawStep
   if(k===2){
    const climb=e.routeActive&&e.passAt?Math.sin(Math.PI*T.MathUtils.clamp((e.age-e.passAt+10)/5,0,1)):0
    p.y=3.25+(e.launchY===undefined?Math.max(0,11.75-e.age*3.5):0)+.38*Math.sin(t*1.6)+climb*5
   }
   if(k===4)finale.pose(e,wave)
   const paused=insideHall||stage===2&&pos.x<108
   const walking=!paused&&!e.wind&&k!==4&&(e.via||!visible||d>(k===0?1.55:k===3?14:10))
   if(!paused&&(walking||flying)&&d<60&&e.age>=(e.nextSound??0)){
    const radial=e.lastRange===undefined?0:(e.lastRange-d)/Math.max(.01,e.age-e.lastHeard)
    audio.approach(k,pan(p),Math.hypot(d,p.y-pos.y),radial)
    e.lastRange=d;e.lastHeard=e.age
    e.nextSound=e.age+(k===0?Math.PI/11:k===3?.17:.43)
   }
   const oldX=p.x,oldZ=p.z
   if(walking){
    const speed=dt*(k===0?3.65:k===3?5.5:8)
    const step=speed/Math.max(speed,dist(goal,p),.001)
    let dx=step*(goal.x-p.x),dz=step*(goal.z-p.z)
    if(!flying)for(const other of enemies){
     if(other===e||other.kind===2||other.kind===4)continue
     const gap=dist(p,other.p),space=.95*(s+other.scale)
     if(gap>=space)continue
     const push=speed*(1-gap/space)*1.45/Math.max(.01,gap)
     dx+=(p.x-other.p.x)*push
     dz+=(p.z-other.p.z)*push
    }
    const limit=Math.max(1,Math.hypot(dx,dz)/Math.max(speed,.00001))
    const x=p.x+dx/limit,z=p.z+dz/limit
    if((stage!==2||x>120.6)&&!room.inside(x,p.z)&&(k===2&&stage===2||free(x,p.z)))p.x=x
    if(!room.inside(p.x,z)&&(k===2&&stage===2||free(p.x,z)))p.z=z
   }
   if(!flying)p.y=floor(p.x,p.z)+e.height
   const travel=Math.hypot(p.x-oldX,p.z-oldZ)
   if(walking&&!flying&&d>2){
    e.stall=travel<dt*.65?(e.stall??0)+dt:0
    if(e.stall>.48&&e.age>=(e.retry??0)){
     e.via=null
     e.bypass=around(p,pos,(x,z)=>(stage!==2||x>120.6)&&!room.inside(x,z)&&free(x,z),clearSight)
     e.retry=e.age+2
     e.stall=0
    }
   }
   if(k===3&&travel&&d<40&&paved(p.x,p.z)){
    e.wake=(e.wake??0)+travel
    if(e.wake>.65){
     e.wake%=.65
     const a=mesh.rotation.y
     for(const side of [-1,1]){
      const x=p.x+side*Math.cos(a)-1.4*Math.sin(a)
      const z=p.z-side*Math.sin(a)-1.4*Math.cos(a)
      if(!paved(x,z))continue
      const mark=contact()
      mark.position.set(x,floor(x,z)+.037,z)
      if(!opts.steady&&wetPatch(x,z))splash(mark.position)
      mark.rotation.set(-Math.PI/2,a,0,'YXZ')
      world.add(mark)
      fx(mark,1.1,(_,life)=>mark.scale.set(.69*life,1.6*life,1))
     }
    }
   }
   animateEnemy(e,walking,dt,t,travel,yawStep,floor,
    wrap(Math.atan2(pos.x-p.x,pos.z-p.z)-mesh.rotation.y))
   e.shadow.position.set(p.x,.061+floor(p.x,p.z),p.z)
   e.shadow.rotation.set(-Math.PI/2,mesh.rotation.y,0,'YXZ')
   if(paused||e.via||k===4&&!e.online||k===2&&p.y>6.1)continue
   if(e.wind>0){
    e.wind=Math.max(0,e.wind-dt)
    mesh.rotation.x=-(flying?.1:.025)*Math.sin(e.wind*4)
    if(!e.wind&&visible)attack(e)
   }else if((e.attack-=dt)<=0&&visible&&d<(k===0?1.94:48)){
    e.wind=opts.easy?1.28:.72;e.attack=k===4?1.65-wave*.18:2.3+Math.random()
    tone(165,.22,470,'sine',pan(p))
   }
  }
 }
 function switchGun(n){
  if(!unlocked()[n])return
  if(n!==0&&!ammo[n]){say('弹药不足 · 收集补给');return}
  gun=n;reload=kick=0;queued=false
  if(!gun&&!ammo[0])refill()
  tone(380,.1,240)
 }
 function cycle(dir=1){
  for(let i=1;i<=names.length;i++){
   const n=(gun+dir*i+names.length)%names.length
   if(unlocked()[n]&&(n===0||ammo[n]>0)){switchGun(n);return}
  }
 }
 function refill(){
  if(gun===0&&!reload&&ammo[0]<60){reload=1.2;tone(210,.3,620)}
 }
 function shoot(){
  const dir=camera.getWorldDirection(new V()),targets=[]
  for(const e of enemies){
   const v=e.p.clone().sub(pos),d=v.dot(dir)
   if(d<=0||d>100||!clearSight(pos,e.p))continue
   const offset=v.addScaledVector(dir,-d)
   const assist=!opts.manual&&!locked
   const side=Math.hypot(offset.x,offset.z)
   if(gun===2?d<19&&offset.length()<1+d*.42:
    side<e.scale*.85+d*(assist?.084:.013)&&Math.abs(offset.y)<(assist?Math.max(3.1,e.scale*1.18):e.scale*1.1+.2))targets.push({e,d})
  }
  targets.sort((a,b)=>a.d-b.d)
  const first=targets[0]?.e
  const from=pos.clone().addScaledVector(dir,.85)
  from.y-=.16;from.x+=.18*Math.cos(yaw);from.z-=.18*Math.sin(yaw)
  const to=first?first.p.clone():pos.clone().addScaledVector(dir,70)
  let contact=false,wall=false
  if(!first&&dir.y<-.001){
   const height=floor(pos.x,pos.z)+.04
   const ground=(height-pos.y)/dir.y
   if(ground>0&&ground<70){to.copy(pos).addScaledVector(dir,ground);contact=true}
  }
  if(!first&&!clearSight(pos,to)){
   contact=wall=true
   let near=0,far=pos.distanceTo(to)
   for(let i=0;i<9;i++){
    const mid=(near+far)/2
    if(clearSight(pos,to.copy(pos).addScaledVector(dir,mid)))near=mid
    else far=mid
   }
   to.copy(pos).addScaledVector(dir,near)
  }
  cool=rates[gun];kick=1
  audio.fire(gun)
  ammo[gun]--
  if(gun===1){
   const m=new T.Group()
   world.add(m);m.scale.setScalar(.63);m.position.copy(from);m.lookAt(to)
   part(m,'disc',0x637c93,0,0,0,.24,.74,.24).rotation.x=Math.PI/2
   part(m,'pod',0x303d50,0,0,.33,.23,.23,.48)
   for(const z of [-.31,.21])part(m,'disc',0xe9e3cd,0,0,z,.25,.047,.25).rotation.x=Math.PI/2
   const exhaust=part(m,'pod',0xffac44,0,0,-.51,.145,.145,.39)
   part(m,'pod',0xfff3ce,0,0,-.66,.092,.092,.19)
   const v=to.clone().sub(from).normalize()
   let smoke=0
   fx(m,2, (dt,life)=>{
    if(!opts.steady&&(smoke-=dt)<=0){
     exhaust.scale.z=.32+.22*Math.random()
     trace.puff(m.position,.54,0xc6beb1,.5)
     smoke=.035
    }
    const old=m.position.clone()
    m.position.addScaledVector(v,dt*40)
    if(life<=0||!clearSight(old,m.position)||m.position.distanceTo(from)>=to.distanceTo(from)-1||enemies.some(e=>m.position.distanceTo(e.p)<e.scale+1)){
     if(!opts.steady){
      trace.flare(m.position,9,.34)
      debris.emit(m.position,74,0xff9627,14,.055)
      for(let i=0;i<7;i++){
       const a=i*2.4,r=1.1+i*.16
       const q=m.position.clone().add(new V(Math.cos(a)*r,.3+i*.35,Math.sin(a)*r))
       trace.puff(q,2.3,0x403c3a,1.05+i*.1)
       trace.puff(q,1.9,i%2?0xff7228:0xffdc87,.24+i*.045)
      }
      trace.puff(m.position,3.8,0x4c4843,1.35)
      trace.puff(m.position,2.6,0xffbb5e,.24)
     }
     audio.blast(pan(m.position))
     for(const e of [...enemies])if(m.position.distanceTo(e.p)<Math.max(7,e.scale+1)&&clearSight(m.position,e.p))hitEnemy(e,192)
     return true
    }
   })
  }else{
   if(contact&&!opts.steady){
    const road=!wall&&paved(to.x,to.z)
    if(road&&wetPatch(to.x,to.z))splash(to)
    else{
     debris.emit(to,wall?10:6,wall?0xbfb6a8:road?0xc4baa8:0x946a42,wall?3.7:2,.024)
     trace.scar(to,wall,dir)
     trace.puff(to,.46,wall?0xbcb6ac:road?0x9e9588:0x936d47,.38)
    }
   }
   // Instant hits read through the local flash and impact, with no persistent beam.
   for(const {e} of gun===2?targets:targets.slice(0,1)){
    hitEnemy(e,gun===2?59:13)
    if(gun===2&&e.kind<3){
     const p=e.p.clone().addScaledVector(dir,1.2)
     if(free(p.x,p.z)&&clearSight(e.p,p)){e.p.x=p.x;e.p.z=p.z}
    }
   }
  }
  if(ammo[gun]<=0){
   if(!gun)refill()
   else switchGun(0)
  }
 }
 const fireKeys=['KeyZ','KeyX','KeyJ','KeyK','Space']
 const down=(...codes)=>codes.some(k=>keys.has(k))
 listen(window,'keydown',e=>{
  if(e.repeat)return
  if(['Escape','KeyP'].includes(e.code)){
   if(!$('shade').hidden && $('sheet').querySelector('.settings-bar'))$('sheet').querySelector('.settings-bar button').click()
   else if(active())pause()
   else if(state==='pause')resume()
   else if(state==='home')$('shade').hidden=true
   return
  }
  if(!active())return
  e.preventDefault();keys.add(e.code)
  if(fireKeys.includes(e.code))queued=true
  if(['KeyL','KeyC'].includes(e.code))cycle()
  if(e.code==='KeyR')refill()
  if(e.code==='KeyM')routeMap()
  if(/^Digit[1-3]$/.test(e.code))switchGun(Number(e.code.slice(-1))-1)
 })
 listen(window,'blur',()=>{if(active())pause()})
 listen(document,'visibilitychange',()=>{if(document.hidden&&active())pause()})
 async function lockView(){
  try{await canvas.requestPointerLock()}catch{/* Mouse movement still works within the canvas. */}
 }
 $('lock').onclick=lockView
 listen(document,'pointerlockerror',()=>{if(active())say('未锁定 · 在画面内移动鼠标环视')})
 listen(document,'pointerlockchange',()=>{
  if(locked&&!document.pointerLockElement&&active())pause()
  locked=document.pointerLockElement===canvas
  $('lock').hidden=locked
 })
 function look(dx,dy){
  const scale=gyro.pointer(dx,dy)
  yaw-=dx*scale;pitch=T.MathUtils.clamp(pitch-dy*scale,-1.29,1.29)
 }
 listen(document,'mousemove',e=>{if(locked&&active())look(e.movementX,e.movementY)})
 canvas.oncontextmenu=e=>e.preventDefault()
 listen(canvas,'wheel',e=>{if(active()&&e.deltaY)cycle(Math.sign(e.deltaY))})
 for(const el of [canvas,$('fire')]){
  el.addEventListener('pointerdown',e=>{
   if(!active())return
   if(e.button===2){focus=true;return}
   if(e.button!==0)return
   if(el===$('fire')||e.pointerType==='mouse'){
    held=queued=true;fireId=e.pointerId
   }
   if(!locked&&e.pointerType!=='mouse'){drag=[e.pointerId,e.clientX,e.clientY];el.setPointerCapture(e.pointerId)}
  })
  el.addEventListener('pointermove',e=>{
   if(!active()||locked)return
   if(e.pointerType==='mouse'){look(e.movementX,e.movementY);return}
   if(drag?.[0]!==e.pointerId)return
   look(e.clientX-drag[1],e.clientY-drag[2])
   drag=[e.pointerId,e.clientX,e.clientY]
  })
 }
 function up(e){
  focus=false
  if(drag?.[0]===e.pointerId)drag=null
  if(e.pointerId===fireId){
   fireId=null;held=false
   if(e.type==='pointercancel'){queued=false}
  }
 }
 listen(window,'pointerup',up);listen(window,'pointercancel',up)
 $('ammo').onclick=refill
 let wheelTimer,selection=-1
 function closeWheel(commit){
  clearTimeout(wheelTimer)
  if(commit){
   if($('wheel').hidden)cycle()
   else if(selection>=0)switchGun(selection)
  }
  selection=-1;$('wheel').hidden=true
 }
 $('swap').onpointerdown=e=>{
  $('swap').setPointerCapture(e.pointerId)
  wheelTimer=setTimeout(()=>{
   $('wheel').innerHTML=names.map((name,i)=>unlocked()[i]?'<button data-slot="'+i+'">0'+(i+1)+'　'+name+'</button>':'').join('')
   $('wheel').hidden=false
  },270)
 }
 $('swap').onpointermove=e=>{
  if($('wheel').hidden)return
  const target=document.elementFromPoint(e.clientX,e.clientY)
  selection=Number(target?.dataset.slot??-1)
  for(const btn of $('wheel').children)btn.classList.toggle('picked',btn===target)
 }
 $('swap').onpointerup=()=>closeWheel(true)
 $('swap').onpointercancel=()=>closeWheel(false)
 function move(dt){
  const {slow,forward,steer}=input(),walk=slow||down('ShiftLeft','ShiftRight')
  const strafe=locked||opts.strafe
  const turn=+down('ArrowLeft','KeyQ')-down('ArrowRight','KeyE')+(strafe?0:+down('KeyA')-down('KeyD')+steer)
  const side=strafe?+down('KeyD')-down('KeyA')-steer:0
  const f=+down('KeyW','KeyF','ArrowUp')-down('KeyS','ArrowDown')||T.MathUtils.clamp(forward*2,-1,1)
  yaw+=gyro.turn(turn)*dt*(walk?1.05:2.18)
  if(!gyro.on&&!locked&&!opts.manual&&!drag&&(turn||down(...fireKeys)))pitch*=Math.exp(-dt*4)
  const atFront=stage<=1&&enemies.some(e=>e.p.z<=pos.z&&pos.z-e.p.z<6&&Math.abs(pos.x-e.p.x)<4)
  const speed=(walk?1.7:room.inside(pos.x,pos.z)?4:atFront?4:11)/Math.max(1,Math.hypot(f,side))
  const dx=dt*speed*(side*Math.cos(yaw)-f*Math.sin(yaw)),dz=-dt*speed*(side*Math.sin(yaw)+f*Math.cos(yaw))
  // Use the campus walls and doorways for every mission, as in walk mode.
  const oldX=pos.x,oldZ=pos.z
  const steps=Math.ceil(Math.hypot(dx,dz)/.13)
  for(let i=0;i<steps;i++){
   const x=pos.x+dx/steps,z=pos.z+dz/steps
   if(free(x,pos.z))pos.x=x
   if(free(pos.x,z))pos.z=z
  }
  if(Math.hypot(pos.x-oldX,pos.z-oldZ)>.001)audio.step(walk,
   room.inside(pos.x,pos.z)?'hall':paved(pos.x,pos.z)?wetPatch(pos.x,pos.z)?'water':'stone':stage===3?'track':'grass')
  pos.y=1.65+floor(pos.x,pos.z)
  bob=(f||side)&&!gyro.on ? .009*Math.sin(time*13) : 0
  const targetFov=focus?49:72
  const fov=gyro.on&&Math.abs(camera.fov-targetFov)>.05?T.MathUtils.damp(camera.fov,targetFov,14,dt):targetFov
  if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
  point(yaw,pitch)
 }
 function updateHUD(){
  scope(time,pos,yaw,enemies,portals)
  let objective=['穿过南大门','沿梧桐道前进','夺回钟芯','夺回钟芯','沿中轴登台','摧毁黑钟'][stage]
  let target=new V(0,0,stage===4?-12:0)
  if(portals.length){
   const portalTarget=portals.reduce((a,b)=>dist(a.mesh.position,pos)<dist(b.mesh.position,pos)?a:b)
   target=portalTarget.mesh.position
   objective='进入金环 → '+places[portalTarget.to]
   for(const item of portals)item.mesh.rotation.y=Math.atan2(pos.x-item.mesh.position.x,pos.z-item.mesh.position.z)
  }else if(enemies.length&&(stage!==0||wave)){
   const nearest=enemies.reduce((a,b)=>dist(a.p,pos)<dist(b.p,pos)?a:b)
   target=nearest.p
   const ship=enemies.find(e=>e.kind===4)
   objective=ship?'摧毁黑钟 '+wave+'/3 · '+Math.ceil(100*ship.hp/ship.max)+'%':
    (stage===0?'':stage===5?'护航机 · ':'第 '+wave+'/2 波 · ')+'清除剩余 '+enemies.length+' 台'
  }else if(stage===4){
   target.set(-1,0,21)
   objective='从正门进入大礼堂'
  }else if(stage===0)target.z=280
  else if(stage===1)target.z=wave?204:239
  if(portals.length&&stage!==1)objective=Math.ceil(waiting)+' 秒后自动前往'+places[portals[0].to]
  if(stage===2&&pos.x<108&&!portals.length){
   objective='向东返回内院'+(enemies.length?' · 剩余 '+enemies.length:'')
   target=new V(116,0,175)
  }
  const inside=room.inside(pos.x,pos.z)
  const plaza=Math.abs(pos.x+1)<20&&pos.z>=20&&pos.z<58
  const onAxis=Math.abs(pos.x)<11&&pos.z>=58&&pos.z<280
  let area=places[stage]
  if(stage===2&&pos.x<108)area='前工院西路'
  if(onAxis&&stage!==5)area='梧桐道'
  if(plaza)area='礼堂广场'
  if(inside&&!(portals.length&&stage!==1)){
   area='大礼堂'
   if(done===3&&stage!==5&&!portals.length){
    objective='登台迎战黑钟';target=new V(-1,0,-12)
   }else{
    objective=stage===5?'出门迎战黑钟':'钟芯 '+((done&1)+(done>>1))+'/2 · 出门继续任务'
    target=new V(-1,0,24)
   }
  }
  if(finale.falling&&!enemies.length)objective='黑钟已摧毁'
  const range=Math.ceil(dist(target,pos))
  if(!finale.falling&&!(portals.length&&stage!==1)&&!(stage===5&&!enemies.length))objective+=' · '+range+' m'
  $('area').textContent=area
  $('order').textContent=objective
  const angle=wrap(Math.atan2(target.x-pos.x,pos.z-target.z)+yaw)
  $('bearing').hidden=Math.abs(angle)<.12||dist(target,pos)<1
  $('bearing').style.transform='translate(-50%,-50%) rotate('+angle+'rad) translateY(-61px)'
  $('bearing').style.color=!inside&&enemies.length?'#ff5478':'#ffcb72'
  $('bearing').style.fontSize=enemies.length&&range<7&&Math.abs(angle)>1.6?'24px':''
  $('life').textContent='✚ '+Math.max(0,Math.ceil(hp))+'　◇ '+Math.ceil(shield)
  $('life').style.setProperty('--health',Math.max(0,hp)+'%')
  $('life').style.setProperty('--shield',2*shield+'%')
  $('life').classList.toggle('danger',hp<=30)
  $('slot').textContent='0'+(gun+1)
  $('ammo').classList.toggle('low',!reload&&ammo[gun]<=Math.ceil(limits[gun]*.2))
  $('supply').textContent=names[gun]+'　'+(reload?'装填中':Math.ceil(ammo[gun])+' / '+limits[gun])
  $('cross').textContent=hit>0?'✕':''
  $('cross').classList.toggle('hit',hit>0)
  $('cross').style.setProperty('--spread',gyro.on?'1':String(1+kick*.36))
  $('cross').style.color=hit>0?'#ffca79':'white'
  $('hud').style.boxShadow=time-hurt<.32?(gyro.on?'inset 0 0 30px #ff28591b':'inset 0 0 60px #ff285988'):'none'
 }
 let nextDrop=0,dropIndex=0
 function tick(dt){
  if(state==='home'){
   const {width:w,height:h}=canvas
   camera.setViewOffset(w,h,w>h?-w*.155:0,w>h?0:h*.13,w,h)
  }else if(!active())return false
  if(!$('wheel').hidden)dt*=.2
  time+=dt
  const indoors=room.inside(pos.x,pos.z)
  breeze(dt,camera,opts.steady,indoors)
  backdrop(dt,camera,opts.steady,indoors,scout)
  if(!opts.steady&&!indoors&&active()&&time>=nextDrop){
   nextDrop=time+(touch?.28:.16)
   const angle=++dropIndex*2.39996,r=2+dropIndex%9
   const x=pos.x+r*Math.sin(angle),z=pos.z+r*Math.cos(angle)
   if(paved(x,z)&&wetPatch(x,z))trace.ripple(new V(x,floor(x,z)+.031,z))
  }
  if(bell.visible)hoverShip(bell,time)
  sparks.position.copy(pos);sparks.rotation.y=time*.027
  if(!opts.steady){
   for(let i=1;i<dust.length;i+=3)dust[i]=dust[i]>8?-8:dust[i]+dt*.72
   motes.attributes.position.needsUpdate=true
  }
  if(!active())return true
  elapsed+=dt;cool-=dt;kick=Math.max(0,kick-dt*(gun===0?12:7));hit-=dt
  if(dispatchTime>0&&(dispatchTime-=dt)<=0)$('dispatch').hidden=true
  if((notice-=dt)<=0)$('radio').textContent=''
  if(time-hurt>4)shield=Math.min(50,shield+dt*12)
  if(reload&&(reload=Math.max(0,reload-dt))===0)ammo[0]=60
  const arrival=stage===5&&enemies.find(e=>e.kind===4&&!e.online)
  $('hud').classList.toggle('cinematic',!!arrival||stage===5&&!enemies.length)
  if(arrival){
   const t=arrival.age
   canvas.style.filter=opts.steady?'':'brightness('+(.12+.88*T.MathUtils.smoothstep(t,.55,5.8))+')'
   if(!gyro.on){
    camera.fov=72-13*Math.sin(Math.PI*Math.min(1,t/6))**2
    camera.updateProjectionMatrix()
   }
   yaw=0;pitch=gyro.on ? .36 : Math.atan2(arrival.p.y-pos.y,pos.z-arrival.p.z)
   point(yaw,pitch);queued=false
  }else if(stage===5&&!enemies.length){
   queued=false
   if(finale.falling&&!gyro.on){
    const settle=T.MathUtils.smoothstep(finale.fallTime,1.1,4.6)
    pitch=T.MathUtils.damp(pitch,Math.atan2(6-6*settle,Math.max(8,Math.hypot(pos.x+1,pos.z-47))),3,dt)
    yaw+=wrap(Math.atan2(-1-pos.x,pos.z-47)*-1-yaw)*(1-Math.exp(-dt*3))
    camera.fov=T.MathUtils.damp(camera.fov,76+6*settle,3,dt)
    camera.updateProjectionMatrix()
   }
   point(yaw,pitch)
  }else move(dt)
  updateWorld(dt)
  if(arrival){
   if(arrival.online)canvas.style.filter=''
   updateHUD();$('order').textContent=arrival.online?'摧毁黑钟':'黑钟正在降临'
   return true
  }
  const nearby=enemies.reduce((n,e)=>n+Number(dist(e.p,pos)<52),0)
  const engaged=wave&&(enemies.length||waiting>0)&&!portals.length
  audio.scene(engaged?Math.max(1,nearby):0,stage===5?wave:0,room.inside(pos.x,pos.z))
  if(!active())return true
  const firing=held||down(...fireKeys)
  if(cool<=0&&!reload&&!(stage===5&&!enemies.length)){
   if(queued||firing&&gun!==1)shoot()
   queued=false
  }
  advance(dt);updateHUD()
  return true
 }
 return {tick,start:()=>start(0,0,0,0),unlockAudio(){if(state==='play')audio.play()},dispose(){stopWeChatAudio();ac.abort();audio.dispose();document.exitPointerLock?.();scraps.clear?.();closeWheel(false)},draw:()=>{if(active()&&!(stage===5&&(!enemies.length||enemies.some(e=>e.kind===4&&!e.online))))drawGun(gun,opts.steady?0:kick,bob,opts.steady?0:reload,time,opts.steady,gyro.motion)}}
}
