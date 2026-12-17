"""First-person sci-fi props and courtyard lighting, in local game coordinates."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from meshkit import *

def torus(m,c,r,w,angle=0):
    x,y,z=c
    def point(a,t):
        u=(r+w*cos(t))*cos(a)
        return (x+u*cos(angle)-w*sin(t)*sin(angle),y+(r+w*cos(t))*sin(a),z+w*sin(t)*cos(angle)+u*sin(angle))
    loft(m,[[point(i*tau/48,j*tau/8) for j in range(8)] for i in range(49)])

def capsule(m,x,y,z,w,h,l):
    # Chamfered profile with a separate lip at both ends.
    profile=[(-.73,1),(.73,1),(1,.6),(1,-.6),(.73,-1),(-.73,-1),(-1,-.6),(-1,.6)]
    loft(m,[[(x+u*w*k/2,y+v*h*k/2,z+q*l) for u,v in profile]
            for q,k in [(-.5,.86),(-.46,1),(.46,1),(.5,.86)]],False)

for n,name in enumerate(['swift','fan','arc','comet','corona']):
    reset()
    paint('Enamel',['dde4df','d28242','5b9eaa','ded2b9','c3aba1'][n],.24,.33)
    paint('Midnight','1a2331',.31,.41)
    paint('Titanium','536782',.51,.27)
    paint('Copper','d68449',.52,.35)
    paint('Glass','132731',.27,.14)
    paint('Power',['5beae1','ff9e42','45cbfa','ff592c','ffb834'][n],0,.22,1.6)
    group('Case')
    capsule('Midnight',0,-.012,0,.225,.182,.684)
    capsule('Titanium',0,.043,.149,.207,.063,.315)
    capsule('Glass',0,.076,.16,.135,.031,.243)
    for s in [-1,1]:
        for j in range(3):
            z=.235-j*.19
            capsule('Enamel',s*.095,.006,z,.068,.138,.18)
            capsule('Titanium',s*.087,.072,z,.038,.019,.15)
            for t in [-1,1]:
                x=s*.087
                rod('Midnight',(x,.079,z+t*.055),(x,.084,z+t*.055),.008,8)
                box('Copper',x,.085,z+t*.055,.009,.002,.002)
        for j in range(8):
            x=s*.13
            z=-.089+j*.023
            rod('Midnight',(x,-.022,z),(x,.046,z+.009),.007,6)
        capsule('Midnight',s*.132,.016,.203,.014,.075,.19)
        capsule('Power',s*.141,.023,.203,.007,.013,.155)
        rod('Copper',(s*.069,.069,-.23),(s*.069,.083,.244),.009)
        for j in range(5):
            box('Titanium',s*.143,-.007,.245-j*.02,.009,.023,.011)
    if n==0:
        capsule('Titanium',0,.043,-.247,.135,.11,.43)
        for j in range(9):
            capsule('Midnight',0,.103,-.394+j*.035,.108,.016,.019)
        for s in [-1,1]:
            capsule('Enamel',s*.078,.057,-.223,.04,.083,.405)
            rod('Midnight',(s*.047,.068,-.026),(s*.073,.182,-.075),.017,8)
            rod('Copper',(s*.047,.081,-.009),(s*.07,.173,-.057),.007,8)
        torus('Midnight',(0,.171,-.068),.067,.014)
        torus('Titanium',(0,.171,-.052),.069,.006)
        torus('Power',(0,.171,-.049),.055,.002)
    elif n==1:
        for s in [-1,1]:
            for j in range(3):
                x=s*(.16-j*.035)
                y=.014+j*.053
                blade('Midnight',[(x*1.36,y,-.461,.039,.044),(x,y,-.206,.064,.057),(x*.7,y-.02,-.024,.04,.033)])
                blade('Enamel',[(x*1.36,y+.03,-.44,.038,.042),(x,y+.03,-.21,.061,.05),(x*.7,y-.002,-.051,.029,.031)])
                rod('Power',(x*1.27,y+.081,-.4),(x*.97,y+.082,-.19),.005)
        for j in range(5):
            capsule('Copper',0,.083,-.32+.061*j,.082,.045,.032)
    elif n==3:
        shaft('Midnight',(0,.056,-.55),(0,.056,-.005),[(0,.134),(.13,.161),(.84,.16),(1,.124)],24)
        for i in range(10):
            a=tau*i/10
            x=.147*cos(a);y=.054+.147*sin(a)
            rod('Enamel',(x,y,-.498),(x,y,-.094),.034,8)
        for z in [-.435,-.115,-.026]:
            torus('Titanium',(0,.056,z),.164,.021)
            torus('Copper',(0,.056,z+.019),.163,.006)
        capsule('Midnight',0,.153,.025,.147,.069,.078)
        for i in [-1,0,1]:
            capsule('Power',i*.039,.156,.068,.022,.031,.007)
    else:
        for s in [-1,1]:
            blade('Enamel',[(s*.107,.246,-.403,.011,.014),(s*.156,.171,-.308,.038,.06),
                            (s*.127,.048,-.15,.052,.091),(s*.096,.028,.015,.032,.038)])
            rod('Power',(s*.11,.233,-.401),(s*.145,.145,-.225),.006)
        oval('Midnight' if n==4 else 'Glass',(0,.154,-.2),(.092,.092,.092),32)
        group('Orbit',(0,.154,-.2))
        for j in [-1,0,1]:
            torus('Power' if j else 'Copper',(0,.154,-.2),.114+j*.009,.0045,j*.88)
        for i in range(8):
            a=i*tau/8
            oval('Titanium',(.113*cos(a),.154+.113*sin(a),-.2),(.012,.012,.012),10)
        if n==2:
            torus('Power',(0,.154,-.114),.034,.006)
            oval('Power',(0,.154,-.104),(.018,.018,.018),16)
    finish(name,.002)

reset()
group('Lantern')
paint('Cast','394346',.47,.32)
paint('Bronze','af8145',.44,.31)
paint('Glass','ffce87',0,.34,2.1)
shaft('Cast',(0,0,0),(0,4,0),[(0,.235),(.065,.21),(.09,.138),(.19,.11),(.24,.072),(.94,.047),(1,.089)],16)
for y,r in [(.31,.192),(.88,.118),(3.78,.109),(4,.274),(4.63,.345)]:
    rod('Bronze',(0,y-.023,0),(0,y+.023,0),r,16)
shaft('Glass',(0,4.024,0),(0,4.63,0),[(0,.166),(1,.272)],8)
for i in range(8):
    a=tau*i/8
    rod('Cast',(.18*cos(a),4, .18*sin(a)),(.295*cos(a),4.65,.295*sin(a)),.021,8)
shaft('Cast',(0,4.65,0),(0,5.1,0),[(0,.38),(.1,.37),(.34,.169),(.63,.083),(1,.011)],8)
finish('avenue-lamp',0)
