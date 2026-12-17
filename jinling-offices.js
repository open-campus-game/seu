// Three two-storey ranges around an east-facing yard. Dimensions inferred
// from the gap between the electronics building and the perimeter walk.
export function jinlingOffices({box,block,poly}){
 const brick=0x696b73,stone=0x94938f,frame=0x524e47,glass=0x314044
 const tile=0x484d50,cap=0x626669,wood=0x49352a
 // Align both gables with the east face of Jinling at x=156.
 const east=156,westWing=east-12,courtX=east-4.5,doorX=east-9
 function range(x,z,length,back){
  // u follows the ridge, v crosses it. The back range runs north-south.
  const point=(u,y,v)=>back?[x-v,y,z+u]:[x+u,y,z+v]
  function slab(u,y,v,w,h,d,c,slope=0){
   box(...point(u,y,v),w,h,d,c,0,back?-Math.PI/2:0,slope)
  }
  block(x,z,back?6:length,back?length:6)
  slab(0,3.29,0,length,6.58,6,brick)
  slab(0,.32,0,length+.04,.64,6.12,stone)
  slab(0,3.33,0,length+.06,.13,6.16,stone)
  function windowAt(u,y,v,end=false){
   function bar(a,b,t,w,h,d,c){
    if(end)slab(u+t,y+b,v+a,d,h,w,c)
    else slab(u+a,y+b,v+Math.sign(v)*t,w,h,d,c)
   }
   bar(0,0,.045,1.64,1.95,.1,frame)
   bar(0,0,.105,1.44,1.73,.04,glass)
   for(const k of [-1,1])bar(k*.25,0,.15,.052,1.75,.06,stone)
   bar(0,.37,.15,1.5,.075,.06,stone)
   bar(0,-1,.12,1.89,.13,.36,stone)
   bar(0,1,.07,1.84,.1,.23,stone)
  }
  for(const s of [-1,1]){
   for(const y of [1.88,5.06]){
    for(let i=0;i<(back?7:3);i++){
     const u=(i-(back?3:1))*3
     if(back&&s===-1&&(Math.abs(u)>4||(!u&&y<3)))continue
     windowAt(u,y,s*3)
    }
    if(!back)for(const k of [-1,1])windowAt(length/2,y,k*1.37,true)
   }
   const gable=s*length/2
   poly([point(gable,6.54,-3),point(gable,7.96,0),point(gable,6.54,3)],
    back?[0,0,-s*.15]:[-s*.15,0,0],brick)
   const angle=s*Math.atan(.46),span=length+.84
   slab(0,7.22,s*1.72,span,.14,3.8,tile,angle)
   for(let i=0;i<=length*4;i++)
    slab(span*(i/(length*4)-.5),7.31,s*1.72,.065,.073,3.8,cap,angle)
   for(let j=1;j<10;j++)
    slab(0,8.08-j*.156,s*j*.34,span,.046,.066,frame,angle)
   slab(0,6.36,s*3.4,span,.18,.16,frame)
  }
  slab(0,8.14,0,length+1.05,.22,.28,cap)
 }
 range(westWing,1,22,true)
 for(const s of [-1,1])range(courtX,1+s*8,9,false)
 // The office door is on the far wall. The mouth of the yard stays open.
 box(doorX+.09,1.46,1,.2,2.92,2.36,frame)
 for(const s of [-1,1]){
  box(doorX+.21,1.41,1+s*.53,.1,2.74,1.02,wood)
  box(doorX+.28,1.87,1+s*.53,.05,1.37,.83,glass)
  box(doorX+.34,1.13,1+s*.12,.06,.34,.05,stone)
 }
 box(doorX+.61,3.01,1,1.59,.17,3.26,stone)
 box(courtX,-.018,1,9,.1,10,0xb5ac9d)
}
