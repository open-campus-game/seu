"""Shared gym detailing for build.py and the inspection render."""
import bpy
from pathlib import Path
from math import pi

def finish(materials):
    m=materials[0x696b73]
    nodes=m.node_tree.nodes
    link=m.node_tree.links.new
    shader=nodes.get('Principled BSDF')
    # X+Y along each wall, Z vertical. One running bond across the stair walls.
    coords=nodes.new('ShaderNodeTexCoord')
    split=nodes.new('ShaderNodeSeparateXYZ')
    link(coords.outputs['Object'],split.inputs[0])
    add=nodes.new('ShaderNodeMath')
    add.operation='ADD'
    link(split.outputs['X'],add.inputs[0])
    link(split.outputs['Y'],add.inputs[1])
    combine=nodes.new('ShaderNodeCombineXYZ')
    link(add.outputs[0],combine.inputs[0])
    link(split.outputs['Z'],combine.inputs[1])
    brick=nodes.new('ShaderNodeTexBrick')
    link(combine.outputs[0],brick.inputs['Vector'])
    brick.inputs['Scale'].default_value=1
    brick.inputs['Brick Width'].default_value=.24
    brick.inputs['Row Height'].default_value=.084
    brick.inputs['Mortar Size'].default_value=.0045
    brick.inputs['Color1'].default_value=(.114,.125,.148,1)
    brick.inputs['Color2'].default_value=(.202,.208,.225,1)
    brick.inputs['Mortar'].default_value=(.27,.252,.229,1)
    link(brick.outputs['Color'],shader.inputs['Base Color'])
    bump=nodes.new('ShaderNodeBump')
    bump.invert=True
    bump.inputs['Distance'].default_value=.004
    link(brick.outputs['Fac'],bump.inputs['Height'])
    link(bump.outputs['Normal'],shader.inputs['Normal'])
    font_path=Path('/System/Library/Fonts/Supplemental/Songti.ttc')
    if not font_path.exists():return
    font=bpy.data.fonts.load(str(font_path))
    curve=bpy.data.curves.new('体育馆题字','FONT')
    curve.font=font
    curve.body='館 育 體'
    curve.align_x='CENTER'
    curve.align_y='CENTER'
    curve.extrude=.026
    curve.size=.69
    curve.materials.append(materials[0x987849])
    plaque=bpy.data.objects.new('体育馆题字',curve)
    bpy.data.collections['体育馆'].objects.link(plaque)
    plaque.location=(-218.94,75,12.43)
    plaque.rotation_euler=(pi/2,0,pi/2)
    bpy.context.view_layer.objects.active=plaque
    plaque.select_set(True)
    bpy.ops.object.convert(target='MESH')
    bpy.ops.object.select_all(action='DESELECT')
