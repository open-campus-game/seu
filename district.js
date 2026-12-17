import {repairShop} from './repair-shop.js'
import {teachingCourts} from './teaching-courts.js'
import {annexes} from './annexes.js'
import {modern} from './modern.js'
import {gym} from './gym.js'
// [name, viewpoint east/south, label, field note, centre east/south, initial yaw]
const west=Math.PI/2,northFace=Math.PI
export const additions=[
 ['四牌楼图书馆',-12,181,'1985 · 图书馆新楼','与北面的孟芳图书馆分开建模。从中央大道向西望，可以看到连续的竖向窗间墙。',-64,182,west],
 ['五五楼',53,-136,'1955 · 北区','沿北侧转折的长楼，转角按地图折线简化。',69,-180,0],
 ['东南院',126,214,'东南角 · 院落','从北门或天桥下的西门都能走进天井。',130,256,northFace],
 ['前工院',81,175,'1987 · 重建','沿路向东，穿过西侧连廊下的门洞，就能进入四面围合的内院。',133,173, -west],
 ['中山院',61,208,'南门东侧','从中央大道进西门，沿一层走廊向东穿过天桥下方，可到东南院天井。',57,251,northFace],
 ['逸夫建筑馆',125,141,'建筑学院 · 世纪之交','在中大院东侧。校档案馆记载于 2002 年建成，作为跨年代建筑保留。',122,102,0],
 ['逸夫科技馆',-207,62,'西区 · 1990 年代','位于操场西南侧，和中大院旁的逸夫建筑馆是两座不同的楼。',-257,61,west],
 ['体育馆',-204,-87,'1923 · 老体育馆','沿青灰砖墙两侧的露天楼梯登上二层门廊。校方记载馆内曾有运动场和三层环形跑道。',-232,-75,west+.52],
 ['五四楼',-54,212,'南门西侧','与东侧中山院分列中央大道两侧。',-54,254,northFace],
 ['中心楼',-4,-96,'礼堂北侧','横向展开的主楼连接礼堂背面。',-4,-53,northFace],
 ['南高院',-158,31,'操场南侧','四层青灰砖楼，浅色底层和入口上方的竖向窗格是辨认它的线索。这里曾是机械系的办公地点。',-157,65,northFace],
 ['动力楼',-143,171,'西南片区','南高路以南的教学与实验建筑群。',-154,206,northFace],
 ['工艺实习场',-176,-103,'操场北侧','用低矮的厂房和连续屋脊表现实习场的体量。',-176,-117,0],
 ['操场',-212,26,'西区 · 运动场','沿着跑道往北走，左手是体育馆，正前方是工艺实习场。',-160,-27,-.42],
 ['设计院片区',-71,-52,'校园环境 · 草模','设计院、周边实验楼与办公楼按分区简化，尚待逐栋核对。',-85,-78,0],
 ['东门',152,74,'东侧入口','沿横向大道向西可到达大礼堂前的中央大道。',167,74,-west],
 ['西门',-291,28,'西侧入口','进门左侧是榴园宾馆。向东走到操场西侧，沿路向北可到老体育馆。',-305,28,west]
]
export const centers=[[0,283],[-1,3],[-49,-4],[45,-4],[-54,109],[60,100],[102,42],[127,-42],...additions.map(a=>a.slice(5,7))]
export function district(api){
 const {part,box,cyl,block,sign}=api
 const white=0xdad9cc,grey=0x94938f,roof=0x545450,glass=0x314044,brick=0x935141,plaster=0xbdbeb9
 const select=part
 // Local Z points out from the principal facade.
 function unit(x,z,w,d,n,c=plaster,angle=0,style='plain',height=3.55,base=0){
  const h=n*height+.58,C=Math.cos(angle),S=Math.sin(angle)
  function slab(u,y,v,a,b,t,color){
   box(x+u*C+v*S,y+base,z-u*S+v*C,a,b,t,color,0,angle)
  }
  const shop=style==='tube'
  if(!base&&!shop){
   if(Math.abs(C*S)<.001)block(x,z,Math.abs(C*w)+Math.abs(S*d),Math.abs(S*w)+Math.abs(C*d))
   else for(let j=-w/2+1;j<w/2;j+=2)block(x+j*C,z-j*S,d*.73,d*.73)
  }
  if(shop){
   slab(0,(h+3.6)/2,0,w,h-3.6,d,c)
   repairShop(api,c)
  }else slab(0,h/2,0,w,h,d,c)
  for(const [y,b,e,color] of [[.4,.8,.19,grey],[h-.34,.22,.62,white],[h+.03,.22,1,roof],[h+.23,.2,.53,c]])
   if(!shop||y>1)slab(0,y,0,w+e,b,d+e,color)
  const bays=Math.max(2,Math.round(w/(style==='library'?4.3:style==='tube'?3.25:3.48))),pitch=w/bays
  for(const side of [-1,1]){
   const f=side*d/2
   for(let j=0;j<n;j++){
    const y=.65+(j+.49)*height
    if(j||style==='library')slab(0,y-height*.48,f,w,.18,.34,white)
    for(let k=0;k<bays;k++){
     const u=(k+.5)*pitch-w/2
     if(style==='tube'&&side<0&&!j&&Math.abs(u-6.5)<3)continue
     const a=pitch*(style==='plain'?.59:.82),b=height*.53
     slab(u,y,f+side*.056,a+.19,b+.2,.15,grey)
     slab(u,y,f+side*.15,a,b,.063,glass)
     if(style==='library'||style==='tower'||style==='tube'||c===0xc9c8b7){
      for(const t of [-1,1])slab(u+t*a*.25,y,f+side*.218,.052,b,.076,0x827e74)
      slab(u,y+b/2+.11,f+side*.2,a+.26,.11,.46,0x827e74)
      if((k*11+j*7)%9===1)slab(u,y+.18*b,f+side*.19,a*.96,b*.61,.012,0xaaa599)
     }
     slab(u,y,f+side*.21,.062,b,.068,white)
     slab(u,y+b*.23,f+side*.21,a,.073,.068,white)
     slab(u,y-b/2-.095,f+side*.18,a+.29,.13,.36,white)
    }
   }
   if([0xbdb9aa,0xb99e89,0xaca497,0xa69486].includes(c)){
    // Deep window returns, exposed floor edges and alternating stair bays.
    const frame=c===0xbdb9aa?0xbcbab3:c===0xaca497?0x94938f:0xaa9987
    for(let k=0;k<=bays;k++){
     const u=k*pitch-w/2
     if(k%3===0)slab(u,h/2,f+side*.24,.16,h-.42,.27,roof)
     if(c!==0xaca497)slab(u,h/2,f+side*.11,.54,h-.6,.39,frame)
     if(k===bays)continue
     for(let j=0;j<n;j++){
      const y=.65+(j+.49)*height
      slab(u+pitch/2,y+1.02,f+side*.24,pitch*.78,.16,.52,frame)
      for(const t of [-1,1])slab(u+pitch/2+t*pitch*.29,y,f+side*.2,.115,2.01,.42,frame)
     }
    }
    if(w>28&&c!==0xaca497){
     const span=c===0xbdb9aa?2:3
     for(const k of [-1,1]){
      const u=k*(w/2-pitch*span)
      slab(u,h/2,f+side*.38,2.66,h,.85,frame)
      for(let j=0;j<n;j++){
       slab(u,2.23+j*height,f+side*.83,1.85,2.72,.09,glass)
       for(const t of [-1,0,1])slab(u+t*.51,2.23+j*height,f+side*.92,.075,2.8,.16,white)
      }
      slab(u,h+.26,f+side*.39,3.06,.25,1.45,grey)
     }
    }
   }
   if(style==='library'||style==='court'){
    for(let k=0;k<=bays;k++){
     const u=k*pitch-w/2
     slab(u,h/2,f,.43,h-.52,style==='library'?1.37:.79,white)
    }
   }
   if(style==='court'){
    for(let j=1;j<n;j++)slab(0,j*height+.52,f+side*.37,w,.76,.4,0xb4a68e)
   }
  }
  if(style!=='blind'){
   for(const side of [-1,1])for(let j=0;j<n;j++){
    const count=Math.max(1,Math.floor(d/4))
    for(let i=0;i<count;i++){
     if(shop&&side>0&&!j&&!i)continue
     const v=d*((i+.5)/count-.5),y=(j+.51)*height+.6
     slab(side*(w/2+.05),y,v,.14,1.87,1.48,glass)
     slab(side*(w/2+.15),y,v,.12,1.87,.07,white)
     slab(side*(w/2+.15),y-.98,v,.32,.14,1.79,white)
    }
   }
  }
  function porch(width=6,side=1,offset=0){
   const f=d/2*side
   if(!shop)slab(offset,1.64,f+side*.3,width,3.27,.32,0x4b4640)
   if(!shop)for(let i=-1;i<=1;i++){
    slab(offset+i*width*.31,1.63,f+side*.5,width*.28,3,.14,0x49352a)
    slab(offset+i*width*.31,2,f+side*.6,width*.23,1.88,.14,glass)
    slab(offset+i*width*.31,1.52,f+side*.7,.07,2.96,.07,white)
   }
   slab(offset,3.55,f+side*1.25,width+2.3,.35,3.3,white)
   slab(offset,3.79,f+side*1.25,width+2.44,.12,3.4,roof)
   for(const k of [-1,1]){
    const u=offset+k*(width/2+.48),v=f+side*2.17
    slab(u,1.7,v,.38,3.4,.41,grey)
    block(x+u*C+v*S,z-u*S+v*C,.42,.42)
   }
  }
  if(c===0xc9c8b7){
   for(const side of [-1,1]){
    const v=side*(d/2+.28)
    slab(0,4.21,v,w+.4,.34,.63,white)
    slab(0,h+.29,v,w+.82,.24,.93,grey)
    for(let k=1;k<bays;k+=3){
     const u=k*pitch-w/2
     slab(u,h/2,v,.135,h,.15,0x606361)
     for(let j=1;j<n;j++)slab(u,j*height,v,.205,.14,.21,grey)
    }
   }
  }
  return {slab,porch,h}
 }
 function pitched(x,z,w,d,y,color){
  for(const s of [-1,1])box(x+s*w*.25,y+1.12,z,Math.hypot(w*.5,2.24)+.72,.24,d+.95,color,-s*Math.atan2(2.24,w/2))
  box(x,y+2.27,z,.33,.23,d+1.14,roof)
  for(let i=0;i<12;i++)box(x,y+.096+i*.183,z,w*(1-i/12),.195,d,plaster)
 }
 const detail=modern(api,unit)
 select(8)
 unit(-58,182,50,40,5,0xa19889,west,'library',3.96).porch(9)
 unit(-81.5,153,19,30,4,0xaaa599,0,'library')
 unit(-86,197.5,16,17,4,grey)
 // Deep projecting library piers and recessed entrance canopy.
 for(const z of [160,165,199,204]){
  box(-37.54,10.44,z,1.12,20.1,1.38,white)
  box(-37,10.5,z,.14,18.7,.81,0xaaa599)
 }
 detail.library()
 for(const s of [-1,1])box(-36.72,11.9,182+s*6.58,1.4,16,1.26,white)
 select(9)
 unit(50,-181,52,20,4,0xc9c8b7).porch()
 unit(86.2,-166,43,19,4,0xc9c8b7,-Math.PI/4)
 unit(104.5,-138,36,19,4,0xc9c8b7,-west)
 // Recessed paired doors. The masonry backing covers the generic window bays.
 function entrance(x,z,angle,wall,level=0,main=false){
  const C=Math.cos(angle),S=Math.sin(angle),w=main?5.8:3.6,h=level?2.66:3.35
  function panel(u,y,v,a,b,d,c){
   box(x+C*u+S*v,level+y,z-S*u+C*v,a,b,d,c,0,angle)
  }
  panel(0,h/2,.29,w,h,.66,wall)
  panel(0,h/2,.64,w-.56,h-.12,.1,0x393631)
  const leaf=main?1.12:1.02
  for(const k of [-1,1]){
   panel(k*(w/2-.16),h/2,.72,.32,h,.34,grey)
   panel(k*leaf/2,1.19,.72,leaf-.03,2.38,.1,0x594436)
   panel(k*leaf/2,1.56,.78,leaf-.2,1.34,.04,glass)
   panel(k*leaf/2,.48,.78,leaf-.22,.55,.04,0x49352a)
   panel(k*.14,1.15,.83,.045,.48,.065,white)
   if(main){
    panel(k*1.86,1.46,.71,1.14,1.86,.08,glass)
    panel(k*1.86,1.46,.77,.07,1.88,.08,white)
   }
  }
  if(!level){
   panel(0,2.87,.72,w-.89,.61,.08,glass)
   for(let i=-1;i<=1;i++)panel(i*.94,2.87,.78,.06,.62,.07,white)
   panel(0,.06,.71,w+.28,.12,1.5,grey)
   panel(0,3.47,main?1.22:.55,w+.54,.24,main?2.65:1.2,white)
   if(main)panel(0,3.63,1.22,w+.68,.09,2.78,roof)
  }
 }
 const courts=teachingCourts(api,unit)
 select(10)
 courts.dongnan()
 entrance(108,254,-west,0xaca497,4.1)
 select(10)
 box(104,3.89,254,8,.42,3.5,grey)
 box(104,6.93,254,8,.24,3.96,white)
 box(104,7.1,254,8,.1,4.04,roof)
 for(const s of [-1,1]){
  const z=254+s*1.62
  box(104,4.54,z,8,.88,.2,0xb39889)
  box(104,5,z,8,.1,.27,roof)
  for(let j=-1;j<=1;j++)box(104+j*2.6,5.45,z,.16,2.71,.16,white)
 }
 select(11)
 detail.engineering()
 select(12)
 courts.zhongshan()
 entrance(100,254,west,0xa69486,4.1)
 select(13)
 detail.architecture()
 select(14)
 unit(-253.5,87.8,75,14,4,white)
 unit(-254,41,54,14,4,white)
 unit(-279,64,32,24,4,plaster,west)
 unit(-233,55.5,20,9,4,0x849094,west,'library',4)
 detail.science()
 select(15)
 gym(api)
 select(16)
 unit(-54,255,70,25,4,0xbdb9aa,0,'plain').porch(6,-1)
 entrance(-19,255,west,0xbdb9aa,0,true)
 select(17)
 unit(-4,-53,106,19,5,0xbab8aa,0,'court').porch(7,-1)
 unit(-2,-33.7,22,19.6,3,grey)
 const auxiliary=annexes(api)
 select(18)

 auxiliary.southCollege()
 select(19)
 unit(-149,204,69,21,4,0xb8a997,0,'plain').porch(6,-1)
 unit(-175,171,45,17,4,0xa69587,west)
 unit(-159,233,37,19,4,0xb8a997,west)
 unit(-165,258,32,16,3,0xb8a997)
 auxiliary.power()
 select(20)
 for(const x of [-194,-182,-170,-158]){
  auxiliary.workshop(x)
  pitched(x,-113,12,14,4.44,0x914d39)
 }
 select(21)
 // An oval cinder track aligned with the historic field.
 for(const [r,y,c] of [[46,.028,0xa9694b],[38,.036,0x899952]]){
  box(-164,y,-28,r*2,.015,54,c)
  for(const s of [-1,1])cyl(-164,y,-28+s*27,r,r,.015,c,80)
 }
 for(let i=0;i<=6;i++){
  const r=38.3+1.21*i
  for(const s of [-1,1]){
   box(-164+s*r,.049,-28,.085,.008,54,white)
   for(let j=0;j<52;j++){
    const a=Math.PI*(j+.5)/52
    box(-164+r*Math.cos(a),.049,-28+s*(27+r*Math.sin(a)),.09,.008,Math.PI*r/52+.02,white,0,-s*a)
   }
  }
 }
 // Mark the pitch and keep the lane markings slightly above the track.
 for(const s of [-1,1]){
  box(-164+20*s,.053,-28,.102,.008,66,white)
  box(-164,.053,-28+33*s,40,.008,.102,white)
  box(-164,.053,-28+24*s,18,.008,.102,white)
  for(const k of [-1,1])box(-164+9*k,.053,-28+28.5*s,.10,.008,9,white)
 }
 box(-164,.053,-28,40,.008,.11,white)
 for(let i=0;i<64;i++){
  const a=i*Math.PI/32
  box(-164+6*Math.cos(a),.053,-28+6*Math.sin(a),.13,.008,.61,white,0,-a)
 }
 for(const z of [-61,5]){
  for(const x of [-167.6,-160.4])box(x,1.23,z,.11,2.46,.12,white)
  box(-164,2.45,z,7.34,.1,.12,white)
 }
 select(22)
 detail.hotel()
 // 1980s concrete electronics building. Keep the lane at x=91 open.
 const tube=unit(108,1,26,21,4,0xaaa99e,0,'tube',3.72)
 tube.porch(4.8,-1,6.5)
 tube.slab(9.38,1.84,-12.91,.79,3.2,.15,grey)
 tube.slab(9.38,1.84,-13.01,.68,3.09,.09,white)
 ;[...'电子管厂'].forEach((c,i)=>sign(c,117.38,2.88-i*.69,-12.08,.61,.61,'ink-north'))
 // East return, above the first ground-floor window beside the entrance.
 box(121.055,3.94,-7.4,.11,.56,2.7,roof)
 box(121.12,3.94,-7.4,.04,.49,2.63,0x25463e)
 ;[...'东大家电维修部'].forEach((c,i)=>sign(c,121.16,3.94,-7.4+(3-i)*.355,.34,.37,'vertical'))
 for(const s of [-1,1]){
  for(let i=0;i<=8;i++)if(i!==6)tube.slab((i-4)*3.25,7.73,s*10.68,.34,15.32,.49,grey)
  for(let j=0;j<4;j++){
   if(j||s>0)tube.slab(6.5,2.38+j*3.72,s*10.68,.34,3.72,.49,grey)
   if(!j&&s<0){
    tube.slab(-4.49,1,-10.66,17.32,.62,.49,0xaaa99e)
    tube.slab(10.99,1,-10.66,4.32,.62,.49,0xaaa99e)
   }else tube.slab(0,1+j*3.72,s*10.66,26.3,.62,.49,0xaaa99e)
   tube.slab(0,3.91+j*3.72,s*10.8,26.47,.16,.78,grey)
  }
 }
 tube.slab(7,16.63,3,6,2.45,5,0xaaa99e)
 tube.slab(7,17.91,3,6.44,.17,5.42,grey)
 for(let i=0;i<7;i++)tube.slab(7,16.08+i*.19,.43,4,.105,.14,roof)
 // Secondary masses selected from the 1988–2004 diagram.
 for(const [x,z,w,d,n] of [[-75,-87,60,20,5],[-97,-65,25,26,4],[-86,-23,19,27,3],
   [-99,37,17,38,4],[-139,104,77,14,2],[-166,131,20,24,2],[-128,137,40,15,2],
   [55,-100,32,35,4],[116,-104,47,18,3],[125,-78,57,17,3],
   [-277,-51,53,20,2],[-272,-93,45,14,2],
   [-120,250,27,34,3],[154,38,15,29,3]]){
   unit(x,z,w,d,n,n===2?0xb6a38f:plaster)
 }
}
