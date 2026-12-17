import * as T from '../../../../vendor/three.module.min.js'
import {metalFinish} from './metal.js'
import {glowMap} from '../../../content/seu/avenue.js'

// The Cycles atlas contains diffuse irradiance only. View-dependent glints
// still respond to the camera, including when the pilot walks underneath.
export async function shipFinishes(){
 const map=await new T.TextureLoader().loadAsync('./assets/games/sipailou-2058/models/black-flagship-light.jpg')
 map.flipY=false
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 const paints={}
 for(const [key,color,roughness] of [
  ['Steel',0x394859,.38],['Plate',0x748380,.46],['Alloy',0xb2bdbd,.31],
  ['Trim',0x83969b,.35],['Recess',0x17222d,.61],['Stripe',0xdfd3b5,.57]
 ]){
  const mat=metalFinish(new T.MeshStandardMaterial({color,roughness,metalness:.5,fog:false}))
  const coat=mat.onBeforeCompile
  mat.customProgramCacheKey=()=>'black-clock-dusk'
  mat.onBeforeCompile=shader=>{
   coat(shader)
   shader.uniforms.shipLight={value:map}
   shader.vertexShader='varying vec2 shipUv;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nshipUv=uv;')
   shader.fragmentShader='varying vec2 shipUv; uniform sampler2D shipLight;\n'+shader.fragmentShader
    .replace('#include <opaque_fragment>',`
     vec3 baked=texture2D(shipLight,shipUv).rgb;
     vec3 dusk=vec3(.068,.128,.163);
     float haze=smoothstep(65.,340.,length(vViewPosition));
     outgoingLight=outgoingLight*(.32+.53*baked)+diffuseColor.rgb*(.095+1.78*baked);
     outgoingLight+=vec3(.105,.162,.21)*grazing*(.5+.5*marks.g);
     outgoingLight=mix(outgoingLight,dusk,haze*.28);
     #include <opaque_fragment>`)
  }
  paints[key]=mat
 }
 paints.Lens=new T.MeshBasicMaterial({color:0xffb448,fog:false})
 return paints
}

export function highlightShip(template){
 const map=glowMap()
 for(const [x,y,z,w,h] of [[0,-.213,1.442,.8,.8],[-.839,0,.991,.44,.44],[.839,0,.991,.44,.44],
   [-1.46,-.019,.78,.94,.14],[1.46,-.019,.78,.94,.14]]){
  const lamp=new T.Sprite(new T.SpriteMaterial({map,color:0xff8b27,opacity:.54,transparent:true,
   blending:T.AdditiveBlending,depthWrite:false,fog:false}))
  lamp.position.set(x,y,z)
  lamp.scale.set(w,h,1)
  template.add(lamp)
 }
}

export function hoverShip(ship,t){
 ship.rotation.set(.055+.018*Math.sin(t*.43),t*.052,.023*Math.sin(t*.36),'YXZ')
 ship.position.y=51+Math.sin(t*.73)*1.35
 const ring=ship.getObjectByName('core')
 if(ring)ring.rotation.z=-t*.38
}
