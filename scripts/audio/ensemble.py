"""Shared synthesized instruments for the two scores."""
import numpy as np
from scipy.signal import butter,sosfilt

rate=32000
rng=np.random.default_rng(2058)
def clock(d):
    return np.arange(round(rate*d))/rate
def sin(x):
    return np.sin(np.pi*2*x)
def hz(n):
    return 440*2**((n-69)/12)
def noise(t,l,h):
    v=sosfilt(butter(3,[l,h],fs=rate,btype='bandpass',output='sos'),rng.normal(size=len(t)))
    return v/v.std()
def env(t,a,d):
    return np.minimum(1,t/a)*np.minimum(1,(t[-1]-t)/d)
def drum(f,depth):
    t=clock(.85)
    body=sin(t*f+depth*(1-np.exp(-t*38)))+.27*sin(t*f*1.56+.66*(1-np.exp(-t*34)))
    skin=noise(t,160,2450)*np.exp(-t*32)*.27+noise(t,2800,9000)*np.exp(-t*180)*.32
    return np.tanh(1.45*(body*np.exp(-t*6)+skin))*env(t,.001,.09)
def hit():
    t=clock(.56)
    return (noise(t,600,6700)*np.exp(-t*14)*.39+sin(t*182+.83*(1-np.exp(-t*35)))*np.exp(-t*18))*env(t,.001,.04)
def strings(n,d):
    t=clock(d)
    f=hz(n)
    phase=t*f-.029*np.exp(-t*54)
    v=sum((sin(phase*i)+.66*sin(phase*i*1.006)+.55*sin(phase*i*.994))/i**.91 for i in range(1,16))
    return (np.tanh(v)+noise(t,960,4300)*.087)*env(t,.012,.072)
def horn(n,d):
    t=clock(d)
    phase=t*hz(n)+.045*sin(t*4)+.34*(1-np.exp(-t*6))
    tone=sum((sin(phase*i)+.73*sin(phase*i*.992))*(1 if i<5 else .37)/i**.52 for i in range(1,19))
    return np.tanh(tone)*env(t,.057,.22)*(.75+.25*np.exp(-t*5))
def lift(d):
    t=clock(d)
    return (noise(t,500,6400)*.29+sin(90*t+160*t*t)*.27)*env(t,d,.024)**3
def crack():
    t=clock(.49)
    return (sin(150*t+50*sin(t*1.2))*sin(331*t)+noise(t,1500,5800)*.18)*np.exp(-t*12)*env(t,.001,.12)
