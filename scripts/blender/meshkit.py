"""Shared Blender mesh tools. Coordinates are east, up, south."""
import bpy, bmesh
from collections import defaultdict
from pathlib import Path
from math import sin, cos, pi, tau, sqrt
from mathutils import Vector

root = Path(__file__).resolve().parents[2]
palette = {}
hips = {}
section = "Body"
parts = defaultdict(lambda: ([], [], []))

def group(name, origin=None):
    global section
    section=name
    if origin is not None:
        hips[name]=origin

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    palette.clear()
    parts.clear()
    hips.clear()

def paint(key, rgb, metal=0, rough=.58, glow=0):
    mat = bpy.data.materials.new(key)
    mat.use_nodes = True
    color = tuple((v/255)**2.2 for v in bytes.fromhex(rgb)) + (1,)
    mat.diffuse_color = color
    bs = mat.node_tree.nodes.get('Principled BSDF').inputs
    bs['Base Color'].default_value = color
    bs['Metallic'].default_value = metal
    bs['Roughness'].default_value = rough
    if glow:
        bs['Emission Color'].default_value = color
        bs['Emission Strength'].default_value = glow
    palette[key] = mat

def piece(m, vertices, faces, smooth=False):
    v, f, shade = parts[section, m]
    k = len(v)
    v.extend((x,-z,y) for x,y,z in vertices)
    f.extend(tuple(k+i for i in face) for face in faces)
    shade.extend([smooth]*len(faces))

def loft(m, rings, smooth=True):
    n=len(rings[0])
    faces=[(k+i,k+(i+1)%n,k+n+(i+1)%n,k+n+i)
           for k in range(0,n*(len(rings)-1),n) for i in range(n)]
    end=(len(rings)-1)*n
    faces.extend([tuple(reversed(range(n))),tuple(range(end,end+n))])
    piece(m,[p for row in rings for p in row],faces,smooth)

def box(m,x,y,z,w,h,d):
    loft(m,[[(x+i*w/2,y+t*h/2,z+j*d/2) for i,j in ((1,1),(-1,1),(-1,-1),(1,-1))]
            for t in (-1,1)],False)

def shaft(m,a,b,profile,n=16):
    a,b=Vector(a),Vector(b)
    axis=(b-a).normalized()
    side=axis.orthogonal().normalized()
    up=axis.cross(side)
    loft(m,[[a.lerp(b,t)+r*(side*cos(tau*j/n)+up*sin(tau*j/n)) for j in range(n)]
            for t,r in profile])

def rod(m,a,b,r,n=10):
    shaft(m,a,b,[(0,r),(1,r)],n)

def finish(name,bevel):
    collections={}
    pivots={}
    for (label,m),(vertices,faces,shade) in parts.items():
        if label not in collections:
            collections[label]=bpy.data.collections.new(label)
            bpy.context.scene.collection.children.link(collections[label])
        if label in hips:
            if label not in pivots:
                pivot=bpy.data.objects.new(label,None)
                x,y,z=hips[label]
                pivot.location=(x,-z,y)
                collections[label].objects.link(pivot)
                pivots[label]=pivot
            vertices=[Vector(p)-pivots[label].location for p in vertices]
        mesh=bpy.data.meshes.new(label+'_'+m)
        mesh.from_pydata(vertices,[],faces)
        bm=bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
        bm.to_mesh(mesh)
        bm.free()
        mesh.update()
        for poly,s in zip(mesh.polygons,shade):
            poly.use_smooth=s
        obj=bpy.data.objects.new(mesh.name,mesh)
        collections[label].objects.link(obj)
        if label in pivots:
            obj.parent=pivots[label]
        mesh.materials.append(palette[m])
        if bevel and not any(shade):
            mod=obj.modifiers.new('Stone arris','BEVEL')
            mod.width=bevel
            mod.segments=2
            mod.harden_normals=True
            mod.use_clamp_overlap=True
            obj.modifiers.new('Face normals','WEIGHTED_NORMAL')
    shared=name in ('avenue-lamp','south-gate','repair-room')
    asset_dir=root/('campus-common/assets/models' if shared else 'games/sipailou-2058/assets/models')
    blend_dir=root/('campus-common/blender' if shared else 'games/sipailou-2058/blender')
    asset_dir.mkdir(parents=True,exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=str(asset_dir/(name+'.glb')),export_format='GLB',
                             export_apply=True,export_yup=True,export_texcoords=False)
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            view=area.spaces.active
            view.shading.color_type='MATERIAL'
            view.shading.show_cavity=True
            view.region_3d.view_distance=19 if bevel else 5
            view.region_3d.view_location=(0,0,4.2 if bevel else 0)
            view.region_3d.view_rotation=Vector((-.3,1,-.09)).to_track_quat('-Z','Y')
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_dir/(name+'.blend')),compress=True)

def oval(m,c,r,n=20):
    x,y,z=c
    a,b,d=r
    loft(m,[[(x+a*cos(t)*cos(v),y+b*sin(t),z+d*cos(t)*sin(v))
              for v in (tau*i/n for i in range(n))]
            for t in (-1.55+3.1*j/12 for j in range(13))])

def blade(m,points):
    # Each transverse section is a folded leaf with a sharp central ridge.
    profile=[(-1,0),(-.9,.4),(-.16,.92),(0,1),(.16,.92),(.9,.4),(1,0),(.81,-.54),(0,-.86),(-.81,-.54)]
    loft(m,[[(x+w*u,y+h*v,z) for u,v in profile] for x,y,z,w,h in points])
