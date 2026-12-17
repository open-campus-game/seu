import * as T from '../../vendor/three.module.min.js'
import {GLTFLoader} from '../../vendor/GLTFLoader.js'
import {mergeGeometries} from '../../vendor/BufferGeometryUtils.js'
import {belt,loop as beltLoop} from './belt.js'
import {soundscape} from './sound.js'
import {marchEffects} from './effects.js'
import {takeIntroAudio} from './intro-audio.js'
import {level} from '../../utils/quality.js'
import {buildCampusWorld} from '../../campus-common/world.js'

const template=`<div class="armor"><canvas></canvas><div class="top"><div class="objective">四牌楼：失控的装甲<small class="status">正在准备车辆…</small></div><div class="actions"><button class="sound-unlock" hidden>开启声音</button><button class="music-toggle" aria-pressed="true">音乐：开</button><button class="exit">返回首页</button></div></div><div class="cross" hidden><span></span></div><div class="targets" aria-hidden="true"></div><div class="subtitle" hidden></div><div class="info" hidden>装甲 <b class="hp">100</b>　 /　 炮弹 <b class="reload">就绪</b><br><small>WASD 驾驶 · Q/E 或拖动瞄准 · 空格开火</small></div><div class="mobile" hidden><div class="stick" aria-label="驾驶摇杆"><i></i></div><div class="aim"><button data-key="KeyQ">炮塔 ←</button><button data-key="Space">开火</button><button data-key="KeyE">炮塔 →</button></div></div><div class="overlay" hidden><div class="panel"><h1>四牌楼：失控的装甲</h1><p class="message">正在集结车辆…</p><button class="primary start" hidden disabled>继续</button><button class="back">返回首页</button></div></div></div>`
const BASE='./games/campus-armor/'
const SPAWN={x:0,z:110,yaw:0}
export function mount({container,navigate}){
 container.innerHTML=template
 const q=s=>container.querySelector(s),root=q('.armor'),canvas=q('canvas'),overlay=q('.overlay'),message=q('.message'),start=q('.start')
 const style=document.createElement('link');style.rel='stylesheet';style.href=BASE+'styles.css';document.head.append(style)
 const renderer=new T.WebGLRenderer({canvas,antialias:!matchMedia('(pointer:coarse)').matches})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.4));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(44,1,.2,1200)
 const world=buildCampusWorld({scene,camera,renderer,canvas,preset:level(undefined,matchMedia('(pointer:coarse)').matches?'low':'medium'),battle:false,onDirty:()=>{renderer.shadowMap.needsUpdate=true}})
 renderer.shadowMap.autoUpdate=true
 world.ambient.intensity=1.87;world.ambient.color.setHex(0xdceaff);world.ambient.groundColor.setHex(0x988271);world.sun.color.setHex(0xffda9a);world.sun.intensity=3.0;world.sun.target.position.set(SPAWN.x,0,SPAWN.z);world.sun.position.set(SPAWN.x-79,61,SPAWN.z-51)
 scene.fog.color.setHex(0x9cabad);scene.fog.density=.0037
 const controller=new AbortController(),signal=controller.signal,keys=new Set(),ray=new T.Raycaster(),clock=new T.Clock(),v=new T.Vector3()
 const preparedIntro=takeIntroAudio()
 let music=null,introMusic=null,playbackAttempt=0,soundUnlocked=false,musicEnabled=true,radio=null,alive=true,frame=0,state='loading',intro=0,yaw=SPAWN.yaw,turret=0,speed=0,kick=0,fxClock=0,viewDrag=null,hp=100,cooldown=0,kills=0,shotTime=0,player,enemyModels=[],audio=null,mix=null
 const enemies=[{x:0,z:55,hp:2},{x:28,z:65,hp:2}]
 const warFX=marchEffects(scene,matchMedia('(pointer:coarse)').matches),introVehicles=[]
 const effects=[],tempMaterials=[],vehicleAssets=[],analog={x:0,y:0}
 const barrier=new T.Group();barrier.position.set(22,0,95);scene.add(barrier)
 const rubble=[];for(let i=0;i<3;i++){const piece=new T.Mesh(new T.BoxGeometry(2.2,2.2,.45),new T.MeshStandardMaterial({color:0x897d68,roughness:1}));piece.position.set((i-1)*2.2,1.1,0);piece.userData.breakable=true;barrier.add(piece);rubble.push(piece)}
 function resize(){const w=root.clientWidth,h=root.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
 addEventListener('resize',resize,{signal});style.addEventListener('load',resize,{signal});const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(root);resize()
 function center(){keys.clear();analog.x=analog.y=0;q('.stick i').style.transform=''}
 addEventListener('blur',center,{signal})
 q('.exit').onclick=q('.back').onclick=()=>navigate('#/')
 function key(e,down){if(e.repeat)return;if(down&&(!soundUnlocked||!audio||audio.state!=='running')){soundReady();if(state==='intro')playIntroMusic();else if(state==='play')playMusic(.30)}if(['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)){e.preventDefault();down?keys.add(e.code):keys.delete(e.code);if(down&&e.code==='Space'&&state==='play')fire()}if(down&&e.code==='Escape'){if(state==='intro')begin();else if(state==='play')pause()}}
 addEventListener('keydown',e=>key(e,true),{signal});addEventListener('keyup',e=>key(e,false),{signal})
 root.querySelectorAll('[data-key]').forEach(b=>{const code=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(code);soundReady();if(code==='Space'&&state==='play')fire()},{signal});for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,()=>keys.delete(code),{signal})})
 canvas.addEventListener('pointerdown',e=>{if(state!=='play'||e.button!==0)return;viewDrag={id:e.pointerId,x:e.clientX};canvas.setPointerCapture(e.pointerId)},{signal})
 canvas.addEventListener('pointermove',e=>{if(viewDrag?.id!==e.pointerId)return;turret-=(e.clientX-viewDrag.x)*.005;viewDrag.x=e.clientX},{signal})
 for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{if(viewDrag?.id===e.pointerId)viewDrag=null},{signal})
 const stick=q('.stick')
 function steer(e){const r=stick.getBoundingClientRect(),radius=r.width*.34,x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,d=Math.hypot(x,y),scale=Math.min(1,radius/Math.max(1,d));analog.x=x*scale/radius;analog.y=-y*scale/radius;stick.firstElementChild.style.transform=`translate(${x*scale}px,${y*scale}px)`}
 stick.addEventListener('pointerdown',e=>{stick.setPointerCapture(e.pointerId);steer(e);soundReady()},{signal})
 stick.addEventListener('pointermove',e=>{if(stick.hasPointerCapture(e.pointerId))steer(e)},{signal})
 for(const type of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(type,()=>{analog.x=analog.y=0;stick.firstElementChild.style.transform=''}, {signal})
 function soundReady(){soundUnlocked=true;q('.sound-unlock').hidden=true;if(!audio){try{audio=new AudioContext();mix=soundscape(audio)}catch{}}audio?.resume().catch(()=>{});if(state==='play'&&musicEnabled&&music?.paused)playMusic(.30)}
 try{musicEnabled=localStorage.getItem('oc.seu.armor.music')!=='off'}catch{}
 function refreshMusicButton(){const button=q('.music-toggle');button.textContent='音乐：'+(musicEnabled?'开':'关');button.setAttribute('aria-pressed',String(musicEnabled))}
 function playIntroMusic(){
  if(!musicEnabled||!alive||document.hidden||state!=='intro')return
  if(!introMusic){introMusic=new Audio(BASE+'assets/audio/intro.mp3');introMusic.preload='auto'}
  const track=introMusic,attempt=++playbackAttempt
  track.currentTime=Math.min(intro,15.5);track.volume=.43
  track.play().then(()=>{
   if(!alive||state!=='intro'||!musicEnabled){track.pause();return}
   if(attempt!==playbackAttempt)return
   soundUnlocked=true;q('.sound-unlock').hidden=true
   if(intro<12&&!radio){radio=new Audio(BASE+'assets/audio/briefing.mp3');radio.volume=.8;radio.play().catch(()=>{})}
  }).catch(()=>{if(alive&&state==='intro'&&musicEnabled&&attempt===playbackAttempt)q('.sound-unlock').hidden=false})
 }
 function playMusic(volume){
  if(!musicEnabled||!alive||document.hidden)return
  if(!music){music=new Audio(BASE+'assets/audio/battle.mp3');music.loop=true;music.preload='auto'}
  const track=music,attempt=++playbackAttempt;track.volume=volume
  track.play().then(()=>{if(!alive||state!=='play'||!musicEnabled){track.pause();return}if(attempt!==playbackAttempt)return;soundUnlocked=true;q('.sound-unlock').hidden=true})
   .catch(()=>{if(alive&&state==='play'&&musicEnabled&&attempt===playbackAttempt)q('.sound-unlock').hidden=false})
 }

 function stopMusic(rewind=false){playbackAttempt++;if(introMusic){introMusic.pause();if(rewind)introMusic.currentTime=0}if(music){music.pause();if(rewind)music.currentTime=0}}
 q('.sound-unlock').onclick=()=>{soundReady();if(state==='intro')playIntroMusic();else if(state==='play')playMusic(.30)}
 q('.music-toggle').onclick=()=>{musicEnabled=!musicEnabled;try{localStorage.setItem('oc.seu.armor.music',musicEnabled?'on':'off')}catch{}refreshMusicButton();if(!musicEnabled)stopMusic();else if(state==='intro')playIntroMusic();else if(state==='play')playMusic(.30)}
 refreshMusicButton()
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopMusic();else if(state==='intro')playIntroMusic();else if(state==='play')playMusic(.30)},{signal})
 function blast(){mix?.blast('shot',0,0)}
 function status(s){q('.status').textContent=s}
 function playUI(){overlay.hidden=true;q('.cross').hidden=false;q('.info').hidden=false;q('.mobile').hidden=false;q('.subtitle').hidden=true}
 function begin(){radio?.pause();introMusic?.pause();root.classList.remove('cinematic');introVehicles.forEach(v=>{v.visible=false;scene.remove(v)});if(soundUnlocked||navigator.userActivation?.isActive)soundReady();if(!soundUnlocked)q('.sound-unlock').hidden=false;state='play';playMusic(.30);q('.exit').textContent='返回首页';q('.exit').onclick=()=>navigate('#/');keys.clear();if(player){const d=new T.Vector3(-Math.sin(yaw+turret),0,-Math.cos(yaw+turret));camera.position.copy(player.position).addScaledVector(d,-11).add(new T.Vector3(0,5.0,0));camera.lookAt(player.position.x,2,player.position.z)}playUI();status('目标：击毁失控坦克　'+kills+' / 2')}
 function pause(){start.hidden=false;stopMusic();mix?.idle();audio?.suspend().catch(()=>{});state='pause';keys.clear();overlay.hidden=false;message.textContent='行动暂停。';start.textContent='继续行动';start.onclick=begin}
 function startIntro(){introVehicles.forEach(v=>v.visible=true);state='intro';intro=0;overlay.hidden=true;
  q('.subtitle').hidden=false;root.classList.add('cinematic');status('开场运镜 · 按 Esc 跳过');q('.sound-unlock').hidden=true;
  if(preparedIntro)preparedIntro.ready.then(ok=>{if(!alive||state!=='intro'||!musicEnabled)return;if(ok)introMusic=preparedIntro.track;playIntroMusic()});
  else playIntroMusic();
 q('.exit').textContent='跳过运镜';q('.exit').onclick=begin}

 function beginClean(){radio?.pause();q('.exit').textContent='返回首页';q('.exit').onclick=()=>navigate('#/');begin()}
 function showEnd(won){start.hidden=false;stopMusic(true);mix?.idle();state='end';center();q('.cross').hidden=true;q('.mobile').hidden=true;overlay.hidden=false;message.textContent=won?'两辆失控坦克已被击毁。维修台已切断测试系统，第一阶段任务完成。':'车辆受损，行动中止。可以重新开始本阶段。';q('.panel h1').textContent=won?'任务完成':'行动中止';start.textContent='重新行动';start.onclick=reset}
 function reset(){rubble.forEach(piece=>piece.visible=true);hp=100;kills=0;cooldown=0;yaw=SPAWN.yaw;turret=0;speed=0;player.position.set(SPAWN.x,0,SPAWN.z);player.rotation.y=yaw;enemies.forEach((e,i)=>{e.hp=2;e.cool=4+i*2;enemyModels[i].visible=true;enemyModels[i].traverse(o=>{if(o.isMesh&&o.userData.original){o.material=o.userData.original}})});effects.splice(0).forEach(x=>{scene.remove(x.obj);x.obj.geometry.dispose();x.obj.material.dispose()});q('.hp').textContent=hp;beginClean()}
 function freeVehicle(x,z,a){for(const d of [-2,0,2])for(const side of [-1.4,1.4]){const px=x-Math.sin(a)*d+Math.cos(a)*side,pz=z-Math.cos(a)*d-Math.sin(a)*side;if(!world.free(px,pz))return false}return true}
 function smoke(p,color=0xe2b47d){const mat=new T.MeshBasicMaterial({color,transparent:true,opacity:.8});const obj=new T.Mesh(new T.SphereGeometry(.45,8,6),mat);obj.position.copy(p);scene.add(obj);effects.push({obj,life:.7,type:'flash'});tempMaterials.push(mat)}
 function mark(p,normal){const mat=new T.MeshBasicMaterial({color:0x242622,transparent:true,opacity:.83,depthWrite:false,side:T.DoubleSide});const obj=new T.Mesh(new T.CircleGeometry(.8,12),mat);obj.position.copy(p).addScaledVector(normal,.05);obj.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),normal);scene.add(obj);effects.push({obj,life:35,type:'mark'});tempMaterials.push(mat);smoke(p,0xcbb8a0)}
 function fire(){if(cooldown>0)return;cooldown=2;kick=1;blast();const dir=new T.Vector3(-Math.sin(yaw+turret),0,-Math.cos(yaw+turret));const origin=player.position.clone().add(new T.Vector3(0,2.1,0)).addScaledVector(dir,3);warFX.emit(origin.x,origin.y,-origin.z,yaw+turret,fxClock,false);ray.set(origin,dir);ray.far=130;scene.updateMatrixWorld(true);const objects=[...enemyModels.filter(x=>x.visible),...scene.children.filter(x=>x!==player&&!enemyModels.includes(x)&&x!==world.sky&&!effects.some(e=>e.obj===x))];const hits=ray.intersectObjects(objects,true).filter(h=>h.object.isMesh&&h.object.visible&&!h.object.material?.transparent);const hit=hits[0];if(!hit)return;const shotGeo=new T.CylinderGeometry(.045,.045,origin.distanceTo(hit.point),6),shotMat=new T.MeshBasicMaterial({color:0xffcf78,transparent:true});const tracer=new T.Mesh(shotGeo,shotMat);tracer.position.copy(origin).add(hit.point).multiplyScalar(.5);tracer.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),hit.point.clone().sub(origin).normalize());scene.add(tracer);effects.push({obj:tracer,life:.14,type:'tracer'});const ix=enemyModels.findIndex(m=>{let n=hit.object;while(n){if(n===m)return true;n=n.parent}return false});if(ix>=0&&enemies[ix].hp>0){const e=enemies[ix];e.hp--;warFX.emit(hit.point.x,hit.point.y,-hit.point.z,yaw+turret,fxClock,!e.hp);mix?.blast(e.hp?'impact':'burst',player.position.distanceTo(hit.point),0);if(!e.hp){kills++;enemyModels[ix].traverse(o=>{if(o.isMesh){o.userData.original=o.material;o.material=new T.MeshStandardMaterial({color:0x282a27,roughness:1});tempMaterials.push(o.material)}});status('目标：击毁失控坦克　'+kills+' / 2');if(kills===2)setTimeout(()=>{if(alive&&state==='play')showEnd(true)},500)}}else if(hit.object.userData.breakable){hit.object.visible=false;smoke(hit.point,0xc5b39a)}else if(hit.face){const normal=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);mark(hit.point,normal)}}
 function finishVehicle(material){
  if(!material||material.userData.armorFinish)return
  material.userData.armorFinish=true
  const paint=/Moss|Feldgrau|Edges/.test(material.name)
  material.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 armorCoord;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\narmorCoord=position;')
   shader.fragmentShader=`varying vec3 armorCoord;
    float grain(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float noise2d(vec2 p){vec2 k=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(grain(k),grain(k+vec2(1,0)),f.x),mix(grain(k+vec2(0,1)),grain(k+vec2(1)),f.x),f.y);}
   `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 p=armorCoord.xz+armorCoord.y*vec2(.47,.72);
    float worn=noise2d(p*3.)*.35+noise2d(p*15.)*.4+noise2d(p*63.)*.25;
    diffuseColor.rgb*=.64+.72*worn;
    float dirt=1.-smoothstep(.15,1.45,armorCoord.y+worn*.6);
    if(diffuseColor.g>.035&&diffuseColor.g<.32&&diffuseColor.r<.38)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.103,.064,.03)*(.6+worn),dirt*smoothstep(.39,.73,worn)*.64);
    ${paint?`float streak=noise2d(vec2((armorCoord.x+armorCoord.z)*67.,armorCoord.y*2.3));diffuseColor.rgb*=1.-.27*smoothstep(.68,.87,streak);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.38,.314,.19),smoothstep(.73,.83,worn)*.7);`:''}`)
  }
  material.customProgramCacheKey=()=>paint?'armor-painted-finish':'armor-steel-finish'
 }
 function simpleModel(gltf,animated=false){const source=gltf.scene,group=new T.Group(),crown=source.getObjectByName('Crown'),animatedParts=new Set();if(animated){const root=source.getObjectByName('bison'),links=[];for(const o of root.children){const m=/^(Port|Starboard)_(\d+)/.exec(o.name);if(!m)continue;links.push({o,side:m[1]==='Port'?-1:1,offset:+m[2]*beltLoop/72});o.traverse(part=>animatedParts.add(part))}if(links.length){const batches=links[0].o.children.filter(o=>o.isMesh).map(o=>{const batch=new T.InstancedMesh(o.geometry,o.material,links.length);batch.frustumCulled=false;group.add(batch);return batch});group.userData.belt={links,batches,travel:{'-1':0,'1':0}}}}source.updateMatrixWorld(true);const top=new Set();crown?.traverse(o=>top.add(o));for(const isTop of [false,true]){const pivot=isTop?new T.Group():group;if(isTop){pivot.name='turret';pivot.position.copy(crown?.getWorldPosition(new T.Vector3())||new T.Vector3());group.add(pivot)}const bins=new Map();source.traverse(o=>{if(!o.isMesh||animatedParts.has(o)||top.has(o)!==isTop)return;const mat=o.material;if(Array.isArray(mat))return;const g=o.geometry.clone().applyMatrix4(o.matrixWorld);if(isTop)g.translate(-pivot.position.x,-pivot.position.y,-pivot.position.z);if(!bins.has(mat))bins.set(mat,[]);bins.get(mat).push(g)});for(const [mat,geos] of bins){const merged=mergeGeometries(geos);geos.forEach(g=>g.dispose());if(merged){const mesh=new T.Mesh(merged,mat);mesh.castShadow=false;pivot.add(mesh)}}}vehicleAssets.push(source,group);return group}
 Promise.all(['bison','wolf'].map(n=>new GLTFLoader().loadAsync(BASE+'assets/models/'+n+'.glb'))).then(models=>{if(!alive)return;models.forEach(model=>model.scene.traverse(o=>{if(o.isMesh)finishVehicle(o.material)}));player=simpleModel(models[0],true);scene.add(player);player.position.set(SPAWN.x,0,SPAWN.z);player.rotation.y=yaw;for(const e of enemies){const m=simpleModel(models[1]);m.position.set(e.x,0,e.z);m.rotation.y=Math.PI/2;scene.add(m);enemyModels.push(m)}for(const [x,z,a] of [[0,210,0],[0,170,0],[0,125,0],[15,72,0],[70,72,-1.57],[98,105,0]]){const m=enemyModels[0].clone();m.position.set(x,0,z);m.rotation.y=a;m.visible=false;scene.add(m);introVehicles.push(m)}start.disabled=false;startIntro();}).catch(err=>{console.error(err);overlay.hidden=false;message.textContent='车辆模型加载失败，请返回首页重试。';status('加载失败')})
 function loop(){frame=requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05);if(state==='intro'||state==='play')fxClock+=dt;if(state==='intro'){
  intro=introMusic&&!introMusic.paused&&introMusic.currentTime>0?Math.max(intro,introMusic.currentTime):intro+dt;introVehicles.forEach((m,i)=>{m.position.x+=i===4?dt*2.5:0;m.position.z-=i===4?0:dt*(2+i*.12)})
  const shot=Math.min(3,Math.floor(intro/4)),t=Math.min(1,(intro-shot*4)/4)
  if(shot===0){camera.position.set(126-36*t,66-6*t,140-20*t);camera.lookAt(-1,12,0)}
  else if(shot===1){camera.position.set(10-10*t,50-17*t,58+48*t);camera.lookAt(0,2,165)}
  else if(shot===2){const tank=introVehicles[1];camera.position.set(tank.position.x+3.6-1.2*t,4.9, tank.position.z+14-2*t);camera.lookAt(tank.position.x,1.8,tank.position.z)}
  else {introVehicles.forEach(vehicle=>vehicle.visible=false);camera.position.set(4-3*t,12-4*t,134-10*t);camera.lookAt(player.position.x,2,player.position.z)}
  const captions=['四牌楼校区，装甲测试日。','病毒入侵，无人坦克失去控制。','失控车辆，正在驶向大礼堂。','四牌楼：失控的装甲']
  const el=q('.subtitle'),local=intro-shot*4;el.textContent=captions[shot];el.style.opacity=String(Math.max(0,Math.min(1,local/.4,(4-local)/.4)))
  if(intro>=16)beginClean()
 }
 if(state==='play'&&player){const axis=(...codes)=>codes.some(k=>keys.has(k));const targetSpeed=T.MathUtils.clamp(Number(axis('KeyW','ArrowUp'))-Number(axis('KeyS','ArrowDown'))+analog.y,-1,1)*7;speed=T.MathUtils.damp(speed,targetSpeed,targetSpeed?1.6:5,dt);mix?.drive(speed,false,Number(axis('KeyA','KeyD')));const turn=T.MathUtils.clamp(Number(axis('KeyA','ArrowLeft'))-Number(axis('KeyD','ArrowRight'))-analog.x,-1,1)*dt*.85;yaw+=turn;turret+=(Number(axis('KeyQ'))-Number(axis('KeyE')))*dt*1.1;const dx=-Math.sin(yaw)*speed*dt,dz=-Math.cos(yaw)*speed*dt;if(freeVehicle(player.position.x+dx,player.position.z,yaw))player.position.x+=dx;if(freeVehicle(player.position.x,player.position.z+dz,yaw))player.position.z+=dz;player.rotation.y=yaw;player.getObjectByName('turret').rotation.y=turret;const track=player.userData.belt;if(track){for(const side of [-1,1])track.travel[side]+=speed*dt+side*1.43*turn;track.links.forEach(({o,side,offset},i)=>{belt(o,offset-track.travel[side]);o.updateMatrix();for(const batch of track.batches)batch.setMatrixAt(i,o.matrix)});for(const batch of track.batches)batch.instanceMatrix.needsUpdate=true}cooldown=Math.max(0,cooldown-dt);q('.reload').textContent=cooldown?cooldown.toFixed(1)+' 秒':'就绪';if(keys.has('Space'))fire();const dir=new T.Vector3(-Math.sin(yaw+turret),0,-Math.cos(yaw+turret));kick*=Math.exp(-dt*6);let distance=11;for(let d=2;d<distance;d+=.6){if(!world.free(player.position.x-dir.x*d,player.position.z-dir.z*d)){distance=Math.max(3,d-.7);break}}v.copy(player.position).addScaledVector(dir,-distance-kick*.5).add(new T.Vector3(0,2.4+distance*.32,0));camera.position.lerp(v,1-Math.exp(-dt*5));camera.lookAt(player.position.x,2,player.position.z);world.sun.target.position.set(player.position.x,0,player.position.z);world.sun.position.copy(world.sun.target.position).add(new T.Vector3(-79,61,-51));camera.updateMatrixWorld();const aim=player.position.clone().add(new T.Vector3(0,2.1,0)).addScaledVector(dir,90).project(camera);const cross=q('.cross');cross.style.left=(aim.x*.5+.5)*100+'%';cross.style.top=(-aim.y*.5+.5)*100+'%';const targets=q('.targets');targets.innerHTML='';enemies.forEach((e,i)=>{if(!e.hp)return;const pos=enemyModels[i].position.clone().add(new T.Vector3(0,4.6,0)).project(camera);if(pos.z>=1||Math.abs(pos.x)>1||Math.abs(pos.y)>1)return;const marker=document.createElement('span');marker.className='target';marker.textContent='▾ 失控坦克';marker.style.left=(pos.x*.5+.5)*100+'%';marker.style.top=(-pos.y*.5+.5)*100+'%';targets.append(marker)});enemies.forEach((e,i)=>{if(!e.hp)return;const m=enemyModels[i];const dx=player.position.x-e.x,dz=player.position.z-e.z,dist=Math.hypot(dx,dz);m.rotation.y=Math.atan2(-dx,-dz);e.cool=(e.cool??5)-dt;if(dist<65&&e.cool<=0){e.cool=5;warFX.emit(e.x,2,-e.z,m.rotation.y,fxClock,false);mix?.blast('shot',dist,0);const direction=new T.Vector3(dx,0,dz).normalize();ray.set(new T.Vector3(e.x,2,e.z),direction);ray.far=dist;const wall=ray.intersectObjects(scene.children.filter(o=>o!==player&&!enemyModels.includes(o)&&o!==world.sky&&!effects.some(x=>x.obj===o)),true).find(h=>h.object.isMesh&&!h.object.material?.transparent);if(!wall){hp=Math.max(0,hp-15);warFX.emit(player.position.x,2,-player.position.z,m.rotation.y,fxClock,false);mix?.blast('impact',0,0);q('.hp').textContent=hp;smoke(player.position.clone().add(new T.Vector3(0,2,0)));if(!hp)showEnd(false)}}})}
 for(let i=effects.length-1;i>=0;i--){const e=effects[i];e.life-=dt;if(e.type==='tracer')e.obj.material.opacity=Math.max(0,e.life/.14);if(e.type==='flash'){e.obj.scale.addScalar(dt*3);e.obj.material.opacity=Math.max(0,e.life)}if(e.life<=0){scene.remove(e.obj);e.obj.geometry.dispose();e.obj.material.dispose();effects.splice(i,1)}}warFX.update(fxClock,0,camera);renderer.render(scene,camera)}
 loop()
 return {unmount(){alive=false;cancelAnimationFrame(frame);controller.abort();resizeObserver.disconnect();radio?.pause();stopMusic(true);warFX.dispose();for(const track of [music,introMusic])if(track){track.removeAttribute('src');track.load()}audio?.close();style.remove();scene.traverse(o=>{o.geometry?.dispose();const mats=Array.isArray(o.material)?o.material:[o.material];for(const m of mats){if(!m)continue;for(const value of Object.values(m))if(value?.isTexture)value.dispose();m.dispose()}});renderer.dispose();renderer.forceContextLoss?.();container.innerHTML=''}}
}
