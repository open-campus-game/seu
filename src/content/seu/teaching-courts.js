// Ground floor reconstruction. Room divisions and furnishings are illustrative.
export function teachingCourts({box,block,sign,orb},unit){
 const stone=0x94938f,cream=0xdad9cc,wood=0x72503b,glass=0x314044,
  plaster=0xbdbeb9,green=0x40594d,trim=0x545450,tile=0xb5ac9d
 function solid(x,y,z,w,h,d,c){
  box(x,y,z,w,h,d,c)
  block(x,z,w,d)
 }
 // A horizontal or vertical wall, with optional windows on both faces.
 function wall(x,z,w,d,c,windows=false){
  solid(x,1.75,z,w,3.5,d,c)
  const along=w>d,n=Math.floor(Math.max(w,d)/3.35)
  function part(u,y,a,b,t,color){
   box(x+(along?u:0),y,z+(along?0:u),along?a:t,b,along?t:a,color)
  }
  part(0,.26,Math.max(w,d),.52,Math.min(w,d)+.06,stone)
  if(!windows)return
  for(let i=0;i<n;i++){
   const u=((i+.5)/n-.5)*Math.max(w,d),depth=Math.min(w,d)
   part(u,2,2,1.94,depth+.07,glass)
   part(u,2,.075,1.96,depth+.1,cream)
   part(u,2.47,2,.07,depth+.1,cream)
   part(u,1,2.23,.12,depth+.35,stone)
  }
 }
 function floor(x,z,w,d){
  box(x,-.012,z,w,.1,d,0xc4c1b6)
  box(x,3.48,z,w,.2,d,cream)
 }
 // All ground openings have a clear centre. Folded leaves run along the reveals.
 function portal(x,z,angle,width,canopy=false){
  const C=Math.cos(angle),S=Math.sin(angle)
  function piece(u,y,v,a,b,t,c){
   box(x+u*C+v*S,y,z-u*S+v*C,a,b,t,c,0,angle)
  }
  piece(0,3.14,0,width+.55,.81,.49,stone)
  piece(0,3.08,0,width-.25,.51,.53,glass)
  for(let k=-1;k<=1;k++)piece(k*width/4,3.08,0,.065,.56,.57,cream)
  for(const s of [-1,1]){
   piece(s*(width/2+.1),1.65,0,.28,3.3,.64,stone)
   piece(s*(width/2-.07),1.37,-.57,.12,2.74,1.23,wood)
   piece(s*(width/2-.07),1.74,-.57,.14,1.52,.95,glass)
   piece(s*(width/2-.17),1.06,-1,.08,.36,.07,cream)
   block(x+s*C*width/2-.55*S,z-s*S*width/2-.55*C,.35*Math.abs(C)+1.35*Math.abs(S),1.35*Math.abs(C)+.35*Math.abs(S))
  }
  if(canopy){
   piece(0,3.53,1.13,width+1.9,.29,2.84,cream)
   piece(0,3.72,1.13,width+2,.1,2.96,trim)
  }
 }
 function lintel(text,x,z,west){
  const angle=west?-Math.PI/2:Math.PI
  box(x,3.47,z,3.3,.66,.16,stone,0,angle)
  box(x,3.47,z,3.19,.57,.19,green,0,angle)
  ;[...text].forEach((c,i)=>{
   const u=(i-1)*.79
   sign(c,x+(west?-.11:-u),3.47,z+(west?u:-.11),.51,.51,west?'gold-west':'gold-north')
  })
 }
 function dongnan(){
  const c=0xaca497
  unit(126,241.5,36,11,2,c,0,'court',3.55,3.55)
  unit(112,255,16,8,2,c,Math.PI/2,'court',3.55,3.55)
  unit(126,268.5,36,11,3,c,0,'court')
  unit(140,255,16,8,3,c,Math.PI/2,'court')
  for(const x of [116,136])unit(x,241.5,16,11,1,c,0,'court',2.94)
  for(const [z,w] of [[249.5,5],[259.5,7]])unit(112,z,w,8,1,c,Math.PI/2,'court',2.94)
  floor(126,241.5,4,11)
  floor(112,254,8,4)
  portal(126,236,Math.PI,4,true)
  lintel('东南院',126,233.43,false)
  portal(126,247,0,4)
  portal(108,254,-Math.PI/2,4)
  portal(116,254,Math.PI/2,4)
  box(126,-.016,255,20,.1,16,tile)
  for(let i=1;i<10;i++)box(116+i*2,.035,255,.018,.002,16,stone)
  for(let i=1;i<8;i++)box(126,.035,247+i*2,20,.002,.018,stone)
  for(const x of [120,132])for(const z of [249.8,260.2]){
   solid(x,.24,z,4,.46,2.4,stone)
   box(x,.47,z,3.7,.09,2.1,0x63513d)
   for(let j=-1;j<=1;j++)orb(x+j*1.09,.76,z,1.5,.94,1.58,j?0x64742f:0x7a863f)
  }
 }
 function classroom(a,b,s){
  const z=s<0?245.25:259.75,door=a+1.54,edge=253+s*3
  wall(a+.32,edge,.64,.2,plaster)
  wall((a+2.44+b)/2,edge,b-a-2.44,.2,plaster)
  box(door,2.95,edge,1.8,1.1,.2,plaster)
  for(const t of [-1,1])box(door+t*.88,1.23,edge,.1,2.46,.28,wood)
  box(door,2.43,edge,1.86,.13,.28,wood)
  for(const k of [-1,1]){
   box(door+k*.84,1.2,edge+s*.4,.08,2.4,.8,wood)
   box(door+k*.84,1.64,edge+s*.4,.1,1.05,.58,glass)
  }
  for(let x=a+3.9;x<b-1;x+=2.35){
   box(x,2.25,edge,1.96,1.13,.24,glass)
   box(x,2.25,edge,.075,1.14,.28,cream)
   box(x,1.66,edge,2.05,.08,.36,stone)
  }
  box(a+.18,1.69,z,.12,1.55,5.9,wood)
  box(a+.26,1.69,z,.08,1.41,5.74,green)
  box(a+.32,.98,z,.21,.07,5.88,cream)
  solid(a+1.74,.53,z,.74,1.02,1.6,wood)
  for(let x=a+3.4;x<b-1;x+=1.55)for(const side of [-1,1]){
   const u=z+side*1.67
   block(x+.26,u,1,2.15)
   box(x,.8,u,.62,.09,2.15,0xb39889)
   box(x+.62,.48,u,.34,.08,2.15,wood)
   for(const k of [-1,1])box(x+.21,.4,u+k*.91,.57,.75,.07,trim)
  }
  for(const t of [-1,1])box((a+b)/2,3.32,z+t*1.86,3,.09,.26,0xfff3d5)
 }
 function zhongshan(){
  const c=0xb99e89
  unit(62.5,252,75,23,3,c,0,'plain',3.55,3.55)
  for(const x of [30,95])unit(x,252,10,26,3,0xa69486,0,'plain',3.55,3.55)
  floor(62.5,252,55,23)
  for(const x of [30,95])floor(x,252,10,26)
  for(const x of [25,100]){
   const z=x===25?252:254
   wall(x,(239+z-2)/2,.32,z-241,c,true)
   wall(x,(265+z+2)/2,.32,263-z,c,true)
   portal(x,z,x===25?-Math.PI/2:Math.PI/2,4,x===25)
  }
  for(const x of [30,95])for(const z of [239,265])wall(x,z,10,.32,c,true)
  for(const x of [47.5,77.5])wall(x,240.5,25,.32,c,true)
  wall(62.5,263.5,55,.32,c,true)
  lintel('中山院',22.43,252,true)
  portal(62.5,240.5,Math.PI,5,true)
  for(const s of [-1,1]){
   for(const x of [35,90])wall(x,s<0?244.5:260.5,.24,s<0?11:9,plaster)
   for(const x of [47.5,60,65,77.5])wall(x,s<0?245.25:259.75,.22,s<0?9.5:7.5,plaster)
   for(const a of [35,47.5,65,77.5])classroom(a,a+12.5,s)
   for(const x of [30,95])solid(x,1.68,s<0?244.6:260.4,9.68,3.36,s<0?10.8:8.8,plaster)
  }
  // First door on the right when entering from Central Avenue.
  box(29,1.26,255.96,1.63,2.52,.13,wood)
  box(29,1.25,255.87,1.44,2.37,.07,green)
  box(29.52,1.04,255.8,.22,.06,.08,cream)
  box(29,2.83,255.93,1.5,.47,.16,green)
  ;[...'卫生间'].forEach((t,i)=>sign(t,29-(i-1)*.4,2.83,255.84,.38,.38,'gold-north'))
  // A short timber dado along the hall, interrupted at every doorway.
  for(const side of [-1,1])for(const a of [35,47.5,65,77.5])
   box(a+7.47,1.13,253+side*2.88,10.06,.09,.07,wood)
  for(let x=28;x<100;x+=5){
   box(x,3.26,253,.26,.26,6,cream)
   box(x,3.1,253,.26,.07,1.86,0xfff3d5)
  }
 }
 return {dongnan,zhongshan}
}
