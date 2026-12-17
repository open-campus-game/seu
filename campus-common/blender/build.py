"""Run with blender -b --factory-startup --python campus-common/blender/build.py from the repository root."""
import bpy, json, subprocess, sys
from mathutils import Matrix,Vector
from pathlib import Path
root=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(Path(__file__).resolve().parent))
import hall, gym
data=json.loads(subprocess.check_output(['node',str(root/'campus-common/tools/export.mjs')]))
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
materials={}
for batch in data:
    name=batch['name']
    if name=='大礼堂':
        continue
    if name not in bpy.data.collections:
        scene.collection.children.link(bpy.data.collections.new(name))
    color=batch['color']
    if color not in materials:
        mat=bpy.data.materials.new('%06x'%color)
        mat.use_nodes=True
        nodes=mat.node_tree.nodes
        shader=nodes.get('Principled BSDF')
        mat.diffuse_color=tuple((((color>>k)&255)/255)**2.2 for k in [16,8,0])+(1,)
        shader.inputs['Base Color'].default_value=mat.diffuse_color
        shader.inputs['Roughness'].default_value=.72
        if color in (0x638178,0xb98b69):
            shader.inputs['Metallic'].default_value=.55
            shader.inputs['Roughness'].default_value=.48
        if color==0x314044:
            shader.inputs['Roughness'].default_value=.19
        else:
            noise=nodes.new('ShaderNodeTexNoise')
            noise.inputs['Scale'].default_value=32
            tex=nodes.new('ShaderNodeTexCoord')
            bump=nodes.new('ShaderNodeBump')
            bump.inputs['Strength'].default_value=.22
            bump.inputs['Distance'].default_value=.008
            for a,b in [(tex.outputs['Object'],noise.inputs['Vector']),(noise.outputs['Fac'],bump.inputs['Height']),(bump.outputs['Normal'],shader.inputs['Normal'])]:
                mat.node_tree.links.new(a,b)
        materials[color]=mat
    p=batch['points'];idx=batch['faces']
    vertices=[];faces=[]
    for instance in batch['instances']:
        m=Matrix([instance[i:i+4] for i in range(0,16,4)]).transposed()
        start=len(vertices)
        for i in range(0,len(p),3):
            x,y,z=m@Vector(p[i:i+3])
            vertices.append((x,-z,y))
        faces.extend(tuple(start+k for k in idx[j:j+3]) for j in range(0,len(idx),3))
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(vertices,[],faces)
    mesh.update()
    obj=bpy.data.objects.new(name,mesh)
    bpy.data.collections[name].objects.link(obj)
    mesh.materials.append(materials[color])
gym.finish(materials)
group=hall.create(scene)
for obj in group.objects:
    obj.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(root/'campus-common/assets/models/hall.glb'),export_format='GLB',
                          export_apply=True,use_selection=True,export_yup=True)
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.object.light_add(type='SUN',rotation=(.65,-.55,-.35))
bpy.context.object.data.energy=2.4
scene.world=bpy.data.worlds.new('天空')
scene.world.color=(.46,.57,.7)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'campus-common/blender/sipailou.blend'),compress=True)
