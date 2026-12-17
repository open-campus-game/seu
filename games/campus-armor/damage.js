import * as T from '../../vendor/three.module.min.js'

// Fractures on bare masonry, with clear gaps between chips so the wall shows through.
function crater() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const c = canvas.getContext('2d')
  c.translate(256, 256)
  function crack(x, y, a, length, width, branch) {
    while (length > 0) {
      const d = Math.min(length, 7 + Math.random() * 16)
      a += (Math.random() - 0.5) * 0.85
      c.beginPath()
      c.moveTo(x, y)
      x += Math.cos(a) * d
      y += Math.sin(a) * d
      c.lineTo(x, y)
      c.lineWidth = width
      c.strokeStyle = '#191918df'
      c.stroke()
      if (branch && Math.random() < 0.16) crack(x, y, a + 0.95, 38, width * 0.48, false)
      length -= d
      width *= 0.85
    }
  }
  for (let i = 0; i < 10; i++) {
    const a = i * 0.628 + Math.random() * 0.4
    crack(0, 0, a, 110 + Math.random() * 136, 5 + Math.random() * 5, true)
  }
  for (let i = 0; i < 330; i++) {
    c.rotate(2.4)
    const r = 60 + Math.random() ** 2 * 120,
      d = (195 - r) * 0.11 * Math.random()
    c.beginPath()
    c.moveTo(r, 0)
    c.lineTo(r + d, d * 0.4)
    c.lineTo(r + d * 0.3, d)
    c.fillStyle = i % 3 ? '#292724b9' : '#d2ccbea0'
    c.fill()
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}

// A low polygon lip catches actual scene lighting. The dark centre sits flush
// with the facade so no changes to the shared campus meshes are required.
function fracture() {
  const positions = [],
    colors = [],
    rings = [[], [], [], []],
    n = 29
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI * 2) / n,
      r = 0.78 + 0.35 * Math.random()
    for (const [j, radius] of [0.12, 0.25, 0.36, 0.51].entries()) {
      const d = radius * r * (0.85 + 0.3 * Math.random())
      rings[j].push([d * Math.cos(a), d * Math.sin(a), [0, 0.018, 0.04 + Math.random() * 0.085, 0][j]])
    }
  }
  function facet(a, b, c, shade) {
    positions.push(...a, ...b, ...c)
    const v = shade * (0.55 + Math.random() * 0.8)
    for (let i = 0; i < 3; i++) colors.push(v, v * 0.95, v * 0.87)
  }
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n
    facet([0, 0, 0], rings[0][i], rings[0][k], 0.006)
    for (let j = 0; j < 3; j++) {
      const inner = rings[j],
        outer = rings[j + 1]
      const shade = [0.018, 0.095, 0.28][j]
      facet(inner[i], outer[i], outer[k], shade)
      if (j < 2 || Math.random() > 0.32) facet(inner[i], outer[k], inner[k], shade)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  return geo
}

export function buildingDamage(scene) {
  const geometry = new T.PlaneGeometry(3, 3)
  const material = new T.MeshBasicMaterial({
    map: crater(),
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    side: T.DoubleSide,
  })
  const rims = Array.from({ length: 4 }, fracture)
  const masonry = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 })
  const marks = []
  const chips = new T.InstancedMesh(
    new T.BoxGeometry(0.12, 0.09, 0.1),
    new T.MeshStandardMaterial({ color: 0xbb9876 }),
    32,
  )
  chips.visible = false
  chips.frustumCulled = false
  chips.userData.cosmetic = true
  scene.add(chips)
  const piece = new T.Object3D(),
    start = new T.Vector3(),
    velocities = []
  let age = 1
  function impact(hit, dir) {
    const matrix = hit.object.matrixWorld.clone()
    if (hit.instanceId != null) {
      const local = new T.Matrix4()
      hit.object.getMatrixAt(hit.instanceId, local)
      matrix.multiply(local)
    }
    const normal = hit.face.normal.clone().applyNormalMatrix(new T.Matrix3().getNormalMatrix(matrix))
    if (normal.dot(dir) > 0) normal.negate()
    const mark = marks.length === 48 ? marks.shift() : new T.Mesh(geometry, material)
    if (!mark.children.length) mark.add(new T.Mesh(rims[marks.length % rims.length], masonry))
    mark.scale.setScalar(0.84 + Math.random() * 0.33)
    mark.userData.cosmetic = true
    mark.position.copy(hit.point).addScaledVector(normal, 0.009)
    mark.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), normal)
    mark.rotateZ(Math.random() * Math.PI * 2)
    mark.renderOrder = 1
    marks.push(mark)
    scene.add(mark)
    age = 0
    start.copy(mark.position)
    velocities.length = 0
    for (let i = 0; i < chips.count; i++) {
      velocities.push(
        new T.Vector3(Math.random() * 4 - 2, Math.random() * 5, Math.random() * 4 - 2).addScaledVector(
          normal,
          2 + Math.random() * 3,
        ),
      )
    }
  }
  function update(dt) {
    if (age >= 1) return
    age += dt
    chips.visible = age < 1
    velocities.forEach((v, i) => {
      piece.position.copy(start).addScaledVector(v, age)
      piece.position.y -= 8 * age * age
      piece.rotation.set(i + age * 9, age * 7, i)
      piece.scale.setScalar(1.4 * (1 - age))
      piece.updateMatrix()
      chips.setMatrixAt(i, piece.matrix)
    })
    chips.instanceMatrix.needsUpdate = true
  }
  function clear() {
    age = 1
    chips.visible = false
    marks.splice(0).forEach((m) => scene.remove(m))
  }
  function dispose() {
    clear()
    rims.forEach((g) => g.dispose())
    masonry.dispose()
    geometry.dispose()
    material.map.dispose()
    material.dispose()
    chips.dispose()
  }
  return { impact, update, clear, dispose }
}
