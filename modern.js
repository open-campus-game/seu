import {court} from './courtyard.js'
// Photo numbers refer to references/maps/modern.md. Local dimensions in metres.
export function modern({box,block,sign,orb},unit){
 const ivory=0xdad9cc,stone=0xbdbeb9,trim=0x827e74,glass=0x314044,
  shadow=0x484945,metal=0x606361,tile=0xc4c1b6
 // The western elevations face -X. Positive depth projects towards the avenue.
 function west(x,z){
  return (u,y,v,w,h,d,c)=>box(x-v,y,z+u,d,h,w,c)
 }
 function screen(face,u,y,v,w,h,n,m,c){
  for(let i=0;i<=n;i++)face(u+w*(i/n-.5),y,v,.092,h+.1,.24,c)
  for(let i=0;i<=m;i++)face(u,y+h*(i/m-.5),v,w,.092,.24,c)
 }
 function lights(face,width,y,v){
  for(const s of [-1,0,1])face(s*width*.31,y,v,1.28,.07,.32,0xffdf9d)
 }
 function library(){
  // 45. A continuous fascia conceals the ends of the recessed entrance beams.
  box(-58,20.86,182,42,.72,52,stone)
  box(-58,20.43,182,41.85,.14,51.9,shadow)
  box(-35.6,4.52,182,6.6,.72,18.3,tile)
  box(-35.6,4.12,182,6.7,.09,18.4,metal)
  for(let i=-8;i<=8;i++)box(-32.28,4.52,182+i,.06,.7,.034,trim)
  ;[...'图书馆'].forEach((c,i)=>{
   const z=182+(1-i)*2.16
   box(-32.2,4.52,z,.11,.93,.87,trim)
   box(-32.13,4.52,z,.05,.86,.8,shadow)
   sign(c,-32.09,4.52,z,.73,.76,'vertical')
  })
  for(const s of [-1,1]){
   for(let i=0;i<4;i++){
    const z=182+s*(5.1+i*1.34)
    box(-36.95,12.59,z,.87,15.42,.48,ivory)
    box(-36.48,12.59,z,.09,15.38,.27,stone)
   }
   box(-34.5,2.04,182+s*7.9,.73,4.08,.8,stone)
   block(-34.5,182+s*7.9,.73,.8)
  }
  for(let i=-3;i<=3;i++)box(-35.1,4.02,182+i*2.22,4.6,.14,.21,trim)
  for(let i=-2;i<=2;i++)box(-34,3.93,182+i*2.22,1.06,.07,.24,0xffdf9d)
 }
 function engineering(){
  // 46. Open galleries between projecting stair screens.
  for(const s of [-1,1]){
   const z=175+s*18.5
   if(s<0)unit(135.5,z,44,18,5,0xaaa48f,0,'court')
   else{
    // Keep the upper facade continuous over the south passage at x=124.
    unit(135.5,z,44,18,4,0xaaa48f,0,'court',3.55,3.55)
    for(const [x,w] of [[117.5,8],[142,31]])
     unit(x,z,w,18,1,0xaaa48f,0,'court',2.97)
    box(124,3.5,z,5.1,.22,18,stone)
    for(const side of [-1,1]){
     box(124,4.07,z+side*9.37,44,.76,.4,0xb4a68e)
     const x=124+side*2.4
     box(x,1.7,z,.27,3.4,18,ivory)
     box(x,.34,z,.35,.68,18,trim)
     box(x,1.72,z,.4,1.34,3.8,metal)
     box(x,1.72,z,.43,1.17,3.63,0x47564b)
     for(let i=-2;i<=2;i++)box(x,1.72,z+i*.65,.46,.76,.49,i%2?0xd7caad:stone)
     block(x,z,.46,18)
     for(const endZ of [184.5,202.5])box(x,1.75,endZ,.55,3.5,.84,stone)
     box(124+side*2.12,1.43,201.6,.14,2.86,1.6,0x634833)
     box(124+side*2.12,1.79,201.6,.16,1.51,1.28,glass)
    }
    for(let i=0;i<5;i++){
     box(124,3.23,185.5+i*4,4.8,.32,.35,stone)
     box(124,3.03,185.5+i*4,1.47,.09,.2,0xffdf9d)
    }
    box(124,3.5,203.42,6.44,.26,2.95,stone)
    box(124,3.67,203.42,6.6,.09,3.02,trim)
    box(124,3.1,202.55,4.4,.56,.28,0x103637)
    ;[...'前工院'].forEach((c,i)=>sign(c,124+(i-1)*.57,3.1,202.71,.44,.44,'gold'))
   }
   const end=west(113.5,z)
   end(0,9,1.28,18,18,2.6,0xaaa48f)
   block(112.2,z,2.6,18)
   end(0,9.13,2.64,17.9,17.9,.1,0xaaa48f)
   end(0,17.96,3,18.9,.52,2.3,stone)
   const u=s*4.65
   end(u,9.66,2.78,6.34,14.75,.22,shadow)
   screen(end,u,9.66,3.4,6.24,14.6,7,16,ivory)
   for(let j=0;j<16;j++)for(let k=0;k<7;k++)
    end(u+(k-3)*.891,2.59+j*.9125,3.55,.85,.24,.23,(k+j)%2?stone:0xaaa48f)
   for(const t of [-1,1])end(u+t*3.28,9.1,3.28,.36,17.75,1.35,stone)
   end(u,1.19,2.78,5.68,2.38,.27,shadow)
  }
  court({box,block,orb},unit)
  unit(155,175,19,5,4,0xaaa48f,Math.PI/2,'blind')
  const front=west(108.6,175)
  front(0,18.2,0,37,.64,3.45,stone)
  front(0,17.8,0,37,.17,3.2,shadow)
  for(let i=-2.5;i<=2.5;i++){
   front(i*5.8,9,0,.73,18,.92,stone)
   front(i*5.8,9,.5,.45,17.7,.12,ivory)
   block(108.6,175+i*5.8,.95,.76)
  }
  for(let j=1;j<=4;j++){
   const y=.51+j*3.55
   front(0,y,-1.48,35,.29,3.48,trim)
   front(0,y+.44,.14,35,.75,.22,0xb39889)
   front(0,y+1.11,.18,35,.07,.08,metal)
   for(let k=-17;k<=17;k++)front(k,y+.95,.18,.045,.35,.06,metal)
  }
 }
 function architecture(){
  // 48. Set back the upper storeys behind the three-storey masonry base.
  unit(124,101,30,35,3,stone,0,'plain',4).porch(7.2)
  unit(148,106,16,48,4,0x9b9185)
  for(const y of [8.46,11.92,12.74])box(124,y,101,30.95,.29,35.96,trim)
  for(const s of [-1,1]){
   for(let i=0;i<3;i++){
    const x=124+s*(5.4+i*3.96)
    box(x,4.16,119,.92,8.32,1.45,stone)
    block(x,119,.92,1.45)
    for(let k=1;k<12;k++)box(x,k*.68,119,.95,.033,1.48,trim)
   }
  }
  box(124,8.04,119,30.76,.47,2.13,stone)
  // Twelve upper floors. Continuous piers stand proud of the window reveals.
  const base=12.78,h=12*3.55,mid=base+h/2,top=base+h
  box(124,mid,99,23.6,h,25.6,glass)
  for(const side of [-1,1]){
   const face=111.88
   for(let i=-5;i<=5;i++){
    box(124+i*2,mid,99+side*(face-99),i%2?.84:.26,h,.95,tile)
    box(124+side*11.9,mid,99+i*2,.84,h,.49,ivory)
   }
   for(let k=0;k<12;k++){
    const y=base+k*3.55+.62
    box(124,y,99+side*12.84,23.6,1.24,.12,stone)
    box(124+side*11.84,y,99,.12,1.24,25.6,tile)
   }
   for(const end of [-1,1])
    box(124+side*11.43,mid+1,99+end*12,2.05,h+2,3.16,ivory)
  }
  // South-facing corner pier, clear of the recessed windows.
  ;[...'逸夫建筑馆'].forEach((c,i)=>sign(c,112.57,top-2.25-i*2.24,112.6,1.83,1.9,'bronze'))
  box(124,top+.28,99,24.8,.56,26.7,ivory)
  box(124,top+1.36,99,20,1.62,22,shadow)
  for(const side of [-1,1])
   box(124+side*5.38,top+3.29,99,11.1,.24,23,0x81958e,-side*.22)
  box(124,top+4.54,99,.46,.24,23.2,metal)
 }
 function hotel(){
  // Liuyuan, 1993. Offset guest wings with open pediments over the stair glazing.
  const white=0xeeeae1,sand=0xb69880
  function mass(x,z,w,d,h){
   block(x,z,w,d)
   box(x,h/2,z,w,h,d,white)
   box(x,.46,z,w+.16,.92,d+.16,stone)
   box(x,h,z,w+.42,.32,d+.42,white)
  }
  for(const [x,z,n] of [[-289,-8,8],[-264,1,9]]){
   const h=n*3.18
   mass(x,z,16,36,h)
   for(const side of [-1,1]){
    const end=z+side*18.14
    box(x,h/2,end,2.68,h,.34,sand)
    box(x,h/2,end+side*.2,2.12,h,.14,glass)
    for(let k=1;k<n;k++)box(x,k*3.18,end+side*.3,2.14,.14,.1,stone)
    for(const a of [-1,1]){
     box(x+a*4,h+1.67,end,8.78,.48,.74,sand,-a*.39)
     box(x+a*6.25,h+.62,end,.42,1.24,.56,white)
    }
    const wall=x+side*8
    for(let j=-5;j<=5;j++){
     const u=z+j*3.06
     for(let k=0;k<n;k++){
      const y=1.73+k*3.18
      box(wall+side*.04,y,u,.12,1.76,1.62,glass)
      box(wall+side*.13,y-.88,u,.33,.14,1.89,stone)
      if(k===n-1)box(wall+side*.13,y,u,.1,1.8,.13,white)
     }
    }
   }
  }
  mass(-276.5,-10,9,16,30)
  mass(-240,-5,32,30,7.9)
  for(const y of [2.1,5.73]){
   box(-240,y,10.06,30,2.57,.18,glass)
   for(let j=-7;j<=7;j++)box(-240+j*2,y,10.21,.18,2.61,.32,ivory)
   box(-223.95,y,-5,.15,2.57,28,glass)
   for(let j=-6;j<=6;j++)box(-223.82,y,-5+j*2,.32,2.61,.18,ivory)
  }
  box(-244,3.83,12.8,15,.45,6,sand)
  for(const x of [-250,-238]){
   box(x,1.85,15,.65,3.7,.65,stone)
   block(x,15,.65,.65)
  }
 }
 function science(){
  // 49. Tile-clad stair core, open bridge and dark glazed entrance.
  const f=(u,y,v,w,h,d,c)=>box(-227+v,y,55.5+u,d,h,w,c)
  f(0,8.35,0,20,16.14,.63,glass)
  screen(f,0,8.4,.42,20,16,8,8,ivory)
  for(const u of [-9.6,-3.2,3.2,9.6])f(u,8.4,.64,.32,16.3,.68,stone)
  f(0,4.08,1.75,15,.34,5.1,metal)
  f(0,4.32,1.75,15.12,.15,5.25,ivory)
  lights(f,13,3.87,3)
  f(0,1.91,.55,8.8,3.8,.42,shadow)
  screen(f,0,1.91,.94,8.55,3.62,6,1,stone)
  block(-227,55.5,1.55,20)
  box(-229,9,77,12,18,9,tile)
  block(-229,77,12,9)
  box(-222.52,9,77,1.15,18,8.9,tile)
  for(const y of [4.12,8.13,12.14,16.16])box(-221.91,y,77,.11,.15,8.93,stone)
  box(-221.82,11,75, .14,11.2,2.1,0x94938f)
  for(let i=0;i<5;i++)sign('逸夫科技馆'[i],-221.73,15.4-i*1.4,75,.96,.96,'vertical')
  for(const y of [4.35,8.5,12.65]){
   box(-230,y,69,6.9,1.06,7.4,stone)
   box(-230,y-.57,69,7,.12,7.4,trim)
   if(y<12){
    box(-227.1,y+2.09,69,.18,3.1,7.1,glass)
    screen(west(-226.9,69),0,y+2.09,0,7,3.1,6,1,metal)
   }
  }
 }
 return {library,engineering,architecture,science,hotel}
}
