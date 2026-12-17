// Procedural vehicle loop and distance-filtered transients. No external samples.
export function soundscape(c,destination=c.destination,environment=null){
 const out=c.createDynamicsCompressor(),motor=c.createGain();
 const limit=c.createWaveShaper();
 limit.curve=Float32Array.from({length:4097},(_,i)=>.98*Math.tanh((i/2048-1)*1.22));
 out.connect(limit);limit.connect(destination);motor.connect(out);motor.gain.value=0;
 let effects=out;
 if(environment){
  effects=c.createDynamicsCompressor();effects.threshold.value=-13;
  effects.connect(environment);
 }
 const noise=c.createBuffer(1,c.sampleRate*3,c.sampleRate),samples=noise.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
 function voice(type,freq,dest){
  const g=c.createGain(),filter=c.createBiquadFilter();
  let src;
  if(type==='noise'){
   src=c.createBufferSource();src.buffer=noise;src.loop=true;
  }else{src=c.createOscillator();src.type=type}
  filter.frequency.value=freq;src.connect(filter);filter.connect(g);g.connect(dest);
  return {src,g:g.gain,cut:filter.frequency};
 }
 const parts=['sawtooth','triangle','noise'].map((type,i)=>{
  const v=voice(type,[145,240,390][i],motor);v.g.value=[.14,.064,.18][i];v.src.start();return v
 });
 out.threshold.value=-13;out.ratio.value=9;out.knee.value=7;
 out.attack.value=.002;out.release.value=.21;
 let next=0,duckUntil=0;
 function hit(type,hz,level,duration,t,pan=0){
  const p=c.createStereoPanner();p.pan.value=pan;p.connect(effects);
  const {src,g,cut}=voice(type,hz,p);
  const pitch=type==='noise'?cut:src.frequency;
  pitch.setValueAtTime(hz,t);pitch.exponentialRampToValueAtTime(hz*.23,t+duration);
  g.setValueAtTime(.001,t);g.linearRampToValueAtTime(level,t+.006);
  g.exponentialRampToValueAtTime(.0001,t+duration);
  if(type==="noise")src.start(t,Math.random()*2);else src.start(t);src.stop(t+duration+.02);
 }
 const wind=voice('noise',480,effects);
 wind.g.value=.034;wind.src.start();
 let bird=3,thunder=14,distant=8,beat=0;
 function note(hz,t,duration,volume,pan=0,type='triangle'){
  const p=c.createStereoPanner();p.pan.value=pan;p.connect(effects);
  const {src,g}=voice(type,1320,p);
  src.frequency.value=hz;
  g.setValueAtTime(.0001,t);
  g.linearRampToValueAtTime(volume,t+Math.min(.28,duration*.24));
  g.exponentialRampToValueAtTime(.0001,t+duration);
  src.start(t);src.stop(t+duration+.02);
 }
 function theme(notes){
  const now=c.currentTime;
  notes.forEach((hz,i)=>{
   const t=now+i*.49;
   note(hz,t,2.27,.058,.24);
   note(hz*1.004,t+.055,2.11,.039,-.36,'sine');
   if(i%2===0){note(hz*.5,t,2.55,.07);hit('noise',282,.17,.92,t,.1)}
  });
 }
 return {
  connect(){note(587.33,c.currentTime,.24,.1);note(880,c.currentTime+.13,.34,.1)},
  resolve(){theme([293.66,440,523.25,659.25,587.33])},
  ambience(clock,progress){
   const t=c.currentTime;
   wind.cut.setTargetAtTime(610+187*Math.sin(clock*.63),t,.23);
   if(clock>bird){
    bird=clock+12+Math.random()*9;
    for(let i=0;i<3;i++)note(2200+Math.sin(i*4)*430,t+i*.18,.24,.015,-.69,'sine');
   }
   if(clock>thunder){
    thunder=clock+27+Math.random()*14;
    for(let i=0;i<5;i++)hit('noise',236-i*21,.25,3.7,t+i*.31,.62);
   }
   if(clock>distant){
    distant=clock+9+Math.random()*10;
    for(let i=0;i<3;i++){
     hit('noise',2400,.09,.12,t+i*.148,-.72);
     hit('noise',530,.15,.53,t+i*.148+.04,-.59);
    }
   }
   if(!environment&&(progress>=50||clock>290)&&clock>=beat){
    beat=clock+.55;note(110,t,.64,.063);note(164.81,t,.42,.045,.3);
    hit('noise',270,.24,.51,t,-.25);
   }
  },
  finale(winner){
   theme(winner===0?[146.83,220,293.66,349.23,440,293.66]:[174.61,164.81,146.83,110,98,73.42]);
  },
  start(){
   bird=3;thunder=14;distant=8;beat=0;
   theme([146.83,220,261.63,246.94,196,146.83,110]);
   const t=c.currentTime;
   for(let i=0;i<5;i++){
    hit('noise',610+i*120,.26,.19,t+i*.09);
    hit('triangle',86+i*11,.17,.28,t+i*.09);
   }
  },
  idle(){motor.gain.setTargetAtTime(0,c.currentTime,.09)},
  drive(speed,small,turn){
   const t=c.currentTime,r=Math.min(1,Math.abs(speed)/10+turn*.19);
   motor.gain.setTargetAtTime(t<duckUntil?.1:.52+r*.26,t,.11);
   const hz=(small?45:34)+r*42+Math.sin(t*13)*1.4;
   parts[0].src.frequency.setTargetAtTime(hz,t,.11);
   parts[1].src.frequency.setTargetAtTime(hz*2.04,t,.11);
   parts[2].cut.setTargetAtTime(230+r*720,t,.09);
   if(r>.04&&t>=next){
    hit('noise',2600,.078,.09,t);hit('triangle',570,.036,.052,t+.022);
    next=t+.065/(r+.19);
   }
  },
  blast(kind,d,pan,force=8){
   const t=c.currentTime,v=1/(1+d*(['shot','impact','burst'].includes(kind)?.016:.038)),big=kind==='burst',metal=kind==='impact';
   if(['wood','steel','stone'].includes(kind)){
    const power=v*Math.min(1,force/8);
    hit('sine',122,power*.65,.48,t,pan);
    if(kind==='steel'){
     for(const hz of [389,675,1137])hit('sine',hz,.17*power,.46,t,pan);
     hit('noise',4300,power,.28,t,pan);
    }else{
     const wood=kind==='wood';
     for(let i=0;i<6;i++)hit('noise',wood?2700+i*155:740+i*246,power*.41,wood?.087:.24,t+i*.032,pan);
     if(wood)hit('triangle',265,power*.3,.21,t,pan);
    }
    return;
   }
   if(kind==='shot'){
    // Dry crack, low body and scattered outdoor reflections.
    const close=d<16;
    if(close)duckUntil=t+.46;
    hit('triangle',228,.39*v,.32,t+.009,pan);
    hit('sine',87,.85*v,.94,t+.053,pan);
    hit('noise',1270,1.27*v,.71,t+.03,pan);
    hit('noise',close?10500:3200,.95*v,.061,t,pan);
    hit('noise',1960,.92*v,.38,t+.008,pan);
    hit('noise',475,1.75*v,1.68,t+.019,pan);
    hit('sine',112,.58*v,.52,t+.026,pan);
    hit('triangle',168,.19*v,.32,t+.037,pan);
    if(close){
     motor.gain.cancelScheduledValues(t);
     motor.gain.setValueAtTime(.12,t);
     hit('noise',1780,.24,.135,t+.42,pan);
     hit('triangle',276,.073,.092,t+.46,pan);
    }
    for(let i=0;i<11;i++){
     const delay=.105+i*.057+Math.random()*.027;
     hit('noise',1550-delay*1340,.27*v*Math.exp(-delay*2.2),1.65-delay,t+delay,i%2?-.74:.63);
    }
    return;
   }
   if(big||metal){
    duckUntil=Math.max(duckUntil,t+.27);
    hit('noise',3100,1.44*v,.22,t,pan);
    hit('noise',795,1.85*v,big?2.22:1.06,t+.017,pan);
    hit('triangle',171,.47*v,.43,t+.011,pan);
    hit('sine',94,.91*v,big?1.57:.89,t+.035,pan);
    for(const k of [0,1,2])hit('noise',1460-k*340,.64*v,1.23,t+.12+k*.114,pan*.72);
   }
   hit('noise',metal?6200:3900*v,.82*v,.17,t,pan);
   hit('sine',metal?290:99,.62*v,big?1.35:.64,t,pan);
   hit('noise',metal?1250:690,.96*v,big?2.6:.95,t+.012,pan);
   hit('noise',980,.28*v,1.4,t+.19,-pan*.55);
  }
 };
}
