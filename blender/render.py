"""blender -b blender/sipailou.blend --python blender/render.py"""
import bpy
from pathlib import Path
from mathutils import Vector
root=Path(__file__).resolve().parents[1]
s=bpy.context.scene
s.render.engine='CYCLES'
s.cycles.samples=24
s.cycles.max_bounces=5
s.cycles.use_denoising=True
s.render.resolution_x=1440
s.render.resolution_y=900
s.render.resolution_percentage=100
s.render.image_settings.file_format='JPEG'
s.render.image_settings.quality=96
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
def aim(obj,target):
    obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
def light(loc,target,power,size,color):
    bpy.ops.object.light_add(type='AREA',location=loc)
    l=bpy.context.object
    l.data.energy=power
    l.data.shape='DISK'
    l.data.size=size
    l.data.color=color
    aim(l,target)
light((-1,5,12.6),(-1,4,0),2200,9,(1,.83,.68))
light((-1,9,10),(-1,17,5),1600,8,(1,.8,.59))
for x in (-14,12):
    light((x,5,9),(-1,5,4),1800,8,(.73,.85,1))
light((-1,-8,4),(-1,5,7),1400,7,(1,.9,.78))
light((-1,-14,3.6),(-1,-15,0),400,3,(1,.8,.59))
bpy.ops.object.camera_add()
s.camera=bpy.context.object
def shot(name,loc,target,lens):
    s.camera.location=loc
    s.camera.data.lens=lens
    aim(s.camera,target)
    s.render.filepath=str(root/'docs/views'/('cycles-'+name+'.jpg'))
    bpy.ops.render.render(write_still=True)
shot('stage',(-1,-5.9,2.66),(-1,13,6.15),18)
shot('audience',(-1,14,3.7),(-1,-4,6.68),17)
bpy.ops.mesh.primitive_plane_add(size=300,location=(0,0,-.015))
s.world.color=(.65,.77,.91)
shot('facade',(-26,-55,4.7),(-1,1,13.7),34)
