// Shared by the campaign and campus walk. A short angular budget absorbs
// irregular pointer event timing without coasting after the player stops.
const profiles=[
 {name:'标准',turn:1,sensitivity:1,rate:Infinity,motion:1,description:'原有转向速度、武器动态和过场运镜。'},
 {name:'陀螺稳定',turn:.72,sensitivity:.76,rate:3.2,motion:.3,description:'限制急转，固定中心点，减轻武器晃动和受击闪光。'},
 {name:'极致稳定',turn:.5,sensitivity:.56,rate:2,motion:0,description:'更慢转向，固定中心点，关闭武器晃动并减少过场动态。'}
]
export function stabilizer(opts,save,voiceUrl='./assets/campus-walking/audio/pa-stabilizer.mp3'){
 let level=[0,1,2].includes(opts.stability)?opts.stability:opts.steady?2:0
 let last=0,budget=0,voice
 function apply(){
  opts.stability=level
  opts.steady=level===2
  document.body.dataset.stability=String(level)
  last=budget=0
 }
 apply()
 function panel(walking=false){
  const box=document.createElement('div')
  box.className='stabilizer'
  box.innerHTML='<strong>陀螺稳定系统</strong><div role="group" aria-label="稳定档位"></div><small aria-live="polite"></small>'
  const row=box.querySelector('div')
  function refresh(){
   for(const [i,b] of [...row.children].entries())b.setAttribute('aria-pressed',String(i===level))
   box.querySelector('small').textContent=walking?
    ['原有转向速度和自动取景。','限制急转，固定中心点，关闭自动变焦。','转向更慢，固定中心点，关闭自动变焦。'][level]:
    profiles[level].description
  }
  profiles.forEach(({name},i)=>{
   const btn=document.createElement('button')
   btn.textContent=name
   btn.onclick=()=>{
    if(i===level)return
    const enable=!level&&i>0
    level=i;apply();save();refresh()
    if(!level)quiet()
    if(enable&&!opts.mute&&(opts.broadcast??85)>0){
     voice??=new Audio(voiceUrl)
     voice.volume=Math.min(1,(opts.broadcast??85)/100)
     voice.currentTime=0
     voice.play().catch(()=>{})
    }
   }
   row.append(btn)
  })
  refresh()
  return box
 }
 function quiet(){voice?.pause()}
 function pointer(dx,dy,now=performance.now()){
  if(!level)return .004
  const p=profiles[level]
  const elapsed=Math.min(.034,Math.max(0,(now-last)/1000))
  last=now
  budget=Math.min(.034*p.rate,budget+p.rate*elapsed)
  const distance=Math.hypot(dx,dy)
  if(!distance)return 0
  const used=Math.min(budget,distance*.004*p.sensitivity)
  budget-=used
  return used/distance
 }
 function turn(value){
  if(!level)return value
  const v=Math.min(1,Math.abs(value))
  return Math.sign(value)*v*(.56+.44*v)*profiles[level].turn
 }
 return {panel,pointer,turn,quiet,get motion(){return profiles[level].motion},get on(){return level>0}}
}
