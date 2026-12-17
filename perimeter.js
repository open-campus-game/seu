// Local metres. Gate nodes in extended.osm project to (168,74), (-310,28)
// and (3,286). Align openings with the playable edge and existing south gate.
const runs=[
 [-305,23,-305,-149],[-305,-149,0,-149],[0,-149,0,-199],
 [0,-199,167,-199],[167,-199,167,69],[167,79,167,280],
 [167,280,100,280],[100,280,100,283],[-100,283,-100,280],
 [-100,280,-186,280],[-186,280,-186,96],[-186,96,-305,96],[-305,96,-305,33]
]
export const wallPath=runs.concat([[-100,283,-8,283],[8,283,100,283]])
 .map(([x,z,u,v])=>`M${x} ${z}L${u} ${v}`).join('')
export function perimeter({box,block,orb}){
 const stone=0xafa89a,cap=0x575753,brick=0x78736a,iron=0x353934
 for(const [x,z,u,v] of runs){
  const vertical=x===u,length=Math.abs(u-x)+Math.abs(v-z)
  function course(t,y,w,h,d,c){
   box(x+(u-x)*t,y,z+(v-z)*t,vertical?d:w,h,vertical?w:d,c)
  }
  course(.5,1.14,length,2.3,.36,brick)
  course(.5,.22,length,.44,.49,0x605e58)
  course(.5,2.32,length,.16,.54,cap)
  const n=Math.ceil(length/5.8)
  for(let i=0;i<n;i++){
   course(i/n,1.25,.52,2.5,.57,stone)
   course(i/n,2.53,.65,.14,.69,cap)
  }
 }
 // Across the street from the south entrance.
 box(0,-.15,312,200,.24,19,0x89837a)
 box(0,1.22,319,200,2.46,.5,brick)
 box(0,2.49,319,200,.14,.68,cap)
 for(let x=-99;x<=99;x+=6)box(x,1.35,319,.62,2.72,.72,stone)
 for(const [x,z,s] of [[167,74,1],[-305,28,-1]]){
  for(const side of [-1,1]){
   const a=z+side*5
   block(x,a,1.35,1.35)
   box(x,1.84,a,1.24,3.68,1.24,stone)
   box(x,.28,a,1.46,.56,1.46,cap)
   box(x,3.7,a,1.58,.23,1.58,cap)
   box(x,3.91,a,.97,.19,.97,stone)
   orb(x,4.27,a,.29,.29,.29,0xf3e3bf)
   const b=a-side*.61
   block(x-s*2.6,b,4,.18)
   for(let i=0;i<=20;i++)box(x-s*(.6+i*.2),1.14,b,.045,2.22,.055,iron)
   for(const y of [.24,1.76,2.08])box(x-s*2.6,y,b,4.08,.095,.09,iron)
  }
  // Tree-lined street seen through the open leaves.
  box(x+s*8,-.15,z,14,.24,68,0x89837a)
  box(x+s*16,1.1,z,1,2.3,68,brick)
  for(let i=-2;i<=2;i++){
   const h=7+Math.abs(i)*1.6
   box(x+s*23,h/2,z+i*15,10,h,14.8,i%2?0xb9ab96:0xa39b88)
   box(x+s*23,h,z+i*15,11,.42,15,cap)
   for(let y=2;y<h-1;y+=3)for(let j=-2;j<=2;j++){
    box(x+s*17.96,y,z+i*15+j*2.7,.14,1.68,1.48,iron)
    box(x+s*17.86,y-.86,z+i*15+j*2.7,.3,.13,1.76,stone)
   }
  }
 }
}

// Feeding the same rectangles to paving, curbs, planting and the guide map
// keeps the joins open, even where a narrow path meets a plaza.
export function connections(road){
 function link(x,z,u,v,w=4){
  road((x+u)/2,(z+v)/2,Math.abs(u-x)+w,Math.abs(v-z)+w)
 }
 link(-314,28,-212,28,6);link(-246,28,-246,9)
 link(-246,-103,-212,-103);link(-112,-109,-112,-96)
 link(-17,81,0,81,6);link(-112,-4,-64,-4)
 link(-49,34,-30,34);link(29,34,58,34)
 link(58,-31,58,-71);link(48,-71,83,-71)
 link(-4,-71,-4,-60);link(3,-142,12,-142)
 link(164,-42,158,-42,6);link(164,1,149,1,5);link(114.5,-15,114.5,-10,5)
 // Follow the back of the office court before rejoining the north-south lane.
 link(136,-15,136,18,5);link(136,18,142.5,18,5)
 link(142.5,74,175,74,7);link(162,74,162,139)
 link(160,219,146,219);link(6,175,16,175)
 link(-64,205,-64,222);link(-54,221,-54,239)
 // South campus entrances and the passage beneath the covered bridge.
 link(0,255,-19,255,5);link(0,252,25,252,5)
 link(-54,232,-54,243,5);link(62.5,232,62.5,241,5)
 link(124,219,124,181,5)
 link(126,219,126,237,5);link(100,254,108,254,4)
 link(-149,193,-149,186)
 link(-54,268,-54,275);link(61,265,61,276)
 link(-54,143,-54,154);link(60,143,60,151)
 link(-64,-31,-58,-31);link(-71,-52,-64,-52);link(-64,-52,-64,-44)
 link(-49,34,-49,42);link(45,34,45,42);link(126,-4,126,14)
 link(53,-142,53,-136);link(-4,-109,-4,-71)
 link(-54,205,-54,222);link(-143,171,-143,186)
 link(-214,-86,-216,-86);link(-214,-64,-216,-64)
 link(-204,-87,-213,-87)
 link(-157,50,-157,55);link(-176,-103,-176,-106)
}
