"""Rebuild initial entrance and bearer only. Hand edits use export-model.py instead."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from meshkit import *
# South entrance. Preserve the four original pier axes and the existing inscription planes.
reset()
paint('Travertine','e1d7c4')
paint('Limestone','fff0d6')
paint('Joint','958572')
paint('Granite','897e73')
paint('Iron','2a3535',.45,.36)
paint('Brass','d1984c',.4,.34)
paint('Silk','ba2319',0,.56,.46)
paint('Rib','7c1612')
paint('Lamp','ffcc74',0,.4,1.3)
for x in [-7.3,-2.44,2.44,7.3]:
    group('Pier %+.2f'%x)
    for y,w,h,d,m in [(.11,1.61,.22,3.69,'Granite'),(.49,1.49,.54,3.54,'Granite'),
                        (.78,1.57,.09,3.66,'Joint'),(.864,1.49,.078,3.58,'Limestone'),
                        (5.71,1.49,.12,3.58,'Travertine'),(5.8,1.56,.06,3.66,'Joint'),
                        (5.87,1.65,.08,3.76,'Limestone'),(5.99,1.8,.16,3.9,'Travertine')]:
        box(m,x,y,0,w,h,d)
    box('Joint',x,3.28,0,1.317,4.78,3.351)
    for k in range(5):
        y=.901+k*.953
        box('Travertine',x,y+.47,0,1.36,.941,3.38)
        for s in [-1,1]:
            # Shallow, concave flutes on both faces, with plain returns.
            outline=[]
            for j in range(7):
                for r in range(8):
                    u=(j-3)*.166+(r/7-.5)*.135
                    outline.append((x+u,s*(1.74-.046*sin(pi*r/7))))
            outline.extend([(x+.66,s*1.74),(x+.66,s*1.68),(x-.66,s*1.68),(x-.66,s*1.74)])
            loft('Limestone',[[(u,t,z) for u,z in outline] for t in [y,y+.941]],False)
            for z in [-1.55,1.55]:
                box('Limestone',x+s*.69,y+.47,z,.04,.939,.25)
group('Stepped parapet')
box('Joint',0,7.29,0,16.12,2.48,3.56)
for j in range(4):
    for i in range(8):
        box('Travertine',(i-3.5)*2.02,6.365+j*.62,0,2.012,.609,3.63)
for y,w,h,d,m in [(6.13,16.28,.13,3.78,'Limestone'),(6.23,16.2,.053,3.72,'Joint'),
                   (8.46,16.34,.10,3.76,'Limestone'),(8.55,16.49,.074,3.91,'Joint'),
                   (8.65,16.77,.135,4.05,'Travertine'),(8.75,16.84,.066,4.14,'Limestone'),
                   (8.88,17.12,.2,4.31,'Travertine'),(9.01,17.19,.06,4.36,'Limestone'),
                   (9.15,12.25,.25,3.49,'Travertine'),(9.46,8.42,.40,3.5,'Travertine')]:
    box(m,0,y,0,w,h,d)
for x in [-4.5,-1.5,1.5,4.5]:
    box('Iron',x,7.38,1.825,1.465,1.62,.065)
    for t in [-1,1]:
        box('Brass',x+.702*t,7.38,1.87,.028,1.565,.038)
        box('Brass',x,7.38+t*.78,1.87,1.43,.027,.038)
for s in [-1,1]:
    group('Walls')
    box('Travertine',s*54,1.82,0,93,3.64,1)
    for y,w,h,m in [(.33,1.13,.66,'Granite'),(.72,1.19,.09,'Joint'),(3.48,1.15,.11,'Joint'),(3.63,1.29,.17,'Limestone')]:
        box(m,s*54,y,0,93,h,w)
    for i in range(5):
        box('Limestone',s*(9+i*4.2),1.94,0,.54,3.88,1.35)
        box('Granite',s*(9+i*4.2),3.91,0,.72,.13,1.56)
    group('Open iron leaves')
    for center in [1.64,3.21,6.49]:
        x=s*center
        for j in range(13):
            z=-1.54+j*.175
            h=2.1+.18*cos(j*pi/6)
            box('Iron',x,h/2,z,.046,h,.046)
            shaft('Iron',(x,h,z),(x,h+.22,z),[(0,.024),(.26,.068),(1,.003)],4)
            for y in [.45,1.86]:
                rod('Brass',(x,y,z),(x+s*.046,y,z),.031,8)
        for y in [.14,.4,1.79,1.94]:
            box('Iron',x,y,-.49,.085,.074,2.21)
group('Portico ceiling')
for x in [-4.87,0,4.87]:
    box('Joint',x,6.039,0,3.27,.085,3.58)
    for t in [-1,1]:
        for u in [-1,1]:
            box('Travertine',x+t*.765,5.982,u*.852,1.46,.062,1.61)
    box('Iron',x,5.92,0,1.27,.115,.66)
    box('Lamp',x,5.848,0,1.12,.047,.51)
# Four pleated festival lanterns, clear of the central sight line.
for index,x in enumerate([-4.87,-1.08,1.08,4.87]):
    group('Lantern %02d'%index)
    z=.91
    rod('Iron',(x,5.98,z),(x,5.48,z),.015)
    def lantern(t,a):
        r=(.194+.384*sin(pi*t)**.68)*(1+.017*cos(24*a))
        return (x+r*cos(a),4.55+.88*t,z+r*sin(a))
    loft('Silk',[[lantern(t/16,tau*j/96) for j in range(96)] for t in range(17)])
    for j in range(12):
        a=tau*j/12
        for k in range(8):
            rod('Rib',lantern(k/8,a),lantern((k+1)/8,a),.008,5)
    for y in [4.53,5.46]:
        rod('Brass',(x,y-.048,z),(x,y+.048,z),.205,32)
        rod('Rib',(x,y-.02,z),(x,y+.02,z),.21,32)
    shaft('Brass',(x,4.47,z),(x,4.32,z),[(0,.03),(.55,.066),(1,.031)])
    for j in range(14):
        a=tau*j/14
        rod('Silk',(x+.03*cos(a),4.33,z+.03*sin(a)),(x+.069*cos(a),4.05,z+.069*sin(a)),.014,6)
finish('south-gate',.009)

# The bearer. A curled beetle thorax surrounded by six separate load-bearing legs.
reset()
paint('Basalt','242637',.31,.32)
paint('Carapace','53617a',.42,.33)
paint('Pearl','a5b6bb',.39,.31)
paint('Oxide','bb7b47',.50,.29)
paint('Tendon','191c28',.16,.61)
paint('Fissure','ff143d',0,.31,2.1)
paint('Heart','ffe6a1',0,.29,2.8)

group('Thorax')
oval('Tendon',(0,.08,-.14),(.89,.54,1.24),32)
for j in range(6):
    # Overlapping articulated abdominal plates.
    z=-1.17+j*.29
    r=.57+.4*sin((j+.25)*.45)
    blade('Basalt',[(0,.12,z-.24,r*.68,.41),(0,.12,z-.14,r,.53),(0,.12,z+.05,r,.57),(0,.14,z+.11,r*.92,.49)])
    blade('Oxide',[(0,.13,z+.042,r*1.01,.57),(0,.13,z+.065,r,.563)])
for s in [-1,1]:
    # Swept shield fins, pearl-coloured leading edges and heat seams.
    for i in range(4):
        x=s*(.37+i*.054)
        z=.79-i*.32
        h=.44+i*.075
        tip=s*(1.06+i*.047)
        blade('Carapace',[(tip,1.48-i*.11,z-.96,.017,.02),
                           (s*.85,h+.57,z-.58,.246,.11),
                           (x,h+.31,z-.33,.425,.195),
                           (x,h+.04,z,.39,.194),
                           (x,h-.14,z+.14,.245,.061)])
        blade('Pearl',[(tip,1.48-i*.11,z-.962,.014,.012),
                       (s*1.055,h+.515,z-.58,.065,.05),
                       (x+s*.39,h+.31,z-.33,.054,.048),
                       (x+s*.38,h+.05,z,.046,.044),
                       (x+s*.222,h-.13,z+.143,.03,.022)])
        for k in range(3):
            u=s*(.224+k*.087)
            rod('Fissure',(x+u,h+.075,z-.105),(x+u*.8,h-.063,z+.103),.016,8)
    for j in range(5):
        z=.41-j*.27
        oval('Fissure',(s*.914,.08,z),(.045,.127,.067),12)
    # Twin mandibular hooks.
    blade('Carapace',[(s*.41,.09,.61,.28,.24),(s*.61,.07,1.03,.17,.27),
                        (s*.63,-.17,1.27,.117,.15),(s*.4,-.51,1.6,.012,.018)])
    blade('Oxide',[(s*.76,.08,1.04,.034,.11),(s*.726,-.17,1.27,.034,.061),
                    (s*.4,-.51,1.6,.008,.012)])
    for j in range(3):
        oval('Fissure',(s*(.53+j*.053),.22-j*.074,1.215),(.035,.027,.05),12)
blade('Basalt',[(0,.31,.02,.67,.41),(0,.24,.72,.7,.46),(0,.13,1.16,.53,.31),(0,.02,1.41,.13,.074)])
blade('Carapace',[(0,.73,-.46,.038,.074),(0,.72,.26,.345,.172),(0,.5,.94,.35,.17),(0,.134,1.43,.09,.049)])
blade('Pearl',[(0,.84,-.26,.026,.013),(0,.878,.26,.04,.025),(0,.664,.94,.037,.026),(0,.16,1.43,.013,.012)])
oval('Basalt',(0,-.091,1.079),(.56,.32,.344))
for s in [-1,1]:
    for m,y,r in [('Fissure',-.107,.055),('Heart',-.108,.016)]:
        for i in range(7):
            def eye(j):
                u=j/7
                return (s*(.119+.343*u),y+.201*u,1.415-.134*u+(.048 if m=='Heart' else 0))
            rod(m,eye(i),eye(i+1),r,12)
    for i in range(4):
        x=s*(.087+.064*i)
        rod('Oxide',(x,-.207,1.406-i*.022),(x*.85,-.417+i*.013,1.25),.022)
    for j in range(3):
        # Overlapping narrow armour shingles along the crest.
        u=.485+j*.14
        blade('Basalt',[(s*(u+.26),1.14+j*.099,.09,.018,.02),
                        (s*(u+.132),.82+j*.07,.51,.105,.062),
                        (s*u,.42+j*.05,.85,.089,.05),
                        (s*(u-.038),.34,.95,.02,.012)])
        rod('Oxide',(s*u,.441+j*.05,.895),(s*(u+.136),.855+j*.07,.534),.017)
shaft('Basalt',(0,-.003,1.33),(0,-.003,1.53),[(0,.17),(.55,.15),(1,.09)],8)
rod('Oxide',(0,0,1.512),(0,0,1.539),.106,8)
rod('Fissure',(0,0,1.54),(0,0,1.551),.081,8)
rod('Heart',(0,0,1.552),(0,0,1.558),.042,8)
# Separate origins at the hip in the exported file, for runtime animation.
for s in [-1,1]:
    for j in range(3):
        label='Leg%d'%((s+1)*3//2+j)
        hip=(s*.63,.03,.57-j*.63)
        group(label,hip)
        k=(s*(1.23+.24*(j==1)),.61+.19*(j==1),.95-j*.97)
        ankle=(s*(1.65+.4*(j==1)),-.55,1.38-j*1.36)
        toe=(s*(1.51+.38*(j==1)),-.94,1.5-j*1.45)
        rod('Tendon',hip,k,.153)
        shaft('Carapace',hip,k,[(0,.2),(.18,.256),(.52,.22),(.76,.153),(.88,.165)],12)
        oval('Basalt',k,(.227,.234,.23))
        front=Vector(k)+Vector((0,0,.215))
        rod('Oxide',k,front,.159,20)
        rod('Fissure',front,front+Vector((0,0,.021)),.115,20)
        rod('Basalt',front,front+Vector((0,0,.03)),.079,20)
        rod('Tendon',k,ankle,.102)
        shaft('Carapace',k,ankle,[(.06,.18),(.19,.264),(.37,.258),(.69,.157),(.84,.102)],10)
        for t in [.27,.32,.37]:
            shaft('Basalt',k,ankle,[(t,.267),(t+.017,.267)],10)
        shaft('Pearl',k,ankle,[(.64,.18),(.68,.172),(.75,.146)],10)
        rod('Oxide',Vector(k)+Vector((s*.18,.04,0)),Vector(ankle)+Vector((s*.08,.02,0)),.037)
        oval('Basalt',ankle,(.143,.14,.146),16)
        shaft('Basalt',ankle,toe,[(0,.122),(.27,.157),(.75,.078),(1,.023)],10)
        shaft('Oxide',ankle,toe,[(.27,.161),(.32,.155)],10)
        for t in [-1,1]:
            shaft('Carapace',ankle,Vector(toe)+Vector((s*.16,.0,t*.14)),[(0,.079),(.51,.081),(1,.012)],8)
finish('bearer',0)
