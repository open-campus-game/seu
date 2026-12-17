// East elevation faces the field. u runs north, v projects east off the brick face.
// Dimensions are estimates from references/gym/campus0–2, not survey drawings.
const face=-219.5,centre=-75,landing=3.84,run=.32,steps=24,half=2.54
export function gymFloor(x,z){
 const v=x-face,u=Math.abs(z-centre)
 if(v<0||v>5.32||u>half+steps*run)return 0
 if(u<half)return landing
 return v>=2.36?Math.max(0,landing-Math.floor((u-half)/run)*landing/steps):0
}
export function gym({box,cyl,block,sign,poly}){
 const brick=0x696b73,stone=0xa39b8e,cap=0xc8c1af,frame=0xd2c3a7,glass=0x314044
 const red=0x904735,iron=0x484845,wood=0x463329,slate=0x565551
 const pi=Math.PI
 function panel(u,y,v,w,h,d,c,tilt=0){
  box(face+v,y,centre-u,w,h,d,c,tilt,pi/2)
 }
 function post(u,y,v,rt,rb,h,c,n=16){cyl(face+v,y,centre-u,rt,rb,h,c,n)}
 function stop(u,v,w,d){block(face+v,centre-u,d,w)}
 function line(a,b,y,t,v,depth,width,c){
  panel((a+b)/2,(y+t)/2,v,Math.hypot(a-b,y-t),width,depth,c,Math.atan2(t-y,b-a))
 }
 function profile(path,v,depth,color){
  poly(path.map(([u,y])=>[face+v,y,centre-u]),[-depth,0,0],color)
 }
 function arch(u,y,r,rise,v,c,border){
  const path=[]
  for(let i=0;i<=32;i++){
   const a=i*pi/32
   const x=u+r*Math.cos(a),h=y+rise*Math.sin(a)
   if(i)line(path[i-1][0],x,path[i-1][1],h,v+.07,.19,.14,border)
   path.push([x,h])
  }
  profile(path,v,.25,c)
 }
 // Wall, plinth and roof. The brick body is set back to leave the stair aprons clear.
 panel(0,5.85,-10.75,52,11.7,21.5,brick)
 stop(0,-10.75,52,21.5)
 for(const [y,h,w,d,c] of [[.32,.64,52.3,21.9,slate],[.68,.11,52.4,22,stone],[11.53,.18,52.4,22,stone],[11.76,.22,53.32,23.1,iron]]){
  panel(0,y,-10.75,w,h,d,c)
 }
 const angle=Math.atan2(3.56,11.57)
 for(const s of [-1,1]){
  box(face-10.75+s*5.785,13.65,centre,12.14,.16,53.4,red,-s*angle)
  for(let j=-42;j<=42;j++)box(face-10.75+s*5.785,13.75,centre+j*.625,12.13,.057,.043,0x653a32,-s*angle)
  poly([[face-22.11,11.76,centre+s*26],[face+.61,11.76,centre+s*26],[face-10.75,15.34,centre+s*26]],[0,0,-s*.24],brick)
  for(const k of [-1,1])box(face-10.75+k*5.7,13.54,centre+s*26.14,12,.21,.22,cap,-k*angle)
  if(s===1)for(const u of [-19,19]){
   panel(u,13.63,-17.45,1.14,6.3,1.18,brick)
   panel(u,16.76,-17.45,1.47,.22,1.48,stone)
  }
  for(let i=-2;i<=2;i++){
   const x=face-10.75+i*3.75,z=centre+26.07*s
   for(const [y,h] of [[2.06,2.31],[6.41,3.76],[9.76,1.86]]){
    box(x,y,z,1.93,h,.2,glass)
    for(const a of [-1,0,1])box(x+.92*a,y,z+.135*s,.085,h,.09,frame)
    for(let j=0;j<=4;j++)box(x,y+(j/4-.5)*h,z+.14*s,1.91,.062,.09,frame)
    box(x,y-h/2-.07,z+.12*s,2.23,.15,.44,cap)
   }
  }
 }
 panel(0,15.49,-10.75,53.55,.19,.35,iron)
 for(let j=-37;j<=37;j++)panel(j*.7,11.37,.35,.105,.39,.86,stone)
 function window(u,y,v,w,h,pair=true){
  panel(u,y,v+.035,w+.21,h+.19,.12,iron)
  panel(u,y,v+.109,w,h,.079,glass)
  for(const k of [-1,1]){
   panel(u+k*w/2,y,v+.17,.082,h+.15,.13,frame)
   panel(u,y+k*h/2,v+.17,w+.1,.084,.13,frame)
  }
  const n=pair?4:3
  for(let i=1;i<n;i++)panel(u+w*(i/n-.5),y,v+.166,i*2===n?.139:.039,h,.1,frame)
  for(let i=1;i<4;i++)panel(u,y+h*(i/4-.5),v+.164,w,i===3?.071:.033,.09,frame)
  panel(u,y-h/2-.12,v+.15,w+.41,.15,.44,cap)
 }
 for(const s of [-1,1]){
  for(let j=0;j<=6;j++){
   const u=s*(2.04+j*3.92)
   panel(u,5.97,.09,.31,10.94,.23,brick)
   if(j===6)continue
   const mid=u+1.96*s
   if(j===2){
    panel(mid,5.97,.24,3.81,11.59,.49,brick)
    profile([[mid-2.06,11.66],[mid+2.06,11.66],[mid,13.24]],.53,1.65,brick)
    for(const k of [-1,1])line(mid,mid+k*2.13,13.29,11.64,.58,.24,.16,stone)
    window(mid,7.03,.47,2.18,4.96)
    arch(mid,9.51,1.12,1.32,.61,glass,stone)
    for(let i=1;i<6;i++)line(mid,mid+1.06*Math.cos(i*pi/6),9.51,9.51+1.26*Math.sin(i*pi/6),.69,.06,.045,frame)
    for(const k of [-1,1])panel(mid+k*1.19,7.05,.66,.139,5.04,.19,stone)
    panel(mid,3.28,.52,2.3,.59,.14,brick)
    panel(mid,1.41,.53,1.65,2.82,.21,iron)
    for(const k of [-1,1])panel(mid+k*.38,1.21,.66,.735,2.39,.084,wood)
    continue
   }
   for(const [y,h] of [[2.06,2.38],[6.61,1.9],[9.75,1.88]])window(mid,y,0,2.12,h)
   for(const y of [4.48,8.15]){
    for(const k of [-1,1]){
     panel(mid+k*1.1,y,.043,.063,.62,.11,slate)
     panel(mid,y+k*.3,.043,2.23,.065,.11,slate)
    }
   }
   if(j===0||j===4){
    post(u,5.86,.3,.071,.071,11.36,iron)
    for(let i=1;i<6;i++)post(u,i*1.97,.3,.106,.106,.094,stone)
   }
  }
  for(let j=0;j<6;j++)for(const y of [2.2,6.6,9.7])window(s*(4+j*3.92),y,-21.83,2.1,1.87)
 }
 // The arched parapet, recessed door and projecting balustraded canopy.
 panel(0,6,.22,4.42,11.87,.46,brick)
 arch(0,11.76,2.43,1.81,.53,brick,stone)
 ;[...'館育體'].forEach((c,i)=>sign(c,face+.576,12.41,centre+(i-1)*.94,.69,.69,'vertical'))
 stop(0,.44,2.72,.88)
 panel(0,5.65,.52,2.72,3.63,.18,iron)
 for(const s of [-1,1]){
  panel(.61*s,5.33,.65,1.19,2.96,.16,wood)
  for(const y of [4.47,5.29,6.17]){
   panel(.61*s,y,.74,.95,.72,.05,0x715345)
   panel(.61*s,y,.78,.82,.61,.04,wood)
  }
  post(.16*s,5.24,.86,.032,.032,.42,0xb39058)
 }
 window(0,7.1,.61,2.37,.48)
 for(const [y,w,d,h,c] of [[8.15,4.32,2.97,.28,slate],[8.36,4.6,3.2,.17,stone],[8.51,4.68,3.29,.12,cap]]){
  panel(0,y,1.56,w,h,d,c)
 }
 function baluster(u,v,y,h){
  for(const [a,b,r,t] of [[0,.14,.111,.111],[.14,.34,.073,.116],[.34,.58,.107,.067],[.58,.8,.052,.107],[.8,1,.094,.062]])
   post(u,y+(a+b)*h/2,v,r,t,(b-a)*h,stone,10)
 }
 for(const s of [-1,1]){
  const u=s*1.71
  post(u,6.03,2.39,.229,.28,4.29,stone,36)
  for(const [y,r] of [[4.04,.37],[4.22,.32],[7.82,.29],[7.96,.37]])
   post(u,y,2.39,r,r,.14,cap,28)
  stop(u,2.39,.58,.58)
  panel(s*2.04,9.36,1.63,.19,.15,2.81,cap)
  for(let i=0;i<7;i++)baluster(s*2.04,.45+i*.395,8.55,.76)
 }
 for(let j=-5;j<=5;j++)baluster(j*.4,2.97,8.55,.76)
 panel(0,9.36,2.97,4.44,.15,.23,cap)
 // Two opposed stair flights with a shared landing and turned stone railings.
 panel(0,landing/2,2.66,half*2,landing,5.32,brick)
 panel(0,landing-.12,2.66,half*2+.1,.24,5.48,stone)
 stop(0,5.28,half*2,.2)
 for(let j=-6;j<=6;j++)baluster(j*.395,5.25,landing,.93)
 panel(0,landing+1,5.25,5.33,.17,.25,cap)
 panel(0,2.54,5.36,1.54,.87,.1,0x987849)
 for(let i=-2;i<=2;i++)panel(0,2.53+i*.114,5.416,i===2?.82:1.18,.031,.025,wood)
 for(const s of [-1,1]){
  const end=half+run*steps
  for(let j=0;j<steps;j++){
   const u=s*(half+run*(j+.5)),h=landing*(1-j/steps)
   panel(u,h/2,3.84,run,h,2.96,brick)
   panel(u,h-.065,3.84,run+.035,.13,2.99,stone)
   for(const v of [2.43,5.25])baluster(u,v,h,.91)
  }
  for(const v of [2.43,5.25]){
   stop(s*(end+half)/2,v,end-half,.2)
   line(s*half,s*end,landing+1,1,v,.235,.17,cap)
   line(s*half,s*end,landing-.04,-.04,v,.27,.17,stone)
   panel(s*end,.55,v,.32,1.1,.33,stone)
   panel(s*half,landing+.5,v,.33,1.09,.34,stone)
  }
  stop(s*half,1.18,.15,2.34)
 }
}
