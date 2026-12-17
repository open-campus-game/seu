"""Blender reconstruction of the auditorium. Local points use east, south, height (m).
See references/photos/hall-2.png for elevation and hall-3.jpg for the lantern."""
import bpy
from math import pi, sin, cos, atan2, hypot
from collections import defaultdict


palette = dict(
    limestone='ccc9c2', trim='eeeae0', joint='817b77', base='ac9e96',
    granite='827e80', recess='6a5b4f', wood='55362a', bronze='947348',
    window='35434a', frame='716456', shade='453c37', glass='60787b',
    copper='639887', patina='599983', seam='406f65', red='9d4f39', brass='ddae6c')
parts = defaultdict(lambda: ([], []))
section = '鼓座'
# Coordinates within a radial facade, positive depth points outwards.
angle = 0
origin = (0,0)
def point(x,d,h):
    return (origin[0]+x*cos(angle)+d*sin(angle)-1,
            -origin[1]+x*sin(angle)-d*cos(angle),h)

def solid(mat,verts,faces):
    v,f=parts[section,mat]
    start=len(v)
    v.extend(verts)
    f.extend(tuple(i+start for i in face) for face in faces)

def box(m,x,d,y,w,t,h,tilt=0):
    verts=[]
    for k in (-1,1):
        for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]:
            verts.append(point(x+(i*w*cos(tilt)-k*h*sin(tilt))/2,d+j*t/2,
                               y+(k*h*cos(tilt)+i*w*sin(tilt))/2))
    solid(m,verts,[(0,1,2,3),(7,6,5,4)]+[(i,i+4,(i+1)%4+4,(i+1)%4) for i in range(4)])

def lathe(m,x,d,profile,n=48,offset=0):
    verts=[point(x+r*sin(a),d+r*cos(a),h) for h,r in profile
           for a in (offset+i*2*pi/n for i in range(n))]
    faces=[]
    for k in range(len(profile)-1):
        for i in range(n):
            a=k*n+i;b=k*n+(i+1)%n
            faces.append((a,b,b+n,a+n))
    faces.extend([tuple(reversed(range(n))),tuple(range(len(verts)-n,len(verts)))])
    solid(m,verts,faces)

def shaft(m,x,d,y,r,h,n=48):
    lathe(m,x,d,[(y,r),(y+h,r)],n)

def spiral(x,d,y,sign):
    for j in range(42):
        def sample(i):
            a=i*.30
            r=.223*(1-i/48)
            return (x+sign*r*sin(a),y+r*cos(a))
        a,b=sample(j);c,e=sample(j+1)
        box('trim',(a+c)/2,d,(b+e)/2,hypot(c-a,e-b)+.014,.052,.034,atan2(e-b,c-a))

def window(x,d,y,w,h,door=False):
    # Stepped reveals, lintel, sill, transom and individual mullions.
    box('joint',x,d+.03,y,w+.32,.11,h+.33)
    box('shade',x,d+.10,y,w+.08,.12,h+.08)
    box('wood' if door else 'window',x,d+.17,y,w,.05,h)
    for s in [-1,1]:
        box('limestone',x+s*(w/2+.095),d+.153,y,.12,.19,h+.12)
    for dy,a,b in [(h/2+.1,.19,.29),(-h/2-.10,.16,.31),(h/2+.23,.08,.43)]:
        box('trim',x,d+b/2,y+dy,w+.46,b,a)
    if door:
        for s in [-1,1]:
            u=x+s*w*.245
            box('bronze',u,d+.205,y-.83,w*.41,.043,.68)
            box('wood',u,d+.235,y-.83,w*.37,.04,.59)
            box('glass',u,d+.21,y+.47,w*.42,.05,1.62)
            box('brass',x+s*.115,d+.32,y-.17,.05,.085,.46)
    for k in (-1,0,1):
        box('wood' if door else 'frame',x+w*k/4,d+.251,y,.061 if k==0 else .033,.068,h)
    for k in [-.2,.15,.32]:
        box('wood' if door else 'frame',x,d+.255,y+h*k,w,.06,.044)

# Octagonal drum with stacked entablature and a recessed base.
origin=(0,-5)
for y,z,r,m in [(0,.55,17.68,'granite'),(.55,4.55,17.49,'base'),
                (4.55,4.91,17.89,'trim'),(4.91,16.3,17.4,'limestone'),
                (16.3,16.58,17.73,'joint'),(16.58,16.94,18,'trim'),
                (16.94,17.32,17.68,'base'),(17.32,18.91,17.03,'copper'),
                (18.91,19.14,17.17,'seam')]:
    # Keep the auditorium hollow and leave the southern foyer open.
    for j in range(0 if y>=4.55 else 1,8):
        angle=j*pi/4
        box(m,0,r*cos(pi/8)-.13,(y+z)/2,2*r*sin(pi/8)+.02,.26,z-y)
angle=0
for j in range(1,8):
    angle=j*pi/4
    for x in [-4.2,0,4.2]:
        for y,h in [(2.44,2.55),(8.08,4.25),(13.53,3.6)]:
            window(x,16.17 if y<4 else 16.08,y,1.85,h)
    for x in [-6.23,-2.1,2.1,6.23]:
        box('base',x,16.16,10.46,.53,.38,11.07)
        box('trim',x,16.2,15.94,.81,.51,.31)
angle=0
section='铜穹顶'
# Elliptic shell with standing seams following the meridians.
def dome(t):
    a=t*1.28
    return 15.78*cos(a),19.14+9.7*sin(a)
lathe('patina',0,0,[(h,r) for r,h in (dome(i/40) for i in range(41))],144)
for j in range(72):
    angle=j*pi/36
    w=.11 if j%9==0 else .038
    v=[]
    for i in range(41):
        r,h=dome(i/40)
        for dx,dh in [(-w,-.025),(0,w*.82),(w,-.025)]:
            v.append(point(dx,r+dh,h+dh))
    solid('seam' if j%9==0 else 'copper',v,
          [(k,k+1,k+4,k+3) for k in range(120) if k%3!=2])
angle=0
for i in [5,11,18,26,35]:
    r,h=dome(i/40)
    lathe('copper',0,0,[(h-.025,r+.065),(h+.024,r+.01)],144)
section='铜顶下檐'
for j in range(8):
    angle=j*pi/4
    for y,r,h,m in [(17.57,15.83,.086,'seam'),(18.42,15.82,.066,'seam'),(18.72,15.82,.094,'patina')]:
        box(m,0,r,y,13.07,.19,h)
    for k in range(-7,8):
        box('seam',k*.852,15.77,18.16,.043,.095,1.53)
    for k in (-4,0,4):
        box('seam',k,15.8,18.03,.59,.13,.81)
        for i in range(6):
            box('copper',k,15.9,17.74+i*.108,.54,.1,.045)
angle=0
section='采光亭'
for y,z,r,m in [(28.34,28.68,5.25,'seam'),(28.68,29.18,5.16,'red'),
                (29.18,31.21,4.98,'glass'),(31.21,31.54,5.19,'red'),
                (31.54,31.77,5.44,'seam')]:
    # Keep the auditorium hollow and leave the southern foyer open.
    for j in range(0 if y>=4.55 else 1,8):
        angle=j*pi/4
        box(m,0,r*cos(pi/8)-.13,(y+z)/2,2*r*sin(pi/8)+.02,.26,z-y)
angle=0
for j in range(8):
    angle=j*pi/4
    for x in [-1.85,-.62,.62,1.85]:
        box('red',x,4.64,30.18,.15,.23,2.12)
    for y in (29.34,30.87):
        box('red',0,4.64,y,3.87,.18,.095)
angle=0
lathe('copper',0,0,[(31.77,5.52),(32.18,3.8),(33.26,.48)],8,pi/8)
shaft('bronze',0,0,33.26,.14,.74)
origin=(0,0)
section='正立面'
box('limestone',0,15.8,10.18,28,9.4,11.7)
for j in range(20):
    box('base',0,20.507,5.17+j*.54,27.94,.016,.013)
for s in [-1,1]:
    box('base',s*10,15.8,2.22,8,9.4,4.44)
    box('base',s*3.6,20.28,2.22,4.8,.44,4.44)
    for j in range(8):
        box('joint',s*3.6,20.505,.5+j*.49,4.78,.026,.018)
    box('granite',s*1.31,20.51,2.17,.23,.36,3.08)
box('base',0,20.28,4.04,2.4,.44,.80)
box('trim',0,20.54,3.73,3.1,.52,.17)
for s in [-1,1]:
    for i in range(9):
        box('base',s*11.32,20.58,.26+i*.49,5.45,.25,.46)
    window(s*11.5,20.71,2.36,1.52,2.55)
    window(s*11.5,20.5,11.17,1.79,4.5)
    window(s*11.5,20.5,14.92,1.6,1.38)
    for y,h in [(7.14,2.85),(11.17,4.86)]:
        for k in [-1,1]:
            box('trim',s*11.5+k*1.19,20.6,y,.115,.16,h)
            box('trim',s*11.5,20.6,y+h*k/2,2.48,.16,.115)
    for x in [9.32,13.47]:
        box('limestone',s*x,20.67,10.33,.78,.43,11)
        box('trim',s*x,20.74,15.63,1.13,.52,.27)
        box('trim',s*x,20.74,5.19,1.02,.46,.3)
    for j in range(7):
        box('joint',s*11.42,20.71,.5+j*.49,5.22,.015,.024)
for y,w,t,h,m in [(4.48,28.42,12.7,.32,'joint'),(4.77,28.81,13,.29,'trim'),
                    (15.95,28.5,12.75,.28,'base'),(16.23,29,13.18,.29,'trim')]:
    box(m,0,16,y,w,t-3,h)
for x in (-5.36,0,5.36):
    window(x,20.5,7.97,1.72,2.68)
    window(x,20.5,13.07,1.72,1.99)
    if x: window(x,20.54,2.31,2.08,2.98,True)
    box('base',x,20.89,9.64,2.52,.52,.2)
    for k in [-1,1]:
        box('trim',x+.91*k,20.82,9.39,.18,.35,.33)
section='窗下石饰'
for x in [-5.36,0,5.36]:
    for y in (5.65,10.78):
        box('base',x,20.55,y,2.07,.13,.6)
        box('limestone',x,20.63,y,1.85,.07,.43)
        for k in (-1,1):box('trim',x,20.65,y+k*.3,2.18,.16,.073)
    for k in (-1,1):
        box('joint',x+1.1*k,20.65,13.06,.057,.08,2.48)
for s in (-1,1):
    for i in range(11):
        box('base',s*11.43,20.55,5.48+i*.93,4.96,.016,.022)
    for j in range(17):
        box('trim',s*11.68+(j-8)*.283,20.96,16.01,.142,.21,.139)
    for x in [9.32,13.47]:
        for k in [-1,0,1]:
            box('trim',s*x+.16*k,20.9,10.36,.039,.04,9.79)
section='侧立面'

for s in (-1,1):
    box('limestone',s*11.45,9.51,8,5.1,3.21,16)
    box('limestone',s*8.66,10.25,8,2.35,1.8,16)
    box('limestone',s*12.63,6.2,7.96,2.74,3.47,15.92)
    for y in (4.73,15.96):
        box('trim',s*12.63,7.86,y,2.98,6.45,.21)
for side in [-1,1]:
    angle=side*pi/2
    origin=(0,14.5)
    for x in [-3.65,0,3.65]:
        window(x,14,2.33,1.43,2.39)
        window(x,14,10.81,1.57,5.62)
        window(x,14,14.95,1.57,1.24)
        for k in [-1,1]:
            box('trim',x+k*1.07,14.07,6.35,.10,.15,1.99)
            box('trim',x,14.07,6.35+k,2.23,.15,.11)
    for x in [-5.44,-1.83,1.83,5.44]:
        box('limestone',x,14.12,10.43,.52,.27,10.82)
        box('trim',x,14.17,15.73,.78,.45,.25)
    for i in range(8):
        box('joint',0,14.01,.54+i*.48,12,.035,.027)
angle=0
origin=(0,0)
section='入口门廊'
for i in range(5):
    box('limestone',0,24.5+.185+i*.37,.065*(5-i),18.42,.37,.13*(5-i))
    box('trim',0,24.86+i*.37,.13*(5-i)-.022,18.48,.065,.045)
box('granite',0,22.5,.32,18,4,.64)
for y,w,t,h,m in [(4.06,18,4,.34,'base'),(4.32,18.43,4.34,.2,'joint'),
                   (4.52,18.74,4.68,.22,'trim'),(4.77,18.14,4.22,.29,'limestone')]:
    box(m,0,22.5,y,w,t,h)
for x in [-8.04,-2.68,2.68,8.04]:
    box('joint',x,23.32,2.26,1.86,2.12,3.24)
    for j in range(7):
        box('base',x,23.32,.88+j*.466,1.94,2.2,.44)
    box('granite',x,23.32,.85,2.09,2.35,.43)
    box('trim',x,23.32,3.77,2.06,2.31,.23)
    box('bronze',x,24.46,2.8,.26,.25,.65)
    box('lamp',x,24.58,2.8,.19,.19,.51)
    for k in (-1,1):
        box('bronze',x+.104*k,24.67,2.8,.023,.026,.52)
    for k in (-1,1):
        box('bronze',x,24.55,2.8+k*.28,.31,.31,.069)
    section='爱奥尼柱廊'
    d=23.26
    box('trim',x,d,5,1.52,1.52,.2)
    lathe('trim',x,d,[(5.09,.74),(5.17,.75),(5.22,.67),(5.31,.61),
                        (5.38,.7),(5.48,.68),(5.56,.595)])
    lathe('limestone',x,d,[(5.56,.59),(8.1,.575),(11.2,.539),(14.12,.49)],72)
    lathe('trim',x,d,[(14.12,.49),(14.2,.56),(14.28,.52),(14.34,.54),
                       (14.45,.64),(14.54,.66),(14.61,.7)])
    for k in range(24):
        a=k*pi/12
        shaft('base',x+.63*sin(a),d+.63*cos(a),14.42,.052,.124,8)
    box('limestone',x,d,14.68,1.59,1.18,.25)
    for k in [-1,1]:
        for side in [-1,1]:
            u=x+k*.59
            verts=[point(u+.25*cos(i*pi/24),d+.595*side+v,14.59+.25*sin(i*pi/24))
                   for v in [-.04,.04] for i in range(48)]
            solid('base',verts,[tuple(range(48)),tuple(reversed(range(48,96)))]+
                  [(i,i+48,(i+1)%48+48,(i+1)%48) for i in range(48)])
            spiral(u,d+.653*side,14.59,k)
    box('trim',x,d,14.89,1.78,1.54,.18)
    section='入口门廊'
section='山花与檐口'
for y,w,t,h,m in [(15.04,18.52,4.21,.17,'trim'),(15.22,18.76,4.31,.18,'base'),
                   (15.72,18.54,4.18,.86,'limestone'),(16.21,18.94,4.34,.16,'joint'),
                   (16.44,19.27,4.62,.13,'trim'),(16.6,19.58,4.96,.2,'trim')]:
    box(m,0,22.52,y,w,t,h)
for i in range(-28,29):
    box('trim',i*.33,24.74,16.34,.18,.32,.19)
solid('limestone',[point(x,d,y) for d in [20.3,24.65] for x,y in
      [(-9.65,16.69),(9.65,16.69),(0,19.64)]],
      [(2,1,0),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)])
for k in [-1,1]:
    for y,d,t,h,m in [(18.02,24.73,.26,.17,'joint'),(18.17,22.68,4.74,.2,'trim'),
                    (18.36,22.68,4.97,.14,'base'),(18.49,22.68,5.12,.14,'trim')]:
        box(m,k*4.82,d,y,10.27,t,h,-k*atan2(2.95,9.65))

# Interior dimensions inferred from plan and the photograph in archive-66.pdf.
palette.update(plaster='e6dfce',oak='915335',walnut='59352b',flooring='ae7450',
               velvet='882438',fold='641e30',gilt='c69751',lamp='ffcf83',
               jade='34565b',marble='c8c8bb',daylight='b1cee2',runner='8c3442')
section='门厅'
for s in (-1,1):
    section='左门' if s<0 else '右门'
    u=s*.6
    for i in (-1,1):
        box('walnut',u+i*.54,20.51,2.15,.12,.13,3)
    for y,h in [(1.14,.98),(3.51,.23),(1.68,.14)]:
        box('walnut',u,20.51,y,1.12,.13,h)
    box('glass',u,20.51,2.56,.99,.055,1.69)
    for y in (2.28,2.89):
        box('bronze',u,20.51,y,1,.1,.047)
    box('bronze',u,20.51,2.56,.045,.092,1.69)
    for k in (-1,1):
        box('oak',u,20.51+k*.072,1.14,.83,.04,.73)
        box('brass',s*.19,20.51+k*.135,1.94,.047,.079,.43)
    section='门厅'
    box('plaster',s*6,15.39,2.4,.22,10.2,3.8)
    box('jade',s*5.87,15.39,1.24,.14,10.2,1.23)
    for y in ( .8,1.92,4.08):
        box('gilt',s*5.79,15.39,y,.085,10.2,.08)
    for z in (12,15,18):
        shaft('marble',s*4.37,z,.65,.26,3.55,24)
        for y in (.65,3.86):shaft('walnut',s*4.37,z,y,.37,.22,24)
    box('walnut',s*3.98,10.33,2.37,4.08,.4,3.61)
    box('gilt',s*1.97,10.33,2.37,.1,.46,3.61)
    box('plaster',s*3.58,20.02,2.31,4.73,.08,3.64)
box('plaster',0,15.4,4.18,12,10.2,.23)
box('marble',0,15.3,.53,12,10.6,.24)
for i in range(-5,6):
    box('granite',i,15.31,.652,.015,10.5,.004)
for i in range(11):
    box('granite',0,10.43+i,.652,12,.015,.004)
for z in (12,15,18):
    box('walnut',0,z,4,11.9,.21,.19)
    shaft('brass',0,z,3.82,.56,.14)
    shaft('lamp',0,z,3.73,.45,.09)
box('runner',0,14.48,.663,2.28,11.8,.017)
for s in (-1,1):box('gilt',s*1.08,14.48,.676,.038,11.78,.008)

section='内厅'
origin=(0,-5)
lathe('flooring',0,0,[(.32,17.05),(.65,17.05)],8,pi/8)
for j in range(8):
    angle=j*pi/4
    for y,h,r,m in [(1.46,1.66,15.5,'walnut'),(2.33,.14,15.39,'gilt'),
                    (9.2,13.6,15.59,'plaster'),(15.62,.28,15.22,'gilt'),
                    (16.44,1.5,15.54,'jade'),(17.08,.2,15.12,'lamp')]:
        if j==0 and y<3:continue
        if j==0 and y==9.2:y,h=10.2,11.6
        box(m,0,r,y,13.02,.27,h)
    for u in (-6.08,-2.03,2.03,6.08):
        box('marble',u,15.21,9.1,.53,.55,12.52)
        for y in (3,15.18):box('gilt',u,15.17,y,.76,.75,.19)
    if j in (2,3,5,6):
        for x in (-4.05,0,4.05):
            box('walnut',x,15.31,9.3,2.41,.23,8.54)
            box('daylight',x,15.15,9.3,2.05,.14,8.19)
            for i in range(9):box('oak',x,15.03,5.38+i*.97,2.08,.12,.075)
            for i in (-1,0,1):box('oak',x+i*.53,15.03,9.3,.055,.12,8.27)
            for s in (-1,1):box('jade',x+s*1.22,14.94,9.3,.37,.53,8.89)
    if j in (0,1,7):
        # Two projecting tiers, closed to visitors pending a stair survey.
        for y in (4.53,8.42):
            box('marble',0,13.52,y,12.75,4.34,.48)
            box('jade',0,11.37,y+.39,10.02,.36,1.27)
            for dy in (-.14,.92):
                box('gilt',0,11.14,y+dy,10.02,.13,.086)
            for k in range(-10,11):
                box('oak',k*.47,11.16,y+.38,.065,.15,.95)
            for k in range(-7,8):
                box('velvet',k*.69,12.44,y+.94,.6,.28,1.23)
angle=0
section='内顶'
# Coffered octagonal ceiling with a suspended light.
lathe('plaster',0,0,[(17.28,17.1),(17.53,17.1)],8,pi/8)
for r in (3,6,10,14):
    for i in range(8):
        angle=i*pi/4
        box('jade',0,r,17.18,r*.83,.27,.18)
        box('gilt',0,r,17.06,r*.83,.14,.085)
for i in range(8):
    angle=(i+.5)*pi/4
    box('oak',0,8.48,17.12,.18,16.7,.25)
angle=0
shaft('brass',0,0,13.1,.08,4.14)
for r,h,n in [(2.4,14.72,24),(1.65,13.96,18),(.95,13.2,12)]:
    shaft('brass',0,0,h,r,.14,64)
    shaft('lamp',0,0,h-.06,r*.91,.09,64)
    for i in range(n):
        a=i*pi*2/n
        shaft('lamp',r*cos(a),r*sin(a),h-.37,.088,.54,10)

origin=(0,0)
section='楼座后墙'
for k in range(-3,4):
    x=1.64*k
    box('jade',x,10.28,13.55,1.38,.19,3.55)
    for dx in (-.61,.61):
        box('gilt',x+dx,10.17,13.55,.037,.08,3.33)
    for dy in (-1.65,1.65):
        box('gilt',x,10.17,13.55,1.25,.08,.037)
    for y in (6.26,10.28):
        box('oak',x,10.30,y,1.37,.15,2.13)
        box('walnut',x,10.18,y,1.17,.14,1.92)
for s in (-1,1):
    for i in range(3):
        x=(2.44+i*1.22)*s
        box('oak',x,10.08,2.36,1.11,.22,3.13)
        box('walnut',x,9.94,2.36,.91,.09,2.91)
    for k in range(3):
        box('lamp',s*4,9.9,3.22+k*.1,.45,.08,.056)
section='观众席'
box('runner',0,1,.66,1.84,20,.014)
for s in (-1,1):
    box('gilt',s*.85,1,.673,.023,20,.009)
    for row in range(13):
        for col in range(15):
            x=s*(1.42+col*.66+(.94 if col>=8 else 0))
            z=6.95-row*1.13-.016*x*x
            if abs(x)+abs(z+5)>20.9:continue
            box('walnut',x,z,1.01,.51,.43,.14)
            box('velvet',x,z,1.123,.53,.45,.116)
            box('oak',x,z+.22,1.32,.53,.106,.66)
            box('velvet',x,z+.158,1.38,.48,.068,.53)
            box('velvet',x,z+.22,1.64,.52,.13,.085)
            for k in (-1,1):
                box('walnut',x+k*.288,z,.993,.054,.29,.69)
                box('oak',x+k*.288,z,1.334,.078,.53,.064)

section='舞台'
for j in range(101):
    x=(j-50)*.18
    front=-10-.041*x*x
    box('oak',x,(front-18)/2,1.07,.182,front+18,.84)
    box('flooring',x,(front-18)/2,1.516,.179,front+18,.058)
    box('gilt',x,front,1.39,.183,.074,.083)
    if abs(x)>1.56:
        box('brass',x,front-.23,2.11,.19,.077,.068)
        if j%4==0:shaft('brass',x,front-.23,1.53,.027,.58,8)
for j in range(6):
    box('oak',0,-10.26+j*.351,1.1-j*.075,3.05,.36,.90-j*.15)
    box('gilt',0,-10.084+j*.351,1.532-j*.15,3.05,.043,.032)
box('walnut',0,-18.5,6.74,18.7,.6,12.3)
for i in range(-48,49):
    x=i*.18
    shaft('velvet' if i%2 else 'fold',x,-17.73+.096*(i%2),1.53,.157,9.56,12)
for s in (-1,1):
    for i in range(9):
        shaft('velvet' if i%2 else 'fold',s*(7.25+i*.24),-14.67+.16*(i%2),1.53,.214,9.72,12)
    for x in (9.63,10.49):
        shaft('marble',x*s,-14.48,.65,.34,11.5)
        for y in (1,11.69):shaft('gilt',x*s,-14.48,y,.44,.28)
for h,t,m in [(11.42,1.57,'jade'),(10.67,.16,'gilt'),(12.31,.24,'gilt'),(12.58,.28,'marble')]:
    box(m,0,-14.7,h,21.8,1.19,t)
for i in range(-8,9):
    box('brass',i*1.18,-14.08,11.49,.24,.095,.24,pi/4)
for i in (-1,1):
    box('walnut',i*5.45,-13.96,2.06,1.14,.74,1.06)
    box('oak',i*5.45,-13.96,2.64,1.32,.87,.12)
    box('gilt',i*5.45,-13.56,2.14,.4,.04,.41,pi/4)

def create(scene):
    group=bpy.data.collections.new('大礼堂')
    scene.collection.children.link(group)
    materials={}
    for name,hexcode in palette.items():
        m=bpy.data.materials.new(name)
        m.use_nodes=True
        bsdf=m.node_tree.nodes.get('Principled BSDF')
        m.diffuse_color=tuple((int(hexcode[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
        bsdf.inputs['Base Color'].default_value=m.diffuse_color
        metal=name in ['bronze','brass','patina','copper','seam']
        bsdf.inputs['Metallic'].default_value=.28 if metal else 0
        bsdf.inputs['Roughness'].default_value=.44 if metal else .78
        if name in ('lamp','daylight'):
            bsdf.inputs['Emission Color'].default_value=m.diffuse_color
            bsdf.inputs['Emission Strength'].default_value=3 if name=='lamp' else 1.3
        materials[name]=m
    for (label,mat),(v,f) in parts.items():
        mesh=bpy.data.meshes.new(label)
        mesh.from_pydata(v,[],f)
        mesh.update()
        obj=bpy.data.objects.new(label+' · '+mat,mesh)
        group.objects.link(obj)
        mesh.materials.append(materials[mat])
        if label in ('正立面','入口门廊','山花与檐口') and mat in ('trim','limestone','base','granite'):
            bevel=obj.modifiers.new('石材边缘','BEVEL')
            bevel.width=.013
            bevel.segments=2
    return group
