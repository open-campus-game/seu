// Furniture and landscaping are visual suggestions, not surveyed positions.
export function grounds({box,cyl,orb,block}){
 const iron=0x4b5a56,stone=0x85817b
 const lamps=[]
 for(const s of [-1,1]){
  for(let z=54;z<=262;z+=26){
   lamps.push([6.75*s,z])
   block(6.75*s,z,.35,.35)
  }
  for(const z of [-56,-2]){
   const x=-164+39*s
   box(x,.065,z,14.7,.034,26.3,0x98735d)
   for(const k of [-1,1]){
    box(x,.092,z+12.7*k,14,.01,.085,0xe3e2dc)
    box(x+k*7,.092,z,.085,.01,25.4,0xe3e2dc)
    const v=z+k*13.42
    cyl(x,1.96,v,.074,.084,3.92,iron)
    block(x,v,.2,.2)
    box(x,3.42,v-.74*k,.125,.14,1.64,iron)
    box(x,3.53,v-1.52*k,1.8,1.06,.095,0xd3d5c8)
    box(x,3.36,v-1.59*k,.67,.49,.052,iron)
    box(x,3.36,v-1.64*k,.59,.4,.054,0xd3d5c8)
    for(let i=0;i<16;i++){
     const a=Math.PI*i/8
     box(x+.22*Math.cos(a),3.09,v-1.84*k+.22*Math.sin(a),.034,.039,.102,0xb34d32,0,-a)
    }
   }
   box(x,.092,z,14,.01,.089,0xe3e2dc)
  }
 }
 for(const x of [-133,-146,-182,-195]){
  for(let k=0;k<3;k++){
   box(x,.22+k*.26,42+k*.66,9,.44+k*.52,.65,stone)
  }
  block(x,42.66,9,2)
 }
 for(const [x,z] of [[-12,196],[12,193],[11,236],[-11,238],[-124,48],[-203,48],[53,185],[76,185]]){
  for(const k of [-1,1])box(x+.86*k,.235,z,.16,.47,.52,stone)
  for(let i=0;i<4;i++)box(x,.52,z+i*.14-.21,2.16,.09,.11,0x72503b)
  block(x,z,2.16,.56)
 }
 return lamps
}
