"""Original synchronized combat stems. 150 BPM, 30 bars, 48 seconds."""
from pathlib import Path
import subprocess, sys
import numpy as np

root=Path(__file__).resolve().parents[3]
sys.path.insert(0,str(root/'scripts/audio'))
from ensemble import clock, sin, hz, noise, env, drum, hit, strings, horn, lift, crack, rng

rate=32000
beat=.4
N=48*rate
out=Path(__file__).resolve().parents[1]/'assets/audio'
out.mkdir(parents=True,exist_ok=True)
pulse,brass,alarm=[np.zeros((N,2)) for _ in range(3)]
def put(stem,at,x,level,pan=0):
    i=round(at*beat*rate)%N
    x=x[:,None]*level*np.sqrt([1-pan,1+pan])
    n=min(len(x),N-i)
    stem[i:i+n]+=x[:n]
    if n<len(x):stem[:len(x)-n]+=x[n:]
# Five six-bar phrases. The final two beats leave room for the next downbeat.
roots=[38,38,39,38,34,33,38,38,41,39,34,36,38,39,38,36,34,33,38,38,39,41,36,33,38,39,38,34,33,33]
for j,n in enumerate(roots):
    bar=j*4
    drop=j%6==5
    pattern=[0,1.5,2,3.25] if j%2==0 else [0,.75,2,2.75,3.5]
    if drop:pattern=[0,1.5,2]
    for k in pattern:
        put(pulse,bar+k,drum(48 if int(k)==k else 78,2.65),.48 if k==0 else .31)
    for k in ([1,3] if not drop else [1,2.25,2.5,2.75]):
        put(pulse,bar+k,hit(),.38,.11)
        put(pulse,bar+k+.07,hit(),.15,-.37)
    for i,offset in enumerate([0,0,12,0,7,0,1,0] if j%2==0 else [0,7,12,0,0,12,7,1]):
        if drop and i>=6:break
        at=bar+i*.5
        put(pulse,at,strings(n+offset,.19),.145 if i in (0,3,6) else .09,-.32)
        put(pulse,at+.026,strings(n+offset+12,.155),.064,.47)
        t=clock(.12)
        put(pulse,at+.25,noise(t,5600,11400)*np.exp(-t*46)*env(t,.001,.02),.047 if i%2 else .026,(-1)**i*.54)
    for k in ([0,2.5] if j%3 else [0,1.5,3]):
        for octave,side in [(0,-.46),(7,.56),(12,.17)]:
            put(brass,bar+k,horn(n+octave,.87 if k==0 else .42),.133 if octave!=7 else .081,side)
        put(brass,bar+k,drum(61,1.4),.26)
    t=clock(1.57)
    put(brass,bar,sin(t*hz(n-12))*env(t,.012,.32),.21)
    for i in range(16 if not drop else 12):
        t=clock(.098)
        f=hz(n+[12,24,19,12,24,12,25,19][i%8])
        phase=f*t+.24*sin(t*f*2.005)
        put(alarm,bar+i*.25,np.tanh(1.5*sin(phase))*env(t,.005,.04),.089 if i%3 else .152,.53*sin(i/8))
    for i in [0,.75,1.5,2.25,3.5]:
        put(alarm,bar+i,crack(),.20,(-1 if i<2 else 1)*.43)
    if drop:
        for stem in [pulse,brass,alarm]:put(stem,bar+2,lift(.8),.15)
    if j%3==0:
        t=clock(1.55)
        put(pulse,bar,noise(t,3900,10400)*np.exp(-t*3.7)*env(t,.001,.15),.073,.46)
        put(brass,bar,noise(t,44,230)*np.exp(-t*3.3)*env(t,.003,.15),.19)
# Keep the combat takes reproducible. The approach cue has its own noise seed.
rng.bit_generator.state=np.random.default_rng(7058).bit_generator.state
advance=np.zeros_like(pulse)
for j,n in enumerate(roots):
    bar=j*4
    # Half-time march, with the same offbeat accents as the full percussion.
    for k in ([0,1.5,2.75] if j%2 else [0,2,3.25]):
        put(advance,bar+k,drum(53 if k==0 else 79,1.65),.285 if k==0 else .125)
    t=clock(1.59)
    drive=sin(t*hz(n-12))+.43*sin(t*hz(n)+.18*sin(t*5))
    put(advance,bar,drive*env(t,.026,.2)*(.68+.32*sin(t*2.5)),.133)
    for i,interval in enumerate([0,0,12,0,7,0,1,0]):
        if i in (1,5) or (j%6==5 and i>=5):continue
        put(advance,bar+.5*i,strings(n+interval,.215),.093 if i in (0,3,6) else .049,(-1)**i*.38)
    for k in [.75,1.75,2.5,3.75]:
        put(advance,bar+k,crack(),.044,.53*sin(k*.5+j*.17))
    if j%3==0:
        put(advance,bar,horn(n,1.24),.095,-.42)
        put(advance,bar+.045,horn(n+7,1.15),.057,.48)
    if j%6==5:
        put(advance,bar+1.5,lift(1),.126)
        for k in [2.5,3,3.25,3.5]:
            put(advance,bar+k,hit(),.075,.16)
stems=[('advance',advance)]
if '--advance-only' not in sys.argv:
    stems.extend([('assault',pulse),('siege',brass),('overdrive',alarm)])
for name,stem in stems:
    dry=stem.copy()
    for delay,g in [(.049,.11),(.087,.09),(.156,.064),(.277,.045),(.41,.027)]:
        stem+=np.roll(dry[:,::-1],round(delay*rate),axis=0)*g
    stem[:]=np.tanh(stem*1.43)*.89
    print(name,np.std(stem),np.max(abs(stem)))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac','2','-i','pipe:0','-b:a','144k',str(out/(name+'.mp3'))],input=stem.astype('<f4').tobytes(),check=True)
