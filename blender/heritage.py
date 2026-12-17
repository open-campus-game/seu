"""Decorative first-person props for the retro campaign."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from meshkit import *

def casing(m,x,y,z,w,h,d):
    contour=[(-.7,1),(.7,1),(1,.63),(1,-.71),(.6,-1),(-.6,-1),(-1,-.71),(-1,.63)]
    loft(m,[[(x+a*w*k/2,y+b*h*k/2,z+c*d) for a,b in contour]
            for c,k in [(-.5,.89),(-.47,1),(.47,1),(.5,.89)]],False)

def band(m,x,y,z,r,d):
    shaft(m,(x,y,z-d/2),(x,y,z+d/2),[(0,r*.94),(.18,r),(.82,r),(1,r*.94)],24)

def rivet(x,y,z):
    rod('Brass',(x,y-.001,z),(x,y+.004,z),.005,8)
    box('Blued',x,y+.004,z,.007,.001,.0014)

names=['swift','fan','arc','comet','corona']
for n,name in enumerate(names):
    reset()
    paint('Walnut','80432a',.04,.46)
    paint('Blued','384242',.56,.41)
    paint('Brass','bb8b49',.63,.35)
    paint('Pewter','857d67',.54,.35)
    paint('Leather','563026',.04,.61)
    paint('Ivory','eedaa5',.05,.5)
    paint('Power','e9a249',.12,.33,.29)
    group('Frame')
    casing('Walnut',0,-.036,.081,.191,.161,.531)
    casing('Blued',0,.028,.048,.163,.115,.439)
    for s in (-1,1):
        casing('Walnut',s*.089,.001,.13,.043,.129,.374)
        casing('Brass',s*.083,.059,.126,.014,.014,.381)
        for z in (-.047,.021,.243,.281):
            rivet(s*.083,.067,z)
        for j in range(3):
            casing('Leather',s*.104,-.013,.276+j*.022,.023,.13,.017)
    for z in (-.071,.264):
        casing('Brass',0,.009,z,.224,.17,.017)
    group('Manometer')
    for m,r,y,h in [('Blued',.086,.081,.033),('Brass',.078,.099,.012),('Ivory',.069,.106,.004)]:
        rod(m,(0,y-h/2,.143),(0,y+h/2,.143),r,40)
    for i in range(8):
        a=i*tau/8
        rivet(.074*cos(a),.105,.143+.074*sin(a))
    for i in range(31):
        a=(i/30-.5)*4.4
        r=.045 if i%5==0 else .053
        rod('Blued',(r*sin(a),.1083,.143-r*cos(a)),(.061*sin(a),.1083,.143-.061*cos(a)),.00067,6)
    rod('Leather',(-.011,.10845,.154),(.035,.10845,.111),.00145,6)
    rod('Brass',(0,.108,.143),(0,.109,.143),.005,12)
    group('Housing')
    if n==0:
        # A ribbed, patinated locomotive-casing motif.
        band('Blued',0,.014,-.365,.071,.57)
        for j in range(14):
            a=tau*j/14
            band('Pewter',.068*cos(a),.014+.068*sin(a),-.385,.007,.453)
        for z in (-.618,-.441,-.162,-.109):
            band('Brass',0,.014,z,.083,.021)
        casing('Blued',0,.099,-.06,.105,.046,.097)
        for s in (-1,1):
            casing('Brass',s*.033,.127,-.079,.017,.033,.027)
        for i in range(4):
            box('Pewter',0,.124,-.059+i*.012,.071,.004,.004)
    elif n==1:
        for s in (-1,1):
            band('Blued',s*.071,.017,-.268,.069,.437)
            for z in (-.46,-.194,-.105):
                band('Brass',s*.071,.017,z,.072,.019)
        casing('Walnut',0,-.05,-.311,.293,.098,.246)
        for i in range(9):
            casing('Leather',0,-.025,-.411+i*.026,.295,.08,.009)
    elif n==3:
        band('Blued',0,.037,-.317,.136,.503)
        for i in range(12):
            a=i*tau/12
            band('Walnut',.129*cos(a),.037+.129*sin(a),-.322,.016,.411)
        for z in (-.549,-.437,-.158,-.095):
            band('Brass',0,.037,z,.151,.025)
        casing('Pewter',0,.139,-.117,.128,.094,.086)
    else:
        band('Blued',0,.047,-.302,.101,.437)
        for i in range(11):
            band('Brass' if n==2 else 'Pewter',0,.047,-.436+i*.026,.111,.014)
        for s in (-1,1):
            x=s*.112
            band('Ivory' if n==2 else 'Walnut',x,.073,-.286,.042,.396)
            for z in (-.453,-.167,-.118):
                band('Brass',x,.073,z,.049,.021)
        group('Orbit',(0,.047,-.161))
        for i in range(8):
            a=i*tau/8
            band('Power',.109*cos(a),.047+.109*sin(a),-.161,.009,.029)
    finish('heritage-'+name,0)
