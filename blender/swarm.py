"""Original cast for the 2058 campaign. Build with blender -b -P blender/swarm.py."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from meshkit import *

def start():
    reset()
    paint('Void','151926',.27,.39)
    paint('Shell','485372',.37,.32)
    paint('Silver','98aec1',.54,.25)
    paint('Bronze','c98b55',.55,.3)
    paint('Signal','ff184d',.08,.32,2)
    paint('Core','fff0ba',0,.28,2.45)
    paint('Indigo','413868',.37,.32)
    group('Body')

def rim(m,x,y,z,r,w,axis='z',span=tau,start=0,n=44):
    def ring(a,b):
        u,v=(r+w*cos(b))*cos(a),(r+w*cos(b))*sin(a)
        return (x+u,y+v,z+w*sin(b)) if axis=='z' else (x+u,y+w*sin(b),z+v)
    loft(m,[[ring(start+span*i/n,tau*j/8) for j in range(8)] for i in range(n+1)])

# Splinter. Overlapping shell plates, cheek hooks and separate gait pivots.
start()
oval('Void',(0,.01,-.18),(.71,.48,.93))
for j in range(5):
    z=.68-.35*j
    w=.82-j*.054
    blade('Shell',[(0,.1,z+.18,w*.58,.19),(0,.24,z,w,.32),
                   (0,.32,z-.21,w*.96,.39),(0,.51,z-.48,.043,.042)])
    blade('Bronze',[(0,.45,z+.07,.045,.024),(0,.626,z-.18,.061,.043),(0,.565,z-.39,.021,.04)])
for s in [-1,1]:
    blade('Silver',[(s*.42,-.06,.32,.17,.22),(s*.55,-.12,.72,.143,.24),(s*.26,-.35,1.16,.018,.03)])
    for j in range(3):
        oval('Signal',(s*(.205+.11*j),.07+j*.08,.76-j*.054),(.062,.064,.12),12)
oval('Void',(0,0,.6),(.435,.339,.247))
rim('Signal',0,0,.836,.183,.029)
oval('Core',(0,0,.864),(.077,.151,.033),12)
for i in range(4):
    s=1 if i<2 else -1
    f=(-1)**i
    a=(s*.42,0,.48*f)
    b=(s*1.15,.52,.72*f)
    c=(s*1.6,-.62,1.04*f)
    group('Claw'+str(i),a)
    shaft('Shell',a,b,[(0,.14),(.26,.23),(.76,.12),(1,.11)],9)
    oval('Void',b,(.201,.201,.201),12)
    oval('Signal',(b[0],b[1],b[2]+.185),(.094,.094,.051),10)
    shaft('Silver',b,c,[(0,.106),(.22,.172),(.5,.13),(.56,.066),(.8,.061),(1,.006)],9)
    shaft('Void',b,c,[(.17,.173),(.27,.181),(.34,.163)],9)
finish('splinter',0)

# Bell keeper. Two suspended tuning forks frame a hollow, rotating halo.
start()
shaft('Void',(0,-.47,0),(0,.77,0),[(0,.29),(.39,.194),(.64,.38),(.87,.51),(1,.15)])
for i in range(5):
    w=.28+.053*i
    y=-.36+.178*i
    blade('Shell',[(0,y,-.365,w,.15),(0,y+.117,.13,w*1.23,.169),(0,y,.347,.13,.146),(0,y-.123,.4,.03,.042)])
    rod('Signal',(0,y,.386),(0,y+.057,.407),.037)
for s in [-1,1]:
    blade('Silver',[(s*.45,.58,-.48,.08,.023),(s*.51,.62,-.14,.34,.18),
                    (s*.46,.5,.29,.28,.159),(s*.25,.34,.48,.04,.06)])
    for j in range(3):
        x=s*(.19+.117*j)
        shaft('Indigo',(x,-.13,-.17),(x*1.57,-1.21+j*.17,-.51),[(0,.115),(.35,.168),(1,.008)],8)
group('Halo',(0,1.16,0))
for i in range(3):
    rim('Bronze',0,1.16,0,.543,.064,'z',1.94,i*tau/3,18)
    rim('Signal',0,1.16,.06,.531,.022,'z',1.7,i*tau/3,18)
rim('Silver',0,1.16,0,.355,.014)
oval('Signal',(0,1.16,0),(.131,.25,.13))
oval('Core',(0,1.16,.13),(.04,.16,.03))
for i,s in enumerate([-1,1]):
    a=(s*.19,-.27,0)
    b=(s*.32,-.97,.07)
    c=(s*.36,-1.37,-.18)
    group('Shin'+str(i),a)
    shaft('Shell',a,b,[(0,.131),(.22,.19),(1,.076)],10)
    shaft('Silver',b,c,[(0,.111),(.17,.161),(1,.054)],9)
    rod('Void',c,(c[0],-1.3,.19),.077)
    a=(s*.63,.51,0)
    b=(s*.89,-.136,-.014)
    c=(s*1.02,-.18,.44)
    group('Fork'+str(i),a)
    shaft('Void',a,b,[(0,.11),(.34,.157),(1,.081)])
    shaft('Shell',b,c,[(0,.15),(.54,.207),(1,.115)])
    for k in [-1,1]:
        x=c[0]+k*.129
        shaft('Bronze',c,(x,.63,.59),[(0,.095),(.32,.057),(1,.024)])
        rod('Signal',(x,-.09,.55),(x,.6,.62),.027)
finish('keeper',0)

# Manta. Corrugated membrane loft with separate wing roots.
start()
oval('Indigo',(0,0,0),(.49,.259,.88))
blade('Silver',[(0,.034,.94,.034,.027),(0,.21,.44,.29,.098),(0,.29,-.066,.339,.13),(0,.08,-1,.016,.01)])
for s in [-1,1]:
    rod('Signal',(0,.012,.861),(s*.38,.07,.575),.053)
    for j in range(3):
        shaft('Bronze',(s*.22,.05,-.48),(s*(.25+.19*j),-.2,-2.08+.31*j),[(0,.057),(.74,.022),(1,.009)],7)
for j in [-1,0,1]:
    rod('Void',(j*.26,.0,.08),(j*.26,-.45,.13),.034)
    oval('Signal',(j*.26,-.46,.13),(.094,.193,.094),12)
for i,s in enumerate([-1,1]):
    group('Wing'+str(i),(s*.264,0,0))
    for j in range(6):
        z=.69-j*.246
        tip=2.23-.207*j
        blade('Shell' if j%2==0 else 'Indigo',[(s*.22,.01,z,.132,.094),
            (s*.82,.32-j*.05,z-.176,.592,.136),
            (s*(tip-.54),.35,z-.42,.45,.093),(s*tip,.116,z-.92,.01,.014)])
        rod('Silver',(s*.33,.13,z),(s*(tip-.52),.364,z-.41),.023)
        rod('Signal',(s*(tip-.52),.364,z-.41),(s*tip,.116,z-.92),.017)
finish('manta',0)

# Black Bell. Layered flaring mouth, three suspended pendulums and an independent crown.
start()
shaft('Void',(0,-.81,0),(0,.92,0),[(0,1.24),(.07,1.19),(.18,.925),(.52,.693),(.92,.674),(1,.418)],48)
for y,r in [(-.82,1.24),(-.73,1.19),(-.48,.927),(.41,.725),(.71,.7),(.87,.51)]:
    rim('Bronze',0,y,0,r,.045,'y')
    rim('Signal',0,y-.06,0,r,.014,'y')
for i in range(32):
    a=i*tau/32
    def at(r,y):
        return (r*sin(a),y,r*cos(a))
    shaft('Shell',at(.69,.688),at(.955,-.49),[(0,.043),(.44,.075),(.875,.063),(1,.012)],7)
    rod('Bronze',at(.79,.45),at(.9,-.32),.018,7)
    if i%2==0:
        shaft('Silver',at(1.18,-.62),at(1.37,-1.16),[(0,.05),(.26,.097),(1,.005)],6)
oval('Signal',(0,-.98,0),(.37,.46,.37))
group('Crown',(0,0,0))
for i in range(12):
    a=tau*i/12
    def tip(r,y):
        return (r*sin(a),y,r*cos(a))
    shaft('Shell',tip(1,.13),tip(1.56,1.85 if i%3==0 else 1.47),[(0,.029),(.27,.21),(.56,.198),(1,.006)],6)
    rod('Signal',tip(1.24,.24),tip(1.61,1.12),.024,7)
    rod('Bronze',tip(.71,.47),tip(1.22,.75),.064)
rim('Signal',0,1.208,0,1.58,.012,'y')
rim('Bronze',0,1.162,0,1.58,.028,'y')
for i in range(3):
    a=tau*i/3
    x,z=sin(a)*1.35,cos(a)*1.35
    group('Pendulum'+str(i),(x,.59,z))
    rod('Bronze',(x,.68,z),(x,-.162,z),.05)
    oval('Void',(x,-.38,z),(.317,.437,.317))
    oval('Signal',(x*1.162,-.37,z*1.162),(.163,.262,.163))
    oval('Core',(x*1.25,-.37,z*1.25),(.085,.146,.085))
    rim('Bronze',x,-.38,z,.331,.032,'y')
finish('black-bell',0)
