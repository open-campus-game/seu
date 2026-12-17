"""Ambient rain loop used by both campus walk and combat mixes. Needs numpy, scipy and ffmpeg."""
import numpy as np
from scipy.signal import butter, sosfilt
from pathlib import Path
from subprocess import run

rate=32000
length=rate*48
rng=np.random.default_rng(2058)
root=Path(__file__).resolve().parents[2]
outputs=[
    (root/'campus-walking/assets/audio/rain.mp3','112k'),
    (root/'games/sipailou-2058/assets/audio/rain.mp3','64k'),
]
def time(sec):
    return np.arange(round(rate*sec))/rate
def sine(phase):
    return np.sin(phase*2*np.pi)
def air(t,lo,hi):
    v=sosfilt(butter(3,(lo,hi),btype='bandpass',fs=rate,output='sos'),rng.normal(size=t.size))
    return v/np.std(v)
rain=np.zeros((length,2))
def mix(stem,when,wave,level,pan=0):
    i=round(when*rate)%length
    pair=wave[:,None]*level*np.sqrt([1-pan,1+pan])
    n=min(len(pair),length-i)
    stem[i:i+n]+=pair[:n]
    if n<len(pair):stem[:len(pair)-n]+=pair[n:]
t=time(48)
for pan in [-.76,.76]:
    breeze=air(t,175,940)*(.72+.17*sine(t/12)+.13*sine(t/8))
    breeze+=air(t,2200,8000)*.21
    for j in range(1700):
        i=rng.integers(0,length-rate)
        d=time(.08)
        breeze[i:i+len(d)]+=sine(d*rng.uniform(800,4800)*(1-.85*d))*np.exp(-95*d)*rng.uniform(.2,2)
    mix(rain,0,breeze*np.minimum(1,np.minimum(t,48-t)*5),.023,pan)
print('rain',np.max(abs(rain)),np.sqrt(np.mean(rain**2)))
for target,bitrate in outputs:
    target.parent.mkdir(parents=True,exist_ok=True)
    run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(rate),'-ac','2','-i','pipe:0','-b:a',bitrate,str(target)],input=rain.astype('<f4').tobytes(),check=True)
