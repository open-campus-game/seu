// Original D minor march. Thirteen 4/4 bars at 125 bpm lead into the title at 24.96s.
export function marchScore(c,narration=null,channels={}){
 function gain(dest,v){
  const g=c.createGain();g.gain.value=v;g.connect(dest);return g;
 }
 const limiter=c.createDynamicsCompressor();
 limiter.threshold.value=-10;limiter.knee.value=7;limiter.ratio.value=6;
 limiter.attack.value=.004;limiter.release.value=.22;limiter.connect(channels.music||c.destination);
 const music=gain(limiter,.001),hall=c.createConvolver();
 const room=c.createBuffer(2,Math.floor(c.sampleRate*2.6),c.sampleRate);
 for(let ch=0;ch<2;ch++){
  const data=room.getChannelData(ch);
  for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length)**4;
 }
 hall.buffer=room;music.connect(hall);hall.connect(gain(limiter,.39));
 function seat(pan){
  const p=c.createStereoPanner();p.pan.value=pan;p.connect(music);return p;
 }
 const left=seat(-.39),right=seat(.37),center=seat(0);
 const wave=amps=>c.createPeriodicWave(new Float32Array(amps.length),Float32Array.from(amps));
 const horn=wave([0,1,.84,.54,.33,.24,.13,.08,.04,.03,.014]);
 const bow=wave([0,1,.57,.24,.18,.14,.07,.055,.04,.03,.025,.02,.018,.012,.014]);
 const low=wave([0,1,.36,.13,.07]);
 const choir=wave([0,1,.29,.65,.44,.11,.05,.06,.12,.09,.035]);
 function note(bus,w,n,t,d,v,attack,detune=0,tail=.26){
  const o=c.createOscillator(),env=gain(bus,0),g=env.gain;
  o.setPeriodicWave(w);o.frequency.value=440*2**((n-69)/12);
  o.detune.setValueAtTime(detune-6,t);o.detune.linearRampToValueAtTime(detune,t+attack);
  g.setValueAtTime(0,t);g.linearRampToValueAtTime(v,t+attack);
  g.linearRampToValueAtTime(v*.76,t+d*.87);g.exponentialRampToValueAtTime(.0001,t+d+tail);
  o.connect(env);o.start(t);o.stop(t+d+tail+.02);
 }
 const hiss=c.createBuffer(1,2*c.sampleRate,c.sampleRate);
 const samples=hiss.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
 function strike(t,v,hz,d){
  const src=c.createBufferSource(),f=c.createBiquadFilter(),env=gain(center,0);
  src.buffer=hiss;f.type='bandpass';f.frequency.value=hz;f.Q.value=.55;
  env.gain.setValueAtTime(v,t);env.gain.exponentialRampToValueAtTime(.0001,t+d);
  src.connect(f);f.connect(env);src.start(t,Math.random()*.24,d);
 }
 function drum(t,v,high=false){
  const root=high?104:49;
  for(const ratio of [1,1.54]){
   const o=c.createOscillator(),g=gain(center,0);
   o.frequency.setValueAtTime(root*ratio*2.1,t);o.frequency.exponentialRampToValueAtTime(root*ratio,t+.084);
   g.gain.setValueAtTime(v/(ratio**3),t);g.gain.exponentialRampToValueAtTime(.0001,t+(high?.52:1.35));
   o.connect(g);o.start(t);o.stop(t+1.4);
  }
  strike(t,v*.68,high?1750:440,high?.32:.16);
 }
 const harmony=[[38,53,57,62],[38,53,57,62],[34,53,58,62],[36,52,55,60],
  [38,53,57,62],[41,53,57,60],[31,50,55,58],[34,53,58,62],[33,52,57,62],[33,52,57,61],
  [38,53,57,62],[34,53,58,62],[41,53,57,60],[36,52,55,60],[31,50,55,58],[33,52,57,61]];
 // Pitch and duration in beats. Long brass phrases ride over short bowed accents.
 const theme=[[[50,3],[53,1]],[[57,3],[55,1]],[[53,2],[50,1],[58,1]],[[55,4]],
  [[62,2.5],[60,.5],[57,1]],[[65,3],[64,1]],[[62,1.5],[58,.5],[55,2]],[[58,2],[65,2]],
  [[64,3],[62,1]],[[61,2],[57,1],[64,1]],[[69,3],[65,1]],[[62,4]],
  [[60,2],[57,2]],[[55,4]],[[58,3],[55,1]],[[57,4]]];
 const beat=.48;
 let next=c.currentTime+.06,bar=-3;
 function phrase(){
  const i=bar<0?[0,2,3][bar+3]:bar%16,[bass,...chord]=harmony[i],t=next;
  if(bar>=16){
   if(i===0){
    const {rain=0,night=0,hour=0,zone=0}=scene;
    const options=rain>.12?[3,2]:hour>=194||hour<17?[4,0]:night>.55?[2,3]:
     zone===3||zone===4?[1,5]:zone===0||zone===2?[5,0]:[0,1];
    movementId=options.find(id=>id!==movementId);
   }
   next+=movement(movementId,i,t);bar++;return;
  }
  const full=i>=4&&i<12,peak=i===10;
  note(center,low,bass,t,beat*4,.15,.09);
  for(const n of chord){
   note(left,bow,n,t,beat*4,.044,.33,-7);
   note(right,bow,n,t+.017,beat*4,.044,.39,6);
   if(i>=7&&i<=11)note(right,choir,n+12,t,beat*4,.037,.44);
  }
  let at=t;
  for(const [n,len] of (bar<0?[]:theme[i])){
   const d=beat*len;
   note(center,horn,n,at,d*.96,full?.132:.087,Math.min(.14,d*.34));
   if(full)note(left,horn,n-12,at+.018,d,.085,.105,-4);
   at+=d;
  }
  for(let j=0;j<8;j++){
   const pitch=[bass+12,bass+19,chord[0],bass+12,bass+19,chord[1],bass+12,bass+19][j];
   note(j%2?right:left,bow,pitch,t+j*beat/2,.158,[.104,.044,.052,.09,.044,.05,.09,.043][j],.024,0,.11);
  }
  drum(t,peak?.56:.37);drum(t+beat*2,.28);
  if(full){
   drum(t+beat*1.5,.18,true);drum(t+beat*3,.22,true);
   if(i===9||i===7)for(let j=1;j<4;j++)drum(t+beat*(3+j*.25),.12+j*.045,true);
  }
  if((peak||i===4))strike(t,.24,5600,1.65);
  next+=4*beat;bar++;
 }
 let movementId=-1,scene={};
 // All six movements stay on the opening 125 BPM grid, including transitions.
 const movements=[
  // Across the valley
  [[41,36,38,34,41,43,36,41],[[65,69,72],[67,64],[62,65,69],[70,65],[69,72,77],[74,70,67],[64,67,72],[69,65]]],
  // Iron road
  [[31,31,39,34,36,39,38,31],[[55,62,58],[57,55],[63,67],[65,62,58],[60,67,72],[70,67],[66,69,62],[67,55]]],
  // Watch fires
  [[33,40,41,36,38,33,40,33],[[69,71],[72],[77,76],[72,67],[65,69],[72,69],[68,71],[69]]],
  // Rain on steel
  [[38,34,41,36,38,31,33,38],[[69,65,62],[65,62],[60,65],[67,64],[69,62],[70,67],[64,61],[62]]],
  // First light
  [[41,36,38,34,41,43,36,41],[[60,65],[67,72],[69,74],[77,74],[72,77],[79,74],[76,72,67],[69,65]]],
  // The long column
  [[38,38,34,36,41,36,33,38],[[50,57,62],[65,62],[58,65,70],[67,64],[65,69,72],[67,60],[64,61,57],[62]]]
 ];
 // String figures in eighths. The long column accents 3+3+2 over a steady four.
 const figures=[
  [0,1,2,0,2,3,2,1],[0,0,2,1,0,2,0,2],[0,2,3,2,0,1,2,1],
  [0,3,2,1,0,2,1,0],[0,2,1,2,0,2,3,2],[0,1,2,0,2,3,0,2]
 ];
 function movement(index,i,t){
  const [roots,melody]=movements[index],j=i%8,root=roots[j],d=beat*4;
  const minor=index===1?[0,1,4,7].includes(j):
   index===2?[0,1,4,5,7].includes(j):
   [38,31,43].includes(root);
  const tones=[root+12,root+(minor?15:16),root+19,root+24];
  const response=i>=8,crest=i>=12,metal=index===1||index===3;
  // Rearticulate the bass on both marching feet, even beneath held vocals.
  for(const h of [0,2]){
   note(center,low,root,t+h*beat,beat*1.75,h?.145:.185,.026,0,.13);
   note(left,horn,root+12,t+h*beat,beat*.8,metal?.092:.064,.043,-5,.14);
  }
  figures[index].forEach((k,h)=>{
   const accent=h===0||h===(index===5?6:4)||h===(metal?5:3);
   note(h%2?right:left,bow,tones[k],t+h*beat/2,accent?.17:.135,
    accent?.124:.064,.018,h%2?4:-4,.094);
  });
  for(let k=0;k<3;k++){
   note(k===1?right:left,bow,tones[k],t,d*.94,.042,.14,k*5-5);
   if(response||index===2||index===4)
    note(k===1?left:right,choir,tones[k]+12,t,d*.92,crest?.061:.036,.21,4-k*4);
  }
  // Dotted brass calls, answered in octaves on the second pass.
  const line=melody[j];
  const rhythm=line.length===3?[1.5,.5,2]:line.length===2?(metal?[1.5,2.5]:[2.5,1.5]):[4];
  let at=t;
  line.forEach((n,k)=>{
   const span=rhythm[k]*beat;
   note(center,horn,n,at,span*.92,crest?.148:.121,.058,0,.17);
   if(response)note(left,horn,n-12,at+.014,span*.9,.087,.054,-5,.13);
   at+=span;
  });
  drum(t,i%4===0?.51:.4);drum(t+beat*2,.34);
  drum(t+beat*(metal?1:1.5),metal?.235:.19,true);
  drum(t+beat*3,response?.27:.21,true);
  if(index===5||index===1)drum(t+beat*2.5,.17,true);
  if(i%4===3)for(let k=1;k<=3;k++)drum(t+beat*(3+k*.25),.095+k*.041,true);
  if(i%8===0||i===12)strike(t,.2,5200,1.38);
  return d;
 }
 // Keep the march pulse through the last brass call, then let D major ring out.
 let closingBar=-1;
 function cadence(i,t){
  const d=4*beat;
  const [bass,third,lead]=[
   [38,53,62],[34,50,65],[41,57,69],[36,52,67],
   [31,46,70],[34,50,65],[33,50,64],[33,49,61],[38,54,62]
  ][i];
  const last=i===8,tail=last?4.6:.32;
  note(center,low,bass,t,d,.16,.06,0,tail);
  for(const n of [bass+12,third,bass+19]){
   note(left,bow,n,t,d,.061,.19,-5,tail);
   note(right,choir,n+12,t,d,.055,.29,3,tail);
  }
  note(center,horn,lead,t,d,.141,.09,0,last?2.8:.24);
  note(left,horn,lead-12,t,d,.078,.09,-4,last?2:.18);
  drum(t,last?.5:.37);
  if(last){strike(t,.2,4200,1.7);return}
  drum(t+beat*2,.29);
  if(i<6)drum(t+beat*3,.19,true);
  for(let k=0;k<8;k++)note(k%2?right:left,bow,[bass+12,bass+19,third,bass+19][k%4],
   t+k*beat/2,.16,(k%2?.052:.1)*(i<7?1:1-k*.1),.02,0,.1);
 }
 const flyover=formation(c,channels.ambient||limiter,hiss);
 let previous,voice,voiceLevel;
 // Start the take on the same audio clock as the first downbeat.
 function beginVoice(t){
  voice=c.createBufferSource();voice.buffer=narration;
  voiceLevel=gain(channels.voice||limiter,1.05);voice.connect(voiceLevel);radio(c,voiceLevel,t+1.05,narration.duration);voice.start(t+1.05);
 }
 return (intro,pass,film=false,reading=false,location={})=>{
  scene=location;
  const t=c.currentTime;
  if(previous===undefined){
   next=t+.06;
   if(intro&&narration)beginVoice(t);
  }
  if(next<t)next=t+.03;
  if(film&&location.closing>=0){
   if(closingBar<0)closingBar=0;
   if(next<t+1&&closingBar<=8){cadence(closingBar++,next);next+=4*beat}
  }else{
   if(closingBar>=0){
    if(closingBar===9){
     music.gain.cancelScheduledValues(t);
     music.gain.setValueAtTime(.05,t);
     // Re-enter over two bars without restarting the opening narration.
     previous='reprise';
    }
    closingBar=-1;bar=16;next=Math.max(t+.06,next);
   }
   if(next<t+1)phrase();
  }
  const stage=!intro?(reading?'diary':film?'film':'drive'):voice&&pass< -4.4?'story':'title';
  if(stage!==previous){
   const volume={story:.40,title:1.13,drive:.36,film:.66,diary:.21};
   music.gain.setTargetAtTime(volume[stage],t,previous==='reprise'?1.65:intro?.38:1.1);
   if(!intro&&voice){
    voiceLevel.gain.setTargetAtTime(0,t,.016);
    voice.stop(t+.08);voice=null;narration=null;
   }
   previous=stage;
  }
  flyover(pass);
 };
}

// Bake a seamless propeller pulse and irregular exhaust texture once.
// Three staggered groups share the buffer but pass at slightly different speeds.
function formation(c,dest,hiss){
 const rate=c.sampleRate,buf=c.createBuffer(1,rate*2,rate);
 const data=buf.getChannelData(0),noise=hiss.getChannelData(0);
 let rumble=0,wind=0;
 for(let i=0;i<data.length;i++){
  const t=i/rate,cycle=Math.PI*2*t;
  const rotation=cycle*21+.16*Math.sin(cycle*2)+.055*Math.sin(cycle*5.5);
  const blades=3*rotation;
  const pulse=Math.pow(.5+.5*Math.cos(blades),6);
  rumble+=.026*(noise[i]-rumble);wind+=.18*(noise[i]-wind);
  const exhaust=Math.sin(rotation*4.5+.16*Math.sin(cycle*3))+.48*Math.sin(rotation*9);
  data[i]=.17*exhaust+.28*(pulse-.226)+rumble*1.4+wind*(.35+.93*pulse);
 }
 // Cross the loop boundary without a discontinuity in the filtered noise.
 const seam=data[data.length-1]-data[0];for(let i=0;i<128;i++)data[i]+=seam*(1-i/128);
 const layers=[-1,0,1].map(side=>{
  const src=c.createBufferSource(),tone=c.createBiquadFilter(),amp=c.createGain(),pan=c.createStereoPanner();
  src.buffer=buf;src.loop=true;tone.Q.value=.45;amp.gain.value=0;
  src.connect(tone);tone.connect(amp);amp.connect(pan);pan.connect(dest);
  src.start(0,.43*(side+1));
  return {side,src,tone,amp,pan};
 });
 return pass=>{
  const t=c.currentTime;
  for(const {side,src,tone,amp,pan} of layers){
   const offset=pass-side*.31;
   const approach=offset/Math.hypot(offset,.79);
   const proximity=1/Math.sqrt(1+(offset/1.28)**2);
   const fade=Math.max(0,Math.min(1,(10-Math.abs(pass))/3));
   src.playbackRate.setTargetAtTime((1+side*.047)/(1+.195*approach),t,.065);
   tone.frequency.setTargetAtTime(260+proximity**2*2350,t,.12);
   pan.pan.setTargetAtTime(-.72*approach+side*.2,t,.09);
   amp.gain.setTargetAtTime(fade*proximity**1.55*(side?.31:.44),t,.105);
  }
 };
}

// Short receive clicks and a low, band-limited noise floor only while speaking.
export function radio(c,out,start,duration){
 const noise=c.createBuffer(1,c.sampleRate,c.sampleRate),samples=noise.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
 const src=c.createBufferSource(),filter=c.createBiquadFilter(),amp=c.createGain();
 src.buffer=noise;src.loop=true;filter.type='bandpass';filter.frequency.value=1550;filter.Q.value=.72;
 const g=amp.gain,end=start+duration;
 g.setValueAtTime(0,start-.16);g.linearRampToValueAtTime(.071,start-.14);
 g.exponentialRampToValueAtTime(.009,start-.04);g.setValueAtTime(.009,end-.18);
 g.linearRampToValueAtTime(.05,end-.15);g.linearRampToValueAtTime(0,end-.045);
 src.connect(filter);filter.connect(amp);amp.connect(out);
 src.start(start-.16);src.stop(end);
}
