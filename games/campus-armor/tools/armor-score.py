"""差一分钟. Original D minor score. Requires numpy, scipy and ffmpeg."""
from pathlib import Path
import subprocess
import numpy as np
from scipy.signal import butter, sosfilt

out = Path(__file__).resolve().parents[1]/'assets/audio'
rng = np.random.default_rng(1705)
sr,beat = 24000,.6
length = int(sr*beat*128)
bed,drums,brass = np.zeros((3,length,2))

def add(bus,b,signal,pan=0):
    ix=(int(b*sr*beat)+np.arange(len(signal)))%length
    bus[ix]+=signal[:,None]*np.sqrt([1-pan,1+pan])

def note(bus,b,midi,duration,amp,kind,pan=0):
    t=np.arange(int((duration*beat+.26)*sr))/sr
    angle=2*np.pi*440*2**((midi-69)/12)*t
    attack,release={'horn':(.13,.16),'bow':(.25,.24),'plucked':(.014,.085),'bell':(.008,.2)}[kind]
    env=np.minimum(1,t/attack)*np.clip((duration*beat+release-t)/release,0,1)**2
    if kind=='bell':
        y=sum(np.sin(angle*f)*np.exp(-t*f*.78)/f for f in (1,2.01,2.72,4.08,5.43))
    else:
        scale={'horn':.72,'bow':1.1,'plucked':1.4}[kind]
        y=0
        for detune in (-.003,0,.0037):
            phase=angle*(1+detune)+.025*np.sin(t*31+detune*500)
            y+=sum(np.sin(phase*h)*np.exp(-h*.115)/h**scale for h in range(1,10))/3
        if kind=='plucked':y*=np.exp(-t*6)
        if kind=='horn':y=np.tanh(1.65*y)*(.85+.15*np.sin(5*t))
    add(bus,b,y*env*amp,pan)

def drum(b,kind,gain):
    t=np.arange(sr)/sr
    noise=rng.normal(size=sr)
    f=[830,3200,6300][kind]
    band=sosfilt(butter(2,[f*.45,f],fs=sr,btype='band',output='sos'),noise)
    body=[55,163,410][kind]*t+(1-np.exp(-t*40))*1.2
    y=np.sin(body*2*np.pi)*np.exp(-t*[5,16,44][kind])
    y+=band*np.exp(-t*[26,13,38][kind])*[.6,1.5,1.1][kind]
    add(drums,b,gain*y*np.minimum(t*900,1),rng.uniform(-.38,.38))

roots=[38,34,36,33,38,41,31,33,38,36,34,31,34,36,33,33]
melody=[(0,62,1.5),(1.75,57,.7),(3,60,.78),(4,64,2),(6.5,65,.6),(7.25,64,.5),
        (8,62,1.8),(10,60,.8),(11,57,.6),(12,55,1),(13.5,57,1.9)]
for bar in range(32):
    b=bar*4
    r=roots[(bar//2+8*(bar//16))%16]
    third=3 if r in (38,31) else 4
    note(bed,b,r-12,3.9,.31,'bow')
    for i,p in enumerate([r,r+7,r+12+third]):
        note(bed,b,p,3.88,.104,'bow',[-.45,.36,.55][i])
    for i,p in enumerate([0,7,12,7,0,7,12+third,7]):
        if bar%4==3 and i in (5,7):continue
        note(bed,b+i*.5,r+p,.43,.21 if i%3==0 else .115,'plucked',(-1)**i*.27)
    if bar in (0,16):
        for i,p in enumerate([74,69,72,76]):note(bed,b+i*1.5,p,3,.092,'bell',.25*(-1)**i)
    for idx in [0,1.5,2.5 if bar%2 else 3]:drum(b+idx,0,.42 if idx==0 else .26)
    for idx in ([1,3,3.75] if bar%4==3 else [1,3]):drum(b+idx,1,.21)
    for idx in [.5,1.75,2.5,3.5]:drum(b+idx,2,.09)
    if bar%8==7:
        for idx in [2.75,3.25,3.5,3.75]:drum(b+idx,1,.13)
    if bar%4==0:
        for offset,p,dur in melody:
            if bar%8 and offset<4:continue
            note(brass,b+offset,p,dur,.19,'horn',-.24)
            note(brass,b+offset,p-12,dur,.18,'horn',.22)
    for idx in [0,.75,1.5,2.5,3.5]:
        note(brass,b+idx,r+12,.33,.18,'plucked',.36)

for name,bus in zip(['battle','treads','signal'],[bed,drums,brass]):
    for delay in [.043,.071,.157,.28]:
        bus+=np.roll(bus[:,::-1],int(sr*delay),axis=0)*.13
    pcm=(np.tanh(bus*1.45)*30000).astype('<i2')
    subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(sr),'-ac','2','-i','-',
                    '-b:a','80k',str(out/(name+'.mp3'))],input=pcm.tobytes(),check=True)
