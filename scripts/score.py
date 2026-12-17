"""Original score for Sipailou 2058. Render aligned 18-bar stems with Python, numpy, scipy and ffmpeg."""
import numpy as np
from scipy.signal import butter,sosfilt
from scipy.io.wavfile import write
from pathlib import Path
from subprocess import run

rate=32000
beat=2/3
length=rate*48
rng=np.random.default_rng(2058)
out=Path(__file__).resolve().parents[1]/'audio'
out.mkdir(exist_ok=True)
def track():
    return np.zeros((length,2))
mist,pulse,eclipse,rain=[track() for _ in range(4)]
def time(sec):
    return np.arange(round(rate*sec))/rate
def hz(note):
    return 440*2**((note-69)/12)
def mix(stem,when,wave,level,pan=0):
    i=round(when*beat*rate)%length
    pair=wave[:,None]*level*np.sqrt([1-pan,1+pan])
    n=min(len(pair),length-i)
    stem[i:i+n]+=pair[:n]
    if n<len(pair):stem[:len(pair)-n]+=pair[n:]
def sine(phase):
    return np.sin(phase*2*np.pi)
def air(t,lo,hi):
    v=sosfilt(butter(3,(lo,hi),btype='bandpass',fs=rate,output='sos'),rng.normal(size=t.size))
    return v/np.std(v)
def chime(note):
    t=time(6)
    f=hz(note)
    return sum(sine(t*f*r)*a*np.exp(-t*d) for r,a,d in [(1,1,1.23),(2.005,.34,1.89),(3.01,.19,3.3),(4.18,.095,4.7),(6.74,.035,9)])*(1-np.exp(-t*230))
def pad(note):
    t=time(7)
    f=hz(note)
    s=sum(sine(t*f*r+.037*sine(t*.36))*a for r,a in [(1,1),(.996,.53),(1.004,.62),(2,.35),(3,.11),(4,.05)])
    return s*np.minimum(1,t/1.65)*np.minimum(1,(7-t)/3.9)**2
def thud(f):
    t=time(1.25)
    return (sine(f*t+2.8*(1-np.exp(-t*48)))+.13*air(t,350,3100)*np.exp(-t*57))*np.exp(-t*6.6)
def arp(n):
    t=time(.82)
    return (sine(t*hz(n))+.46*sine(t*hz(n)*2)+.22*sine(t*hz(n)*3))*np.exp(-t*8.6)*np.minimum(1,t*90)
# D minor, a descending bell response and a two-bar silence in the high register.
chords=[(38,53,57,64),(34,50,57,62),(41,53,60,64),(36,52,55,62),
        (38,53,57,65),(34,53,57,62),(31,50,55,58),(33,52,57,61),(38,53,57,64)]
melody=[(0,74),(1.5,81),(3,76),(6.5,69),(8,72),(11,69),(13,65),(16,74),(18,77),
 (19.5,76),(21,72),(24,67),(26.5,72),(28,76),(31,67),(32,74),(33.5,81),(35,84),
 (38,81),(40,77),(43,74),(45.5,69),(48,70),(49.5,74),(51,77),(54,74),(56,73),(59,69),(63,64)]
for k,(at,n) in enumerate(melody):
    pan=.31*np.sin(k*4.2)
    wave=chime(n)
    for delay,vol,side in [(0,.086,pan),(.75,.027,-.62),(1.5,.014,.65),(2.25,.009,-.45)]:
        mix(mist,at+delay,wave,vol,side)
for j,chord in enumerate(chords):
    root,*notes=chord
    for i,n in enumerate(chord):
        mix(mist,j*8-.9,pad(n),.039 if not i else .019,[0,-.45,.37,.1][i])
    for bar in [j*8,j*8+4]:
        for at in [0,1.75,2.5]:
            mix(pulse,bar+at,thud(55),.22 if not at else .115)
        for k in range(8):
            n=[root,root+12,notes[0],root+7,root,notes[1],root+12,notes[0]][k]
            mix(pulse,bar+k*.5,arp(n),.104 if k%4==0 else .056,(-1)**k*.22)
            t=time(.14)
            mix(pulse,bar+k*.5+.244,air(t,5100,8900)*np.exp(-t*38),.015 if k%2 else .006,.36)
        t=time(.67)
        mix(pulse,bar+2,(air(t,800,6200)*.21+sine(t*175)*np.exp(-t*17))*np.exp(-t*9),.1)
        for k in [0,1.5,2,2.75,3.5]:
            mix(eclipse,bar+k,thud(82 if k%1 else 46),.18,(-.22 if k%1 else .22))
        t=time(2.6)
        phase=t*hz(root)*(1+.002*sine(.75*t))
        growl=sum(sine(phase*i)/i for i in range(1,10))
        mix(eclipse,bar,growl*np.sin(np.pi*t/2.6)**1.6,.13)
        for k in range(12):
            mix(eclipse,bar+k/3,arp(notes[k%3]+12),.022,(-1)**k*.5)
t=time(48)
for pan in [-.76,.76]:
    breeze=air(t,175,940)*(.72+.17*sine(t/12)+.13*sine(t/8))
    breeze+=air(t,2200,8000)*.21
    for j in range(1700):
        i=rng.integers(0,length-rate)
        d=time(.08)
        breeze[i:i+len(d)]+=sine(d*rng.uniform(800,4800)*(1-.85*d))*np.exp(-95*d)*rng.uniform(.2,2)
    mix(rain,0,breeze*np.minimum(1,np.minimum(t,48-t)*5),.023,pan)
for name,stem in [('mist',mist),('pulse',pulse),('eclipse',eclipse),('rain',rain)]:
    print(name,np.max(abs(stem)),np.sqrt(np.mean(stem**2)))
    run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(rate),'-ac','2','-i','pipe:0','-b:a','112k',str(out/(name+'.mp3'))],input=stem.astype('<f4').tobytes(),check=True)
preview=mist.copy()
preview[rate*12:]+=pulse[rate*12:]*.8
preview[rate*32:]+=eclipse[rate*32:]*.86
write('/tmp/2058-score.wav',rate,(np.tanh(preview*1.7)*32000).astype(np.int16))
