"""Export the open, edited Blender asset. Does not run any mesh generator."""
from pathlib import Path
import bpy

source=Path(bpy.data.filepath)
joints={
    'iron-guard':[part+str(i) for part in ('Hip','Leg','Foot') for i in range(4)],
    'iron-rhino':['Cabin'],
    'night-owl':[],
    'black-flagship':['Core'],
    'clock-crystal':[],
    'south-gate':[],
    'avenue-lamp':[],
    'repair-room':[],
    'field-swift':[],
    'field-fan':[],
    'field-comet':[],
}
if source.stem not in joints:
    raise ValueError('Choose a standalone asset in campus-common/blender/ or games/<id>/blender/')
for name in joints[source.stem]:
    if not bpy.context.scene.objects.get(name):
        raise ValueError('Missing animation pivot '+name)
if source.stem=='black-flagship':
    import runpy
    runpy.run_path(str(Path(__file__).resolve().parents[2]/'games/sipailou-2058/blender/flagship-light.py'))
else:
    dest_dir=Path(__file__).resolve().parents[2]/('campus-common/assets/models' if source.stem in ('south-gate','avenue-lamp','repair-room') else 'games/sipailou-2058/assets/models')
    destination=dest_dir/(source.stem+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(destination), export_format='GLB',
                              export_apply=True, export_yup=True, export_texcoords=True)
