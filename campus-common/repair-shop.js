// Ground floor of the electronics building. Metres from the office door wall
// and the street facade. Positive x runs towards the side window.
export function repairShop(api,concrete){
 const wood=0x634833,dark=0x49352a,iron=0x484945,paint=0xf7f5ec,
  blue=0x5387ac,ivory=0xe3d5b5,black=0x242628,glass=0x314044
 const box=(x,y,z,...args)=>api.box(116.5+x,y,z-9.5,...args)
 const orb=(x,y,z,w,h,d,c)=>api.orb(116.5+x,y,z-9.5,w/2,h/2,d/2,c)
 const block=(x,z,w,d)=>api.block(116.5+x,z-9.5,w,d)
 function mass(x,z,w,d){
  box(x,1.8,z,w,3.6,d,concrete)
  block(x,z,w,d)
 }
 mass(-13,10.5,17,21)
 mass(0,14.75,9,12.5)
 mass(2.25,6.5,4.5,4)
 // Vestibule and workroom, with a continuous painted dado.
 box(0,-.025,4.25,9,.12,8.5,0xc4c1b6)
 box(0,3.54,4.25,9,.12,8.5,0xdad9cc)
 function wall(x,z,w,d){
  box(x,1.75,z,w,3.5,d,paint)
  // Keep the original concrete finish on the street side.
  const outer=z===.1
  if(outer)box(x,1.75,-.01,w,3.5,.025,concrete)
  box(x,.67,z+(outer?.02:0),w+.014,1.34,d+(outer?-.026:.014),blue)
  box(x,.1,z,w+.034,.2,d+.034,iron)
  box(x,1.35,z,w+.024,.035,d+.024,iron)
  block(x,z,w,d)
 }
 wall(-3.98,.1,1.04,.2)
 wall(1.97,.1,4.66,.2)
 wall(0,.48,.16,.96)
 wall(0,5.5,.16,6)
 // Stop behind the exterior concrete return so the dado and base do not
 // protrude through the east facade.
 wall(2.2,4.45,4.4,.16)
 for(const [x,w] of [[-2,3.12],[1.67,1.54]]){
  const entry=x<0
  box(entry?x:0,3.08,entry?.1:x,entry?w:.21,.91,entry?.24:w,paint)
  for(const s of [-1,1]){
   const u=x+s*w/2
   box(entry?u:0,1.32,entry?.1:u,entry?.12:.24,2.64,entry?.32:.09,dark)
  }
  box(entry?x:0,2.6,entry?.1:x,entry?w:.25,.13,entry?.32:w,wood)
 }
 for(const x of [-3.45,-.55]){
  box(x,1.31,.7,.12,2.6,1.32,dark)
  box(x,1.61,.7,.14,1.51,1.1,glass)
  block(x,.7,.15,1.32)
 }
 // Open timber leaf folded against the corridor wall.
 box(-.15,1.28,3.2,.08,2.53,1.37,wood)
 box(-.2,1.77,3.2,.04,.94,1.15,glass)
 orb(-.27,1.04,3.74,.12,.12,.12,0x936632)
 // A real opening behind the existing enamel sign.
 block(4.42,2.25,.16,4.5)
 for(const z of [.55,3.8])box(4.42,1.8,z,.16,3.6,z<1?1.1:1.4,concrete)
 box(4.42,.58,2.1,.16,1.16,2,concrete)
 box(4.42,3.31,2.1,.16,.58,2,concrete)
 for(const z of [1.12,2.1,3.08])box(4.43,2.1,z,.22,1.95,.07,paint)
 for(const y of [1.16,2.6,3.02])box(4.43,y,2.1,.22,.07,2.1,paint)
 box(4.42,1.13,2.1,.48,.1,2.26,paint)
 // Wrap the interior finish around the window jambs and below the sill.
 for(const [z,d] of [[.55,1.1],[3.8,1.4]]){
  box(4.33,1.76,z,.025,3.52,d,paint)
  box(4.31,.67,z,.024,1.34,d,blue)
  box(4.305,1.35,z,.026,.035,d,iron)
 }
 box(4.33,3.26,2.1,.025,.48,2,paint)
 box(4.31,.56,2.1,.024,1.12,2,blue)
 box(4.30,.1,2.25,.026,.2,4.5,iron)
 // First flight, rising back toward the street.
 block(-3.68,5.74,1.64,5.5)
 for(let i=0;i<18;i++){
  const z=8.25-i*.29,h=.18*(i+1)
  box(-3.68,h/2,z,1.6,h,.29,0x94938f)
  box(-3.68,h,z,1.62,.044,.31,paint)
  if(i%2===0)box(-2.92,h+.43,z,.04,.88,.04,iron)
 }
 box(-2.92,2.56,5.8,.09,.09,5.88,wood,0,0,.555)
 for(const x of [-1.6,2.28]){
  box(x,3.41,2.22,.42,.14,1.51,iron)
  for(const k of [-1,1])box(x+k*.11,3.32,2.22,.057,.054,1.36,0xffdf9d)
 }
 // Pegboard above the bench, with screwdrivers and spanners.
 box(2.89,1.96,4.33,1.94,.87,.07,wood)
 box(2.89,1.96,4.284,1.87,.8,.03,0xa38363)
 for(let i=0;i<8;i++){
  const x=2.22+i*.186,y=2.03-.054*(i%3)
  box(x,y,4.242,.026,.38,.029,iron)
  if(i<5)box(x,y+.16,4.23,.071,.18,.06,i%2?0x823c2c:black)
  else for(const s of [-1,1])box(x+s*.032,y+.189,4.23,.031,.086,.03,iron,-s*.37)
 }
 // Glazed ashtray with a dark well and two spent filters.
 orb(.66,.872,.91,.16,.029,.16,0x527168)
 orb(.66,.884,.91,.13,.009,.13,0x49453e)
 for(let i=0;i<20;i++){
  const a=i*Math.PI/10
  if(i%10!==0)box(.66+.072*Math.sin(a),.888,.91+.072*Math.cos(a),.024,.022,.016,0x789389,0,a)
 }
 for(const [x,z,a] of [[.643,.896,.4],[.674,.926,-.7]]){
  box(x,.894,z,.034,.01,.01,ivory,0,a)
  box(x+.012*Math.cos(a),.894,z-.012*Math.sin(a),.015,.011,.011,0xbc803f,0,a)
 }
 // Simple seats remain visible until the Blender furniture has loaded.
 block(3.79,1.74,1.08,1.06)
 block(3.51,2.99,.86,.87)
 api.part(-22)
 box(3.79,.24,1.74,1.08,.36,1.06,black)
 box(4.21,.65,1.74,.2,.7,1.06,black)
 box(3.69,.42,1.74,.94,.14,1.05,0x302f30)
 const yellow=0xeab347
 box(3.51,.25,2.99,.7,.38,.78,yellow,0,-.39)
 box(3.73,.59,3.08,.2,.58,.78,yellow,0,-.39)
 for(const s of [-1,1])box(3.48-s*.125,.48,2.98+s*.305,.61,.24,.12,yellow,0,-.39)
 for(const s of [-1,1]){
  const z=s>0?.65:3.91
  const item=(x,y,v,w,h,d,c)=>box(x,y,z+s*v,w,h,d,c)
  block(2.2,z,3.78,.82)
  item(2.2,.81,0,3.78,.095,.82,wood)
  item(2.2,.69,0,3.66,.15,.7,dark)
  for(const x of [.7,3.7]){
   item(x,.42,0,.59,.74,.72,wood)
   for(let i=0;i<3;i++){
    item(x,.2+i*.22,.371,.53,.2,.045,dark)
    item(x,.24+i*.22,.407,.19,.027,.04,0x936632)
   }
  }
  // Beige desktop chassis and deep CRT with a curved face.
  const x=s>0?1.88:2.29
  item(x,.937,-.12,.54,.15,.45,ivory)
  item(x-.13,.96,.11,.19,.025,.015,iron)
  item(x+.19,.94,.12,.03,.025,.02,0xffdf9d)
  item(x,1.05,-.08,.32,.09,.29,0xbdb9aa)
  item(x,1.27,-.19,.34,.32,.31,ivory)
  item(x,1.28,-.018,.47,.41,.16,ivory)
  item(x,1.3,.068,.399,.31,.02,iron)
  item(x,1.3,.084,.369,.279,.028,0x172d2c)
  for(let i=0;i<5;i++)item(x-.1,1.37-i*.021,.102,.08+.017*(i%3),.006,.006,0x899948)
  for(let i=0;i<8;i++)item(x,1.438,-.125-i*.025,.25,.006,.009,iron)
  item(x,.878,.27,.49,.042,.17,ivory)
  for(let i=0;i<4;i++)item(x,.903,.215+i*.034,.43,.012,.024,0xaaa599)
  orb(x+.34,.89,z+s*.27,.078,.055,.12,ivory)
  // Simplified TV and radio while the detailed model loads.
  item(3.69,1.088,0,.598,.46,.376,s>0?wood:black)
  item(3.65,1.088,.192,.43,.36,.024,iron)
  item(3.65,1.088,.21,.39,.32,.026,glass)
  item(3.65,1.418,0,.344,.2,.135,s>0?0x42766c:0x84372a)
  item(3.59,1.418,.069,.164,.16,.012,black)
  item(3.03,1.02,-.18,.32,.32,.22,black)
  item(3.03,1.08,-.062,.26,.12,.025,ivory)
  orb(3.03,.951,z-s*.047,.093,.092,.051,iron)
  item(3.16,.869,.17,.36,.02,.24,0x40594d)
  for(let i=0;i<6;i++)item(3.04+i*.048,.9,.16,.028,.053,.092,i%2?black:0xb39889)
  for(let i=0;i<4;i++)item(.78,.87+i*.021,.08,.49,.021,.32,i%2?ivory:0xb39889)
  const chair=x+(s>0?-.16:.17),v=.89
  block(chair,z+s*v,.52,.53)
  item(chair,.48,v,.5,.06,.48,wood)
  for(const k of [-1,1]){
   item(chair+k*.205,.25,v-.19,.045,.48,.045,dark)
   item(chair+k*.205,.51,v+.19,.045,.96,.045,dark)
  }
  item(chair,.87,v+.2,.49,.18,.047,wood)
 }
 api.part(22)
}
