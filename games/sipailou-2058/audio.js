import {takeAudio} from '../../utils/game-audio.js'
// Five noise transients share the mix bus. Each has a different dry attack,
// low body, short mechanical double click and diffuse outdoor reflection.
function makeBurst(ctx,seed){
 const rate=ctx.sampleRate
 const clip=ctx.createBuffer(1,Math.ceil(rate*.205),rate)
 const out=clip.getChannelData(0)
 const random=()=>((seed=seed*16807%2147483647)/1073741824)-1
 const click=.031+random()*.003
 let low=0,mid=0,air=0,previous=0
 const pole=f=>1-Math.exp(-2*Math.PI*f/rate)
 const bass=pole(235),body=pole(1140),high=pole(7200)
 for(let i=0;i<out.length;i++){
  const t=i/rate,r=random()
  low+=(r-low)*bass
  mid+=(r-mid)*body
  air+=(r-air)*high
  const crack=(air-mid)*1.14*Math.exp(-t*205)
  const thump=(low*4.4+(mid-low)*1.12)*Math.exp(-t*60)
  const clack=t<click?0:(air-previous)*(.72*Math.exp((click-t)*295)+
   (t>click+.012?.41*Math.exp((click+.012-t)*385):0))
  const tail=t<.054?0:mid*.24*Math.exp((.054-t)*21)
  previous=air
  out[i]=.71*Math.tanh((crack+thump+clack+tail)*1.48)*Math.min(1,t*5600,(.205-t)*100)
 }
 return clip
}
// All four loops share a downbeat. Keep them running in phase and fade individual buses.
export function sound(opts,walking=false,onBlocked=()=>{}){
 let ctx,master,fx,noise,lastStep=0,playing=false,combat=false,boss=false,inside=false
 let interior
 let speaker,announcement,ticket=0,downbeat=0
 let ending=false,reverb,foot=0

 let bursts=[],nextBurst=0
 const tracks={},levels={music:62,effects:78,ambience:48,broadcast:85}
 const gain=k=>(opts[k]??levels[k])/100
 function fade(bus,value,speed=.055){
  if(!bus)return
  bus.gain.cancelScheduledValues(ctx.currentTime)
  bus.gain.setTargetAtTime(value,ctx.currentTime,speed)
 }
 function mix(){
  if(!ctx)return
  onBlocked(playing&&!opts.mute&&ctx.state!=='running')
  fade(master,opts.mute||!playing?0:.86)
  fade(fx,gain('effects'))
  fade(speaker,gain('broadcast'))
  fade(reverb,inside?.38:.046,.22)
  const duck=announcement&&gain('broadcast')>0
  const music=ending?0:gain('music')*(duck ? .72 : 1)
  const engaged=combat>0||boss>0
  const march=walking?.52:inside?.58:.79
  fade(walking?tracks.campus:tracks.advance,engaged?0:music*march,engaged?.11:.45)
  if(interior)interior.frequency.setTargetAtTime(inside?1450:14500,ctx.currentTime,.23)
  fade(tracks.assault,engaged?music*Math.min(.82,.57+.064*combat):0,engaged?.095:.68)
  fade(tracks.siege,music*(boss?[0,.48,.6,.7][boss]:Math.max(0,combat-1)*.12),.28)
  fade(tracks.overdrive,music*(boss===3?.82:boss===2?.36:combat>=4?.18:0),.24)
  fade(tracks.rain,(ending?.06:inside?.17:1)*gain('ambience'),.36)
 }
 function bus(destination,value=1){
  const node=ctx.createGain();node.gain.value=value;node.connect(destination);return node
 }
 const warm=walking?{}:takeAudio('sipailou-2058')
 let disposed=false
 async function bytes(name){
  const url='./games/sipailou-2058/assets/audio/'+name+'.mp3'
  const cached=await warm.clips?.get(url)
  warm.clips?.delete(url)
  if(cached)return cached
  const response=await fetch(url)
  if(!response.ok)throw Error(response.status)
  return response.arrayBuffer()
 }
 function load(){
  const names=walking?['campus','rain']:['advance','rain','assault','siege','overdrive']
  downbeat=ctx.currentTime+.04
  for(const name of names)startStem(name).catch(e=>console.warn('音轨未载入',name,e))
 }
 async function startStem(name){
   const buffer=await ctx.decodeAudioData(await bytes(name))
   if(disposed)return
   const source=ctx.createBufferSource()
   tracks[name]=bus(master,0)
   source.buffer=buffer;source.loop=true;source.loopEnd=Math.min(buffer.duration,48)
   if(name==='advance'||name==='campus'){
    interior=ctx.createBiquadFilter()
    interior.type='lowpass';interior.frequency.value=inside?1450:14500
    source.connect(interior).connect(tracks[name])
   }else source.connect(tracks[name])
   // Join the same beat even when one stem downloads much later.
   const start=Math.max(downbeat,ctx.currentTime+.015)
   source.start(start,(start-downbeat)%source.loopEnd)
   mix()
 }
 function roomResponse(){
  const impulse=ctx.createBuffer(2,Math.floor(ctx.sampleRate*.94),ctx.sampleRate)
  let seed=2058
  for(let i=0;i<2;i++){
   const data=impulse.getChannelData(i)
   for(let j=0;j<data.length;j++){
    const t=j/ctx.sampleRate
    if(t>.026)data[j]=((seed=seed*16807%2147483647)/1073741824-1)*Math.exp(-t*5.8)
   }
   for(const t of [.039,.071,.112])data[Math.round((t+i*.002)*ctx.sampleRate)]=12
  }
  const hall=ctx.createConvolver()
  hall.buffer=impulse
  reverb=bus(master,0)
  fx.connect(hall).connect(reverb)
 }
 const heard=new Set(),clips=new Map()
 function silence(){
  ticket++
  if(announcement){
   announcement.onended=null;announcement.stop();announcement=null;mix()
  }
 }
 function clip(name){
  if(!clips.has(name)){
   const decoded=bytes('pa-'+name).then(data=>ctx.decodeAudioData(data)).catch(error=>{
    clips.delete(name)
    throw error
   })
   clips.set(name,decoded)
  }
  return clips.get(name)
 }
 async function broadcast(name){
  silence()
  if(!ctx||!playing||opts.mute||!gain('broadcast'))return
  const id=ticket
  try{
   const buffer=await clip(name)
   if(id!==ticket||!playing||opts.mute||!gain('broadcast'))return
   const src=ctx.createBufferSource()
   src.buffer=buffer;src.connect(speaker)
   const now=ctx.currentTime
   // Cue campus messages on eighth notes at 120 BPM.
   const at=walking&&downbeat?downbeat+Math.ceil((now+.065-downbeat)/.25)*.25:now+.075
   voice('noise',2150,.085,850,.16,0,at-now-.06,'broadcast')
   voice('sine',1220,.038,1070,.055,0,at-now-.05,'broadcast')
   src.onended=()=>{
    if(announcement!==src)return
    announcement=null;mix()
    if(gain('broadcast'))voice('noise',2700,.115,630,.14,0,0,'broadcast')
   }
   announcement=src;src.start(at);mix()
  }catch(error){console.warn('广播未载入',name,error)}
 }
 function campus(x,z){
  if(!walking||!playing||!ctx||opts.mute)return
  const hall=Math.hypot(x+1,z)<44
  const gate=Math.abs(x)<12&&z>260&&z<276
  // Stay on the window side of the electronics building, including the corner.
  const repair=x>121?Math.hypot(x-121,z+7.4)<8.5:x>115.8&&z>-9.5&&z< -5.1
  const key=repair?'repair':hall?'rehearsal':gate?'morning':
   Math.hypot(x-136,z-175)<22?'lost':Math.hypot(x+163,z+19)<46?'track':null
  if(!key||announcement)return
  if(heard.has(key))return
  heard.add(key)
  broadcast(key)
  if(!gain('ambience')||!gate&&!hall)return
  const notes=hall?[294,440,587]:[659,494,587,392]
  notes.forEach((f,i)=>{
   for(const [ratio,vol] of [[1,.115],[2.01,.038],[2.73,.016]])
    voice('sine',f*ratio,hall?3.4:1.65,f*ratio*.999,vol*.52,hall?-.26:.31,i*.5,'ambience')
  })
 }
 function announce(name){
  return broadcast(name)
 }
 function play(){
  if(!window.AudioContext||disposed)return
  if(playing){
   if(ctx.state!=='running')ctx.resume().catch(()=>{})
   return
  }
  if(!ctx){
   try{ctx=warm.ctx||new AudioContext()}catch(error){console.warn('音频设备暂时不可用',error);return}
   ctx.onstatechange=()=>{if(!disposed)onBlocked(playing&&!opts.mute&&ctx.state!=='running')}
   const limiter=ctx.createDynamicsCompressor()
   limiter.threshold.value=-12;limiter.ratio.value=6;limiter.attack.value=.004
   limiter.connect(ctx.destination)
   master=bus(limiter,0);fx=bus(master);speaker=bus(master)
   roomResponse()
   noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
   const samples=noise.getChannelData(0)
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
   if(!walking)bursts=Array.from({length:5},(_,i)=>makeBurst(ctx,1928+i*32893))
   load()
   if(!opts.mute&&gain('broadcast')){
    const calls=walking?['morning','lost','track','rehearsal','repair']:['gate','hall','echo','alert']
    for(const name of calls)clip(name).catch(()=>{}) // Retry on demand.
   }
  }
  playing=true;ctx.resume().catch(()=>{});mix()
 }
 function stop(){
  if(!playing)return
  playing=false;mix()
  setTimeout(()=>{if(!playing&&ctx)ctx.suspend().catch(()=>{})},300)
 }
 function scene(fight,final,indoors){
  fight=Math.min(4,Number(fight));final=Number(final)
  if(combat===fight&&boss===final&&inside===indoors)return
  combat=fight;boss=final;inside=indoors;mix()
 }
 function voice(kind,freq,duration,end,volume,pan=0,delay=0,channel='effects'){
  if(!ctx||!playing||opts.mute||!gain(channel))return
  if(channel==='ambience')volume*=gain('ambience')
  const t=ctx.currentTime+delay
  const balance=ctx.createStereoPanner();balance.pan.value=pan;balance.connect(channel==='ambience'?master:channel==='broadcast'?speaker:fx)
  const env=bus(balance,0)
  env.gain.setValueAtTime(0,t)
  env.gain.linearRampToValueAtTime(volume,t+.003)
  env.gain.exponentialRampToValueAtTime(.0001,t+duration)
  let src,control
  if(kind==='noise'){
   src=ctx.createBufferSource();src.buffer=noise;src.loop=true
   const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.Q.value=.84
   src.connect(filter).connect(env);control=filter.frequency
  }else{
   src=ctx.createOscillator();src.type=kind;src.connect(env);control=src.frequency
  }
  control.setValueAtTime(freq,t);control.exponentialRampToValueAtTime(end,t+duration)
  src.start(t);src.stop(t+duration+.01)
 }
 function tone(f,d=.12,end=f/2,type='sine',pan=0){voice(type,f,d,end,.089,pan)}
 function blast(pan){
  voice('noise',1900,.28,215,.62,pan)
  voice('sine',145,1.1,29,.44,pan)
  voice('noise',340,1.65,58,.55,pan,.048)
  voice('noise',780,1.24,160,.21,-pan,.19)
 }
 function fire(n){
  const pitch=.96+Math.random()*.08
  if(n===0){
   if(!playing||opts.mute||!gain('effects')||!bursts.length)return
   const src=ctx.createBufferSource()
   src.buffer=bursts[nextBurst++%bursts.length]
   src.playbackRate.value=pitch
   src.connect(fx)
   src.start()
   if(inside)voice('noise',1350,.19,900,.19,-.18,.029)
   return
  }
  const base=(n===1?91:121)*pitch,len=n===1?.65:.47
  voice('noise',n===1?1400:2700,len,210,.44)
  voice('triangle',base,len,Math.max(40,base*.22),.27)
  voice('sine',base*1.7,len*.42,base*.64,.125,.11,.012)
  voice('noise',1500,len*.79,460,.09,-.32,inside?.048:.093)
 }
 function approach(kind,pan,distance,closing=0){
  const level=.174/(1+distance*.092)
  if(kind===0||kind===3){
   const heavy=kind===3
   voice('triangle',heavy?78:135,.19,43,level,pan)
   voice('noise',heavy?890:1800,.13,340,level*1.6,pan)
   voice('noise',3000,.06,1240,level*.8,pan,.052)
   if(heavy)voice('sawtooth',63,.29,54,level*.36,pan)
   else voice('sine',1050,.072,470,level*.29,pan,.092)
  }else{
   const shift=1+Math.max(-.16,Math.min(.16,closing*.018))
   const pitch=(kind===4?62:154)*shift
   voice('noise',660*shift,.71,210,level*1.9,pan)
   voice('triangle',pitch,.69,pitch*.84,level,pan)
   voice('sine',pitch*2.013,.56,pitch*1.82,level*.43,pan)
  }
 }
 function flyby(side){
  if(!ctx||!playing||opts.mute||!gain('effects'))return
  const start=ctx.currentTime,duration=1.68
  const panner=ctx.createStereoPanner()
  panner.pan.setValueAtTime(-side*.84,start)
  panner.pan.linearRampToValueAtTime(side*.9,start+duration)
  panner.connect(fx)
  const env=bus(panner,0)
  env.gain.linearRampToValueAtTime(.155,start+.69)
  env.gain.exponentialRampToValueAtTime(.0001,start+duration)
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
  src.buffer=noise;src.loop=true;filter.type='bandpass';filter.Q.value=2.4
  filter.frequency.setValueAtTime(1680,start)
  filter.frequency.exponentialRampToValueAtTime(270,start+duration)
  src.connect(filter).connect(env);src.start(start);src.stop(start+duration)
 }
 function step(slow,surface){
  if(!ctx||ctx.currentTime<lastStep)return
  lastStep=ctx.currentTime+(slow?.47:.255)
  const [f,body,tail]={hall:[2450,176,990],grass:[730,94,370],track:[970,117,560],
   water:[3150,135,660],stone:[1860,142,920]}[surface]||[1800,140,950]
  const side=foot++%2?.11:-.11,level=slow?.48:1
  voice('noise',f,.15,tail,.13*level,side)
  voice('sine',body+Math.random()*14,.12,57,.083*level,side)
  if(surface==='water')voice('noise',5200,.24,830,.12*level,side,.032)
  if(surface==='grass')voice('noise',3400,.2,1500,.063*level,side,.027)
  if(surface==='hall')voice('triangle',410,.13,195,.041*level,side,.054)
 }
 function pickup(){
  for(const [i,f] of [659.25,987.77,1318.51].entries()){
   voice('sine',f,.49,f*.998,.092-i*.017,0,i*.056)
   voice('sine',f*2.01,.19,f*2,.014,0,i*.056)
  }
 }
 function impact(kill,pan){
  voice('noise',kill?940:3200,kill?.42:.13,400,.22,pan)
  voice('noise',kill?420:1750,kill?.28:.054,kill?280:1570,kill?.28:.135,pan,.009)
  if(kill)voice('noise',3050,.14,2550,.14,pan,.036)
 }
 function signal(n){
  if(n===-1){silence();ending=false;mix();return}
  if(n===4){
   silence();ending=true;mix()
   voice('noise',410,2.14,59,.42)
   voice('sine',119,2.42,27,.21)
  }else if(n===1){
   scene(2,1,false)
   voice('noise',175,5.7,46,.54)
   voice('sine',83,5.5,31,.36)
   voice('triangle',137,3.9,53,.22,.38,1.5)
   announce('echo')
   voice('noise',2650,.19,850,.21)
   voice('sine',750,.11,740,.084)
   voice('noise',1800,.28,140,.16,0,.23)
   voice('triangle',104,3.7,41,.18,0,.3)
   voice('sine',392,.34,523,.073,-.25,1.62)
   voice('sine',523,.34,392,.073,.25,1.99)
  }else if(n===0){
   ending=false;mix();tone(94,1.6,30)
  }else if(n===3){
   for(let i=0;i<7;i++)voice('sine',172+i*38,.36,370+i*65,.085,Math.sin(i)*.6,i*.104)
  }else{
   for(const side of [-1,1]){
    voice('noise',320,.72,126,.29,side*.65)
    voice('triangle',n===2?178:95,.62,52,.084,side*.65)
    voice('noise',750,.18,190,.2,side*.65,.43)
   }
  }
 }
 function finish(won){
  if(won){
   // Inharmonic partials and a slow beat give the hall bell a long decay.
   for(const [ratio,level,length] of [[.5,.11,3.5],[1,.168,4.5],[1.004,.057,4],[1.19,.05,2.7],[1.51,.075,2.8],[2.01,.069,2],[2.76,.046,1.3],[4.08,.02,.64]]){
    const f=293.66*ratio
    voice('sine',f,length,f*.999,level)
   }
   voice('noise',1850,.086,440,.18)
   return
  }
  const notes=[220,164.81,110]
  for(const [i,f] of notes.entries()){
   voice('sine',f,.86,f*.997,.139,.12*(i%3-1),i*.17)
   voice('sine',f*2.008,.81,f*2,.053,-.18,i*.17)
  }
 }
 function controls(parent,save){
  for(const [k,label] of [['music','音乐'],['effects','音效'],['ambience','环境'],['broadcast','广播']]){
   const row=document.createElement('label')
   row.className='mixer';row.innerHTML=label+'<input type="range" min="0" max="100"><output></output>'
   const slider=row.querySelector('input'),value=row.querySelector('output')
   slider.value=opts[k]??levels[k];value.textContent=slider.value
   slider.oninput=()=>{opts[k]=+slider.value;value.textContent=slider.value;save();mix()}
   parent.append(row)
  }
 }
 return {dispose(){disposed=true;playing=false;silence();(ctx||warm.ctx)?.close().catch(()=>{})},play,stop,mix,scene,tone,fire,blast,approach,step,impact,controls,finish,signal,pickup,flyby,announce,campus}
}
