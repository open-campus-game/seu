import * as T from './vendor/three.module.min.js'

// The pass samples linear scene colour; output is already graded for sRGB.
// A stationary grain pattern keeps the idle frame free of unnecessary redraws.
export function memory(renderer,scene,camera,sky,ambient,sun){
 const target=new T.WebGLRenderTarget(1,1,{samples:2})
 const overlay=new T.Scene(),screen=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const uniforms={frame:{value:target.texture},pixel:{value:new T.Vector2()},strength:{value:1}}
 const pass=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
 vertexShader:`varying vec2 st;
 void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 st;
 uniform sampler2D frame;
 uniform vec2 pixel;
 uniform float strength;
 float hash(vec2 p){
  vec3 v=fract(vec3(p.xyx)*.1031);
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
 }
 void main(){
  vec2 dir=st-.5;
  vec2 fringe=dir*pixel*1.55;
  vec3 src=texture2D(frame,st).rgb;
  vec3 rgb=vec3(texture2D(frame,st+fringe).r,src.g,texture2D(frame,st-fringe).b);
  vec3 haze=vec3(0.);
  for(int i=0;i<8;i++){
   float a=float(i)*.785398;
   vec2 off=vec2(cos(a),sin(a))*pixel;
   haze+=texture2D(frame,st+off*2.).rgb*.08125;
   haze+=texture2D(frame,st+off*7.).rgb*.04375;
  }
  rgb=mix(rgb,haze,.17)+max(haze-.54,0.)*.22;
  rgb=pow(max(rgb,vec3(.0)),vec3(.45455));
  float lum=dot(rgb,vec3(.27,.59,.14));
  rgb=mix(vec3(lum),rgb,.78);
  rgb=rgb*.92+vec3(.042,.061,.075);
  rgb+=vec3(.073,.028,-.062)*smoothstep(.36,1.,lum);
  rgb*=1.-.42*dot(dir,dir);
  float grain=hash(floor(gl_FragCoord.xy/1.35))-.5;
  rgb+=grain*.037+(hash(vec2(0.,floor(gl_FragCoord.y)))-.5)*.009;
  gl_FragColor=vec4(mix(pow(src,vec3(.45455)),rgb,strength),1.);
 }`})
 overlay.add(new T.Mesh(new T.PlaneGeometry(2,2),pass))
 const size=new T.Vector2()
 function switchStyle(on){
  scene.fog.color.setHex(on?0xe6dfcf:0xe3eaf0)
  scene.fog.density=on?.0034:.0022
  ambient.color.setHex(on?0xd7ecf0:0xe2edff)
  sun.color.setHex(on?0xffeac7:0xfff5e6)
  sky.material.uniforms.memory.value=on
 }
 function render(on,indoors,view=camera){
  if(!on){renderer.render(scene,view);return}
  renderer.getDrawingBufferSize(size)
  target.setSize(size.x,size.y)
  uniforms.pixel.value.set(1/size.x,1/size.y)
  uniforms.strength.value=indoors?.59:1
  renderer.setRenderTarget(target)
  renderer.render(scene,view)
  renderer.setRenderTarget(null)
  renderer.render(overlay,screen)
 }
 return {switchStyle,render}
}
