import * as T from '../../vendor/three.module.min.js'
import { delta } from './driving.js'
import {
  insideBay,
  gate,
  markAlly,
  station,
  depotSite,
  insideDepot,
  maintenanceDepot,
} from './station.js'

export const chapters = [
  {
    name: '守住大礼堂',
    spawn: [0, 110, 0],
    enemies: [
      [0, 55, Math.PI, 1],
      [28, 65, Math.PI, -1],
    ],
  },
  { name: '西操场救援', spawn: [-30, 74, Math.PI / 2], line: 'west' },
  { name: '护送灰狼', spawn: [-157, 8, -Math.PI / 2], line: 'escort' },
  {
    name: '南门对接',
    spawn: [-30, 74, -Math.PI / 2],
    line: 'gate-link',
    end: '17:06　演习结束，南门开放。',
  },
]
const field = [-146, 8],
  road = [
    [-74, 8],
    [-74, 74],
    [-30, 74],
  ],
  escortRoute = [...road, depotSite]
const escorts = [
  [
    [-103, 8],
    [-87, 0],
  ],
  [
    [-74, 48],
    [-60, 64],
  ],
  [
    [-19, 74],
    [0, 74],
  ],
]
const south = [
  [
    [0, 115],
    [-3, 141],
  ],
  [
    [0, 177],
    [16, 192],
  ],
  [
    [0, 232],
    [-13, 214],
  ],
]
const distance = (p, [x, z]) => Math.hypot(p.x - x, p.z - z)
const key = 'oc.seu.armor.chapter'
export function unlocked() {
  try {
    return Math.min(3, Math.max(0, Number(localStorage.getItem(key)) | 0))
  } catch {
    return 0
  }
}
export function unlock(n) {
  try {
    localStorage.setItem(key, String(Math.max(n, unlocked())))
  } catch {}
}

export function mission(scene, root, advanceTrack) {
  const bay = station(scene, root),
    depot = maintenanceDepot(scene)
  const nav = root.querySelector('.nav'),
    bar = root.querySelector('.progress i')
  const friend = document.createElement('span')
  friend.className = 'target friend'
  friend.hidden = true
  const friendLabel = document.createElement('span'),
    friendMeter = document.createElement('i'),
    friendFill = document.createElement('b')
  friendMeter.append(friendFill)
  friend.append(friendLabel, friendMeter)
  root.querySelector('.targets').append(friend)
  const times = [0, 0, 0, 0]
  let online = false,
    bypass = [],
    stage,
    ally,
    progress,
    step,
    waiting,
    armor,
    wave,
    warning,
    checkpoint,
    linked,
    announced,
    elapsed,
    started,
    headText = '',
    headProgress = null,
    headTone = 'ally'
  function setFriend(text, value = null, tone = 'ally') {
    headText = text
    headProgress = value
    headTone = tone
  }
  function init(model) {
    ally = model
    markAlly(model)
    ally.visible = false
    scene.add(ally)
    advanceTrack(ally, 0, 0)
  }
  function reset(n, retry, continuous = false) {
    if (!retry) checkpoint = 0
    online = false
    bypass = []
    stage = n
    step = checkpoint
    progress = wave = warning = elapsed = 0
    armor = 3
    linked = announced = waiting = started = false
    if (!retry) times.fill(0, n)
    bay.hide()
    if (n === 2 || n === 3) depot.show()
    else depot.hide()
    friend.hidden = true
    nav.hidden = false
    bar.parentElement.hidden = true
    setFriend('')
    ally.visible = n === 1 || n === 2 || n === 3
    const [x, z] = n === 3 ? depotSite : step ? road[step - 1] : field
    if (!continuous || n !== 2) {
      ally.position.set(x, 0, z)
      if (n === 3) ally.rotation.y = 0
      else if (step === 1) ally.rotation.y = Math.PI
      else if (step === 3) ally.rotation.y = 0
      else ally.rotation.y = -Math.PI / 2
    }
    if (step === 1) return [x - 10, z, -Math.PI / 2]
    if (step === 2) return [x, z - 10, Math.PI]
    if (step === 3) return [x, z + 10, 0]
    return chapters[n].spawn
  }
  function locate(camera) {
    friend.hidden = true
    if (!ally.visible) return
    const p = ally.position
      .clone()
      .add(new T.Vector3(0, 4, 0))
      .project(camera)
    if (p.z >= 1 || Math.abs(p.x) > 0.88 || Math.abs(p.y) > 1) return
    friend.hidden = false
    const label = '❯❯  灰狼 · ' + (headText || (stage === 1 ? '待救援' : stage === 2 ? (armor ? '友军' : '抢修') : '已归队'))
    if (friendLabel.textContent !== label) friendLabel.textContent = label
    friend.classList.toggle('busy', headProgress != null)
    friend.classList.toggle('repair', headTone === 'repair')
    friend.classList.toggle('hint', headTone === 'hint')
    if (headProgress != null)
      friendFill.style.width = Math.max(0, Math.min(1, headProgress)) * 100 + '%'
    friend.style.left = (0.5 + p.x * 0.5) * 100 + '%'
    friend.style.top = Math.max(12, 50 - p.y * 50) + '%'
  }
  function friendly(o) {
    while (o) {
      if (o === ally) return true
      o = o.parent
    }
    return false
  }
  function hurt() {
    if (stage !== 2 || !armor) return false
    if (--armor === 0) {
      progress = 0
      return true
    }
    return false
  }
  function guide(player, yaw, target, label, value) {
    const [x, z] = target,
      d = distance(player, target)
    const turn = delta(Math.atan2(player.x - x, player.z - z) - yaw)
    const arrow = Math.abs(turn) < 0.2 ? '↑' : Math.abs(turn) > 2.75 ? '↶' : turn > 0 ? '←' : '→'
    const line =
      warning > 0
        ? '❯❯ 灰狼 · 友军保护'
        : label + (d > 7 ? '　' + arrow + ' ' + Math.round(d) + ' m' : '')
    if (nav.textContent !== line) nav.textContent = line
    bar.parentElement.hidden = value == null
    if (value != null) bar.style.width = Math.min(100, value * 100) + '%'
  }
  function tick(dt, player, yaw, speed, enemies, deploy, speak) {
    times[stage] += dt
    elapsed += dt
    warning -= dt
    const p = ally.position,
      at = [p.x, p.z],
      d = distance(player, at),
      parked = Math.abs(speed) < 1 && d <= 7
    const live = enemies.filter((e) => e.hp > 0)
    const nearest = live.sort((a, b) => distance(player, [a.x, a.z]) - distance(player, [b.x, b.z]))[0]
    const point = nearest && [nearest.x, nearest.z]
    const show = (target, label, value) => guide(player, yaw, target, label, value)
    if (stage === 2) depot.update(insideDepot(ally.position))
    else if (stage === 3) depot.update(true)
    setFriend(stage === 1 ? '待救援' : stage === 2 ? (armor ? '友军' : '抢修') : stage === 3 ? '已归队' : '')
    if (!stage) {
      if (!live.length) {
        if (wave) return true
        wave++
        deploy([
          [-49, 74],
          [-74, 74],
        ])
        speak('flank')
      }
      show(point || [-49, 74], wave ? '西侧增援 · 清除敌车' : '守住大礼堂 · 击毁敌车')
      return false
    }
    if (stage === 1) {
      // The landmarks only steer the HUD. Driving another road is allowed.
      if (!wave && (distance(player, road[1]) < 24 || player.x < -68)) {
        wave = 1
        deploy([
          [-74, 28],
          [-62, 10],
        ])
        speak('turn')
      } else if (wave === 1 && !live.length && (distance(player, road[0]) < 26 || d < 60)) {
        wave = 2
        deploy([
          [-172, -19],
          [-128, -31],
        ])
        speak('rescue')
      }
      if (!wave) {
        show(
          Math.abs(player.x) < 15 && Math.abs(player.z - 74) > 12 ? [0, 74] : road[1],
          '西操场 · 沿横路向西',
        )
        return false
      }
      // Reaching and stopping beside the Wolf starts the transfer even if
      // enemy vehicles are still active elsewhere on the field.
      if (d <= 7) {
        if (parked) progress += dt
        if (parked) {
          setFriend('接收中 · ' + Math.max(0, 4 - progress).toFixed(1) + ' 秒', progress / 4, 'busy')
          show(at, '接收演习记录')
        } else {
          setFriend('停车接收记录', progress > 0 ? progress / 4 : null, 'busy')
          show(at, '停车接收演习记录')
        }
        return progress >= 4
      }
      if (point) show(point, wave === 1 ? '清除路口拦截' : '保护蓝色双箭头 · 击毁敌车')
      else if (wave === 1) show(road[0], '向北通过回廊')
      else {
        setFriend('靠近并停车接收', null, 'hint')
        show(at, '靠近蓝色双箭头灰狼')
      }
      return false
    }
    if (stage === 2) {
      if (!armor) {
        if (parked) progress += dt
        if (d > 7) setFriend('受损 · 靠近停车抢修', null, 'repair')
        else if (parked)
          setFriend('抢修中 · ' + Math.max(0, 5 - progress).toFixed(1) + ' 秒', progress / 5, 'repair')
        else setFriend('受损 · 停车抢修', progress > 0 ? progress / 5 : null, 'repair')
        show(at, d > 7 ? '靠近灰狼停车维修' : parked ? '抢修灰狼' : '停车抢修灰狼')
        if (progress >= 5) {
          armor = 3
          progress = 0
        }
        return false
      }
      const alreadyMoving = started
      if (!started) {
        if (escorts[step]) deploy(escorts[step])
        started = true
        if (step && step < 3) speak('crossing')
      }
      if (d > 25) waiting = true
      if (d < 15) waiting = false
      // A driver approaching from the avenue normally stops in front of the
      // friendly tank. Go around on the open pitch before joining the road.
      if (!step && !bypass.length && p.x < -142 && player.x > p.x && d < 8) {
        const side = player.z >= p.z ? -1 : 1
        bypass.push([p.x, p.z + side * 9], [-130, p.z + side * 9])
      }
      const waypoint = bypass[0] || escortRoute[step]
      const [x, z] = waypoint,
        angle = Math.atan2(p.x - x, p.z - z)
      const turn = T.MathUtils.clamp(delta(angle - ally.rotation.y), -dt * 1.4, dt * 1.4)
      ally.rotation.y += turn
      const blocked = (o) =>
        Math.hypot(o.x - p.x, o.z - p.z) < 5.3 &&
        (p.x - o.x) * Math.sin(angle) + (p.z - o.z) * Math.cos(angle) > 0
      const obstructed = blocked(player) || live.some(blocked)
      const left = distance(p, waypoint)
      const travel =
        waiting || obstructed || Math.abs(delta(angle - ally.rotation.y)) > 0.05
          ? 0
          : Math.min(3.6 * dt, left)
      p.x -= Math.sin(angle) * travel
      p.z -= Math.cos(angle) * travel
      advanceTrack(ally, travel - turn * 1.43, travel + turn * 1.43)
      if (left < 0.15 && bypass.length) bypass.shift()
      else if (left < 0.15 && !live.length && d <= 14 && alreadyMoving) {
        if (++step === 4) return true
        checkpoint = step
        started = false
      }
      if (waiting) setFriend(step === 3 ? '在维修站附近等你' : '等你靠近', null, 'hint')
      else if (obstructed) setFriend('让出车道', null, 'hint')
      else if (step === 3) setFriend('进入维修站', null, 'hint')
      if (point && d < 22) show(point, '清障 · 灰狼 ' + '◆'.repeat(armor), step / 4)
      else if (step === 3 && !live.length)
        show(depotSite, waiting ? '灰狼等你靠近' : '跟随灰狼进入维修站', step / 4)
      else
        show(
          at,
          waiting ? '灰狼等你靠近' : obstructed ? '让出车道' : '跟随灰狼 ' + '◆'.repeat(armor),
          step / 4,
        )
      return false
    }
    if (wave < 3 || !announced) {
      if (!live.length) {
        if (wave === 3) {
          announced = true
          speak('approach')
        } else if (wave === 0 || player.z >= [0, 110, 172][wave]) {
          deploy(south[wave++])
          if (wave === 2) speak('avenue')
        }
      }
      if (!announced) {
        const junction = player.x < -8 && player.z < 90
        show(
          junction ? [0, 74] : point || gate,
          junction ? '向东进入梧桐道' : point ? '清除南门封锁车' : '沿梧桐道向南',
        )
        return false
      }
    }
    const here = insideBay(player),
      connected = here && Math.abs(speed) < 0.45
    if (connected && progress === 0) speak('docked')
    if (!here && linked && progress > 0) speak('lost')
    if (connected) progress += dt
    linked = here
    online = connected
    if (wave === 3 && progress >= 3) {
      deploy([[0, 213]])
      wave++
    }
    if (wave === 4 && progress >= 10) {
      deploy([[5, 226]], 1)
      wave++
      speak('incoming')
    }
    if (wave === 5 && progress >= 17) {
      wave++
      speak('count')
    }
    bay.update(player, progress, elapsed, connected)
    show(gate, here ? '南门数据站 · 可转炮塔' : '黄色对接区 · 停车 20 秒')
    return progress >= 20
  }
  function summary() {
    const t = Math.round(times.reduce((a, b) => a + b, 0))
    return Math.floor(t / 60) + ' 分 ' + (t % 60) + ' 秒'
  }
  return {
    init,
    reset,
    tick,
    summary,
    locate,
    hurt,
    friendly,
    alert() {
      warning = 1.6
    },
    hide() {
      bay.hide()
      friend.hidden = true
    },
    get online() {
      return online
    },
    get braking() {
      return stage === 3 && announced
    },
    get ally() {
      return ally
    },
    get repair() {
      return stage === 2 && !armor
    },
    get checkpoint() {
      return checkpoint
    },
  }
}
