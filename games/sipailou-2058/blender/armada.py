"""Rebuild the armored invaders. blender -b -t 4 -P games/sipailou-2058/blender/armada.py"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[2]/'scripts/blender'))
from meshkit import *

sides=(-1,1)
def start():
    reset()
    for key,rgb,metal,rough in [
        ('Plate','66736d',.43,.39),('Alloy','929c9a',.58,.32),
        ('Steel','465359',.53,.37),('Recess','232c31',.35,.55),
        ('Trim','667375',.55,.32),('Stripe','c9c5aa',.22,.52)]:
        paint(key,rgb,metal,rough)
    paint('Lens','ffad3b',.1,.23,1.65)
    group('Chassis')

# Each station defines depth, centre height and half extents of an octagonal rib.
def shell(m,x,sections):
    outline=[(-.72,1),(.72,1),(1,.56),(.91,-.65),(.61,-1),(-.61,-1),(-.91,-.65),(-1,.56)]
    loft(m,[[(x+a*w,y+b*h,z) for a,b in outline] for z,y,w,h in sections],False)

def panel(m,x,y,z,w,h,d):
    shell(m,x,[(z+k*d,y,w*f/2,h*f/2) for k,f in [(-.5,.9),(-.39,1),(.4,1),(.5,.91)]])

def disc(m,x,y,z,r,d,n=16):
    shaft(m,(x,y,z-d/2),(x,y,z+d/2),[(0,r*.89),(.15,r),(.86,r),(1,r*.9)],n)

def slit(x,y,z,w):
    panel('Recess',x,y,z,w,.14,.064)
    panel('Lens',x,y,z+.035,w*.82,.044,.014)
    for s in sides:
        disc('Trim',x+s*w*.46,y,z+.038,.016,.022,8)

def grille(x,y,z,w,h,n):
    panel('Recess',x,y,z,w,h,.04)
    for i in range(n):
        box('Steel',x,y+h*.77*((i+.5)/n-.5),z+.023,w*.8,h*.39/n,.028)

def fasteners(x,y,z,w):
    for i in range(4):
        disc('Alloy',x+w*(i/3-.5),y,z,.014,.017,6)

def guard():
    start()
    # Low bridge between paired armoured sponsons. Front is +Z.
    shell('Recess',0,[(-.66,.095,.4,.168),(-.37,.085,.521,.235),(.48,.083,.47,.187),(.71,.031,.321,.121)])
    panel('Steel',0,.211,-.089,.72,.21,.87)
    panel('Plate',0,.309,-.12,.52,.11,.69)
    for j in range(6):
        box('Recess',0,.369,-.374+j*.066,.37,.012,.034)
    panel('Recess',0,.112,.641,.358,.276,.202)
    disc('Steel',0,.103,.744,.125,.063,12)
    disc('Recess',0,.103,.779,.097,.03,12)
    disc('Alloy',0,.103,.799,.072,.014,16)
    disc('Recess',0,.103,.809,.063,.011,16)
    disc('Lens',0,.103,.82,.042,.014,16)
    panel('Steel',0,.252,.675,.347,.036,.207)
    for j in range(3):
        panel('Steel',0,-.052-j*.039,.493-j*.049,.386,.026,.136)
    for side in sides:
        rod('Alloy',(side*.223,.362,-.401),(side*.223,.373,-.401),.019,6)
        rod('Alloy',(side*.223,.362,.146),(side*.223,.373,.146),.019,6)
    for s in sides:
        x=s*.363
        shell('Plate',x,[(-.67,.107,.136,.132),(-.49,.128,.193,.21),(.256,.146,.193,.207),(.787,.038,.132,.102)])
        shell('Steel',x,[(.761,.042,.135,.11),(.803,.036,.132,.096)])
        for j in range(3):
            box('Recess',x,.352,-.341+j*.093,.205,.018,.053)
        box('Stripe',x,.357,.132,.238,.009,.042)
        # Inset sloped hatch follows the slope of the upper plating.
        for mat,w,startZ,endZ,offset in [('Recess',.09,.304,.664,.008),('Plate',.081,.314,.65,.016)]:
            loft(mat,[[(x+a*w,.353-(z-.256)*.401+offset+h,z)
                for a,h in [(-1,-.025),(1,-.025),(1,0),(-1,0)]] for z in (startZ,endZ)],False)
        grille(x,.039,.813,.127,.109,3)
        for z in [.023,.204]:
            rod('Trim',(x,.349,z),(x,.367,z),.018,8)
        for i in (-1,1):
            disc('Alloy',x+i*.087,.059,.811,.016,.016,8)
        for front in sides:
            z=.398*front
            # A pair of articulated bogies steps diagonally, with an overlapping hip cover.
            rod('Recess',(s*.34,.053,z),(s*.636,.053,z),.139,12)
            panel('Steel',s*.556,.106,z,.255,.312,.374)
            index=str((2 if s>0 else 0)+(1 if front>0 else 0))
            a=(s*.556,.063,z)
            b=(s*.753,-.144,z+front*.124)
            c=(s*.71,-.48,z+front*.21)
            group('Hip'+index,a)
            shaft('Steel',a,b,[(0,.104),(.44,.129),(1,.098)],8)
            group('Leg'+index,b)
            rod('Recess',b,c,.088,8)
            rod('Alloy',(s*.635,-.139,z),(s*.62,-.414,z+front*.151),.032,8)
            panel('Plate',s*.747,-.202,z+front*.15,.245,.316,.263)
            rod('Steel',(s*.838,-.147,b[2]),(s*.888,-.147,b[2]),.087,12)
            rod('Recess',(s*.888,-.147,b[2]),(s*.897,-.147,b[2]),.052,8)
            rod('Alloy',(s*.893,-.147,b[2]),(s*.907,-.147,b[2]),.033,8)
            panel('Recess',s*.745,-.202,z+front*.281,.151,.177,.024)
            panel('Steel',s*.745,-.195,z+front*.296,.126,.145,.021)
            box('Stripe',s*.745,-.15,z+front*.309,.087,.018,.006)
            for j in range(3):
                panel('Recess',c[0],-.358-.029*j,c[2]-.045*front,.184,.016,.162)
            group('Foot'+index,c)
            panel('Steel',c[0],-.445,c[2],.185,.135,.212)
            panel('Recess',c[0],-.506,c[2],.226,.098,.323)
            group('Chassis')
    finish('iron-guard',0)

def rhino(src):
    # Kiith-Sa, Tank - near future, CC BY 3.0. See docs/games/sipailou-2058/credits.html.
    bpy.ops.wm.open_mainfile(filepath=str(src/'tank_distribution.blend'),load_ui=False,use_scripts=False)
    dg=bpy.context.evaluated_depsgraph_get()
    meshes=[]
    for name in ('Cube','Mesh.008','Mesh.010','Mesh.006'):
        obj=bpy.data.objects[name].evaluated_get(dg)
        coords=[obj.matrix_world@v.co for v in obj.data.vertices]
        verts=[(-y*.762,z*.82-.285,x*.762) for x,y,z in coords]
        faces=[tuple(p.vertices) for p in obj.data.polygons]
        meshes.append((name,verts,faces))
    start()
    for name,verts,faces in meshes:
        if name=='Mesh.006':
            group('Cabin',(0,.2,-.25))
        piece('Plate' if name in ('Cube','Mesh.006') else 'Recess',verts,faces)
    panel('Steel',0,.34,.473,1.076,.42,.29)
    for side in sides:
        for k in range(4):
            panel('Steel',side*.584,.37,-.735+k*.245,.139,.232,.226)
            rod('Alloy',(side*.647,.422,-.736+k*.245),(side*.666,.422,-.736+k*.245),.021,8)
        panel('Steel',side*.55,.35,-.349,.158,.259,.781)
        panel('Alloy',side*.635,.35,-.35,.023,.056,.378)
    panel('Steel',0,.57,-.438,.65,.105,.541)
    for s in sides:
        shell('Plate',s*.366,[(.52,.339,.192,.21),(.917,.326,.139,.134)])
        panel('Steel',s*.369,.323,.923,.271,.21,.045)
        grille(s*.369,.326,.953,.202,.134,4)
        fasteners(s*.369,.242,.952,.19)
        box('Stripe',s*.36,.464,.837,.154,.025,.062)
    for mat,z,r in [('Steel',.604,.241),('Recess',.673,.211),('Alloy',.698,.153),('Recess',.72,.125),('Lens',.748,.068)]:
        disc(mat,0,.345,z,r,.079,16)
    group('Chassis')
    for s in sides:
        panel('Steel',s*.873,.115,-.237,.419,.155,1.68)
        for j in range(6):
            box('Recess',s*.873,.2,-.946+j*.119,.352,.024,.059)
    finish('iron-rhino',0)

def scout(src):
    # bull-1, Space Scout Ship, CC BY 4.0. Reorient Z-up source and pack PBR maps.
    reset()
    import math
    bpy.ops.wm.obj_import(filepath=str(src/'scout/model.obj'),forward_axis='NEGATIVE_Y',up_axis='Z')
    obj=bpy.context.object
    obj.rotation_euler[2]+=math.pi
    obj.scale=(1.71,1.71,1.71)
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    paint('Scout','ffffff')
    mat=palette['Scout']
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    tree=mat.node_tree
    bs=tree.nodes.get('Principled BSDF')
    for j,(name,socket) in enumerate([('albedo','Base Color'),('normal','Normal'),('metalness','Metallic'),('roughness','Roughness'),('emit','Emission Color')]):
        im=bpy.data.images.load(str(src/'scout'/(name+'.png')))
        if j in (1,2,3):im.colorspace_settings.name='Non-Color'
        im.scale(512,512)
        im.pack()
        tex=tree.nodes.new('ShaderNodeTexImage')
        tex.location=(-800,500-j*320)
        tex.image=im
        node=tex.outputs['Color']
        if j==1:
            norm=tree.nodes.new('ShaderNodeNormalMap')
            norm.location=(-460,35)
            tree.links.new(node,norm.inputs['Color'])
            node=norm.outputs[0]
        tree.links.new(node,bs.inputs[socket])
    bs.inputs['Emission Strength'].default_value=.6
    bpy.ops.export_scene.gltf(filepath=str(root/'games/sipailou-2058/assets/models/night-owl.glb'),export_format='GLB',export_apply=True,export_yup=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(root/'games/sipailou-2058/blender/night-owl.blend'),compress=True)

def flagship_detail():
    # Keep large shadow gaps visible when the hull is seen from below the trees.
    group('Keel')
    shell('Recess',0,[(-1.39,-.117,.19,.1),(-.76,-.223,.42,.146),(.49,-.252,.419,.165),(1.08,-.274,.292,.147)])
    for j in range(6):
        z=-.97+j*.318
        panel('Steel',0,-.389,z,.54,.126,.293)
        panel('Recess',0,-.452,z,.31,.034,.196)
        for k in range(3):
            box('Trim',0,-.478,z+(k-1)*.055,.279,.022,.018)
    for s in sides:
        x=s*1.442
        group('Ventral'+str(s))
        panel('Recess',x,-.337,-.201,1.03,.184,1.56)
        for j in range(4):
            z=-.78+j*.376
            panel('Plate' if j%2 else 'Steel',x,-.425,z,.94,.122,.346)
            panel('Recess',s*1.68,-.49,z,.24,.027,.228)
            for k in range(4):
                box('Trim',s*1.68,-.509,z+(k-1.5)*.049,.189,.022,.015)
            box('Alloy',s*1.074,-.495,z,.045,.027,.261)
            for a in sides:
                rod('Alloy',(x+a*.09,-.482,z+.113),(x+a*.09,-.503,z+.113),.021,6)
        # Recessed lift wells with concentric vanes and a dark central plug.
        for z in [-.56,.193]:
            for m,y,r,h in [('Recess',-.486,.266,.074),('Alloy',-.523,.231,.033),
                            ('Steel',-.548,.201,.031),('Lens',-.562,.152,.012),
                            ('Recess',-.576,.135,.018),('Trim',-.591,.068,.019)]:
                rod(m,(s*1.284,y+h/2,z),(s*1.284,y-h/2,z),r,24)
            for i in range(8):
                a=tau*i/8
                rod('Steel',(s*1.284+.079*cos(a),-.592,z+.079*sin(a)),
                    (s*1.284+.12*cos(a+.34),-.592,z+.12*sin(a+.34)),.012,5)
        for j in range(5):
            z=-.924+j*.313
            panel('Steel',s*2.004,-.374,z,.34,.094,.285)
            box('Recess',s*2.011,-.423,z,.179,.018,.166)
            if j%2==0:box('Lens',s*2.01,-.435,z,.128,.01,.021)
        # Twin longitudinal ribs frame the underside of each intake.
        for dx in (-.11,.11):
            panel('Trim',s*.84+dx,-.302,-.146,.071,.081,1.57)
        for j in range(6):
            panel('Steel',s*.84,-.32,-.83+j*.246,.16,.072,.217)
        group('Bridge'+str(s))
        panel('Recess',s*.251,.525,.318,.465,.143,.058)
        for i in range(4):
            panel('Lens',s*(.085+.108*i),.522,.356,.079,.036,.022)
        panel('Steel',s*.263,.622,.351,.506,.052,.107)
        panel('Plate',s*.484,.358,.436,.27,.213,.36)
        grille(s*.488,.362,.623,.207,.131,4)
        for i in range(3):
            panel('Alloy',s*(1.19+.258*i),.144,.659,.238,.076,.13)
        panel('Steel',s*2.245,-.028,-.237,.065,.314,1.22)
        for j in range(4):
            panel('Plate',s*2.28,-.061,-.66+j*.271,.046,.235,.244)
        panel('Steel',s*1.432,-.076,-1.047,.924,.074,.13)
        for k in range(4):
            box('Recess',s*1.432,-.275+k*.114,-1.108,.865,.055,.052)
        for z in (-1.097,-.809,-.52):
            panel('Alloy',s*.576,.366,z,.111,.065,.261)
    # Segmented flange around the core, with a floating seven-piece inner ring.
    group('Collar')
    def arc(m,a,span,lo,hi,z,deep):
        loft(m,[[(r*cos(t),r*sin(t)-.213,d) for d,r in [(z,lo),(z,hi),(z+deep,hi),(z+deep,lo)]]
                for t in [a-span/2+span*i/4 for i in range(5)]],False)
    for i in range(14):
        a=i*tau/14
        arc('Alloy' if i%2 else 'Plate',a,.40,.341,.403,1.104,.084)
        disc('Recess',.373*cos(a),-.213+.373*sin(a),1.192,.018,.017,8)
    group('Core',(0,-.213,1.33))
    for i in range(7):
        a=i*tau/7
        arc('Steel',a,.769,.194,.286,1.327,.063)
        arc('Alloy',a,.676,.253,.282,1.389,.014)
        arc('Lens',a,.507,.204,.218,1.392,.016)
    group('Heart')
    disc('Recess',0,-.213,1.386,.098,.025,24)
    disc('Lens',0,-.213,1.406,.071,.03,24)

def ship(big):
    start()
    shell('Steel',0,[(-1.51,.087,.165,.17),(-.613,.106,.483,.39),(.587,.04,.476,.345),(1.29,-.04,.247,.157)])
    shell('Plate',0,[(-.82,.275,.318,.18),(-.14,.319,.384,.255),(.527,.281,.348,.146),(.881,.179,.275,.083)])
    slit(0,.176,.891,.491)
    fasteners(0,.051,1.223,.291)
    if big:
        panel('Alloy',0,.506,-.334,1.107,.362,1.278)
        panel('Steel',0,.695,-.476,.819,.217,.68)
        slit(0,.692,-.131,.689)
        for m,z,r in [('Steel',1.041,.408),('Alloy',1.165,.342),('Recess',1.24,.306),('Trim',1.272,.194),('Lens',1.307,.123)]:
            disc(m,0,-.213,z,r,.151,32)
        group('Core',(0,-.213,1.33))
        for i in range(7):
            a=i*tau/7
            rod('Trim',(.237*cos(a),-.213+.237*sin(a),1.32),(.237*cos(a+.61),-.213+.237*sin(a+.61),1.32),.037,8)
    for s in sides:
        group('Wing'+str(s))
        span=2.19 if big else 1.85
        def wing(m,stations):
            loft(m,[[(s*x,y+h*b,z+d*a) for a,b in [(-1,0),(-.62,1),(.56,1),(1,.2),(.94,-.38),(.25,-1),(-.8,-.55)]] for x,y,z,d,h in stations],False)
        wing('Steel',[(.22,0,-.124,1,.24),(.99,0,-.265,.885,.159),(span,.128,-.782,.275,.057)])
        wing('Alloy',[(.94,.054,-.13,.69,.132),(span,.157,-.748,.29,.058)])
        wing('Stripe',[(1.28,.124,-.34,.521,.073),(1.37,.139,-.396,.48,.068)])
        x=s*.839
        shell('Plate',x,[(-1.32,0,.176,.17),(-.27,0,.306,.311),(.565,0,.278,.28),(.791,0,.235,.241)])
        for m,z,r in [('Steel',.775,.252),('Alloy',.821,.215),('Recess',.863,.189),('Trim',.902,.093),('Lens',.942,.053)]:
            disc(m,x,0,z,r,.073,24)
        for i in range(10):
            a=i*tau/10
            rod('Steel',(x+.083*cos(a),.083*sin(a),.909),(x+.17*cos(a+.32),.17*sin(a+.32),.903),.016,6)
        wing('Plate',[(.31,.217,-.994,.427,.121),(.46,.708,-1.29,.193,.04)])
        if big:
            group('Hangar'+str(s))
            panel('Steel',s*1.441,-.082,-.192,1.126,.528,1.65)
            for i in range(4):
                panel('Plate',s*(1.163+i*.212),-.082,.633,.197,.385,.127)
                fasteners(s*(1.163+i*.212),-.184,.703,.145)
            slit(s*1.46,-.019,.728,.727)
            for k in range(3):
                panel('Recess',s*(1.18+k*.265),-.305,.51,.216,.093,.285)
                grille(s*(1.18+k*.265),-.309,.669,.181,.08,3)
            for k in range(6):
                a=tau*k/6
                disc('Alloy',x+.228*cos(a),.228*sin(a),.822,.013,.022,8)
            for i in range(5):
                panel('Alloy',s*1.473,.197,-.93+i*.318,.973,.159,.302)
            panel('Plate',s*2.018,-.062,-.286,.44,.629,1.81)
            grille(s*2.018,-.062,.635,.341,.413,6)
            wing('Steel',[(1.953,.076,-.815,.614,.175),(2.31,.612,-1.247,.223,.049)])
            for j in range(3):
                disc('Lens',s*(1.2+j*.22),-.262,.661,.02,.083,8)
    if big:flagship_detail()
    finish('black-flagship' if big else 'night-owl',0)

if '--boss' not in sys.argv:guard()
if '--guard' in sys.argv:sys.exit(0)
ship(True)
if '--' in sys.argv and '--boss' not in sys.argv:
    src=Path(sys.argv[sys.argv.index('--')+1]).resolve()
    rhino(src)
    scout(src)
