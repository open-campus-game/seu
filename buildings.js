import {jinlingOffices} from './jinling-offices.js'
import {district,additions} from './district.js'
import {detailing} from './facades.js'
// Local metres. South is positive Z. Entries carry a viewing point and a short field note.
export const sites=[
 ['南大门',0,302,'1933 · 杨廷宝设计','从四根方柱之间走进去，沿中轴线往北走约 260 米，就到了大礼堂前。'],
 ['大礼堂',-1,69,'1931 · 原中央大学大礼堂','抬头看山花之上，铜质穹顶由八角形基座托起。这里保留了两翼，省去了 2002 年增设的涌泉。'],
 ['礼西',-49,39,'1965 · 西翼','沿楼侧向北，可以看到端部教室与连接大礼堂的横楼呈丁字形。'],
 ['礼东',45,39,'1965 · 东翼','杨廷宝主持了礼堂两翼的加建。从东侧转身，向东南可达健雄院。'],
 ['孟芳图书馆',-54,152,'1923 · 老图书馆','走上台阶，观察柱廊的进深。中轴线另一侧的中大院采用了贴近墙面的柱子。'],
 ['中大院',60,149,'1929 · 原生物馆','山花的恐龙线刻见证了生物馆的旧用途。精细浮雕仍待复原。'],
 ['健雄院',102,88,'1927 · 科学馆','科学馆曾名江南院，1992 年更名为健雄院。北面一层的半圆形外墙对应内部的大阶梯教室。沿楼侧向北，再向东走即可看见金陵院。'],
 ['金陵院',165,-42,'金陵路 · 工字形院楼','正门面向东院墙。沿墙向南，能从敞开的院口走进两层青砖办公小院。',127,-42,Math.PI/2],
 ...additions
]
export function campus(draw){
 const detail=detailing(draw)
 const {box,cyl,sign,block,part,step,orb}=draw
 const stone=0x94938f,edge=0xe3e2dc,dark=0x524e47,glass=0x314044,wood=0x49352a,roof=0x64564b
 function mass(x,z,w,d,h,c){
  box(x,h/2,z,w,h,d,c);block(x,z,w,d)
  for(const [y,t,e,col] of [[.45,.9,.2,stone],[1,.13,.32,edge],[h-.56,.2,.32,stone],[h-.15,.26,.66,edge],[h+.16,.38,.26,roof]])
   box(x,y,z,w+e,t,d+e,col)
 }
 function windows(x,z,w,d,h,n,side=false,entry=0){
  const l=side?d:w,count=Math.max(2,Math.round(l/3.3)),pitch=l/count
  for(const s of [-1,1]){
   function slab(u,y,a,b,t,c,offset=0){
    const v=s*((side?w:d)/2+t/2+offset)
    if(side)box(x+v,y,z+u,t,b,a,c)
    else box(x+u,y,z+v,a,b,t,c)
   }
   for(let j=0;j<n;j++){
    const floor=(h-.6)/n,y=floor*(j+.54),b=floor*.56
    const portal=!side&&s>0&&entry&&(x!==102||j<2)
    if(j&&!portal)slab(0,j*floor,l+.1,.14,.14,stone)
    if(j&&portal)for(const sign of [-1,1])slab(sign*(l/4+entry/2),j*floor,l/2-entry,.14,.14,stone)
    for(let i=0;i<count;i++){
     const u=(i+.5)*pitch-l/2,a=pitch*.46
     if(x===150&&side&&s>0&&!j&&Math.abs(u)<3)continue
     if(portal&&Math.abs(u)<entry)continue
     if(x===102&&!side&&s<0&&j===0&&Math.abs(u)<7.6)continue
     slab(u,y,a+.24,b+.26,.09,stone);slab(u,y,a,b,.07,glass,.09)
     slab(u,y,.077,b,.065,stone,.16);slab(u,y+b*.21,a,.085,.065,stone,.16)
     for(const k of [-1,1])slab(u+k*a*.25,y,.036,b,.05,stone,.16)
     for(const k of [-1,1]){
      slab(u+k*(a/2+.084),y,.12,b+.21,.24,edge)
      slab(u,y+k*b*.335,a,.031,.037,stone,.165)
     }
     slab(u,y-b/2-.22,a+.24,.08,.22,stone)
     slab(u,y-b/2-.1,a+.43,.15,.31,edge)
     slab(u,y+b/2+.14,a+.34,.12,.23,edge)
    }
   }
  }
 }
 function wing(x,z,w,d,h,c,n=3,entry=0){
  mass(x,z,w,d,h,c);windows(x,z,w,d,h,n,false,entry);windows(x,z,w,d,h,n,true)
  if(c!==0xb1a292)detail.coping(x,z,w,d,h)
 }
 // Broad stone piers sit in the gaps between the original window openings.
 function piers(x,z,w,h,skip,spacing){
  const bays=Math.round(w/3.3),pitch=w/bays
  for(let i=1;i<bays;i++){
   const u=x-w/2+i*pitch
   if(Math.abs(u-x)<skip||Math.min(i,bays-i)%spacing)continue
   box(u,h/2,z+.16,.68,h-.75,.4,stone)
   for(const [y,t,a,d] of [[.61,1.22,.94,.61],[1.29,.16,1,.72],[h-1.28,.24,.84,.53],[h-1.04,.19,1.06,.68]])
    box(u,y,z+.19,a,t,d,0xbcbab3)
   for(const k of [-1,1])box(u+k*.35,h/2,z+.25,.058,h-2.65,.12,dark)
  }
 }
 function column(x,z,y,h,r){
  cyl(x,y+h*.5,z,r*.86,r,h,edge,48)
  if(y<2){
   box(x,y+.119,z,r*2.99,.238,r*2.99,stone)
   for(const [k,a,b] of [[.29,1.22,.065],[.46,1.13,.06],[.55,1.037,.07],[h-.84,.974,.048],[h-.63,1.08,.08]])
    cyl(x,y+k,z,r*a,r*a,b,edge,40)
   for(let j=0;j<20;j++){
    const a=j*Math.PI/10
    cyl(x+Math.sin(a)*r*.96,y+h-.61,z+Math.cos(a)*r*.96,r*.094,r*.074,.132,stone,8)
   }
   for(const side of [-1,1]){
    for(let i=0;i<28;i++){
     const t=i*.37,rad=r*(.43-.013*i)
     box(x+side*(r*.86+Math.cos(t)*rad),y+h-.46+Math.sin(t)*rad,z+r*1.207,.039,.37*rad+.025,.035,0x827e78,side*t)
    }
   }
  }
  if(y<2)block(x,z,2*r,2*r)
  for(const [k,a,t] of [[0,1.38,.29],[.035,1.16,.16],[.061,1.06,.12],[.93,1.04,.14],[.961,1.18,.2]])
   cyl(x,y+k*h+t/2,z,r*a,r*a,t,edge,24)
  box(x,y+h-.13,z,r*2.82,.27,r*2.82,edge)
  for(const s of [-1,1])for(const v of [-1,1]){
   orb(x+s*r*.86,y+h-.46,z+v*r*.84,r*.44,r*.44,r*.26,stone)
   orb(x+s*r*.86,y+h-.46,z+v*r*1.05,r*.23,r*.23,r*.12,edge)
  }
 }
 function front(x,z,w,h,depth,base,count,stairs=5){
  const f=z+depth,r=w/31
  if(x===-54)for(const s of [-1,1])block(x+s*6.56,f+1.295,.77,2.59)
  box(x,base/2,f-depth/2,w,base,depth,stone)
  if(base>2){
   block(x,f-depth/2,w,depth)
   step(x,z,w,depth,.65,stairs)
   for(let j=1;j<10;j++)box(x,j*.44,f,w,.025,.08,0x897767)
   box(x,4.34,f,w+.55,.24,.6,edge)
  }
  else step(x,z,w,depth,base,stairs)
  for(let i=0;i<stairs;i++){
   const t=base>2?.65:base
   box(x,t-i*t/stairs-.022,f+i*.37+.357,w+.07,.043,.092,stone)
   box(x,(t-i*t/stairs)/2,f+i*.37+.185,w,t-i*t/stairs,.37,edge)
  }
  for(let i=0;i<count;i++)column(x+(i/(count-1)-.5)*(w-2.1),f-r-.2,base,h-base,r)
  for(const [y,a,t,c] of [[h,.3,.4,edge],[h+.62,1,.1,stone],[h+1.21,.19,.45,edge],[h+1.43,.16,.8,edge]])
   box(x,y,z+depth/2,w+t,a,depth+t,c)
  for(const s of [-1,1]){
   const angle=Math.atan(.32)
   for(let j=0;j<24;j++){
    const b=.32*w/2*(1-j/24)
    box(x+s*(j+.5)*w/48,h+1.5+b/2,z+depth/2,w/48+.005,b,depth,stone)
   }
   box(x+s*w/4,h+1.52+w*.08,z+depth/2,w*.55,.31,depth+1,edge,-s*angle)
   box(x+s*w/4,h+1.23+w*.08,f+.12,w*.52,.14,.25,dark,-s*angle)
  }
  for(let j=0;j<Math.floor(w*3);j++)box(x-w/2+j/3+.16,h+1.07,f+.16,.16,.15,.21,edge)
  if(base<2){
   detail.entrance(x,z,w,h,x===-54)
   return
  }
  for(const a of [-1,0,1]){
   const u=x+a*w*.23,b=base>2?.65:base,v=base>2?f:z+.25
   box(u,b+1.52,v,2.26,3.08,.35,stone);box(u,b+1.46,v+.2,1.9,2.91,.18,wood)
   box(u,b+2.5,v+.31,1.75,.66,.06,glass)
   for(const k of [-1,1]){
    box(u+k*.46,b+1.19,v+.309,.75,1.69,.065,0x634833)
    box(u+k*.46,b+1.19,v+.35,.61,1.55,.032,wood)
    box(u+k*.12,b+1.12,v+.39,.042,.29,.05,0xb99857)
   }
   box(u,b+1.2,v+.32,.05,2.36,.06,edge)
  }
 }
 part(0)
 const ivory=0xe9e7dc
 for(const s of [-1,1]){
  mass(54*s,283,93,1,3.7,ivory)
  for(const k of [2.44,7.3]){
   let x=s*k
   mass(x,283,1.36,3.4,5.98,ivory)
   for(let j=-3;j<=3;j++)box(x+j*.16,3.52,284.72,.09,4.8,.075,edge)
   for(let j=1;j<4;j++)box(x,j*1.4,284.74,1.36,.019,.05,0x897767)
   box(x,6.02,283,1.75,.29,3.82,edge)
   for(const [y,w,h] of [[.12,1.57,.23],[.59,1.49,.09],[.68,1.43,.065],[5.78,1.54,.11],[5.88,1.61,.07]])
    box(x,y,283,w,h,w+2.05,stone)
   for(const t of [-1,1]){
    box(x+t*.69,3.17,283,.064,4.98,.15,edge)
    box(x+t*.69,3.17,284.56,.064,4.98,.095,edge)
   }
  }
 }
 for(const [y,w,h,d] of [[7.34,16.18,2.6,3.63],[8.63,16.68,.25,3.96],[8.9,17.1,.24,4.3],[9.22,12,.48,3.5],[9.55,8,.28,3.45]])
  box(0,y,283,w,h,d,ivory)
 for(const x of [-4.5,-1.5,1.5,4.5]){
  box(x,7.38,284.82,1.49,1.66,.035,dark)
  for(const t of [-1,1]){
   box(x+t*.709,7.38,284.851,.033,1.61,.045,0xb39889)
   box(x,7.38+t*.798,284.851,1.45,.033,.045,0xb39889)
  }
 }
 for(const x of [-4.85,0,4.85]){
  box(x,5.98,283,1.42,.12,.73,dark)
  box(x,5.9,283,1.18,.06,.52,0xffdf9d)
 }
 for(const y of [6.21,8.49])box(0,y,284.83,16.14,.053,.18,stone)
 ;[...'东南大学'].forEach((c,i)=>sign(c,(i-1.5)*3,7.38,284.86,1.36,1.52))
 for(const s of [-1,1]){
  for(let j=0;j<12;j++)box(s*(3.24+j*.055),1.22,282.2,.035,2.44,1.7,0x2b3531)
  for(let j=0;j<8;j++)box(s*3.03,1.23,281.38+j*.24,.06,2.46,.045,0x2b3531)
  box(s*3.03,2.29,282.2,.12,.09,1.9,0x2b3531)
 }
 part(1)
 wing(-1,16,28,10,14.5,0xb1a292)
 front(-1,21,18,14.5,3.5,4.45,4)
 const copper=0x638178
 for(const [y,r,t,c] of [[8,17,16,0xb9ac99],[16,17.45,.48,edge],[17,16.8,1.6,copper],[18,17.4,.44,copper]])
  cyl(-1,y,-6,r,r,t,c,8,Math.PI/8)
 block(-1,-6,31.5,31.5)
 for(let j=0;j<8;j++){
  const a=j*Math.PI/4
  for(let k=-1;k<=1;k++){
   const x=-1+15.73*Math.sin(a)+k*3.6*Math.cos(a),z=-6+15.73*Math.cos(a)-k*3.6*Math.sin(a)
   box(x,9,z,1.85,9,.17,glass,0,a)
  }
 }
 for(let i=0;i<24;i++){
  const r=t=>17*Math.cos(t*1.28/24),y=t=>18.2+11.7*Math.sin(t*1.28/24)
  cyl(-1,(y(i)+y(i+1))/2,-6,r(i+1),r(i),y(i+1)-y(i),0xb98b69,64)
  for(let j=0;j<32;j++){
   const a=j*Math.PI/16,p=(r(i)+r(i+1))/2
   box(-1+p*Math.sin(a),(y(i)+y(i+1))/2,-6+p*Math.cos(a),.074,1,.087,roof,0,a,Math.atan2(r(i+1)-r(i),y(i+1)-y(i)))
  }
 }
 for(const [y,r,t,c] of [[29.5,5.2,.5,roof],[30.6,4.65,2,glass],[31.7,5.05,.3,roof]])
  cyl(-1,y,-6,r,r,t,c,16)
 cyl(-1,32.9,-6,.18,5.25,2.2,copper,16)
 for(let j=0;j<16;j++)box(-1+4.61*Math.sin(j*Math.PI/8),30.6,-6+4.61*Math.cos(j*Math.PI/8),.22,2,.22,roof)
 for(const s of [-1,1]){
  part(s<0?2:3)
  wing(s<0?-30.7:28.2,-4,s<0?26.6:25.6,12,12.6,0xbdbeb9)
  wing(s<0?-49:45,-4.5,12,35,15,0xbdbeb9)
 }
 part(4)
 wing(-54,106,42,38,12.3,0x9b9994,2,7.1)
 for(const x of [-80,-27])wing(x,115,12,31,12.3,0x9b9994,2)
 piers(-54,125,42,12.3,7,2)
 for(const x of [-80,-27])piers(x,130.5,12,12.3,0,1)
 front(-54,125,14,12.5,4.7,1.05,4,7)
 // Original right-to-left inscription on the architrave.
 ;[...'館書圖'].forEach((c,i)=>sign(c,-54+(i-1)*4.15,13.08,129.79,.91,.86,'gold'))
 part(5)
 wing(60,110,46,16,13.3,0xa4a19b,3,7.7)
 for(const x of [30,90])wing(x,107,14,22,13.3,0x9e9c96)
 wing(60,87,74,10,13.3,0x9e9c96)
 piers(60,118,46,13.3,7.8,2)
 for(const x of [30,90])piers(x,118,14,13.3,0,1)
 front(60,118,15,13.4,1.24,1.05,4,7)
 part(6)
 wing(102,41,73,31,14.2,0xb7bbb2,3,7.7)
 // Rear lecture theatre. The inner half of each drum lies within the main hall.
 const radius=6.9,rear=25.5
 for(const [y,r,h,c] of [
  [2.13,radius,4.26,0xb7bbb2],[.39,7.04,.78,stone],[.83,7.1,.12,0xbcbab3],
  [2.19,6.98,.14,stone],[3.94,7,.11,dark],[4.09,7.15,.19,0xbcbab3],
  [4.23,7.24,.11,roof],[4.32,7.08,.09,stone]
 ])cyl(102,y,rear,r,r,h,c,64)
 // Narrow clerestory lights follow the curve above the rising seating.
 for(let i=-5;i<=5;i++){
  const a=i*Math.PI/12
  function panel(u,y,r,w,h,d,c){
   box(102+r*Math.sin(a)+u*Math.cos(a),y,rear-r*Math.cos(a)+u*Math.sin(a),w,h,d,c,0,-a)
  }
  panel(0,3.06,6.91,1.39,1.43,.14,dark)
  panel(0,3.06,6.99,1.21,1.24,.044,glass)
  panel(0,3.06,7.03,.052,1.25,.06,stone)
  panel(0,3.33,7.03,1.24,.058,.06,stone)
  panel(0,2.32,7,1.54,.12,.31,0xbcbab3)
  for(const k of [-1,1])panel(k*.67,3.06,6.99,.088,1.39,.2,stone)
 }
 // Nested strips keep the curved corners walkable with the rectangular collider API.
 for(let i=0;i<16;i++){
  const a=i*Math.PI/32,b=(i+1)*Math.PI/32
  const depth=7.04*Math.cos(a)
  block(102,rear-depth/2,14.08*Math.sin(b),depth)
 }
 // Science Hall has a flat entablature below its top floor.
 step(102,56.5,15,3.7,1.5,10)
 box(102,.75,58.35,15,1.5,3.7,stone)
 for(const k of [-1,1])block(102+k*6.97,62.05,.72,3.7)
 for(let i=0;i<10;i++){
  const h=.15*(10-i),z=60.385+i*.37
  box(102,h/2,z,15,h,.37,stone)
  box(102,h-.027,z+.172,15,.053,.09,edge)
 }
 for(const x of [95.7,99.9,104.1,108.3])column(x,59.52,1.5,8.35,.43)
 for(const [y,w,h,c] of [[9.9,14.4,.24,edge],[10.5,14,1.04,stone],[11.12,14.75,.28,edge]])
  box(102,y,58.4,w,h,4.27,c)
 for(const x of [97.8,102,106.2]){
  const central=x===102
  box(x,2.96,56.84,2.46,2.94,.23,central?wood:glass)
  for(let i=0;i<24;i++){
   const a=Math.PI*(i+.5)/24
   box(x+1.29*Math.cos(a),4.42+1.29*Math.sin(a),56.91,.2,.19,.27,edge,a)
   const h=1.22*Math.sin(a)
   box(x+1.22*Math.cos(a),4.42+h/2,56.79,.17,h,.26,glass)
  }
  for(const k of [-1,1])box(x+1.29*k,2.96,56.91,.2,2.94,.27,edge)
 }
 detail.science()
 // Shallow red roof with standing seams, a continuous ridge and dormer cheeks.
 const slope=Math.atan2(3.7,16)
 for(const k of [-1,1]){
  box(102,16.51,41+k*8,74,.22,16.65,0x823c2c,0,0,k*slope)
  for(let j=-35;j<=35;j++)box(102+j,16.63,41+k*8,.064,.062,16.6,0x643e34,0,0,k*slope)
  box(102,14.64,41+k*16.12,74.3,.18,.27,roof)
 }
 box(102,18.44,41,74.22,.24,.47,roof)
 for(const x of [65.5,138.5])draw.poly([[x,14.62,25],[x,18.32,41],[x,14.62,57]],[.18,0,0],stone)
 for(const i of [-8,-5,-2,2,5,8]){
  const x=102+i*73/22
  box(x,7.22,56.88,.14,14.45,.15,0x827e74)
  for(const y of [1.2,5.1,9.4,13.3])box(x,y,56.88,.27,.1,.25,stone)
 }
 for(const y of [5.93,10.91])for(const k of [-1,1]){
  box(102+k*21.95,y,56.69,29.1,.19,.48,stone)
  box(102+k*21.95,y-.13,56.67,29.1,.07,.39,dark)
 }
 for(let i=-5;i<=5;i++){
  const x=102+i*6.6
  box(x,15.28,54,3.18,1.25,3,stone)
  box(x,15.28,55.54,2.88,1.15,.12,glass)
  for(const k of [-1,1])box(x+k*1.53,15.31,55.62,.13,1.26,.15,0x824633)
  box(x,15.77,55.68,3.34,.085,.15,edge)
  box(x,15.99,54,3.61,.19,3.38,roof)
  for(const j of [-1,0,1])box(x+j*.77,15.28,55.63,.065,1.2,.08,edge)
 }
 part(7)
 wing(127,-42,36,20,11.6,0x696b73)
 for(const x of [104,150])wing(x,-42,12,28,11.6,0x696b73)
 // Projecting rear stairwell and the two brick end pavilions.
 wing(127,-54.5,6,5,11.6,0x696b73)
 for(const [x,z,w,d] of [[127,-42,36,20],[104,-42,12,28],[150,-42,12,28]]){
  box(x,12.21,z,w+.65,.23,d+.65,roof)
  for(const k of [-1,1]){
   const f=z+k*d/2
   box(x,.51,f,w,1.02,.29,0xb4a68e)
   box(x,1.04,f,w+.16,.14,.44,stone)
   box(x,11.29,f,w+.24,.16,.69,stone)
  }
 }
 // East entrance. Local depth increases towards the perimeter wall.
 step(156,-42,8,1.5,.8,5,'east')
 box(156.75,.4,-42,1.5,.8,8,stone)
 for(let i=0;i<5;i++)box(157.685+i*.37,.08*(5-i),-42,.37,.16*(5-i),8,stone)
 for(const k of [-1,1])box(156.42,2.52,-42+k*2,.79,3.44,.52,0xbcbab3)
 box(156.84,4.32,-42,2.27,.28,5.53,stone)
 box(156.84,4.49,-42,2.39,.1,5.75,roof)
 box(158.03,4.26,-42,.18,.81,3.56,stone)
 box(158.14,4.26,-42,.08,.68,3.42,0x354543)
 detail.jinling()
 jinlingOffices(draw)
 district(draw)
}
