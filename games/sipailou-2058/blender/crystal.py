"""A cut crystal suspended between two brushed metal end caps."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[2]/'scripts/blender'))
from meshkit import *
reset()
paint('Crystal','10bcb4',.18,.16,.25)
paint('Socket','374851',.53,.34)
paint('Rim','adbdbb',.68,.24)
paint('Index','a2fff1',.18,.22,1.4)
group('Crystal')
def ring(y,r,a=0,n=8):
    return [(r*cos(a+i*tau/n),y,r*sin(a+i*tau/n)) for i in range(n)]
rows=[ring(y,r,a) for y,r,a in [(-.35,.044,0),(-.135,.202,pi/8),(-.092,.222,pi/8),
                                (.117,.222,0),(.15,.201,0),(.35,.044,pi/8)]]
faces=[]
for j in range(5):
    for i in range(8):
        a=j*8+i
        b=j*8+(i+1)%8
        faces.extend([(a,b,a+8),(b,b+8,a+8)])
piece('Crystal',sum(rows,[]),faces+[tuple(range(8)),tuple(range(40,48))])
for sign in [-1,1]:
    def collar(m,profile):
        loft(m,[ring(sign*y,r,pi/8) for y,r in profile],False)
    collar('Socket',[(.285,.108),(.302,.123),(.372,.09),(.415,.052)])
    collar('Rim',[(.282,.101),(.29,.132),(.31,.132),(.318,.115)])
    collar('Index',[(.334,.114),(.35,.104)])
    collar('Rim',[(.394,.078),(.42,.051),(.428,.035)])
    for i in range(4):
        a=i*pi/2+(pi/4 if sign>0 else 0)
        def point(r,h):return (r*cos(a),sign*h,r*sin(a))
        shaft('Rim',point(.116,.30),point(.2,.173),[(0,.022),(.64,.021),(1,.011)],6)
        rod('Socket',point(.202,.176),point(.218,.176),.026,8)
        rod('Index',point(.218,.176),point(.224,.176),.014,8)
finish('clock-crystal',0)
