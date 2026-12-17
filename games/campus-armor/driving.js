import { MathUtils } from '../../vendor/three.module.min.js'

export const delta = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle))

export function vehicleSpace(world, rubble, enemies, getPlayer, getAlly, wrecks) {
  return (x, z, a, self) => {
    if (enemies.some((e) => !e.inactive && e !== self && Math.hypot(e.x - x, e.z - z) < 4.4))
      return false
    if (wrecks.some(({ shell }) => Math.hypot(shell.position.x - x, shell.position.z - z) < 4.4))
      return false
    const ally = getAlly()
    if (ally?.visible && Math.hypot(ally.position.x - x, ally.position.z - z) < 4.4) return false
    if (self && Math.hypot(getPlayer().x - x, getPlayer().z - z) < 4.4) return false
    const s = Math.sin(a),
      c = Math.cos(a)
    for (const d of [-2, 0, 2])
      for (const side of [-1.4, 0, 1.4]) {
        if (!world.free(x - s * d + c * side, z - c * d - s * side)) return false
      }
    // Project each wall panel onto the vehicle's longitudinal and lateral axes.
    for (const piece of rubble) {
      if (!piece.visible) continue
      const dx = piece.parent.position.x + piece.position.x - x,
        dz = piece.parent.position.z - z
      if (
        Math.abs(dx * c - dz * s) < 1.4 + 1.1 * Math.abs(c) + 0.225 * Math.abs(s) &&
        Math.abs(dx * s + dz * c) < 2 + 1.1 * Math.abs(s) + 0.225 * Math.abs(c)
      )
        return false
    }
    return true
  }
}

export function pursue(e, target, dt, free) {
  const dx = target.x - e.x,
    dz = target.z - e.z,
    dist = Math.max(1, Math.hypot(dx, dz))
  const ux = dx / dist,
    uz = dz / dist,
    bias = dist < 18 ? -0.7 : 0.12
  let vx = dist > 32 ? ux : -uz * e.orbit + ux * bias
  let vz = dist > 32 ? uz : ux * e.orbit + uz * bias
  if (e.detour) {
    vx = e.detour.x - e.x
    vz = e.detour.z - e.z
    e.detour.time -= dt
    if (Math.hypot(vx, vz) < 1 || e.detour.time <= 0) e.detour = null
  }
  const reverse = e.reverse > 0
  e.reverse = Math.max(0, e.reverse - dt)
  const turn = reverse ? 0 : MathUtils.clamp(delta(Math.atan2(-vx, -vz) - e.yaw), -1.35 * dt, 1.35 * dt)
  const a = e.yaw + turn,
    d = (reverse ? -2 : 2.7) * dt
  const x = e.x - Math.sin(a) * d,
    z = e.z - Math.cos(a) * d
  // Leave enough space to pivot before approaching a corner.
  const move =
    free(x, z, a, e) &&
    (reverse || free(x, z, a + Math.PI / 2, e)) &&
    (reverse || !e.detour || Math.abs(delta(Math.atan2(-vx, -vz) - a)) < 0.3)
  const rotate = move || free(e.x, e.z, a, e)
  if (rotate) e.yaw = a
  if (move) {
    e.x = x
    e.z = z
    e.stuck = 0
  } else if (!reverse && !(rotate && Math.abs(turn) > 1e-6) && (e.stuck += dt) > 0.75) {
    e.stuck = 0
    e.reverse = 1.3
    e.orbit *= -1
    e.detour = null
    for (const side of [e.orbit, -e.orbit]) {
      const x = e.x + side * 7 * Math.cos(a) + 3 * Math.sin(a),
        z = e.z - side * 7 * Math.sin(a) + 3 * Math.cos(a)
      if (free(x, z, a, e)) {
        e.detour = { x, z, time: 6 }
        break
      }
    }
  }
  return { travel: move ? d : 0, turn: rotate ? turn : 0 }
}
