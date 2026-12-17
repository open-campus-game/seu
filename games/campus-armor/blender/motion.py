"""Add an editable 12-second turntable and drive to the saved review scene."""
import bpy as b
from math import sin,cos,pi
from mathutils import Vector
def animate(body,cam,path,pitch):
 scene=b.context.scene
 scene.frame_start=1;scene.frame_end=289;scene.render.fps=24
 links=[o for o in body.children if o.name.startswith(('Port_','Starboard_'))]
 wheels=[o for o in body.children if o.name.startswith('Wheel')]
 assert len(links)==144 and len(wheels)==14
 for i in range(289):
  frame=i+1
  u=min(i/168,1)
  a=.611+2*pi*u*u*(3-2*u)
  t=max(0,(i-168)/120)
  d=9*(t-sin(2*pi*t)/(2*pi))
  body.location.y=d
  cam.location=(12.21*sin(a)*(1-.79*t),d-12.21*cos(a),5.73-.93*t)
  cam.rotation_mode='QUATERNION'
  cam.rotation_quaternion=(Vector((0,d,1.35))-cam.location).to_track_quat('-Z','Y')
  if i and cam.rotation_quaternion.dot(previous)<0:cam.rotation_quaternion.negate()
  previous=cam.rotation_quaternion.copy()
  cam.keyframe_insert('location',frame=frame);cam.keyframe_insert('rotation_quaternion',frame=frame)
  if i<168:continue
  body.keyframe_insert('location',frame=frame)
  for o in wheels:
   o.rotation_euler.x=-d/(.49 if o.location.z>.6 else .414)
   o.keyframe_insert('rotation_euler',index=0,frame=frame)
  for o in links:
   y,z,angle=path(pitch*int(o.name.split('_')[1])-d)
   o.location.y=y;o.location.z=z+.075
   o.rotation_euler.x=angle+2*pi*round((o.rotation_euler.x-angle)/(2*pi))
   o.keyframe_insert('location',frame=frame);o.keyframe_insert('rotation_euler',index=0,frame=frame)
 scene.frame_set(1)
