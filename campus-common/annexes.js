// Interpretive details for secondary buildings. Window and roof dimensions
// follow the existing blocks. These are not surveyed elevations.
export function annexes({box,block}){
 const iron=0x484945,stone=0xbdbeb9,brick=0x986854,glass=0x314044,wood=0x634833
 function workshop(x){
  box(x,2.21,-113,11.98,4.42,14,brick)
  block(x,-113,12,14)
  for(const s of [-1,1]){
   box(x+s*1.09,1.66,-105.9,2.14,3.32,.18,wood)
   for(let j=-3;j<=3;j++)box(x+s*1.09+j*.28,1.65,-105.79,.035,3.24,.055,iron)
   for(const y of [.38,2.95])box(x+s*1.09,y,-105.74,2.06,.105,.06,iron)
   box(x+s*.19,1.46,-105.68,.075,.41,.1,stone)
   const u=x+4.03*s
   box(u,2.47,-105.91,2.7,2.38,.19,glass)
   for(let i=-2;i<=2;i++)box(u+i*.67,2.47,-105.78,.055,2.46,.08,iron)
   for(let i=-2;i<=2;i++)box(u,2.47+i*.59,-105.78,2.74,.055,.08,iron)
   box(u,1.19,-105.79,2.96,.15,.44,stone)
   box(x+s*5.85,2.23,-105.86,.26,4.46,.45,stone)
   box(x+s*5.77,1.94,-105.53,.11,3.88,.11,iron)
   // Narrow roof lights along each slope.
   box(x+s*2.85,5.72,-113,1.95,.11,9.5,glass,-s*Math.atan2(2.24,6))
   for(let j=-4;j<=4;j++)box(x+s*2.85,5.79,-113+j,2,.08,.065,iron,-s*Math.atan2(2.24,6))
  }
  box(x,3.62,-105.36,5.18,.14,1.58,iron)
  for(let i=-3;i<=3;i++)box(x,5.32+i*.135,-105.96,2.22-Math.abs(i)*.28,.09,.16,iron)
 }
 function southCollege(){
  // North elevation, 1963 rebuilding. Three grey-brick floors on a pale podium.
  const x=-158,cream=0xd5c8a6,blue=0x696b73,soffit=0x555750
  block(x,65,90,18)
  box(x,2.04,65,90.24,4.08,18.24,cream)
  box(x,9.52,65,90,10.88,18,blue)
  for(const [y,h,d,c] of [[.32,.64,18.54,stone],[3.84,.15,18.6,cream],[4.1,.14,18.46,soffit],[14.93,.24,19.45,cream],[15.12,.15,19.62,iron]])
   box(x,y,65,91,h,d,c)
  for(const side of [-1,1]){
   const face=(u,y,t,w,h,d,c)=>box(x+u,y,65+side*(9+t),w,h,d,c)
   for(let j=-6;j<=6;j++){
    const u=j*6.72
    if(!j)continue
    for(let level=0;level<4;level++){
     const y=2.04+3.61*level
     face(u,y-1.14,.27,5.1,.15,.54,cream)
     for(const k of [-1,1]){
      const v=u+k*1.21
      face(v,y,.15,1.94,2.18,.13,iron)
      face(v,y-.09,.224,1.66,1.91,.04,glass)
      face(v,y+.48,.27,1.75,.09,.07,iron)
      face(v,y-.32,.27,.07,1.49,.07,iron)
      for(const t of [-1,1])face(v+t*.96,y,.19,.13,2.22,.38,level?blue:cream)
      if(!level)for(let r=-3;r<=3;r++)face(v+r*.21,y,.31,.033,2,.05,iron)
     }
    }
    if(j%2===0)face(u+3.2,7.6,.35,.12,14.6,.15,stone)
   }
   face(0,9.3,.1,6.65,10.97,.28,iron)
   for(let j=-1;j<=1;j++){
    face(j*2.04,9.3,.26,1.69,10.6,.06,glass)
    face(j*1.65,1.7,.2,1.6,3.4,.25,iron)
    face(j*1.65,1.96,.36,1.42,2.4,.08,glass)
   }
   for(const j of [-3,-1,1,3])face(j*1.02,9.36,.48,.34,11.1,.98,stone)
   for(let j=0;j<3;j++)face(0,4.67+j*3.61,.48,6.42,1.08,.86,stone)
   face(0,3.54,1.21,7.8,.56,2.65,cream)
   face(0,3.89,1.22,8.12,.13,2.86,stone)
   for(let j=-16;j<=16;j++)face(j*.22,3.56,2.55,.038,.46,.05,stone)
  }
  for(const side of [-1,1])for(let j=0;j<4;j++)for(let k=-2;k<=2;k++){
   box(x+side*45.14,2.04+j*3.61,65+k*3,.11,2,1.52,glass)
   box(x+side*45.2,.96+j*3.61,65+k*3,.42,.14,1.84,cream)
  }
 }
 function power(){
  for(const x of [-176,-162,-136,-122]){
   box(x,7.36,193.14,1.31,14.72,.94,brick)
   box(x,7.36,192.61,.22,14.72,.19,iron)
   for(let j=0;j<4;j++)box(x,1+j*3.55,192.61,.35,.12,.25,stone)
  }
  for(const x of [-170,-128]){
   box(x,15.84,204,7.4,2.2,6,stone)
   box(x,17,204,7.9,.21,6.4,iron)
   for(let i=0;i<7;i++)box(x,15.14+i*.22,200.93,6,.13,.19,iron)
  }
  for(const z of [160,175,188]){
   box(-166.18,2.16,z,.8,4.32,4.72,iron)
   for(let j=0;j<21;j++)box(-165.73,.19+j*.19,z,.14,.17,4.42,0x94938f)
   box(-165.35,4.48,z,2.3,.18,5.6,iron)
   block(-166.18,z,.8,4.72)
  }
 }
 return {workshop,southCollege,power}
}
