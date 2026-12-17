import * as T from '../../vendor/three.module.min.js'

// Cache static scene bounds. Campus assets finish loading asynchronously.
export function battlefield(scene, sky, vehicles) {
  const ray = new T.Raycaster()
  let bounds = new WeakMap()
  const candidates = []
  function collect(o) {
    if (!o.visible || o === sky || o.userData.cosmetic) return
    if (o.isMesh && !o.material?.transparent) {
      let box = bounds.get(o)
      if (!box) {
        o.updateWorldMatrix(true, false)
        box = new T.Box3().setFromObject(o)
        bounds.set(o, box)
      }
      if (ray.ray.intersectsBox(box)) candidates.push(o)
    }
    for (const child of o.children) collect(child)
  }
  function trace(origin, dir, range, source) {
    ray.set(origin, dir)
    ray.far = range
    candidates.length = 0
    for (const o of scene.children) {
      if (o === source) continue
      if (vehicles.includes(o)) {
        if (!o.visible) continue
        o.updateWorldMatrix(true, true)
        o.traverseVisible((m) => {
          if (m.isMesh && !m.material?.transparent) candidates.push(m)
        })
      } else collect(o)
    }
    return ray.intersectObjects(candidates, false)[0]
  }
  trace.invalidate = () => {
    bounds = new WeakMap()
  }
  return trace
}
