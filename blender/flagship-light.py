"""Bake a single UV light atlas and render a standalone Cycles view of the ship."""
from pathlib import Path
import bpy,math
from mathutils import Vector
root=Path(__file__).resolve().parents[1]
bpy.ops.wm.open_mainfile(filepath=str(root/'blender/black-flagship.blend'),load_ui=False,use_scripts=False)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=12
scene.cycles.max_bounces=2
scene.cycles.use_denoising=True
scene.world=bpy.data.worlds.new('Blue hour')
scene.world.color=(.26,.33,.45)
def point(o,target=(0,0,0)):
    o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
def lamp(pos,color,power,size):
    bpy.ops.object.light_add(type='AREA',location=pos)
    o=bpy.context.object
    o.data.energy=power
    o.data.color=color
    o.data.size=size
    point(o)
lamp((-3,-4,4),(.67,.84,1),490,3.1)
lamp((3,1,3),(.47,.68,1),770,2.5)
lamp((4,-3,-1.2),(1,.56,.26),245,2.6)
lamp((-1.7,-.2,-4),(.37,.61,1),138,3)
bpy.ops.object.select_all(action='DESELECT')
meshes=[o for o in scene.objects if o.type=='MESH']
for o in meshes:o.select_set(True)
bpy.context.view_layer.objects.active=meshes[0]
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(63),island_margin=.0016,margin_method='ADD')
bpy.ops.object.mode_set(mode='OBJECT')
print('Unwrapped',len(meshes),flush=True)
bpy.ops.export_scene.gltf(filepath=str(root/'models/black-flagship.glb'),export_format='GLB',export_yup=True,export_texcoords=True)
# Keep pivots in the runtime file. Join the temporary render copy for a single bake pass.
bpy.ops.object.join()
obj=bpy.context.object
atlas=bpy.data.images.new('Dusk',width=1024,height=1024,float_buffer=True)
for m in obj.data.materials:
    t=m.node_tree
    node=t.nodes.new('ShaderNodeTexImage')
    node.image=atlas
    t.nodes.active=node
scene.render.bake.margin=3
scene.render.bake.margin_type='EXTEND'
scene.render.bake.use_pass_color=False
bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=3)
scene.view_settings.view_transform='Standard'
scene.view_settings.exposure=-1.65
scene.render.image_settings.file_format='JPEG'
scene.render.image_settings.quality=94
atlas.save_render(str(root/'models/black-flagship-light.jpg'),scene=scene)
print('Baked light atlas',flush=True)
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.view_settings.exposure=.25
scene.cycles.samples=16
scene.render.resolution_x=1440
scene.render.resolution_y=820
scene.render.resolution_percentage=100
bpy.ops.object.camera_add(location=(3.28,-8.15,-2.87))
scene.camera=bpy.context.object
point(scene.camera)
scene.camera.data.lens=58
scene.render.filepath=str(root/'docs/views/flagship-cycles.jpg')
bpy.ops.render.render(write_still=True)
