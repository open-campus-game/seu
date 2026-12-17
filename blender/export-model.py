"""Export the open, edited Blender asset. Does not run any mesh generator."""
from pathlib import Path
import bpy

source=Path(bpy.data.filepath)
joints={
    'iron-guard':[part+str(i) for part in ('Hip','Leg','Foot') for i in range(4)], 'iron-rhino':['Cabin'],
    'night-owl':[], 'black-flagship':['Core'],
    'clock-crystal':[], 'south-gate':[], 'avenue-lamp':[],
    'bearer':['Leg'+str(i) for i in range(6)],
    'splinter':['Claw'+str(i) for i in range(4)],
    'manta':['Wing0','Wing1'],
    'keeper':['Shin0','Shin1','Fork0','Fork1','Halo'],
    'black-bell':['Crown','Pendulum0','Pendulum1','Pendulum2'],
    'swift':[], 'fan':[], 'comet':[], 'arc':['Orbit'], 'corona':['Orbit']
}
for key in ('swift','fan','arc','comet','corona'):
    joints['heritage-'+key]=joints[key]
for key in ('swift','fan','comet'):
    joints['field-'+key]=[]
if source.stem not in joints:
    raise ValueError('Choose a standalone asset in blender/')
for name in joints[source.stem]:
    if not bpy.context.scene.objects.get(name):
        raise ValueError('Missing animation pivot '+name)
if source.stem=='black-flagship':
    import runpy
    runpy.run_path(str(Path(__file__).with_name('flagship-light.py')))
else:
    destination=Path(__file__).resolve().parents[1]/'models'/(source.stem+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(destination), export_format='GLB',
                              export_apply=True, export_yup=True, export_texcoords=True)
