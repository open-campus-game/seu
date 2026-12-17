import * as T from '../../../vendor/three.module.min.js'

export function courtSigns(scene,texture){
 const board=new T.PlaneGeometry(1,1)
 function panel(x,y,z,w,h,angle,map){
  const mesh=new T.Mesh(board,new T.MeshBasicMaterial({map}))
  mesh.position.set(x,y,z);mesh.rotation.y=angle;mesh.scale.set(w,h,1)
  scene.add(mesh)
 }
 for(const s of [-1,1]){
  const sign=texture(1024,160,c=>{
   c.fillStyle='#103637';c.fillRect(0,0,1024,160)
   c.fillStyle='#edc986';c.font='bold 60px system-ui'
   c.fillText(s===1?'西 出 口　 ↑　梧 桐 道':'前 工 院　 ↑　内　院',132,83)
   c.font='28px monospace';c.fillStyle='#c9e6d7'
   c.fillText(s===1?'WEST EXIT    /    PLANE TREE AVENUE':'ENGINEERING    /    COURTYARD',136,133)
   c.font='bold 76px monospace';c.fillText('46',870,105)
  })
  panel(s===1?120.076:108.924,2.98,175,3.02,.46,s*Math.PI/2,sign)
  const notices=texture(1536,540,c=>{
   c.fillStyle='#243f40';c.fillRect(0,0,1536,540)
   const titles=['校园简讯','建筑展','讲座预告','校友来信','读书会']
   for(let j=0;j<5;j++){
    c.save();c.translate(163+j*302,263+(j%2)*20);c.rotate(Math.sin(j*4+s)*.04)
    c.fillStyle=j===1?'#99482e':j===3?'#195875':'#cabf9e'
    c.fillRect(-121,-175,242,350)
    c.fillStyle=j%2?'#f1d790':'#333637'
    c.font='bold 38px serif';c.fillText(titles[(j+(s===1?1:0))%5],-96,-100)
    for(let k=0;k<15;k++)c.fillRect(-94,-62+k*13,k%4?188:120,3)
    c.fillStyle='#b58147';c.beginPath();c.arc(0,-158,8,0,7);c.fill()
    c.restore()
   }
  })
  panel(116,1.66,175+s*2.306,3.42,1.24,s===1?Math.PI:0,notices)
 }
}
