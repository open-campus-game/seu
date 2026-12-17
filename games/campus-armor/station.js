import * as T from '../../vendor/three.module.min.js'

export const gate = [0, 263]
export const insideBay = (p) => Math.abs(p.x) <= 5.5 && Math.abs(p.z - gate[1]) <= 8
export const depotSite = [-30, 56]
export const insideDepot = (p) =>
  Math.abs(p.x - depotSite[0]) <= 5.5 && Math.abs(p.z - depotSite[1]) <= 4.5

function lettering(text, small) {
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 256
  const c = canvas.getContext('2d')
  c.fillStyle = '#101e25'
  c.fillRect(0, 0, 768, 256)
  c.lineWidth = 10
  c.strokeStyle = c.fillStyle = '#fff'
  c.strokeRect(6, 6, 756, 244)
  c.textAlign = 'center'
  c.font = 'bold 94px system-ui'
  c.fillText(text, 384, 119)
  c.font = 'bold 56px system-ui'
  c.fillText(small, 384, 207)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}

export function station(scene, root) {
  const bay = new T.Group()
  bay.position.set(0, 0, gate[1])
  bay.userData.cosmetic = true
  bay.visible = false
  scene.add(bay)
  const light = new T.MeshBasicMaterial({ color: 0xffc244, toneMapped: false })
  const dark = new T.MeshStandardMaterial({ color: 0x203541 })
  const box = new T.BoxGeometry()
  function part(x, y, z, w, h, d, material) {
    const m = new T.Mesh(box, material)
    m.scale.set(w, h, d)
    m.position.set(x, y, z)
    bay.add(m)
    return m
  }
  const sign = new T.MeshBasicMaterial({
    map: lettering('南门数据站', '停车上传  /  20 秒'),
    toneMapped: false,
  })
  const panel = new T.Mesh(new T.PlaneGeometry(6, 2), sign)
  panel.position.set(0, 3.9, 8.4)
  panel.rotation.y = Math.PI
  bay.add(panel)
  for (const side of [-1, 1]) {
    part(side * 5.5, 0.16, 0, 0.23, 0.03, 16, light)
    part(0, 0.16, side * 8, 11, 0.03, 0.18, light)
    part(side * 3, 2, 8.5, 0.18, 4, 0.18, dark)
    for (const z of [-8, 0, 8]) {
      part(side * 5.7, 0.72, z, 0.45, 1.44, 0.45, dark)
      part(side * 5.7, 1.52, z, 0.48, 0.28, 0.48, light)
    }
    for (let i = 0; i < 9; i++)
      part(side * 5, 0.18, -7 + i * 1.73, 0.92, 0.03, 0.32, light).rotation.y = side * 0.66
    for (const z of [-5, -3, 3, 5])
      part(side * 0.74, 0.18, z, 1.9, 0.03, 0.25, light).rotation.y = side * 0.55
  }
  const scan = part(0, 0.2, 0, 10.8, 0.04, 0.16, light)
  const hud = document.createElement('div')
  hud.className = 'dock'
  hud.hidden = true
  root.append(hud)
  const text = document.createElement('b'),
    meter = document.createElement('i')
  hud.append(text, meter)
  function hide() {
    bay.visible = false
    hud.hidden = true
  }
  function update(p, time, t, connected) {
    bay.visible = true
    light.color.setHex(connected ? 0x3effbe : 0xffbf36)
    sign.color.copy(light.color)
    scan.visible = connected
    scan.position.z = 7.8 * Math.sin(t * 2)
    const here = insideBay(p)
    hud.hidden = !here && time === 0
    hud.classList.toggle('online', connected)
    text.textContent = connected
      ? '已对接 · 保持停车　' + Math.ceil(20 - time) + ' 秒'
      : here
        ? '松开油门 · 停车上传'
        : '上传暂停 · 返回黄色区域'
    meter.style.width = Math.min(100, time * 5) + '%'
  }
  return { hide, update }
}

export function maintenanceDepot(scene) {
  const site = new T.Group()
  site.position.set(depotSite[0], 0, depotSite[1])
  site.userData.cosmetic = true
  site.visible = false
  scene.add(site)
  const light = new T.MeshBasicMaterial({ color: 0x4ebcff, toneMapped: false })
  const dark = new T.MeshStandardMaterial({ color: 0x203541 })
  const box = new T.BoxGeometry()
  function part(x, y, z, w, h, d, material) {
    const m = new T.Mesh(box, material)
    m.scale.set(w, h, d)
    m.position.set(x, y, z)
    site.add(m)
    return m
  }
  const sign = new T.MeshBasicMaterial({
    map: lettering('维修站', '灰狼停靠区'),
    toneMapped: false,
  })
  const panel = new T.Mesh(new T.PlaneGeometry(5.2, 1.7), sign)
  panel.position.set(0, 3.15, -4.9)
  site.add(panel)
  for (const side of [-1, 1]) {
    part(side * 5.5, 0.09, 0, 0.2, 0.03, 9, light)
    part(0, 0.09, side * 4.5, 11, 0.03, 0.2, light)
    part(side * 2.6, 2, -4.9, 0.18, 4, 0.18, dark)
    part(side * 2.6, 4.08, -4.9, 0.3, 0.22, 0.3, light)
    for (const z of [-4.5, 4.5]) {
      part(side * 5.5, 0.5, z, 0.32, 0.9, 0.32, dark)
      part(side * 5.5, 1, z, 0.38, 0.2, 0.38, light)
    }
    for (const z of [2.8, 1.2]) {
      part(side * 0.75, 0.1, z, 0.2, 0.03, 1.05, light).rotation.y = side * 0.62
      part(side * 1.48, 0.1, z, 0.2, 0.03, 1.05, light).rotation.y = -side * 0.62
    }
  }
  function show() {
    site.visible = true
  }
  function hide() {
    site.visible = false
  }
  function update(occupied) {
    site.visible = true
    light.color.setHex(occupied ? 0x65ffd0 : 0x4ebcff)
    sign.color.copy(light.color)
  }
  return { show, hide, update }
}

// Paint the recognition stripes on the turret's existing triangles.
export function markAlly(model) {
  const materials = new Map()
  model.getObjectByName('turret').traverse((o) => {
    if (!o.isMesh) return
    const base = o.material
    if (!materials.has(base)) {
      const m = base.clone()
      m.onBeforeCompile = (shader) => {
        base.onBeforeCompile(shader)
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <roughnessmap_fragment>',
          `
       float stripe=armorCoord.z-.56*abs(armorCoord.x);
       if(abs(armorCoord.x)<1.6 && abs(armorCoord.z)<1.55 && min(abs(stripe+.82),abs(stripe+.29))<.15){
         diffuseColor.rgb=vec3(.014,.39,.89);
         totalEmissiveRadiance+=vec3(.01,.085,.23);
       }
       #include <roughnessmap_fragment>`,
        )
      }
      m.customProgramCacheKey = () => base.customProgramCacheKey() + '-ally'
      materials.set(base, m)
    }
    o.material = materials.get(base)
  })
}
