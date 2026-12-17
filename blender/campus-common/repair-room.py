"""Run blender -b -t 2 -P blender/campus-common/repair-room.py from the repository root."""
import bpy
from math import sin,cos,pi,exp
from pathlib import Path
from mathutils import Vector

root=Path(__file__).resolve().parents[2]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
def paint(name,color,rough=.55,metal=0):
    mat=bpy.data.materials.new(name)
    mat.use_nodes=True
    rgb=[(int(color[i:i+2],16)/255)**2.2 for i in (0,2,4)]
    mat.diffuse_color=(*rgb,1)
    bs=mat.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=(*rgb,1)
    bs.inputs['Roughness'].default_value=rough
    bs.inputs['Metallic'].default_value=metal
    return mat

hide=paint('Soft black leather','292627',.42)
cord=paint('Black welt','151416',.46)
ochre=paint('Mustard fabric','eab347',.85)
gold=paint('Ochre piping','976024',.76)
wood=paint('Exposed hardwood','724328')
cream=paint('ABS keys','e2d7ba')
steel=paint('Brushed steel','9e9d91',.34,.52)
red=paint('Red enamel','b7452a')
wear=paint('Scuffed patches','86634a',.7)
origin=(0,0,0)
def place(p):
    x,y,z=p
    a,b,t=origin[:3]
    if len(origin)==5:
        base,k=origin[3:]
        x,y,z=x*k,base+y*k,z*k
    return Vector((a+x*cos(t)-z*sin(t),-b-x*sin(t)-z*cos(t),y))

def shape(name,verts,faces,mat,smooth=True):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.materials.append(mat)
    for f in mesh.polygons:f.use_smooth=smooth
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    return obj

def tube(path,r,mat,closed=False):
    line=[place(v) for v in path]
    vs=[];fs=[];n=6
    axis=Vector((0,0,1))
    if abs((line[1]-line[0]).normalized().dot(axis))>.92:axis=Vector((1,0,0))
    for i,p in enumerate(line):
        t=(line[(i+1)%len(line) if closed else min(len(line)-1,i+1)]-line[i-1 if i or closed else 0]).normalized()
        v=t.cross(axis).normalized()
        axis=v.cross(t).normalized()
        for j in range(n):vs.append(p+r*(axis*cos(2*pi*j/n)+v*sin(2*pi*j/n)))
        if i or closed:
            for j in range(n):
                a=((i-1)%len(line))*n;b=i*n;k=(j+1)%n
                fs.append((a+j,a+k,b+k,b+j))
    shape('Trim',vs,fs,mat)

def pad(center,dims,r,mat,kind='',lean=0):
    # Project a gridded cuboid onto a rounded core, with a shallow seat depression.
    half=Vector(dims)*.5
    vs=[];fs=[];seen={}
    n=18 if kind else ((6 if r>.045 else 3) if r else 1)
    for i in range(3):
        j,k=(i+1)%3,(i+2)%3
        for sign in [-1,1]:
            start=[]
            for a in range(n+1):
                row=[]
                for b in range(n+1):
                    p=Vector((0,0,0));p[i]=sign;p[j]=2*a/n-1;p[k]=2*b/n-1
                    key=tuple(p)
                    if key not in seen:
                        q=Vector([p[l]*half[l] for l in range(3)])
                        core=Vector([min(half[l]-r,max(r-half[l],q[l])) for l in range(3)])
                        q=core+(q-core).normalized()*r
                        x,y,z=p
                        if kind=='seat' and y>0:
                            q.y+=y*(.023*(1-z*z)*(1-x*x)-.037*exp(-4*(x*x+z*z))+.005*sin(19*z+3*x)*abs(x)**5)
                        if kind=='back' and x<0:
                            q.x+=x*(.04*(1-y*y)*(1-z*z)-.043*sum(exp(-28*((z-t)**2+y*y)) for t in [-.47,.47])+.004*sin(z*22+y*5)*abs(y)**4)
                        q.x+=lean*q.y
                        seen[key]=len(vs)
                        vs.append(place(q+Vector(center)))
                    row.append(seen[key])
                start.append(row)
            for a in range(n):
                for b in range(n):
                    f=[start[a][b],start[a+1][b],start[a+1][b+1],start[a][b+1]]
                    fs.append(f if sign>0 else f[::-1])
    shape(kind or mat.name,vs,fs,mat,r>0)

def piping(x,y,z,d,w,r,mat,vertical=False):
    pts=[]
    for i,(a,b) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
        for j in range(6):
            t=(i+j/5)*pi/2
            u=(d/2-r)*a+r*cos(t);v=(w/2-r)*b+r*sin(t)
            pts.append((x+u,y,z+v) if not vertical else (x+u*.15,y+u,z+v))
    tube(pts,.006,mat,True)

for small in (False,True):
    origin=(3.79,1.74,.045) if not small else (3.51,2.99,.39)
    m,c=(ochre,gold) if small else (hide,cord)
    d,w=(.7,.78) if small else (1.08,1.06)
    for s in [-1,1]:
        for t in [-1,1]:
            pad((s*(d/2-.085),.105,t*(w/2-.08)),(.085,.14,.075),.01,wood)
    pad((0,.238,0),(d,.196,w),.042,m)
    depth,width=d-.138,w-(.21 if small else .01)
    pad((-.077,.383,0),(depth,.174,width),.069,m,'seat')
    piping(-.077,.409,0,depth,width,.075,c)
    pad((d/2-.112,.597,0),(.206,.58 if small else .68,w),.078,m,'back',.15)
    piping(d/2-.151,.597,0,.575 if small else .675,w,.086,c,True)
    for t in [-1,1]:
        pad((d/2-.219,.598,t*w*.235),(.029,.036,.036),.014,c)
        if small:
            pad((-.035,.462,t*.33),(.63,.286,.126),.059,m)
            piping(-.035,.55,t*.33,.615,.117,.054,c)
        else:
            # Bare steel joining tabs where the adjacent sections used to attach.
            for u in [-.3,.3]:
                pad((u,.218,t*.534),(.108,.072,.012),0,steel)
            for j in range(4):
                tube([(-.545,.393+.003*sin(k),t*(.28+j*.026+k*.003)) for k in range(7)],.002,wear)

# The two benches share dimensions, but different tools are left out.
walnut=paint('Lacquered elm','98633b',.46)
edge=paint('Dark elm','613c27')
brass=paint('Old brass','c59d54',.36,.38)
beige=paint('Aged plastic','c9bf9e')
green=paint('Jade enamel','42766c')
paper=paint('Paper','f4e7c5')
blue=paint('Slate blue','49647a')
def lathe(at,profile,mat,axis=1,n=20):
    vs=[];fs=[]
    for i,(h,r) in enumerate(profile):
        for j in range(n):
            p=Vector(at);t=2*pi*j/n
            p[axis]+=h
            p[(axis+1)%3]+=r*cos(t)
            p[(axis+2)%3]+=r*sin(t)
            vs.append(place(p))
            if i:
                a=(i-1)*n+j;b=(i-1)*n+(j+1)%n
                fs.append([a,b,b+n,a+n])
    fs.extend([list(reversed(range(n))),list(range(len(vs)-n,len(vs)))])
    shape('Turned parts',vs,fs,mat)

def curved_line(points,r,m):
    # Cubic Bezier wires and handles
    pts=[Vector(p) for p in points]
    tube([sum((p*w for p,w in zip(pts,[(1-t)**3,3*t*(1-t)**2,3*t*t*(1-t),t**3])),Vector()) for t in [i/16 for i in range(17)]],r,m)

origin=(0,0,0)
for s,z,x in [(1,.65,1.88),(-1,3.91,2.29)]:
    def loc(u,y,v):return (u,y,z+s*v)
    def part(u,y,v,w,h,d,m,r=0):pad(loc(u,y,v),(w,h,d),r,m)
    def cable(points,r,m):curved_line([loc(*p) for p in points],r,m)
    def dial(u,y,v,r,m):
        lathe(loc(u,y,v),[(-.014,r*.86),(-.01,r),(.01,r),(.014,r*.86)],m,2)
    part(2.2,.81,0,3.78,.095,.82,walnut,.013)
    part(2.2,.77,0,3.76,.022,.81,edge)
    part(2.2,.691,0,3.64,.147,.69,wood)
    part(2.2,.699,.352,2.23,.118,.026,walnut)
    for u in [.7,3.7]:
        part(u,.425,0,.59,.681,.71,edge,.009)
        for k in [-1,1]:
            for t in [-1,1]:part(u+k*.248,.088,t*.292,.074,.108,.07,wood)
            part(u+k*.27,.421,.36,.046,.678,.034,walnut)
        for j in range(3):
            y=.205+j*.216
            v=.37+(.056 if s<0 and j==2 and u==.7 else 0)
            part(u,y,v-.06,.484,.205,.159,walnut,.006)
            part(u,y,v+.021,.433,.158,.045,wood,.007)
            part(u,y,v+.044,.387,.121,.009,walnut)
            for k in [-1,1]:dial(u+k*.071,y+.018,v+.055,.016,brass)
            cable([(u-.071,y+.018,v+.055),(u-.066,y-.051,v+.104),(u+.066,y-.051,v+.104),(u+.071,y+.018,v+.055)],.008,brass)
    # Spindled wooden chair, mortised stretchers, curved back rail.
    cx=x+(-.16 if s>0 else .17)
    part(cx,.471,.89,.49,.055,.46,walnut,.014)
    for k in [-1,1]:
        part(cx+k*.2,.258,.71,.041,.435,.041,wood)
        part(cx+k*.2,.51,1.077,.044,.94,.044,wood,.005)
        part(cx+k*.2,.203,.89,.027,.032,.38,wood)
        part(cx,.407,.89+k*.18,.397,.075,.025,edge)
    part(cx,.19,.89,.41,.026,.033,wood)
    part(cx,.898,1.08,.483,.145,.046,walnut,.015)
    for i in range(-2,3):
        lathe(loc(cx+i*.068,.48,1.08),[(0,.014),(.069,.016),(.204,.01),(.32,.017),(.37,.013)],wood,n=10)
    # Desktop PC with two drive sizes, reset switches, vents and stepped CRT enclosure.
    part(x,.946,-.126,.536,.166,.482,beige,.012)
    part(x,.946,.115,.542,.164,.033,cream,.009)
    for i in range(10):part(x+.046,.95+i*.009,.132,.086,.003,.004,edge)
    for j,w in enumerate([.186,.154]):
        part(x-.126,.977-j*.054,.135,w,.046,.016,beige)
        part(x-.135,.98-j*.054,.144,w*.73,.008,.004,cord)
        part(x-.065,.968-j*.054,.148,.025,.011,.008,steel)
    part(x+.194,.948,.137,.064,.048,.013,cord)
    part(x+.194,.951,.145,.05,.035,.015,green)
    for k in range(3):part(x+.12+k*.015,.902,.138,.01,.006,.012,red if k==1 else green)
    lathe(loc(x,1.03,-.115),[(0,.152),(.014,.153),(.021,.134),(.067,.097)],beige)
    part(x,1.293,-.182,.36,.332,.301,beige,.041)
    part(x,1.295,-.076,.445,.382,.133,beige,.028)
    part(x,1.295,.022,.477,.417,.114,cream,.029)
    part(x,1.31,.076,.412,.326,.027,beige,.013)
    part(x,1.31,.088,.388,.304,.02,cord,.009)
    for i in range(12):
        part(x,1.46,-.28+i*.012,.247,.003,.005,edge)
        for side in [-1,1]:part(x+side*.181,1.334,-.28+i*.012,.003,.103,.005,edge)
    for j in range(4):part(x+.06+j*.023,1.128,.084,.014,.008,.012,steel)
    dial(x+.171,1.13,.083,.014,green)
    part(x-.143,1.127,.083,.077,.015,.004,steel)
    # Key groups with staggered rows, function row, arrow cluster and numeric pad.
    part(x,.877,.274,.496,.036,.184,beige,.009)
    part(x,.896,.274,.477,.005,.162,edge)
    for row in range(6):
        for i in range(21):
            if (row==5 and 3<i<10) or (row==0 and i in [1,6,11,16]) or (14<=i<17 and (row==3 or row==4 and i!=15)):continue
            width=.02 if row!=5 or i!=3 else .15
            u=x+s*((i-10)*.0224+(.066 if width>.1 else 0))
            part(u,.905,.21+row*.026,width,.014,.021,cream if 0<row<5 and i<13 else beige)
    part(x+s*.34,.89,.263,.079,.061,.121,cream,.026)
    part(x+s*.34,.921,.232,.002,.002,.046,edge)
    cable([(x+s*.34,.888,.206),(x+s*.29,.866,.136),(x+s*.46,.863,-.092),(x+s*.25,.872,-.285)],.004,cord)
    cable([(x-.19,.881,.195),(x-.28,.86,.123),(x-.41,.88,.233),(x-.265,.89,-.274)],.004,beige)
    # Analogue multimeter, selector, binding posts and coiled leads.
    part(3.093,1.03,-.182,.31,.341,.184,hide,.014)
    part(3.093,1.113,-.086,.276,.139,.017,cream,.007)
    dial(3.093,.961,-.081,.064,steel)
    dial(3.093,.961,-.064,.054,cord)
    part(3.093,.975,-.048,.012,.058,.006,cream)
    for k,m in [(-1,cord),(1,red)]:
        u=3.093+k*.108
        dial(u,.925,-.08,.019,m)
        cable([(u,.925,-.06),(u+.17*k,.891,.008),(u+.25*k,.88,.364),(u+.083*k,.876,.3)],.005,m)
        tube([loc(u+.083*k,.876,.30),loc(u+.041*k,.877,.17)],.012,m)
    part(3.092,.87,.188,.31,.018,.219,green)
    for j in range(3):
        for i in range(5):
            u=2.986+i*.051;v=.12+j*.063
            if j==0:lathe(loc(u,.88,v),[(0,.013),(.04,.013),(.042,.012)],blue,n=10)
            else:part(u,.892,v,.024,.022,.035,cord if j==1 else brass)
    for j in range(4):
        part(.662,.876+j*.035,-.071,.456,.032,.331,paper if j%2 else wear,.004)
    part(.66,1.008,-.073,.464,.009,.333,blue if s<0 else red)
    # Screen-side anglepoise lamp with parallel links and enamel reflector.
    if s>0:
        lathe(loc(1.253,.86,-.2),[(0,.117),(.024,.117),(.044,.084)],green)
        for u in [1.236,1.27]:
            tube([loc(u,.89,-.2),loc(u-.156,1.326,-.27),loc(u+.095,1.63,.019)],.008,steel)
        lathe(loc(1.348,1.49,.019),[(0,.141),(.016,.142),(.104,.057),(.164,.042)],green)
        lathe(loc(1.348,1.474,.019),[(0,.064),(.016,.092)],paper)
pad((1.2,1.003,3.74),(.42,.286,.157),.018,wood)
pad((1.2,1.003,3.655),(.394,.253,.024),.01,cord)
for i in range(12):
    pad((1.13,.911+i*.016,3.64),(.214,.006,.006),0,steel)
pad((1.329,1.06,3.636),(.116,.067,.009),0,cream)
tube([(1.08,1.14,3.74),(.88,1.54,3.79)],.004,steel)
for y in [.938,.995]:pad((1.33,y,3.623),(.05,.05,.03),.014,steel)
for y,r,m in [(.869,.047,cream),(.93,.049,cream),(.986,.05,cord)]:
    tube([(.995+r*cos(i*pi/16),y,.73+r*sin(i*pi/16)) for i in range(32)],.006,m,True)
lathe((.995,.866,.73),[(0,.043),(.012,.049),(.119,.05)],cream)
lathe((.995,.984,.73),[(0,.043),(.002,.043)],edge)
tube([(1.035+.044*sin(i*pi/12),.93+.034*cos(i*pi/12),.73) for i in range(13)],.008,cream)
# Two 3.5-inch diskettes, the outer one loosely laid over its sleeve.
for i,(x,z) in enumerate([(1.36,.842),(1.257,.901)]):
    origin=(x,z,.13-i*.36)
    pad((0,.863,0),(.09,.006,.094),.002,blue if i else cord)
    pad((0,.867,-.031),(.052,.002,.027),0,steel)
    pad((.01,.868,-.031),(.008,.002,.019),0,cord)
    pad((0,.867,.017),(.069,.002,.046),0,paper)
    pad((0,.869,.004),(.068,.001,.006),0,red)
# Removable ferrite antenna, fine copper winding, chassis and speaker.
origin=(1.574,3.718,-.155)
pad((0,.865,0),(.292,.012,.188),.004,wood)
pad((0,.874,0),(.282,.009,.177),0,green)
lathe((-.064,.88,0),[(0,.072),(.009,.072),(.036,.038),(.05,.035)],steel)
lathe((-.064,.929,0),[(0,.032),(.017,.032)],cord)
tube([(.019,.9,-.071),(.019,.9,.071)],.008,cord)
for i in range(12):
    lathe((.019,.9,-.045+.007*i),[(0,.011),(.004,.011)],brass,2,n=10)
for i in range(3):
    lathe((.105,.879,-.05+i*.051),[(0,.017),(.036,.017),(.038,.015)],hide)
curved_line([(-.073,.91,.05),(-.09,.985,.14),(.151,.905,.13),(.107,.897,.061)],.003,red)
origin=(0,0,0)
# Clothbound electronics textbook beside the registration terminal.
origin=(2.62,.77,.13)
for y in [.861,.898]:
    pad((0,y,0),(.218,.005,.289),.002,green)
pad((-.106,.88,0),(.012,.04,.289),.004,green)
pad((.002,.88,0),(.205,.033,.28),.002,paper)
for y in [.871,.878,.884,.892]:
    pad((.002,y,.14),(.204,.0006,.0006),0,wear)
origin=(0,0,0)
# Salvaged CRT sets and portable radios angled toward the doorway.
smoke=paint('Smoked CRT glass','344747',.22,.16)
def television(x,z,angle,base,k,case):
    global origin
    origin=(x,z,angle,base-.858*k,k)
    pad((0,1.088,0),(.598,.46,.376),.023,case)
    pad((0,1.088,.188),(.572,.425,.032),.014,beige)
    pad((0,1.088,.204),(.554,.408,.018),.008,cord)
    pad((-.057,1.088,.214),(.422,.355,.039),.019,hide)
    pad((-.057,1.088,.221),(.393,.319,.072),.035,smoke)
    for y in [1.22,1.127]:
        lathe((.211,y,.213),[(0,.04),(.015,.04),(.022,.034)],steel,2)
        pad((.211,y+.018,.236),(.005,.025,.003),0,cord)
    for i in range(11):
        pad((.211,.927+.013*i,.216),(.094,.005,.006),0,wear)
    for side in [-1,1]:
        for i in range(12):
            pad((side*.299,1.206,.105-.02*i),(.003,.115,.009),0,cord)
def portable(x,z,angle,base,k,radio,extended=False):
    global origin
    origin=(x,z,angle,base-1.318*k,k)
    pad((-.038,1.418,0),(.344,.2,.135),.012,radio)
    pad((-.038,1.418,.069),(.32,.178,.01),.004,cord)
    for i in range(12):
        pad((-.107,1.35+.012*i,.076),(.154,.005,.005),0,steel)
    pad((.045,1.457,.076),(.123,.047,.006),0,cream)
    pad((.074,1.457,.08),(.004,.042,.003),0,red)
    for u in [.011,.079]:
        lathe((u,1.39,.074),[(0,.025),(.016,.025)],beige,2)
    if not extended:return
    for u in [-.172,.096]:
        pad((u,1.547,0),(.012,.06,.016),0,steel)
    pad((-.038,1.578,0),(.28,.016,.021),.005,cord)
    tube([(.11,1.515,-.044),(.241,1.766,-.062)],.003,steel)

# Large cabinets support small sets. Fold the handles on lower radios.
television(3.69,.65,.72,.858,1,wood)
television(3.66,.64,.99,1.318,.76,blue)
portable(3.67,.64,.83,1.6676,.95,beige,True)
television(3.69,3.91,pi-.72,.858,1,hide)
television(3.71,3.93,pi-.54,1.318,.87,edge)
portable(3.71,3.93,pi-.72,1.7182,1.12,green)
portable(3.68,3.92,pi-.91,1.9422,.78,red,True)
portable( .66,.579,.04,1.0125,1.23,hide)
portable(.63,.59,.22,1.2585,1,red)
portable(.66,.59,.10,1.4585,.83,wood,True)
portable(1.235,3.74,pi-.05,1.146,.88,wood)
portable(1.22,3.74,pi-.22,1.322,.79,blue,True)
origin=(0,0,0)
# Merge by material so the close-up detail adds few draw calls.
bpy.ops.object.select_all(action='SELECT')
bpy.context.view_layer.objects.active=bpy.context.selected_objects[0]
bpy.ops.object.join()
bpy.context.object.name='Repair room | 1996'
bpy.ops.wm.save_as_mainfile(filepath=str(root/'blender/campus-common/repair-room.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(root/'assets/campus-common/models/repair-room.glb'),export_format='GLB',export_yup=True)
