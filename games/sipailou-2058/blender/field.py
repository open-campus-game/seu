"""Three fictional, exterior-only view models. Units are in camera space."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[2]/'scripts/blender'))
from meshkit import *

def panel(m,x,y,z,w,h,d):
    contour=[(-.74,1),(.74,1),(1,.58),(1,-.73),(.74,-1),(-.74,-1),(-1,-.73),(-1,.58)]
    loft(m,[[(x+a*w*k/2,y+b*h*k/2,z+c*d) for a,b in contour]
            for c,k in [(-.5,.92),(-.46,1),(.46,1),(.5,.92)]],False)

def band(m,y,z,r,d):
    shaft(m,(0,y,z-d/2),(0,y,z+d/2),[(0,r*.94),(.14,r),(.86,r),(1,r*.94)],24)

def paint_mark(x,z,y):
    # Faded inventory stencil, aligned with the upper surface.
    glyphs={'5':'111100111001111','8':'111101111101111',
            '2':'111001111100111','7':'111001010010010'}
    serial={'swift':'58','comet':'27','fan':'82'}[name]
    for n,digit in enumerate(serial):
        rows=glyphs[digit]
        for j,c in enumerate(rows):
            if c=='1':
                box('Chalk',x+n*.026+j%3*.006,y,z+j//3*.008,.0061,.001,.0081)

def stud(x,y,z):
    rod('Rubber',(x,y-.002,z),(x,y+.001,z),.0056,10)
    rod('Edge',(x,y+.001,z),(x,y+.002,z),.0038,8)
    box('Graphite',x,y+.0021,z,.005,.0005,.001)

for name in ['swift','comet','fan']:
    reset()
    paint('Olive','626a50',.25,.53)
    paint('Steel','465059',.58,.38)
    paint('Graphite','252f35',.42,.48)
    paint('Edge','828882',.61,.365)
    paint('Rubber','202527',.06,.71)
    paint('Chalk','c2c4ac',.08,.67)
    group('Shell')
    if name=='comet':
        band('Olive',.015,-.134,.139,.985)
        for z in (-.597,-.362,.097,.33):
            band('Graphite',.015,z,.15,.041)
            band('Steel',.015,z+.019,.151,.009)
        for z in (-.516,-.485):
            band('Chalk',.015,z,.14,.013)
        for s in [-1,1]:
            panel('Steel',s*.126,.082,-.011,.052,.049,.428)
            for i in range(4):
                box('Chalk',s*.051,.146,.141+i*.015,.018,.003,.005)
        panel('Graphite',-.088,.157,-.287,.076,.122,.135)
        panel('Steel',-.088,.166,-.213,.069,.088,.028)
        panel('Rubber',-.088,.172,-.194,.054,.062,.017)
        panel('Olive',0,.151,.192,.079,.018,.114)
        paint_mark(-.02,.169,.1603)
        for s in (-1,1):
            for z in (.15,.236):
                stud(s*.026,.16,z)
        for j in range(7):
            box('Graphite',0,.154,-.29+j*.012,.06,.002,.003)
        panel('Steel',0,.154,-.049,.078,.011,.11)
        panel('Graphite',0,.16,-.049,.064,.004,.092)
        for j in range(4):
            box('Edge',-.009,.163,-.076+j*.01,.034,.001,.002)
    else:
        wide=name=='fan'
        panel('Graphite',0,-.012,.027,.185,.176,.642)
        panel('Olive' if wide else 'Steel',0,.065,.045,.177,.086,.598)
        panel('Graphite',0,.101,.055,.113,.025,.535)
        for s in (-1,1):
            box('Steel',s*.066,.11,.046,.013,.009,.49)
            panel('Rubber',s*.093,-.03,.157,.023,.11,.317)
            for i in range(5):
                rod('Edge',(s*.09,.047,.251-i*.103),(s*.098,.047,.251-i*.103),.006,8)
        panel('Steel',0,.124,.044,.104,.024,.091)
        for s in (-1,1):
            panel('Graphite',s*.039,.155,.052,.023,.056,.046)
        # A recessed inspection plate and worn enamel stripe, shared across the two skins.
        panel('Rubber',0,.114,.201,.097,.004,.137)
        panel('Steel',0,.117,.201,.09,.004,.129)
        paint_mark(-.019,.181,.1195)
        for side in (-1,1):
            for z in (.155,.246):
                stud(side*.032,.119,z)
            for z in (-.154,-.032,.122,.291):
                stud(side*.065,.114,z)
            panel('Steel',side*.093,.043,.128,.012,.043,.164)
            box('Graphite',side*.1,.046,.128,.004,.019,.132)
            for j in range(5):
                box('Edge',side*.102,.047,.074+.018*j,.002,.011,.002)
        for z in (-.154,-.101):
            panel('Steel',0,.116,z,.112,.01,.036)
            box('Graphite',0,.122,z,.086,.002,.008)
        for side in (-1,1):
            panel('Steel',side*.039,.154,.077,.018,.031,.008)
            box('Chalk',side*.039,.163,.082,.009,.005,.002)
        if wide:
            for s in (-1,1):
                panel('Steel',s*.063,.018,-.413,.119,.131,.463)
            panel('Rubber',0,-.041,-.414,.292,.129,.324)
            for i in range(9):
                panel('Graphite',0,-.023,-.541+i*.033,.309,.114,.016)
            box('Chalk',0,.115,-.131,.099,.003,.023)
        else:
            panel('Steel',0,.038,-.513,.117,.116,.604)
            for i in range(9):
                panel('Graphite',0,.097,-.326-i*.04,.087,.008,.016)
            panel('Graphite',0,.131,-.731,.053,.132,.035)
            panel('Steel',0,.194,-.731,.069,.018,.035)
            panel('Olive',-.152,-.064,-.059,.149,.224,.25)
            for z in (-.158,.049):
                panel('Graphite',-.152,-.064,z,.155,.233,.014)
            for i in range(3):
                panel('Olive',-.152,-.044,.066+i*.002,.116-i*.031,.128-i*.047,.008)
            panel('Steel',-.151,.049,-.042,.143,.018,.154)
            panel('Rubber',-.16,.059,-.046,.103,.006,.119)
            panel('Olive',-.16,.064,-.046,.095,.007,.109)
            for j in range(3):
                box('Chalk',-.174,.068,-.073+j*.012,.046-j*.007,.001,.004)
            for x in [-.195,-.125]:
                stud(x,.067,-.012)
            for z in (-.116,-.084,-.052,-.02,.012):
                panel('Steel',-.226,-.065,z,.012,.158,.009)
    finish('field-'+name,.0014)
