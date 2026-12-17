# Sunrise on the Avenue. D major, 24 bars at 120 BPM.
from pathlib import Path
import subprocess, sys
import numpy as np

root=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(root/'scripts/audio'))
from ensemble import drum, strings, horn, hit, rate

score=np.zeros((48*rate,2))
def play(at,wave,level,pan=0):
    i=round(at*rate/2)
    note=wave[:,None]*level*np.sqrt([1-pan,1+pan])
    n=min(len(note),len(score)-i)
    score[i:i+n]+=note[:n]
    score[:len(note)-n]+=note[n:]

chords=[(38,54,57),(33,52,57),(35,50,54),(31,50,55),
        (38,54,57),(40,55,59),(31,50,55),(33,52,61)]
melody=[(62,66,69),(73,71,69),(66,69,71),(67,66,62),
        (69,74,73),(71,67,64),(67,71,74),(73,69,64)]
for bar in range(24):
    a=4*bar
    root,third,top=chords[bar%8]
    for k,n in enumerate([root+12,top,third,top,root+12,third,top,third]):
        play(a+k/2,strings(n,.21),.065 if k%2 else .094,(-1)**k*.48)
    for k in [0,2]:
        play(a+k,drum(68,1.8),.21 if k==0 else .14)
        play(a+k,strings(root,.76),.135,-.15)
        play(a+k+1,hit(),.084,.25)
    for k,n,d in zip([0,1.5,2],melody[bar%8],[.73,.26,.93]):
        play(a+k,horn(n-12,d),.14,.18)
        if bar>=8:play(a+k,strings(n,d),.084,-.33)
    if bar>=16:
        play(a,horn(third,1.88),.074,.42)
        play(a+3.5,hit(),.055,-.25)
dry=score.copy()
for delay,g in [(.053,.14),(.132,.1),(.26,.08),(.44,.05)]:
    score+=np.roll(dry[:,::-1],round(delay*rate),axis=0)*g
out=Path(__file__).resolve().parents[1]/'assets/audio/campus.mp3'
out.parent.mkdir(parents=True,exist_ok=True)
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac','2','-i','pipe:0','-b:a','144k',str(out)],input=np.tanh(score*1.45).astype('<f4').tobytes(),check=True)
