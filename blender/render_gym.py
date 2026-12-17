"""Run blender -b blender/sipailou.blend --python blender/render_gym.py"""
import bpy
from pathlib import Path
from mathutils import Vector
s=bpy.context.scene
s.render.engine='CYCLES'
s.cycles.samples=36
s.cycles.max_bounces=4
s.cycles.use_denoising=True
s.render.resolution_x=1440
s.render.resolution_y=900
s.render.resolution_percentage=100
s.render.image_settings.file_format='JPEG'
s.render.image_settings.quality=96
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
for collection in bpy.data.collections:
    if collection.name!='体育馆':collection.hide_render=True
s.world.use_nodes=True
bg=s.world.node_tree.nodes.get('Background')
bg.inputs[0].default_value=(.62,.75,.88,1)
bg.inputs[1].default_value=.88
for o in s.objects:
    if o.type=='LIGHT':
        o.rotation_euler=Vector((-.72,.83,-1)).to_track_quat('-Z','Y').to_euler()
        o.data.energy=3.6
        o.data.angle=.085
bpy.ops.mesh.primitive_plane_add(size=820,location=(-218,75,0))
bpy.ops.object.camera_add(location=(-172,54,8.6))
s.camera=bpy.context.object
s.camera.data.lens=30
s.camera.rotation_euler=(Vector((-219,70.8,6.3))-s.camera.location).to_track_quat('-Z','Y').to_euler()
s.render.filepath=str(Path(__file__).resolve().parents[1]/'docs/views/six-cycles.jpg')
bpy.ops.render.render(write_still=True)
