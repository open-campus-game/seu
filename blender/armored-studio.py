"""Render closeups from the saved Blender assets using Cycles."""
import bpy
from pathlib import Path
from mathutils import Vector
root=Path(__file__).resolve().parents[1]
def aim(o,t):
    o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
for name,view,target,bottom in [
 ('iron-guard',(2.55,-3.42,1.84),(0,0,-.116),-.56),
 ('iron-rhino',(6.45,-8.43,3.76),(0,-.42,.03),-.66),
 ('heritage-swift',(-1.01,1.14,.703),(0,.134,.017),-.138)]:
    bpy.ops.wm.open_mainfile(filepath=str(root/'blender'/(name+'.blend')))
    scene=bpy.context.scene
    scene.render.engine='CYCLES'
    scene.cycles.samples=10
    scene.cycles.max_bounces=3
    scene.cycles.use_denoising=True
    scene.render.resolution_x=1056
    scene.render.resolution_y=658
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='JPEG'
    scene.render.image_settings.quality=94
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.world=bpy.data.worlds.new('Studio')
    scene.world.color=(.32,.34,.36)
    k=Vector(view).length/4
    bpy.ops.mesh.primitive_plane_add(size=100,location=(0,0,bottom))
    floor=bpy.data.materials.new('Slate')
    floor.use_nodes=True
    next(o for o in floor.node_tree.nodes if o.type=='BSDF_PRINCIPLED').inputs['Base Color'].default_value=(.037,.044,.048,1)
    # Fine metal pitting and wood pores for the close-up studio light.
    for m in bpy.data.materials:
        if not m.use_nodes or m.name in ['Power','Lens','Ivory','Slate']:continue
        tree=m.node_tree
        bs=tree.nodes.get('Principled BSDF')
        if not bs:continue
        tex=tree.nodes.new('ShaderNodeTexNoise')
        tex.inputs['Scale'].default_value=55
        tex.inputs['Detail'].default_value=5
        coord=tree.nodes.new('ShaderNodeTexCoord')
        vec=tree.nodes.new('ShaderNodeVectorMath')
        vec.operation='MULTIPLY'
        vec.inputs[1].default_value=(3,.15,4) if m.name=='Walnut' else (1,1,1)
        tree.links.new(coord.outputs['Object'],vec.inputs[0])
        tree.links.new(vec.outputs[0],tex.inputs['Vector'])
        ramp=tree.nodes.new('ShaderNodeValToRGB')
        base=bs.inputs['Base Color'].default_value[:3]
        for stop,v,f in zip(ramp.color_ramp.elements,[.28,.68],[.38,1.16]):
            stop.position=v
            stop.color=tuple(c*f for c in base)+(1,)
        tree.links.new(tex.outputs['Fac'],ramp.inputs[0])
        tree.links.new(ramp.outputs[0],bs.inputs['Base Color'])
        bump=tree.nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value=.24
        bump.inputs['Distance'].default_value=.004*k
        tree.links.new(tex.outputs['Fac'],bump.inputs['Height'])
        tree.links.new(bump.outputs[0],bs.inputs['Normal'])
    bpy.context.object.data.materials.append(floor)
    for loc,power,size,c in [((-2,-3,5),590,3.6,(1,.84,.63)),((2,2,3),705,2.4,(.71,.84,1)),((4,-3,1),170,3,(1,.88,.7))]:
        bpy.ops.object.light_add(type='AREA',location=Vector(loc)*k)
        l=bpy.context.object
        l.data.energy=power*k*k
        l.data.size=size*k
        l.data.color=c
        aim(l,target)
    bpy.ops.object.camera_add(location=view)
    scene.camera=bpy.context.object
    scene.camera.data.lens=56 if name=='iron-guard' else 62 if name=='iron-rhino' else 46
    aim(scene.camera,target)
    scene.render.filepath=str(root/'docs/views'/('cycles-'+name+'.jpg'))
    bpy.ops.render.render(write_still=True)
