"""Bake short-range contact shading into runtime GLBs without editing the source mesh."""
import bpy, sys
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from math import sqrt, sin, cos
root=Path(__file__).resolve().parents[3]
# Cosine-weighted hemisphere. Local radii keep detached animation pivots usable.
samples=[]
for i in range(24):
    t=(i+.5)/24
    samples.append((sqrt(t)*cos(i*2.399963),sqrt(t)*sin(i*2.399963),sqrt(1-t)))

def finish(name,radius):
    bpy.ops.wm.open_mainfile(filepath=str(root/'blender/games/sipailou-2058'/(name+'.blend')),load_ui=False,use_scripts=False)
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.convert(target='MESH')
    vertices,faces,meshes=[],[],[]
    for o in bpy.context.scene.objects:
        if o.type!='MESH':continue
        m=o.data
        base=len(vertices)
        vertices.extend(o.matrix_world@v.co for v in m.vertices)
        faces.extend(tuple(base+i for i in p.vertices) for p in m.polygons)
        meshes.append((o,base))
    tree=BVHTree.FromPolygons(vertices,faces)
    for o,base in meshes:
        m=o.data
        attr=m.color_attributes.new(name='Contact',type='BYTE_COLOR',domain='POINT')
        m.color_attributes.active_color=attr
        normal_matrix=o.matrix_world.to_3x3().inverted_safe().transposed()
        for i,v in enumerate(m.vertices):
            n=(normal_matrix@v.normal).normalized()
            u=n.orthogonal().normalized()
            w=n.cross(u)
            p=vertices[base+i]+n*(radius*.006)
            hit=0
            for x,y,z in samples:
                d=tree.ray_cast(p,x*u+y*w+z*n,radius)[3]
                if d is not None:hit+=1-d/radius
            shade=max(.31,1-hit/len(samples)*.96)
            attr.data[i].color=(shade,shade,shade,1)
    bpy.ops.export_scene.gltf(filepath=str(root/'assets/games/sipailou-2058/models'/(name+'.glb')),export_format='GLB',
        export_yup=True,export_vertex_color='ACTIVE',export_texcoords=True,export_apply=True)
for name in ('field-swift','field-fan','field-comet','iron-guard','iron-rhino','night-owl'):
    if "--field" in sys.argv and not name.startswith("field-"):continue
    if "--guard" in sys.argv and name!="iron-guard":continue
    finish(name,.049 if name.startswith('field') else .28)
