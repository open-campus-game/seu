"""blender -b -t 6 -P art/build.py -- bison (or wolf)"""
import bpy as b, sys, math
from math import sin,cos,pi
from mathutils import Vector, Matrix
from pathlib import Path
root=Path(__file__).resolve().parent
kind=sys.argv[-1]
assert kind in ('bison','wolf')
wolf=kind=='wolf'
b.ops.wm.read_factory_settings(use_empty=True)
scene=b.context.scene
link=scene.collection.objects.link
def material(name,c,metal=.38,rough=.46):
 m=b.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True
 p=m.node_tree.nodes['Principled BSDF']
 for k,v in [('Base Color',(*c,1)),('Metallic',metal),('Roughness',rough)]:p.inputs[k].default_value=v
 return m
paint=material('Feldgrau' if wolf else 'Moss',(.13,.186,.19) if wolf else (.175,.185,.093))
trim=material('Edges',(.24,.285,.26) if wolf else (.26,.259,.141))
deep=material('Inset',(.061,.078,.064))
iron=material('Forged',(.105,.097,.078),.7)
bare=material('Burnished',(.32,.304,.257),.8,.31)
black=material('Rubber',(.021,.024,.023),.08,.71)
ivory=material('Chalk',(.83,.743,.52),.07)
red=material('Oxide',(.54,.076,.025))
glass=material('Lens',(.025,.09,.11),.65,.14)
leather=material('Hide',(.107,.054,.027),.08)
cloth=material('Canvas',(.32,.205,.105),0,.81)
def obj(n,data=None,parent=None,pos=(0,0,0)):
 o=b.data.objects.new(n,data);link(o);o.parent=parent;o.location=pos;return o
body=obj(kind)
top=obj('Crown',None,body,(0,.38,1.74))
V=[];F=[];M=[]
def solid(v,f,m,pos=(0,0,0),rot=(0,0,0)):
 from mathutils import Euler
 a=len(V);R=Euler(rot).to_matrix()
 V.extend(Vector(pos)+R@Vector(p) for p in v)
 F.extend(tuple(a+i for i in face) for face in f);M.extend([m]*len(f))
def tier(rings,m,pos=(0,0,0),rot=(0,0,0)):
 n=len(rings[0]);v=sum(rings,[]);f=[tuple(reversed(range(n))),tuple(range(len(v)-n,len(v)))]
 for j in range(0,len(v)-n,n):
  for i in range(n):
   a=j+i;c=j+(i+1)%n;f.append((a,c,c+n,a+n))
 solid(v,f,m,pos,rot)
def rect(x,y,z,c=0,dy=0):
 x/=2;y/=2
 return [(i,j+dy,z) for i,j in ([(-x,-y),(x,-y),(x,y),(-x,y)] if not c else [(-x+c,-y),(x-c,-y),(x,-y+c),(x,y-c),(x-c,y),(-x+c,y),(-x,y-c),(-x,-y+c)])]
def box(p,d,m,rot=(0,0,0),cut=0):
 x,y,z=d;tier([rect(x,y,h,cut) for h in (-z/2,z/2)],m,p,rot)
X=(0,pi/2,0);Y=(pi/2,0,0)
def cyl(p,r,d,m,rot=(0,0,0),n=16):
 tier([[(r*cos(i*2*pi/n),r*sin(i*2*pi/n),z) for i in range(n)] for z in (-d/2,d/2)],m,p,rot)
def finish(name,parent=body,pos=(0,0,0),width=.009):
 mesh=b.data.meshes.new(name);mesh.from_pydata(V,[],F);mesh.update()
 mats=list(dict.fromkeys(M))
 for m in mats:mesh.materials.append(m)
 for face,m in zip(mesh.polygons,M):face.material_index=mats.index(m)
 V.clear();F.clear();M.clear()
 o=obj(name,mesh,parent,pos)
 if width:
  mod=o.modifiers.new('Machined edge','BEVEL');mod.width=width;mod.segments=1;mod.use_clamp_overlap=False;mod.harden_normals=True
  o.modifiers.new('Plate normals','WEIGHTED_NORMAL')
 return o
# Belt, local Y along the road
L=5.1;r=.59;per=2*(L+pi*r);pitch=per/72
def path(t):
 t%=per
 if t<L:return t-L/2,0,0
 t-=L
 if t<pi*r:return L/2+r*sin(t/r),r-r*cos(t/r),t/r
 t-=pi*r
 if t<L:return L/2-t,2*r,pi
 a=(t-L)/r+pi;return -L/2+r*sin(a),r-r*cos(a),a
box((0,0,0),(.69,pitch*.93,.087),iron)
box((0,0,-.054),(.61,.055,.042),bare)
for s in (-1,1):
 box((s*.283,.062,-.045),(.07,.082,.039),iron)
 cyl((s*.344,0,0),.046,.044,bare,X,8)
shoe=finish('Shoe',width=.005)
for s in (-1,1):
 for i in range(72):
  o=shoe if s==-1 and i==0 else shoe.copy()
  if o!=shoe:link(o)
  o.name=('Port' if s<0 else 'Starboard')+'_%02d'%i
  y,z,a=path(pitch*i);o.location=(1.43*s,y,z+.075);o.rotation_euler.x=a
 for i in range(7):
  y=(i-3)*.85;rad=.49 if abs(i-3)==3 else .414
  for x,R,d,m in [(0,rad,.46,black),(.226,rad*.89,.058,paint),(.257,rad*.7,.03,deep),(.275,rad*.44,.06,trim),(.318,.105,.049,iron)]:
   cyl((x*s,0,0),R,d,m,X,24)
  for j in range(8):
   a=j*pi/4;cyl((s*.28,rad*.58*sin(a),rad*.58*cos(a)),.029,.04,bare,X,6)
  finish('Wheel',body,(1.43*s,y,.665 if abs(i-3)==3 else .536),.007)
tier([rect(2.17,4.93,.37,.19),rect(2.42,5.97,1.18,.26),rect(2.49,5.75,1.49,.19)],deep)
tier([rect(3.48,6.22,1.35,.23),rect(3.51,6.22,1.49,.24),rect(3.08,5.46,1.71,.31,-.17)],paint)
for s in (-1,1):
 for i in range(6):
  y=i-2.5
  box((s*1.775,y,1.24),(.112,.962,.56 if wolf else .68),paint if i%3 else trim,(0,-s*.085,0))
  box((s*1.829,y,1.49),(.053,.958,.064),deep)
  for j in (-1,1):
   box((s*1.85,y+j*.34,1.32),(.056,.093,.215),trim)
   for z in (1.27,1.39):cyl((s*1.884,y+j*.34,z),.03,.026,bare,X,6)
  if i==4 or (wolf and i==3):box((s*1.841,y,1.212),(.018,.18,.518 if wolf else .63),ivory,(0,-s*.085,0))
 box((s*1.438,-3.094,1.3),(.68,.106,.53),paint,(-.14,0,0))
 box((s*1.43,-3.164,1.394),(.51,.06,.174),black)
 box((s*1.43,-3.201,1.394),(.37,.032,.094),red)
 for j in (-1,0,1):box((s*1.43+j*.12,-3.23,1.394),(.023,.033,.136),iron)
 box((s*.93,-2.961,1.109),(.275,.235,.73),trim,cut=.049)
 for z in (.87,1.32):cyl((s*.93,-3.085,z),.066,.063,iron,Y,8)
 box((s*.67,-2.229,1.726),(1.14,1.18,.062),deep)
 for i in range(11):box((s*.67,-2.731+i*.098,1.773),(1.02,.055,.055),trim,(.38,0,0))
 for y in (-2.74,-1.74):
  for x in (.149,1.19):cyl((s*x,y,1.792),.034,.03,bare,n=6)
box((0,-2.923,1.075),(1.48,.175,.61),black)
for i in range(6):box((0,-3.027,.856+i*.088),(1.46,.085,.045),paint,(.21,0,0))
for x in (-.59,0,.59):box((x,-3.068,1.08),(.05,.05,.58),trim)
finish('Chassis')
# Driver's station. Raised coaming, inset lid and hand loop.
driver=.787 if wolf else -.787
box((driver,2.194,1.725),(.965,.781,.068),deep,cut=.108)
box((driver,2.194,1.77),(.878,.698,.075),trim,cut=.091)
box((driver,2.194,1.811),(.77,.62,.028),paint,cut=.072)
for side in (-1,1):
 x=driver+.271*side
 box((x,1.86,1.807),(.134,.216,.059),iron)
 cyl((x,1.847,1.845),.044,.186,bare,X,10)
 for y in (1.94,2.43):cyl((x,y,1.835),.027,.024,bare,n=6)
 box((driver+side*.1,2.059,1.865),(.036,.042,.106),iron)
box((driver,2.059,1.918),(.233,.044,.038),bare)
box((driver,2.356,1.902),(.515,.19,.174),deep,cut=.034)
box((driver,2.459,1.921),(.407,.033,.083),glass)
box((driver,2.381,2),(.574,.263,.038),trim)
finish('Driver hatch',width=.005)
lamp=material('Warm headlamp',(.98,.772,.394),.18,.2)
bulb=lamp.node_tree.nodes['Principled BSDF']
bulb.inputs['Emission Color'].default_value=(1,.67,.282,1)
bulb.inputs['Emission Strength'].default_value=1.4
for s in (-1,1):
 x=s*1.392
 box((x,2.69,1.659),(.438,.407,.14),deep,cut=.04)
 box((x,2.69,1.754),(.481,.44,.056),trim)
 for y,R,d,m in [(2.675,.194,.312,paint),(2.838,.181,.072,iron),(2.881,.157,.032,bare),(2.91,.132,.032,lamp)]:
  cyl((x,y,1.967),R,d,m,Y,12)
 for a in (-1,1):
  box((x+a*.216,2.945,1.976),(.033,.045,.468),iron)
  box((x+a*.216,2.778,2.126),(.033,.386,.039),iron,(.42,0,0))
 box((x,2.945,2.211),(.467,.045,.036),trim)
 box((x,2.96,1.976),(.45,.035,.025),iron)
 box((x,2.832,1.76),(.473,.307,.047),deep)
 box((x,3.082,1.404),(.512,.071,.097),trim)
finish('Headlamp guards',width=.005)
cyl((0,0,.05),1.31,.16,iron,n=32)
h=.91 if wolf else 1.18
w=2.04 if wolf else 2.59
tier([rect(2.57,2.99,.115,.38),rect(2.85,3.22,.32,.36),rect(w,2.76,h,.29,-.115)],paint)
box((0,-.115,h),(w+.028,2.78,.076),trim,cut=.297)
for s in (-1,1):
 for j in range(3):
  y=-.806+j*.775
  box((s*1.404,y,.549),(.14,.739,.485),deep if wolf else paint,(0,-s*(.53 if wolf else .13),0))
  for u in (-1,1):cyl((s*1.489,y+.254*u,.471),.044,.059,bare,X,6)
 for x in (.31,.805):
  cyl((s*x,-1.294,h+.047),.039,.039,bare,n=6)
 for i in range(3):box((s*.616,-.6+i*.09,h+.066),(.632,.044,.048),deep)
 box((s*.709,-1.534,.735),(.539,.159,.374),trim,cut=.05)
 for j in (-1,1):box((s*.709+j*.163,-1.625,.735),(.05,.046,.326),iron)
for z,radius,d,m in [(.077,.486,.1,deep),(.17,.442,.148,paint),(.27,.469,.071,trim)]:
 cyl((-.397,.101,h+z),radius,d,m,n=10)
for i in range(10):
 a=i*pi/5
 box((-.397+.423*cos(a),.101+.423*sin(a),h+.17),(.04,.187,.077),glass,(0,0,a))
box((.523,.251,h+.066),(.691,.768,.075),paint,cut=.09)
for x in (.42,.626):box((x,.26,h+.134),(.036,.231,.077),bare)
for s in (-1,1):
 cyl((.876*s,-.956,h+.111),.081,.181,iron,n=8)
 cyl((.876*s,-.956,h+.64),.013,1.016,black,n=8)
box((0,1.436,.608),(1.081,.729,.751),deep,cut=.117)
finish('Superstructure',top,width=.008)
for y,R,d,m in [(1.79,.339,.491,trim),(2.12,.25,.473,iron),(3.419,.149,2.44,paint),(3.058,.171,.112,bare),(4.467,.171,.202,deep),(4.8,.203,.52,iron),(5.067,.151,.02,black)]:
 cyl((0,y,.628),R,d,m,Y,12)
finish('Slide',top,width=.008)
# geometric stencil on rear
box((0,-1.571,.779),(.823,.101,.552),deep)
for i,segments in enumerate(('bc' if wolf else 'abcdef','abged' if wolf else 'abc')):
 for k,(x,z,dx,dz) in zip('abcdefg',[(0,.18,.212,.045),(.105,.09,.049,.165),(.105,-.09,.049,.165),(0,-.18,.212,.045),(-.105,-.09,.049,.165),(-.105,.09,.049,.165),(0,0,.212,.045)]):
  if k in segments:box(((i-.5)*.334+x,-1.629,.779+z),(dx,.01,dz),ivory)
finish('Fleet ID',top,width=.001)
for s in (-1,1):
 x=s*1.292
 if wolf and s<0:continue
 z=1.957
 box((x,-2.192,z),(.576,1.165,.493),cloth if s<0 else paint,cut=.06)
 box((x,-2.192,z+.211),(.611,1.204,.094),leather if s<0 else trim,cut=.045)
 for a in (-1,1):
  box((x+a*.17,-2.192,z),(.061,1.22,.536),leather if s<0 else iron)
  box((x+a*.17,-2.811,z+.06),(.088,.033,.093),bare)
if wolf:
 for i in range(5):
  box((-1.353,-2.656+i*.212,1.817),(.548,.113,.169),iron,(.23,0,0))
 for s in (-1,1):
  box((s*1.314,.11,2.267),(.142,2.27,.066),trim,(0,-s*.56,0))
  for j in range(3):
   box((s*1.569,-1.064+j*.717,1.748),(.265,.612,.139),deep,(0,s*.38,0))
else:
 for j in range(4):
  cyl((-.64+j*.417,-2.909,1.76),.051,.109,bare,n=6)
finish('Cargo',width=.014)
# Rear grab rails and strap buckles
for s in (-1,1):
 for j in (-1,1):
  x=s*1.29+j*.17
  if wolf and s<0:continue
  for a in (-1,1):
   box((x+a*.046,-2.84,2.02),(.015,.022,.105),bare)
   box((x,-2.84,2.02+a*.048),(.099,.022,.014),bare)
 for z in (.89,1.27):
  cyl((s*.93,-3.126,z),.036,.033,bare,Y,6)
 box((s*.762,-3.124,1.095),(.037,.037,.38),iron)
 for z in (.9,1.29):box((s*.762,-3.073,z),(.043,.135,.043),bare)
finish('Hardware',width=.004)
b.ops.object.select_all(action='SELECT')
b.ops.export_scene.gltf(filepath=str(root.parent/'assets'/(kind+'.glb')),use_selection=True,export_apply=True,export_animations=False)
# Separate Blender test yard
if not wolf:
 soil=material('Damp clay',(.105,.087,.063),.06,.59)
 stripe=material('Gravel',(.148,.119,.089),.06,.74)
 box((0,0,-.116),(156,156,.224),soil)
 for i in range(-12,13):
  for s in (-1,1):
   box((1.43*s,5*i,-.011),(.811,4.991,.02),stripe)
   x=6*s
   box((x,5*i,.352),(.177,.177,.704),deep)
   box((x,5*i,.605),(.19,.19,.149),ivory)
   box((x,5*i,.711),(.19,.19,.07),red)
 import random
 random.seed(7)
 for i in range(950):
  x=random.uniform(-35,35);y=random.uniform(-55,55);d=random.uniform(.028,.163)
  box((x,y,0),(d*1.4,d,.025),stripe if i%2 else deep,(0,0,x))
 yard=finish('Yard',None,width=0)
 b.ops.object.select_all(action='DESELECT');yard.select_set(True)
 b.ops.export_scene.gltf(filepath=str(root.parent/'assets/yard.glb'),use_selection=True)
 b.data.objects.remove(yard,do_unlink=True)
# Look development
ground=material('Wet earth',(.067,.054,.04),.06,.29)
box((0,0,-.112),(200,200,.216),ground)
finish('Apron',None,width=0)
for m in (ground,paint,trim,iron,cloth):
 nodes=m.node_tree.nodes;wire=m.node_tree.links.new;p=nodes['Principled BSDF']
 noise=nodes.new('ShaderNodeTexNoise');coord=nodes.new('ShaderNodeTexCoord')
 wire(coord.outputs['Object'],noise.inputs['Vector'])
 noise.inputs['Scale'].default_value=1.7 if m==ground else 17
 noise.inputs['Detail'].default_value=7
 ramp=nodes.new('ShaderNodeValToRGB');a,c=ramp.color_ramp.elements
 a.position=.243;c.position=.731
 a.color=tuple(v*(.31 if m==ground else .61) for v in m.diffuse_color[:3])+(1,)
 c.color=tuple(v*1.1 for v in m.diffuse_color[:3])+(1,)
 wire(noise.outputs[0],ramp.inputs[0]);wire(ramp.outputs[0],p.inputs['Base Color'])
 bump=nodes.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.095 if m==ground else .002
 wire(noise.outputs[0],bump.inputs['Height']);wire(bump.outputs[0],p.inputs['Normal'])
 if m==ground:wire(noise.outputs[0],p.inputs['Roughness'])
scene.world=b.data.worlds.new('Storm');scene.world.color=(.34,.405,.525)
def aim(o,t):o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
for i,(pos,energy,color,size) in enumerate([((-5,4,6),2250,(1,.69,.4),4),((4,-4,7),1250,(.8,.88,1),5),((-4,-6,3),540,(1,.84,.67),3)]):
 data=b.data.lights.new('Softbox','AREA');data.energy=energy;data.size=size;data.color=color
 aim(obj('Key',data,None,pos),(0,0,1))
cam=obj('Review',b.data.cameras.new('Lens'));scene.camera=cam
sys.path.insert(0,str(root))
import motion
motion.animate(body,cam,path,pitch)
cam.rotation_mode="XYZ"
scene.render.engine='CYCLES';scene.cycles.samples=6;scene.cycles.use_denoising=True
scene.render.resolution_x=1440;scene.render.resolution_y=900;scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
for i,(name,pos,lens,target) in enumerate([('rear',(7,-10,5.73),51,(0,0,1.35)),('driver',(4.35 if wolf else -4.35,7.58,4.62),55,(0,2,1.74)),('front',(-7,11,3.55),47,(0,.67,1.41)),('chase',(.23,-8,4.34),29,(0,0,1.87))]):
 cam.location=pos;cam.data.lens=lens;aim(cam,target)
 if not i:
  b.context.preferences.filepaths.save_version=0
  cam.rotation_mode="QUATERNION"
  b.ops.wm.save_as_mainfile(filepath=str(root/'vehicles'/(kind+'.blend')))
  if "--save-only" in sys.argv:break
  cam.animation_data_clear();cam.rotation_mode="XYZ"
 scene.render.filepath=str(root/'review'/(kind+'-'+name+'.png'))
 b.ops.render.render(write_still=True)
