// Elevations in metres. See references/photos/{4,5,jx-1}.jpg.
export function detailing({box,cyl,orb,sign}){
 const ash=0xbcbab3,ivory=0xe3e2dc,shadow=0x56514b,bronze=0x936632
 const walnut=0x49352a,glass=0x314044,slate=0x554d4b
 function windowBay(x,y,z,w,h,frame=walnut){
  box(x,y,z+.04,w+.45,h+.53,.1,ash)
  box(x,y,z+.11,w+.2,h+.19,.07,shadow)
  box(x,y,z+.165,w,h,.05,glass)
  for(const s of [-1,1]){
   box(x+s*(w+.3)/2,y,z+.186,.12,h+.4,.23,ivory)
   box(x,y+s*(h+.25)/2,z+.2,w+.54,.16,.31,ivory)
   box(x+s*w*.48,y,z+.21,.07,h,.09,frame)
  }
  for(const q of [-.25,0,.25])box(x+w*q,y,z+.218,.05,h,.073,frame)
  for(const q of [-.23,.22,.36])box(x,y+h*q,z+.227,w,.052,.066,frame)
  box(x,y+h*.5+.29,z+.25,w+.68,.1,.35,ash)
 }
 function door(x,y,z,w,h,east=false){
  const panel=east?(u,v,t,a,b,d,c)=>box(x+t-z,v,z-(u-x),d,b,a,c):box
  const knob=east?(u,v,t,a,b,d,c)=>orb(x+t-z,v,z-(u-x),d,b,a,c):orb
  panel(x,y+h/2,z+.13,w+.58,h+.12,.27,ivory)
  panel(x,y+h/2,z+.255,w+.25,h+.01,.11,shadow)
  for(const s of [-1,1]){
   const u=x+s*w/4
   panel(u,y+h/2,z+.32,w*.49,h,.12,walnut)
   for(const k of [.18,.51,.84]){
    panel(u,y+h*k,z+.399,w*.392,h*.261,.06,0x794c39)
    panel(u,y+h*k,z+.439,w*.337,h*.214,.025,walnut)
   }
   panel(x+s*.117,y+h*.47,z+.48,.074,.34,.046,bronze)
   knob(x+s*.117,y+h*.47,z+.54,.064,.064,.058,0xe8c481)
  }
  panel(x,y+h+.11,z+.28,w+1,.18,.53,ash)
  panel(x,y+h+.24,z+.31,w+1.18,.09,.62,ivory)
 }
 function inscription(text,x,y,z,gap,size){
  ;[...text].forEach((c,i)=>sign(c,x+(i-(text.length-1)/2)*gap,y,z,size,size,'gold'))
 }
 function order(x,z,h,w){
  for(const s of [-1,1]){
   const u=x+s*(w/2+.94)
   box(u,h*.49,z+.17,1.06,h*.98,.36,ash)
   for(const k of [-1,1])box(u+k*.456,h*.5,z+.39,.084,h-.9,.13,ivory)
   for(const y of [1,1.27,h-1.2,h-.83,h-.62])box(u,y,z+.23,1.39,.16,.58,ivory)
   for(let i=0;i<9;i++)box(u,.4+i*.48,z+.369,1.02,.018,.04,shadow)
  }
 }
 function coping(x,z,w,d,h){
  box(x,h+.41,z,w+.64,.18,d+.66,slate)
  box(x,h+.53,z,w+.24,.09,d+.28,0x8d5844)
  for(const s of [-1,1]){
   const f=z+s*(d/2+.28)
   for(const [dy,t,a,c] of [[-.99,.08,.26,ash],[-.78,.09,.26,shadow],[-.51,.08,.32,ivory],[.03,.085,.66,ash]])
    box(x,h+dy,f,w+.56,t,a,c)
   for(let i=.25;i<w;i+=.46)box(x-w/2+i,h-.39,f,.18,.2,.29,ivory)
   for(const k of [-1,1]){
    const u=x+k*(w/2-.6)
    cyl(u,(h-.76)/2,f,.068,.068,h-.76,0x575750,10)
    for(let y=1.3;y<h-.9;y+=3.8)cyl(u,y,f,.1,.1,.106,bronze,10)
   }
  }
 }
 function entrance(x,z,w,h,library){
  order(x,z,h,w)
  const pitch=(w-2.1)/3
  door(x,1.05,z,library?2.36:2.65,library?3.54:3.23)
  for(const s of [-1,1]){
   windowBay(x+s*pitch,2.81,z,1.68,2.47)
   box(x+s*(pitch*.5),2.72,z+.26,.57,.39,.091,0x354543)
   for(let i=0;i<3;i++)box(x+s*pitch*.5,2.79-i*.079,z+.318,.38,.015,.027,bronze)
  }
  if(library){
   for(let i=-1;i<=1;i++)windowBay(x+i*pitch,8.68,z,1.93,2.88)
   box(x,5.31,z+.22,13.76,.12,.37,ash)
   box(x,5.47,z+.18,13.76,.15,.27,ivory)
   box(x,12.38,z+2.25,14,.18,4.51,ash)
   for(let i=-2;i<=2;i++)box(x+i*2.58,12.23,z+2.25,.19,.19,4.49,ivory)
   for(const a of [-1,0,1]){
    cyl(x+a*pitch,11.93,z+2,.032,.032,.75,bronze)
    orb(x+a*pitch,11.47,z+2,.23,.31,.23,0xffdf9d)
   }
   for(const s of [-1,1]){
    const u=x+s*6.56
    for(let j=0;j<7;j++){
     const y=1.47-j*.15,d=z+4.89+j*.37
     box(u,y*.5,d,.69,y,.37,ash)
     box(u,y,d,.77,.09,.37,ivory)
    }
   }
  }else{
   for(const a of [-1,0,1])for(const s of [-1,1]){
    for(const y of [6.88,10.85])windowBay(x+a*pitch+s*.79,y,z,1.04,1.93)
   }
   box(x,4.92,z+.21,4.08,.39,.51,ash)
   // Low relief on the tympanum. A stylised fossil motif pending measured tracings.
   const f=z+1.34
   for(const s of [-1,1]){
    for(let i=0;i<11;i++){
     const t=i/10
     orb(x+s*(1.28+3.14*t),15.49+.39*Math.sin(t*Math.PI),f,.185,.061,.082,shadow)
     if(i<5)box(x+s*(1.28+i*.31),15.32+i*.034,f,.055,.39-i*.047,.11,shadow,s*.31)
    }
   }
   orb(x,15.63,f,1.31,.17,.089,shadow)
   for(let i=-3;i<=3;i++)box(x+.28*i,15.52,f,.061,.7-.055*Math.abs(i),.13,shadow,i*.08)
  }
 }
 function science(){
  order(102,56.5,10.25,14.4)
  for(const x of [97.8,102,106.2]){
   windowBay(x,7.64,56.5,2.56,2.19,ivory)
   if(x===102)door(x,1.5,56.81,2.14,2.76)
   else{
    box(x,1.96,57,2.54,.93,.23,ash)
    windowBay(x,3.34,56.9,1.87,1.68,ivory)
   }
   for(let i=0;i<9;i++){
    const a=(i+.5)*Math.PI/9
    box(x+.59*Math.cos(a),4.43+.59*Math.sin(a),57,.043,1.17,.064,bronze,a-Math.PI/2)
   }
   box(x,4.44,57,2.47,.08,.077,bronze)
  }
  inscription('健雄院',102,10.53,60.59,1.86,.84)
  box(102,5.94,56.9,2.44,.51,.1,bronze)
  inscription('科学馆',102,5.94,56.965,.43,.28)
  for(const k of [-1,1]){
   for(let i=0;i<10;i++){
    const t=1.9-i*.15,d=60.385+i*.37
    box(102+k*6.97,t/2,d,.59,t,.37,ash)
    box(102+k*6.97,t,d,.72,.09,.37,ivory)
   }
  }
 }
 function jinling(){
  door(156,.8,-42,2.72,3.01,true)
  ;[...'金陵院'].forEach((c,i)=>sign(c,158.2,4.26,-42-(i-1)*.91,.62,.62,'vertical'))
  for(const x of [104,150]){
   for(const s of [-1,1]){
    const u=x+s*5.56
    for(let i=0;i<18;i++)box(u,1.2+i*.556,-27.94,i%2?.76:1.04,.5,.21,ash)
   }
  }
 }
 return {entrance,coping,science,jinling}
}
