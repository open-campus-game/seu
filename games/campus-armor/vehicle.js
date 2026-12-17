import * as T from '../../vendor/three.module.min.js'
import { mergeGeometries } from '../../vendor/BufferGeometryUtils.js'
import { belt, loop as beltLoop } from './belt.js'

export function vehicleModels() {
  function finishVehicle(material) {
    if (!material || material.userData.armorFinish) return
    material.userData.armorFinish = true
    const paint = /Moss|Feldgrau|Edges/.test(material.name)
    material.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'varying vec3 armorCoord;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\narmorCoord=position;',
        )
      shader.fragmentShader =
        `varying vec3 armorCoord;
    float grain(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float noise2d(vec2 p){vec2 k=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(grain(k),grain(k+vec2(1,0)),f.x),mix(grain(k+vec2(0,1)),grain(k+vec2(1)),f.x),f.y);}
   ` +
        shader.fragmentShader.replace(
          '#include <color_fragment>',
          `#include <color_fragment>
    vec2 p=armorCoord.xz+armorCoord.y*vec2(.47,.72);
    float worn=noise2d(p*3.)*.35+noise2d(p*15.)*.4+noise2d(p*63.)*.25;
    diffuseColor.rgb*=.64+.72*worn;
    float dirt=1.-smoothstep(.15,1.45,armorCoord.y+worn*.6);
    if(diffuseColor.g>.035&&diffuseColor.g<.32&&diffuseColor.r<.38)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.103,.064,.03)*(.6+worn),dirt*smoothstep(.39,.73,worn)*.64);
    ${paint ? `float streak=noise2d(vec2((armorCoord.x+armorCoord.z)*67.,armorCoord.y*2.3));diffuseColor.rgb*=1.-.27*smoothstep(.68,.87,streak);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.38,.314,.19),smoothstep(.73,.83,worn)*.7);` : ''}`,
        )
    }
    material.customProgramCacheKey = () => (paint ? 'armor-painted-finish' : 'armor-steel-finish')
  }
  const burntMaterials = new Map()
  function burntMaterial(material) {
    if (burntMaterials.has(material)) return burntMaterials.get(material)
    const m = material.clone()
    m.roughness = Math.max(0.78, (material.roughness ?? 0.5) + 0.18)
    m.metalness = Math.min(0.58, (material.metalness ?? 0.05) + 0.12)
    if (m.emissive) {
      m.emissive.setHex(0x000000)
      m.emissiveIntensity = 0
    }
    m.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'varying vec3 burnCoord;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nburnCoord=position;',
        )
      shader.fragmentShader =
        `varying vec3 burnCoord;
    float burnHash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float burnNoise(vec2 p){vec2 k=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(burnHash(k),burnHash(k+vec2(1.,0.)),f.x),mix(burnHash(k+vec2(0.,1.)),burnHash(k+vec2(1.,1.)),f.x),f.y);}
   ` +
        shader.fragmentShader.replace(
          '#include <color_fragment>',
          `#include <color_fragment>
    vec2 bp=burnCoord.xz+burnCoord.y*vec2(.37,.61);
    float n=burnNoise(bp*2.2)*.55+burnNoise(bp*7.)*.3+burnNoise(bp*29.)*.15;
    float soot=burnNoise(bp*4.5+vec2(3.1,8.7));
    float rust=burnNoise(bp*11.+vec2(17.,2.));
    vec3 base=diffuseColor.rgb*.36;
    vec3 charred=vec3(.052,.049,.044);
    vec3 ash=vec3(.14,.135,.12);
    vec3 oxide=vec3(.27,.095,.038);
    vec3 bare=vec3(.24,.225,.195);
    vec3 tone=mix(charred,base,smoothstep(.24,.72,n));
    tone=mix(tone,ash,smoothstep(.55,.88,soot)*.58);
    tone=mix(tone,oxide,smoothstep(.70,.92,rust)*.38);
    tone=mix(tone,bare,smoothstep(.84,.97,burnNoise(bp*19.+vec2(5.,11.)))*.24);
    diffuseColor.rgb=tone*(.78+.44*n);
   `,
        )
    }
    m.customProgramCacheKey = () => 'armor-burnt-wreck'
    burntMaterials.set(material, m)
    return m
  }
  function burnVehicle(model) {
    model.traverse((o) => {
      if (o.isMesh) {
        o.userData.original = o.material
        o.material = burntMaterial(o.material)
      }
    })
  }
  function simpleModel(gltf, animated = false) {
    const source = gltf.scene,
      group = new T.Group(),
      crown = source.getObjectByName('Crown'),
      animatedParts = new Set()
    if (animated) {
      const root = source.getObjectByName('bison') || source.getObjectByName('wolf'),
        links = []
      for (const o of root.children) {
        const m = /^(Port|Starboard)_(\d+)/.exec(o.name)
        if (!m) continue
        links.push({ o, side: m[1] === 'Port' ? -1 : 1, offset: (+m[2] * beltLoop) / 72 })
        o.traverse((part) => animatedParts.add(part))
      }
      if (links.length) {
        const batches = links[0].o.children
          .filter((o) => o.isMesh)
          .map((o) => {
            const batch = new T.InstancedMesh(o.geometry, o.material, links.length)
            batch.frustumCulled = false
            group.add(batch)
            return batch
          })
        group.track = { links, batches, travel: { '-1': 0, 1: 0 } }
      }
    }
    source.updateMatrixWorld(true)
    const top = new Set()
    crown?.traverse((o) => top.add(o))
    for (const isTop of [false, true]) {
      const pivot = isTop ? new T.Group() : group
      if (isTop) {
        pivot.name = 'turret'
        pivot.position.copy(crown?.getWorldPosition(new T.Vector3()) || new T.Vector3())
        group.add(pivot)
      }
      const bins = new Map()
      source.traverse((o) => {
        if (!o.isMesh || animatedParts.has(o) || top.has(o) !== isTop) return
        const mat = o.material
        if (Array.isArray(mat)) return
        const g = o.geometry.clone().applyMatrix4(o.matrixWorld)
        if (isTop) g.translate(-pivot.position.x, -pivot.position.y, -pivot.position.z)
        if (!bins.has(mat)) bins.set(mat, [])
        bins.get(mat).push(g)
      })
      for (const [mat, geos] of bins) {
        const merged = mergeGeometries(geos)
        geos.forEach((g) => g.dispose())
        if (merged) {
          const mesh = new T.Mesh(merged, mat)
          mesh.castShadow = false
          pivot.add(mesh)
        }
      }
    }
    return group
  }
  function cloneTracked(template) {
    const group = template.clone(true),
      source = template.track
    if (!source) return group
    const links = source.links.map(({ o, side, offset }) => {
      const link = new T.Object3D()
      link.position.x = o.position.x
      return { o: link, side, offset }
    })
    group.track = {
      links,
      batches: group.children.filter((c) => c.isInstancedMesh),
      travel: { '-1': 0, 1: 0 },
    }
    return group
  }
  function advanceTrack(group, left, right) {
    const track = group.track
    if (!track) return
    track.travel[-1] += left
    track.travel[1] += right
    track.links.forEach(({ o, side, offset }, i) => {
      belt(o, offset - track.travel[side])
      o.updateMatrix()
      for (const batch of track.batches) batch.setMatrixAt(i, o.matrix)
    })
    for (const batch of track.batches) batch.instanceMatrix.needsUpdate = true
  }

  return {
    finishVehicle,
    burnVehicle,
    simpleModel,
    cloneTracked,
    advanceTrack,
    dispose() {
      for (const m of burntMaterials.values()) m.dispose()
      burntMaterials.clear()
    },
  }
}
