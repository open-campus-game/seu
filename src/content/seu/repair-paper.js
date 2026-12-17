import * as T from '../../../vendor/three.module.min.js'

// Period props, independent of the simulation date.
export function repairPaper(scene,texture){
 // Soft contact shadows under furniture, independent of the outdoor sun.
 const shade=texture(512,512,c=>{
  c.scale(512/4.5,512/4.5)
  function footprint(x,z,w,d,angle=0){
   c.save()
   c.translate(x,z);c.rotate(angle)
   for(let i=0;i<12;i++){
    const r=i*.019
    c.fillStyle='rgba(20,14,10,.065)'
    c.beginPath();c.roundRect(-w/2-r,-d/2-r,w+2*r,d+2*r,.07+r)
    c.fill()
   }
   c.restore()
  }
  footprint(3.79,1.74,1.04,.99,.045)
  footprint(3.51,2.99,.65,.71,.39)
  for(const z of [.65,3.91]){
   footprint(2.2,z,3.65,.71)
   for(const x of [.7,3.7])footprint(x,z,.54,.66)
  }
  for(const [x,z] of [[1.72,1.54],[2.46,3.02]])footprint(x,z,.39,.36)
 })
 const contact=new T.Mesh(new T.PlaneGeometry(4.5,4.5),
  new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}))
 contact.rotation.x=-Math.PI/2
 contact.position.set(118.75,.041,-7.25)
 scene.add(contact)
 function paper(x,y,z,w,h,draw){
  const map=texture(384,512,c=>{
   c.fillStyle='#efe3bd';c.fillRect(0,0,384,512)
   c.textAlign='center'
   draw(c)
  })
  const page=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map}))
  page.position.set(x,y,z)
  scene.add(page)
  return page
 }
 const tickets=new T.Group()
 tickets.visible=false
 scene.add(tickets)
 // Intake slips taped to the CRT glass, facing the same way as each set.
 function ticket(x,z,angle,base,k,id,fault){
  const u=-.17*k,v=.262*k
  const slip=paper(116.5+x+u*Math.cos(angle)-v*Math.sin(angle),base+.31*k,
   -9.5+z+u*Math.sin(angle)+v*Math.cos(angle),.105*k,.139*k,c=>{
    c.fillStyle='#a32c1f';c.fillRect(0,0,384,110)
    c.fillStyle='#fff0cb';c.font='bold 68px serif';c.fillText('待 修',192,80)
    c.fillStyle='#342c25';c.font='bold 82px monospace';c.fillText('№ '+id,192,222)
    c.fillRect(24,262,336,5)
    c.font='64px KaiTi,serif';c.fillStyle='#283659';c.fillText(fault,192,367)
    c.fillRect(27,409,330,3)
   })
  tickets.add(slip)
  slip.rotation.set(0,-angle,id%2?.09:-.12,'YXZ')
 }
 ticket(3.69,.65,.72,.858,1,36,'无图像')
 ticket(3.66,.64,.99,1.318,.76,41,'偏色')
 ticket(3.69,3.91,Math.PI-.72,.858,1,39,'不开机')
 ticket(3.71,3.93,Math.PI-.54,1.318,.87,44,'无声')
 paper(119.9,2.15,-9.285,.67,.9,c=>{
  c.fillStyle='#962b1c';c.fillRect(0,0,384,120)
  c.fillStyle='#fff1cf';c.font='bold 62px serif';c.fillText('2000  九月',192,82)
  c.font='bold 26px serif'
  for(let i=0;i<7;i++){
   c.fillStyle=i===0?'#ae301d':'#323433'
   c.fillText('日一二三四五六'[i],39+i*51,169)
   // September 2000 starts on Friday.
   for(let cell=i;cell<35;cell+=7){
    if(cell>=5)c.fillText(cell-4,39+i*51,225+Math.floor(cell/7)*53)
   }
  }
  c.fillStyle='#962b1c';c.fillRect(0,471,384,3)
  c.font='bold 23px serif';c.fillText('东 南 大 学',192,502)
 })
 paper(117.46,1.98,-9.283,.47,.62,c=>{
  c.fillStyle='#374642';c.font='bold 35px serif';c.fillText('家电维修登记表',192,58)
  c.font='22px serif';c.strokeStyle='#667774'
  for(let i=0;i<10;i++)c.strokeRect(18,83+39*i,348,39)
  for(const x of [90,224])c.strokeRect(x,83,1,390)
  c.fillText('日期',54,111);c.fillText('送修物品',157,111);c.fillText('故障记录',294,111)
  c.fillStyle='#323d6b';c.font='22px KaiTi,serif'
  ;['收音机  无声','台灯  接触不良','录音机  卡带','电风扇  不转','电视机  无图像'].forEach((row,i)=>{
   const y=150+i*39
   c.fillText('9.'+(3+i),54,y)
   row.split('  ').forEach((word,j)=>c.fillText(word,157+j*137,y))
  })
 })
 return tickets
}
