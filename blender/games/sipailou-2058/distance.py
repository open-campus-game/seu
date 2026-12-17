"""Build one distant-unit GLB, preserving source files and using a single draw per unit."""
from pathlib import Path
import bpy
root=Path(__file__).resolve().parents[3]/'assets/games/sipailou-2058/models'
bpy.ops.wm.read_factory_settings(use_empty=True)
finish=bpy.data.materials.new('Distant')
finish.use_nodes=True
tree=finish.node_tree
attr=tree.nodes.new('ShaderNodeVertexColor')
attr.layer_name='Paint'
tree.links.new(attr.outputs['Color'],tree.nodes.get('Principled BSDF').inputs['Base Color'])
tones={'Plate':'66736d','Steel':'465359','Alloy':'929c9a','Recess':'232c31','Trim':'667375','Stripe':'c9c5aa'}
for kind,name,ratio in [(0,'iron-guard',.26),(2,'night-owl',.23),(3,'iron-rhino',.072)]:
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.import_scene.gltf(filepath=str(root/(name+'.glb')))
    objects=[o for o in bpy.context.selected_objects if o.type=='MESH']
    bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
    bpy.ops.object.select_all(action='DESELECT')
    for obj in objects:obj.select_set(True)
    bpy.context.view_layer.objects.active=objects[0]
    bpy.ops.object.join()
    obj=bpy.context.object
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    obj.name='Far'+str(kind)
    mod=obj.modifiers.new('Reduce','DECIMATE')
    mod.ratio=ratio
    bpy.ops.object.modifier_apply(modifier=mod.name)
    mesh=obj.data
    mesh.validate()
    while len(mesh.color_attributes):mesh.color_attributes.remove(mesh.color_attributes[0])
    color=mesh.color_attributes.new(name='Paint',type='BYTE_COLOR',domain='CORNER')
    mesh.color_attributes.active_color=color
    for poly in mesh.polygons:
        material=mesh.materials[poly.material_index]
        rgb=tuple((c/255)**2.2 for c in bytes.fromhex(tones.get(material.name.split('.')[0],'626f70')))+(1,)
        if material.name.startswith('Lens'):rgb=(1,.44,.075,1)
        elif kind==2:rgb=(.21,.27,.29,1)
        for i in poly.loop_indices:color.data[i].color=rgb
    mesh.materials.clear()
    mesh.materials.append(finish)
    print(obj.name,len(mesh.polygons))
bpy.ops.object.select_all(action='DESELECT')
for obj in bpy.context.scene.objects:
    if obj.type=='MESH':obj.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(root/'distant-units.glb'),use_selection=True,export_format='GLB',
    export_all_vertex_colors=False,export_vertex_color='MATERIAL',export_texcoords=False,export_yup=True)
