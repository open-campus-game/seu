// Heading-up local display. Outside the disc only the existing bearing indicator is shown.
export function radar(parent){
 const dial=document.createElement('canvas')
 dial.id='radar';dial.width=dial.height=256;dial.setAttribute('aria-label','周围 32 米的敌人与金环')
 parent.append(dial)
 const c=dial.getContext('2d')
 let last=-1
 return (time,pos,yaw,enemies,portals)=>{
  if(time-last<.066)return
  last=time
  c.setTransform(1,0,0,1,128,128);c.clearRect(-128,-128,256,256)
  function circle(radius,color,fill=false){
   c.beginPath();c.arc(0,0,radius,0,Math.PI*2)
   if(fill){c.fillStyle=color;c.fill()}else{c.strokeStyle=color;c.stroke()}
  }
  circle(111,'#041321ba',true)
  c.lineWidth=2
  circle(111,'#9ad3e5b0');circle(55,'#a6deeb40')
  c.beginPath();c.moveTo(-60,-93);c.lineTo(0,0);c.lineTo(60,-93)
  c.fillStyle='#65eff521';c.fill()
  c.strokeStyle='#a6deeb55';c.stroke()
  c.save();c.rotate(yaw)
  for(let i=0;i<24;i++){
   c.fillStyle=i%6?'#95afb8aa':'#c3f4ef'
   c.fillRect(-1,-110,2,i%6?5:10)
   c.rotate(Math.PI/12)
  }
  c.fillStyle='#ffd58a';c.font='bold 26px monospace';c.textAlign='center'
  c.fillText('N',0,-79)
  c.restore()
  function mark(point,type,warning){
   const x=point.x-pos.x,z=point.z-pos.z
   if(x*x+z*z>1024)return
   c.save()
   // Leave space for the player arrow even when an enemy is almost touching it.
   const k=3.26+21*Math.max(0,1-Math.hypot(x,z)/32)/Math.max(.01,Math.hypot(x,z))
   c.translate(k*(x*Math.cos(yaw)-z*Math.sin(yaw)),k*(x*Math.sin(yaw)+z*Math.cos(yaw)))
   c.lineWidth=4
   if(type<0)circle(10,'#ffcb69')
   else{
    const r=type>=3?12:7
    if(warning)circle(r+6,'#ffd1ca')
    if(type===2||type>=3)c.rotate(Math.PI/4)
    c.fillStyle=warning?'#fff0bb':'#ff4768'
    if(type===0)circle(r,c.fillStyle,true)
    else c.fillRect(-r,-r,r*2,r*2)
   }
   c.restore()
  }
  for(const e of enemies)mark(e.p,e.kind,e.wind>0)
  for(const item of portals)mark(item.mesh.position,-1,false)
  c.beginPath();c.moveTo(0,-15);c.lineTo(11,10);c.lineTo(0,6);c.lineTo(-11,10);c.closePath()
  c.fillStyle='#97fff5';c.fill()
 }
}
