// Ground-floor passage under the existing west gallery. The measured map
// polygon gives the court, not the position of each column or planting bed.
export function court({box,block,orb},unit){
 const stone=0xbdbeb9,cap=0x827e74,iron=0x484945,wood=0x634833,glass=0x314044
 unit(116,175,19,8,4,0xaca187,-Math.PI/2,'court',3.55,3.55)
 box(114,3.59,175,12.4,.24,19,cap)
 for(const x of [110,114,118]){
  box(x,3.38,175,.33,.26,5.6,stone)
  box(x,3.21,175,.19,.07,1.32,0xffdf9d)
 }
 for(const s of [-1,1]){
  const z=175+s*6
  box(116,1.78,z,8,3.56,7,0xaca187)
  block(116,z,8,7)
  for(const x of [111.9,120.1]){
   box(x,1.85,z,.22,2.2,4.85,iron)
   box(x,1.85,z,.25,2,4.65,glass)
   for(let j=-3;j<=3;j++)box(x,1.85,z+j*.77,.34,2.1,.055,stone)
   box(x,2.26,z,.36,.07,4.8,stone)
   box(x,.73,z,.5,.16,5.12,stone)
  }
  for(const x of [112.25,119.75]){
   box(x,1.75,175+s*2.54,.55,3.5,.4,stone)
   box(x,.32,175+s*2.54,.65,.64,.46,cap)
  }
  box(116,1.65,175+s*2.46,3.6,1.42,.11,wood)
  box(116,1.65,175+s*2.38,3.42,1.26,.07,0x47564b)
  for(let j=-2;j<=2;j++)box(116+j*.61,1.67+(j%2)*.09,175+s*2.33,.46,.72,.025,j%2?0xd7caad:0xb9b59f)
  // Shaded walkways and the two doors into the side wings.
  const edge=175+s*7
  box(136,3.64,edge,32.5,.23,3.84,stone)
  box(136,3.48,175+s*5.18,32.5,.16,.23,cap)
  for(let i=-3;i<=3;i++){
   const x=136+i*4.88
   box(x,1.76,175+s*5.43,.34,3.52,.34,stone)
   block(x,175+s*5.43,.36,.36)
   box(x,.29,175+s*5.43,.45,.58,.45,cap)
  }
  box(136,1.61,175+s*9,3.84,3.22,.65,iron)
  for(const t of [-1,1]){
   box(136+t*.83,1.5,175+s*8.62,1.6,2.95,.15,wood)
   box(136+t*.83,1.91,175+s*8.52,1.36,1.6,.07,glass)
   box(136+t*.16,1.24,175+s*8.45,.05,.41,.07,stone)
  }
  const x=136+s*7.6
  block(x,175,6.2,5.8)
  box(x,.19,175,6.2,.38,5.8,cap)
  box(x,.4,175,5.96,.12,5.56,0x829354)
  for(const t of [-1,1]){
   box(x+t*3,.45,175,.28,.14,5.96,stone)
   box(x,.45,175+t*2.84,6.2,.14,.27,stone)
   for(let k=-2;k<=2;k++)orb(x+k,.74,175+t*2,.77,.48,.71,k%2?0x657346:0x75814c)
   for(let j=0;j<4;j++)box(x,.56,175+t*(2.55+j*.13),3.8,.085,.11,wood)
  }
 }
}

// Small architectural details use the campus batches, including the stone and wood finishes.
export function gallery({box,orb,cyl}){
 const bronze=0x634833,iron=0x484945,stone=0xbdbeb9,lit=0xffdf9d
 for(const side of [-1,1]){
  const wall=175+side*2.5
  box(116,.25,wall,8,.5,.19,0x696b73)
  for(const y of [.54,2.86,3.03])box(116,y,wall,8,.09,.28,stone)
  for(const x of [112.56,119.44]){
   box(x,2.06,wall-side*.19,.33,.64,.24,bronze)
   box(x,2.06,wall-side*.23,.25,.49,.26,lit)
   for(const y of [1.86,2.06,2.26])box(x,y,wall-side*.25,.31,.025,.28,iron)
  }
  for(let i=0;i<9;i++){
   const x=110+i*1.23
   box(x,.035,175+side*1.77,1.19,.046,.19,iron)
   for(let j=0;j<10;j++)box(x-.55+j*.122,.062,175+side*1.77,.044,.017,.2,stone)
  }
  const z=175+side*5.43
  for(let i=-3;i<=3;i++){
   const x=136+i*4.88
   for(const y of [.64,3.22,3.37])box(x,y,z,.51,.105,.51,stone)
   if(i===3)continue
   const u=x+2.44
   box(u,3.48,z,4.85,.17,.56,iron)
   box(u,3.34,z,.99,.12,.23,bronze)
   box(u,3.26,z,.87,.065,.16,lit)
   for(const y of [4.15,4.72])box(u,y,z,4.88,.054,.055,iron)
   for(let j=0;j<14;j++)box(u-2.26+j*.348,4.31,z,.028,.86,.032,iron)
  }
  // Upper gallery doors and railings.
  for(const x of [121.36,131.12,140.88,150.64]){
   box(x,5.49,z,.24,3.47,.24,stone)
   box(x,5.6,z-side*.15,.14,.43,.08,lit)
  }
  box(136,7.23,175+side*7.2,32,.22,3.89,stone)
  box(136,7.07,z,32,.1,.44,iron)
  for(const x of [122.2,149.8]){
   cyl(x,1.8,175+side*8.33,.084,.084,3.6,iron)
   for(let i=0;i<3;i++)cyl(x,.22+i*1.43,175+side*8.33,.105,.105,.075,bronze)
  }
  const planter=136+side*7.6
  for(const t of [-1,1]){
   for(const k of [-1,1]){
    const x=planter+k*2.81,u=175+t*2.6
    box(x,.65,u,.21,.48,.21,iron)
    box(x,.94,u,.16,.16,.16,lit)
    box(x,1.04,u,.23,.06,.23,bronze)
   }
   for(let j=0;j<32;j++){
    const x=planter-2.6+j*.167
    orb(x,.95+.12*Math.sin(j*4.3),175+t*(2.08+.32*Math.cos(j*5)),.22,.29,.23,j%2?0x829354:0x657346)
   }
  }
 }
 for(const x of [111,113,115,117,119]){
  box(x,3.44,175,.09,.13,5.08,iron)
  for(const s of [-1,1])box(x,3.27,175+s*2.23,.1,.37,.12,iron)
 }
 for(const x of [109,120]){
  box(x,2.98,175,.14,.56,3.11,bronze)
  for(const y of [2.74,3.22])box(x,y,175,.18,.028,3.12,lit)
 }
}
