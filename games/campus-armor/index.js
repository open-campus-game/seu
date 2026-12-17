import { insideBay } from './station.js'
import { score } from './score.js'
import { chapters, mission, unlock, unlocked } from './campaign.js'
import { comms } from './comms.js'
import { takeAudio, onWeChatAudioReady } from '../../utils/game-audio.js'
import { buildingDamage } from './damage.js'
import { battlefield } from './combat.js'
import { vehicleSpace, pursue, delta } from './driving.js'
import * as T from '../../vendor/three.module.min.js'
import { GLTFLoader } from '../../vendor/GLTFLoader.js'
import { vehicleModels } from './vehicle.js'
import { soundscape } from './sound.js'
import { marchEffects } from './effects.js'
import { takeIntroAudio } from './intro-audio.js'
import { level } from '../../utils/quality.js'
import { buildCampusWorld } from '../../campus-common/world.js'

const template = `<div class="armor"><canvas></canvas><div class="top"><div class="objective"><span>四牌楼：失控的装甲</span><small class="status">正在准备车辆…</small></div><div class="actions"><button class="sound-unlock" hidden>开启声音</button><button class="music-toggle" aria-pressed="true">音乐：开</button><button class="resume-chapter" hidden></button><button class="pause" hidden>暂停</button><button class="exit">返回首页</button></div></div><div class="cross" hidden><span></span></div><div class="targets" aria-hidden="true"></div><div class="subtitle" hidden></div><div class="info" hidden>装甲 <b class="hp">100</b>　 /　 炮弹 <b class="reload">就绪</b><br><small>WASD 驾驶 · Q/E 或拖动瞄准 · 空格开火</small></div><div class="mobile" hidden><div class="stick" aria-label="驾驶摇杆"><i></i></div><div class="aim"><button data-key="KeyQ">炮塔 ←</button><button data-key="Space">开火</button><button data-key="KeyE">炮塔 →</button></div></div><div class="guide"><div class="nav" hidden></div><div class="progress" hidden><i></i></div></div><div class="transmission" hidden></div><div class="overlay" hidden><div class="panel"><h1>四牌楼：失控的装甲</h1><p class="message">正在准备车辆…</p><button class="primary start" hidden disabled>继续</button><button class="back">返回首页</button><div class="chapters" hidden></div></div></div></div>`
const BASE = './games/campus-armor/'
const SPAWN = { x: 0, z: 110, yaw: 0 }
const STORY_ENDS = [2.2, 4.4, 6.4],
  MUSIC_START = 6.4,
  TITLE_START = 7.8,
  INTRO_END = 9.3
const CAPTIONS = [
  { at: 0.35, until: 1.35, text: '紧急呼叫' },
  { at: 1.35, until: 4.85, text: '校园 AI 突然失控，无人控制坦克闯入校园' },
  { at: 4.85, until: 7.65, text: '请人类驾驶员协助，守住大礼堂' },
]
export function mount({ container, navigate }) {
  container.innerHTML = template
  const q = (s) => container.querySelector(s),
    root = q('.armor'),
    canvas = q('canvas'),
    overlay = q('.overlay'),
    message = q('.message'),
    start = q('.start')
  const style = document.createElement('link')
  style.rel = 'stylesheet'
  style.href = BASE + 'styles.css'
  document.head.append(style)
  const renderer = new T.WebGLRenderer({ canvas, antialias: !matchMedia('(pointer:coarse)').matches })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.4))
  renderer.outputColorSpace = T.SRGBColorSpace
  renderer.toneMapping = T.ACESFilmicToneMapping
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(44, 1, 0.2, 1200)
  const world = buildCampusWorld({
    scene,
    camera,
    renderer,
    canvas,
    preset: level(undefined, matchMedia('(pointer:coarse)').matches ? 'low' : 'medium'),
    battle: false,
    onDirty: () => {
      renderer.shadowMap.needsUpdate = true
    },
  })
  renderer.shadowMap.autoUpdate = false
  world.ambient.intensity = 1.87
  world.ambient.color.setHex(0xdceaff)
  world.ambient.groundColor.setHex(0x988271)
  world.sun.color.setHex(0xffda9a)
  world.sun.intensity = 3.0
  world.sun.target.position.set(SPAWN.x, 0, SPAWN.z)
  world.sun.position.set(SPAWN.x - 79, 61, SPAWN.z - 51)
  scene.fog.color.setHex(0x9cabad)
  scene.fog.density = 0.0037
  const controller = new AbortController(),
    signal = controller.signal,
    keys = new Set(),
    clock = new T.Clock(),
    v = new T.Vector3()
  const preparedIntro = takeIntroAudio()
  const openingTrack = preparedIntro?.track || new Audio(BASE + 'assets/audio/briefing.mp3')
  openingTrack.preload = 'auto'
  const warm = takeAudio('campus-armor')
  let music = preparedIntro?.music || null,
    musicFade = 0,
    playbackAttempt = 0,
    soundUnlocked = false,
    musicEnabled = true,
    introMusicQueued = false,
    radio = null,
    alive = true,
    frame = 0,
    state = 'loading',
    intro = 0,
    yaw = SPAWN.yaw,
    turret = 0,
    speed = 0,
    kick = 0,
    fxClock = 0,
    viewDrag = null,
    hp = 100,
    cooldown = 0,
    kills = 0,
    autoBrake = false,
    player,
    enemyModels = [],
    audio = null,
    mix = null,
    stopWeChatAudio = null
  const ENEMY_START = chapters[0].enemies
  let stage = 0,
    highest = unlocked()
  let outro = 0
  const musicLayers = score()
  const voice = comms(q('.transmission'), openingTrack)
  const enemies = ENEMY_START.map(([x, z, yaw, orbit], i) => ({
    x,
    z,
    hp: 2,
    cool: 8 + i * 2,
    yaw,
    orbit,
    stuck: 0,
    reverse: 0,
    detour: null,
  }))
  const warFX = marchEffects(scene, matchMedia('(pointer:coarse)').matches),
    introVehicles = []
  const effects = [],
    analog = { x: 0, y: 0 }
  const {
    finishVehicle,
    burnVehicle,
    simpleModel,
    cloneTracked,
    advanceTrack,
    dispose: disposeVehicles,
  } = vehicleModels()
  const missionState = mission(scene, root, advanceTrack)
  const damage = buildingDamage(scene),
    vehicles = []
  const trace = battlefield(scene, world.sky, vehicles)
  const markers = enemies.map(() => {
    const marker = document.createElement('span')
    marker.className = 'target'
    marker.hidden = true
    q('.targets').append(marker)
    return marker
  })
  let cachedHit,
    nextAim = 0
  const barrier = new T.Group()
  barrier.position.set(22, 0, 95)
  scene.add(barrier)
  const rubble = []
  for (let i = 0; i < 3; i++) {
    const piece = new T.Mesh(
      new T.BoxGeometry(2.2, 2.2, 0.45),
      new T.MeshStandardMaterial({ color: 0x897d68, roughness: 1 }),
    )
    piece.position.set((i - 1) * 2.2, 1.1, 0)
    piece.userData.breakable = true
    barrier.add(piece)
    piece.visible = true
    rubble.push(piece)
  }
  let markerFloor = 0
  function resize() {
    const w = root.clientWidth,
      h = root.clientHeight
    if (!w || !h) return
    markerFloor = (100 * (q('.top').getBoundingClientRect().bottom + 20)) / h
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  addEventListener('resize', resize, { signal })
  style.addEventListener('load', resize, { signal })
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(root)
  resize()
  function center() {
    viewDrag = null
    keys.clear()
    analog.x = analog.y = 0
    q('.stick i').style.transform = ''
  }
  addEventListener('blur', center, { signal })
  q('.exit').onclick = q('.back').onclick = () => navigate('#/')
  function key(e, down) {
    if (e.repeat) return
    if (
      down &&
      state !== 'pause' &&
      state !== 'end' &&
      (!soundUnlocked || !audio || audio.state !== 'running')
    ) {
      soundReady()
      if (state === 'intro') playBriefing()
      else if (state === 'play') playMusic(0.3)
    }
    if (
      [
        'KeyW',
        'KeyA',
        'KeyS',
        'KeyD',
        'KeyQ',
        'KeyE',
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'Space',
      ].includes(e.code)
    ) {
      e.preventDefault()
      down ? keys.add(e.code) : keys.delete(e.code)
      if (down && e.code === 'Space' && state === 'play') fire()
    }
    if (down && e.code === 'Escape') {
      if (state === 'outro') showEnd(true)
      if (state === 'intro') begin()
      else if (state === 'play') pause()
    }
  }
  addEventListener('keydown', (e) => key(e, true), { signal })
  addEventListener('keyup', (e) => key(e, false), { signal })
  root.querySelectorAll('[data-key]').forEach((b) => {
    const code = b.dataset.key
    b.addEventListener(
      'pointerdown',
      (e) => {
        e.preventDefault()
        b.setPointerCapture(e.pointerId)
        keys.add(code)
        soundReady()
        if (code === 'Space' && state === 'play') fire()
      },
      { signal },
    )
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
      b.addEventListener(type, () => keys.delete(code), { signal })
  })
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (state !== 'play' || e.button !== 0) return
      viewDrag = { id: e.pointerId, x: e.clientX }
      canvas.setPointerCapture(e.pointerId)
    },
    { signal },
  )
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (viewDrag?.id !== e.pointerId) return
      turret -= (e.clientX - viewDrag.x) * 0.005
      viewDrag.x = e.clientX
    },
    { signal },
  )
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    canvas.addEventListener(
      type,
      (e) => {
        if (viewDrag?.id === e.pointerId) viewDrag = null
      },
      { signal },
    )
  const stick = q('.stick')
  function steer(e) {
    const r = stick.getBoundingClientRect(),
      radius = r.width * 0.34,
      x = e.clientX - r.left - r.width / 2,
      y = e.clientY - r.top - r.height / 2,
      d = Math.hypot(x, y),
      scale = Math.min(1, radius / Math.max(1, d))
    analog.x = (x * scale) / radius
    analog.y = (-y * scale) / radius
    stick.firstElementChild.style.transform = `translate(${x * scale}px,${y * scale}px)`
  }
  stick.addEventListener(
    'pointerdown',
    (e) => {
      stick.setPointerCapture(e.pointerId)
      steer(e)
      soundReady()
    },
    { signal },
  )
  stick.addEventListener(
    'pointermove',
    (e) => {
      if (stick.hasPointerCapture(e.pointerId)) steer(e)
    },
    { signal },
  )
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    stick.addEventListener(
      type,
      () => {
        analog.x = analog.y = 0
        stick.firstElementChild.style.transform = ''
      },
      { signal },
    )
  function retrySound() {
    voice.retry()
    if (!['loading', 'intro', 'play'].includes(state)) return
    if (!audio || audio.state !== 'running' || !q('.sound-unlock').hidden) soundReady()
    if (state === 'intro' && radio?.paused && !radio.ended) playBriefing()
    if (state === 'play' && musicEnabled && music?.paused) playMusic(0.3)
  }
  root.addEventListener('click', retrySound, { signal })
  root.addEventListener('mousedown', retrySound, { signal })
  root.addEventListener('touchstart', retrySound, { signal, passive: true })
  root.addEventListener('touchend', retrySound, { signal, passive: true })
  root.addEventListener('pointerdown', retrySound, { signal })
  function soundReady() {
    soundUnlocked = true
    q('.sound-unlock').hidden = true
    if (!audio) {
      try {
        audio = warm.ctx || new AudioContext()
        mix = soundscape(audio)
        musicLayers.init(audio)
      } catch {}
    }
    audio?.resume().catch(() => {})
    if (state === 'play' && musicEnabled && music?.paused) playMusic(0.3)
  }
  try {
    musicEnabled = localStorage.getItem('oc.seu.armor.music') !== 'off'
  } catch {}
  function refreshMusicButton() {
    const button = q('.music-toggle')
    button.textContent = '音乐：' + (musicEnabled ? '开' : '关')
    button.setAttribute('aria-pressed', String(musicEnabled))
  }
  function playBriefing() {
    if (!alive || document.hidden || state !== 'intro' || intro >= TITLE_START) return
    if (!radio) {
      radio = openingTrack
      radio.volume = 0.8
      radio.preload = 'auto'
    }
    if (!radio.paused || radio.ended) return
    radio
      .play()
      .then(() => {
        if (!alive || state !== 'intro') {
          radio.pause()
          return
        }
        soundUnlocked = true
        q('.sound-unlock').hidden = true
      })
      .catch(() => {
        if (alive && state === 'intro') q('.sound-unlock').hidden = false
      })
  }
  function playMusic(volume) {
    if (!musicEnabled || !alive || document.hidden) return
    if (!music) {
      music = new Audio(BASE + 'assets/audio/battle.mp3')
      music.loop = true
      music.preload = 'auto'
    }
    const track = music
    if (!track.paused) return
    cancelAnimationFrame(musicFade)
    musicFade = 0
    const attempt = ++playbackAttempt
    track.volume = 0
    track
      .play()
      .then(() => {
        if (!alive || (state !== 'play' && state !== 'intro') || !musicEnabled) {
          track.pause()
          return
        }
        if (attempt !== playbackAttempt) return
        soundUnlocked = true
        q('.sound-unlock').hidden = true
        const start = performance.now(),
          duration = 1400
        const step = (now) => {
          if (attempt !== playbackAttempt || !music || music.paused) {
            musicFade = 0
            return
          }
          const k = Math.max(0, Math.min(1, (now - start) / duration)),
            eased = 1 - (1 - k) * (1 - k)
          music.volume = volume * eased
          if (k < 1) musicFade = requestAnimationFrame(step)
          else musicFade = 0
        }
        musicFade = requestAnimationFrame(step)
      })
      .catch(() => {
        if (
          alive &&
          (state === 'play' || state === 'intro') &&
          musicEnabled &&
          attempt === playbackAttempt
        )
          q('.sound-unlock').hidden = false
      })
  }

  function stopMusic(rewind = false) {
    musicLayers.stop()
    playbackAttempt++
    cancelAnimationFrame(musicFade)
    musicFade = 0
    if (music) {
      music.pause()
      if (rewind) music.currentTime = 0
    }
  }
  q('.sound-unlock').onclick = () => {
    soundReady()
    if (state === 'intro') {
      playBriefing()
      if (intro >= MUSIC_START) playMusic(0.3)
    } else if (state === 'play') playMusic(0.3)
  }
  function waitForWeChatAudio() {
    stopWeChatAudio?.()
    stopWeChatAudio = onWeChatAudioReady(() => {
      if (!alive) return
      if (state === 'loading') {
        soundReady()
        if (openingTrack.paused && !openingTrack.ended)
          openingTrack
            .play()
            .then(() => {
              if (!alive) return
              openingTrack.pause()
              openingTrack.currentTime = 0
              soundUnlocked = true
              q('.sound-unlock').hidden = true
              if (state === 'intro') playBriefing()
              else if (state === 'play') playMusic(0.3)
            })
            .catch(() => {})
        return
      }
      if (state === 'intro') {
        soundReady()
        playBriefing()
        if (intro >= MUSIC_START) playMusic(0.3)
      } else if (state === 'play') {
        soundReady()
        playMusic(0.3)
        voice.retry()
      }
    })
  }
  waitForWeChatAudio()
  q('.music-toggle').onclick = () => {
    musicEnabled = !musicEnabled
    try {
      localStorage.setItem('oc.seu.armor.music', musicEnabled ? 'on' : 'off')
    } catch {}
    refreshMusicButton()
    if (!musicEnabled) stopMusic()
    else if (state === 'play' || (state === 'intro' && intro >= MUSIC_START)) playMusic(0.3)
  }
  refreshMusicButton()
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) {
        if (state === 'play') pause()
        if (state === 'end' || state === 'outro') voice.pause()
        stopMusic()
        if (state === 'intro') radio?.pause()
      } else if (state === 'end' || state === 'outro') voice.resume()
      else if (state === 'intro') {
        if (radio && !radio.ended) playBriefing()
        if (intro >= MUSIC_START) playMusic(0.3)
      } else if (state === 'play') playMusic(0.3)
    },
    { signal },
  )
  function blast() {
    mix?.blast('shot', 0, 0)
  }
  function status(s) {
    q('.status').textContent = s
    q('.objective').dataset.progress = ['礼堂', '救援', '护送', '南门'][stage] + ' ' + kills
  }
  function refreshObjective() {
    status('0' + (stage + 1) + '　' + chapters[stage].name + ' · 击毁 ' + kills)
  }
  q('.pause').onclick = pause
  root.addEventListener('contextmenu', (e) => e.preventDefault(), { signal })
  function playUI() {
    q('.pause').hidden = false
    overlay.hidden = true
    q('.cross').hidden = false
    q('.info').hidden = false
    q('.mobile').hidden = false
    q('.subtitle').hidden = true
  }
  function chaseCameraPosition() {
    const d = new T.Vector3(-Math.sin(yaw + turret), 0, -Math.cos(yaw + turret))
    return player.position
      .clone()
      .addScaledVector(d, -11)
      .add(new T.Vector3(0, 2.4 + 11 * 0.32, 0))
  }
  function resetChaseCamera() {
    if (!player) return
    camera.position.copy(chaseCameraPosition())
    camera.lookAt(player.position.x, 2, player.position.z)
  }
  function begin() {
    q('.resume-chapter').hidden = true
    if (state === 'intro') radio?.pause()
    root.classList.remove('cinematic')
    introVehicles.splice(0).forEach((v) => {
      scene.remove(v)
      v.traverse((o) => {
        if (o.isInstancedMesh) o.dispose()
      })
    })
    if (soundUnlocked || navigator.userActivation?.isActive) soundReady()
    if (!soundUnlocked) q('.sound-unlock').hidden = false
    state = 'play'
    playMusic(0.3)
    q('.exit').textContent = '返回首页'
    q('.exit').onclick = () => navigate('#/')
    keys.clear()
    resetChaseCamera()
    playUI()
    refreshObjective()
    voice.resume()
    resize()
  }
  function pause() {
    if (state !== 'play') return
    center()
    q('.pause').hidden = true
    q('.panel h1').textContent = '行动暂停'
    start.hidden = false
    stopMusic()
    mix?.idle()
    audio?.suspend().catch(() => {})
    voice.pause()
    chapterButtons()

    state = 'pause'
    keys.clear()
    overlay.hidden = false
    message.textContent = '第 ' + (stage + 1) + ' 关　' + chapters[stage].name
    start.textContent = '继续行动'
    start.onclick = begin
  }
  function startIntro() {
    introVehicles.forEach((v) => (v.visible = true))
    state = 'intro'
    waitForWeChatAudio()
    intro = 0
    introMusicQueued = false
    overlay.hidden = true
    q('.subtitle').hidden = false
    root.classList.add('cinematic')
    status('开场运镜 · 按 Esc 跳过')
    q('.sound-unlock').hidden = true
    if (preparedIntro)
      preparedIntro.ready.then(() => {
        if (alive && state === 'intro') playBriefing()
      })
    else playBriefing()
    q('.exit').textContent = '跳过运镜'
    q('.exit').onclick = begin
    if (highest) {
      const resume = q('.resume-chapter')
      resume.hidden = false
      resume.textContent = '续玩第 ' + (highest + 1) + ' 关'
      resume.onclick = () => reset(highest, false)
    }
  }

  function chapterButtons() {
    const box = q('.chapters')
    box.replaceChildren()
    box.hidden = highest === 0
    chapters.slice(0, highest + 1).forEach(({ name }, n) => {
      const b = document.createElement('button')
      b.textContent = n + 1 + ' · ' + name
      b.onclick = () => reset(n, false)
      box.append(b)
    })
  }
  function finishCampaign() {
    state = 'outro'
    outro = 0
    center()
    stopMusic(true)
    mix?.idle()
    for (const sel of ['.cross', '.info', '.mobile', '.nav', '.progress', '.pause']) q(sel).hidden = true
    markers.forEach((m) => (m.hidden = true))
    root.classList.add('cinematic')
    q('.exit').textContent = '跳过运镜'
    q('.exit').onclick = () => showEnd(true)
    missionState.hide()
    mix?.resolve()
    voice.play('clear', 'home')
  }
  function showEnd(won) {
    root.classList.remove('cinematic')
    q('.exit').textContent = '返回首页'
    q('.exit').onclick = () => navigate('#/')

    q('.pause').hidden = true
    stopMusic(true)
    mix?.idle()
    center()
    voice.stop()
    state = 'end'
    missionState.hide()
    for (const sel of ['.cross', '.mobile', '.info', '.nav', '.progress']) q(sel).hidden = true
    markers.forEach((m) => (m.hidden = true))
    overlay.hidden = false
    if (won) {
      highest = Math.max(highest, Math.min(3, stage + 1))
      unlock(highest)
    }
    q('.panel h1').textContent = won ? (stage === 3 ? '最后一班岗' : '任务完成') : '行动中止'
    message.textContent = won
      ? chapters[stage].end + (stage === 3 ? '　作战用时 ' + missionState.summary() : '')
      : stage === 2 && missionState.checkpoint
        ? '灰狼已抵达等候点，可以从那里继续。'
        : '车辆受损，可以重新开始本关。'
    start.hidden = false
    start.textContent = '重新行动'
    start.onclick = () => reset(stage, true)
    chapterButtons()
  }
  // A slot can be reused immediately without leaving fire suspended in mid-air.
  const wrecks = []
  function keepWreck(m, until) {
    const shell = m.clone(true)
    shell.userData.wreck = true
    scene.add(shell)
    vehicles.push(shell)
    wrecks.push({ shell, until })
  }
  function clearWrecks(all = false) {
    for (let i = wrecks.length - 1; i >= 0; i--) {
      const { shell, until } = wrecks[i]
      if (!all && fxClock < until) continue
      scene.remove(shell)
      vehicles.splice(vehicles.indexOf(shell), 1)
      shell.traverse((o) => {
        if (o.isInstancedMesh) o.dispose()
      })
      wrecks.splice(i, 1)
    }
  }
  function park(i) {
    const e = enemies[i],
      m = enemyModels[i]
    e.hp = 0
    e.inactive = true
    m.visible = false
    markers[i].hidden = true
  }
  function deploy(positions, slot = 0) {
    positions.forEach(([x, z, angle, orbit], j) => {
      const i = slot + j,
        m = enemyModels[i],
        e = enemies[i]
      if (!e.inactive && !e.hp && e.clearAt > fxClock) keepWreck(m, e.clearAt)
      park(i)
      // Leave a safe approach if a player came by a different street.
      const valid = (a, b) =>
        Math.hypot(player.position.x - a, player.position.z - b) > 14 && freeVehicle(a, b, 0, e)
      if (!valid(x, z)) {
        search: for (let r = 4; r <= 80; r += 4)
          for (let k = 0; k < 16; k++) {
            const px = x + r * Math.sin((k * Math.PI) / 8),
              pz = z + r * Math.cos((k * Math.PI) / 8)
            if (valid(px, pz)) {
              x = px
              z = pz
              break search
            }
          }
      }
      const a = angle ?? Math.atan2(x - player.position.x, z - player.position.z)
      Object.assign(e, {
        x,
        z,
        yaw: a,
        orbit: orbit ?? (i ? -1 : 1),
        stuck: 0,
        reverse: 0,
        detour: null,
        hp: 2,
        inactive: false,
        cool: stage === 3 ? 3 + i : 6 + i * 2,
      })
      m.visible = true
      m.position.set(x, 0, z)
      m.rotation.set(0, a, 0)
      m.getObjectByName('turret').rotation.set(0, 0, 0)
      m.traverse((o) => {
        if (o.isMesh && o.userData.original) o.material = o.userData.original
      })
      nextAim = 0
    })
  }
  function continueMission() {
    stage++
    highest = Math.max(highest, stage)
    unlock(highest)
    missionState.reset(stage, false, true)
    // No camera, movement, music or loading reset at a live handover.
    hp = Math.max(75, hp)
    q('.hp').textContent = hp
    refreshObjective()
    if (stage === 1) voice.play('repeat', 'west')
    else voice.play(chapters[stage].line)
  }
  function reset(n, retry) {
    center()
    stage = n
    clearWrecks(true)
    voice.stop()
    const [sx, sz, angle] = missionState.reset(n, retry)
    rubble.forEach((piece) => (piece.visible = true))
    hp = 100
    kills = 0
    autoBrake = false
    kick = 0
    cooldown = 0
    yaw = angle
    turret = 0
    speed = 0
    player.position.set(sx, 0, sz)
    player.rotation.set(0, yaw, 0)
    player.getObjectByName('turret').rotation.y = 0
    enemies.forEach((_, i) => park(i))
    if (!n) deploy(ENEMY_START)
    effects.splice(0).forEach((x) => {
      scene.remove(x.obj)
      x.obj.geometry.dispose()
      x.obj.material.dispose()
    })
    damage.clear()
    nextAim = 0
    warFX.clear()
    q('.hp').textContent = hp
    begin()
    voice.play(chapters[stage].line)
  }
  const freeVehicle = vehicleSpace(
    world,
    rubble,
    enemies,
    () => player.position,
    () => missionState.ally,
    wrecks,
  )
  function smoke(p, color = 0xe2b47d) {
    const mat = new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.8 })
    const obj = new T.Mesh(new T.SphereGeometry(0.45, 8, 6), mat)
    obj.position.copy(p)
    scene.add(obj)
    effects.push({ obj, life: 0.7, type: 'flash' })
  }
  function targetIndex(hit) {
    for (let o = hit?.object; o; o = o.parent) {
      const i = enemyModels.indexOf(o)
      if (i >= 0) return i
    }
    return -1
  }
  function muzzle(dir) {
    return player.position
      .clone()
      .add(new T.Vector3(0, 2.1, 0))
      .addScaledVector(dir, 1.5)
  }
  function fire() {
    if (cooldown > 0 || state !== 'play') return
    const dir = new T.Vector3(-Math.sin(yaw + turret), 0, -Math.cos(yaw + turret))
    const origin = muzzle(dir)
    const hit = trace(origin, dir, 130, player)
    if (missionState.friendly(hit?.object)) {
      missionState.alert()
      return
    }
    cooldown = 2
    kick = 1
    blast()
    warFX.emit(origin.x, origin.y, -origin.z, yaw + turret, fxClock, false)
    nextAim = 0
    if (!hit) return
    const shotGeo = new T.CylinderGeometry(0.045, 0.045, origin.distanceTo(hit.point), 6),
      shotMat = new T.MeshBasicMaterial({ color: 0xffcf78, transparent: true })
    const tracer = new T.Mesh(shotGeo, shotMat)
    tracer.position.copy(origin).add(hit.point).multiplyScalar(0.5)
    tracer.quaternion.setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      hit.point.clone().sub(origin).normalize(),
    )
    scene.add(tracer)
    effects.push({ obj: tracer, life: 0.14, type: 'tracer' })
    const ix = targetIndex(hit)
    if (ix >= 0 && enemies[ix].hp > 0) {
      const e = enemies[ix]
      e.hp--
      q('.cross').animate(
        [
          { transform: 'translate(-50%,-50%) scale(.62)', background: '#ff9e4999' },
          { transform: 'translate(-50%,-50%) scale(1)', background: 'transparent' },
        ],
        280,
      )
      if (e.hp) warFX.emit(hit.point.x, hit.point.y, -hit.point.z, yaw + turret, fxClock)
      // Anchor sustained fire inside the wreck, regardless of which face was struck.
      else warFX.emit(e.x, 1.35, -e.z, e.yaw, fxClock, true)
      mix?.blast(e.hp ? 'impact' : 'burst', player.position.distanceTo(hit.point), 0)
      if (!e.hp) {
        kills++
        e.clearAt = fxClock + 9
        burnVehicle(enemyModels[ix])
        if (stage > 0) {
          hp = Math.min(100, hp + 8)
          q('.hp').textContent = hp
        }
        refreshObjective()
      }
    } else if (hit.object.userData.breakable) {
      hit.object.visible = false
      smoke(hit.point, 0xc5b39a)
    } else if (hit.face && ix < 0 && !wrecks.some(({ shell }) => shell.getObjectById(hit.object.id))) {
      damage.impact(hit, dir)
      smoke(hit.point, 0xcbb8a0)
      mix?.blast('impact', origin.distanceTo(hit.point), 0)
    }
  }
  Promise.all(
    ['bison', 'wolf'].map((n) => new GLTFLoader().loadAsync(BASE + 'assets/models/' + n + '.glb')),
  )
    .then((models) => {
      if (!alive) return
      models.forEach((model) =>
        model.scene.traverse((o) => {
          if (o.isMesh) finishVehicle(o.material)
        }),
      )
      player = simpleModel(models[0], true)
      scene.add(player)
      player.position.set(SPAWN.x, 0, SPAWN.z)
      player.rotation.y = yaw
      advanceTrack(player, 0, 0)
      for (const e of enemies) {
        const m = simpleModel(models[1], true)
        m.position.set(e.x, 0, e.z)
        m.rotation.y = e.yaw
        scene.add(m)
        advanceTrack(m, 0, 0)
        enemyModels.push(m)
      }
      missionState.init(cloneTracked(enemyModels[0]))
      missionState.reset(0, false)
      vehicles.push(player, ...enemyModels, missionState.ally)
      const introTemplate = enemyModels[0]
      for (const [x, z, a] of [
        [0, 210, 0],
        [0, 170, 0],
        [0, 125, 0],
        [15, 72, 0],
        [70, 72, -1.57],
        [98, 105, 0],
      ]) {
        const m = cloneTracked(introTemplate)
        m.position.set(x, 0, z)
        m.rotation.set(0, a, 0)
        m.visible = false
        scene.add(m)
        introVehicles.push(m)
      }
      start.disabled = false
      startIntro()
    })
    .catch((err) => {
      console.error(err)
      overlay.hidden = false
      message.textContent = '车辆模型加载失败，请返回首页重试。'
      status('加载失败')
    })
  function loop() {
    frame = requestAnimationFrame(loop)
    const dt = Math.min(clock.getDelta(), 0.05)
    voice.tick(dt)
    if (state === 'play' && musicEnabled && music) {
      const targetVolume = voice.active ? 0.16 : 0.3
      if (!musicFade && Math.abs(music.volume - targetVolume) > 0.004)
        music.volume = T.MathUtils.damp(music.volume, targetVolume, 6, dt)
      musicLayers.update(
        music,
        enemies.some((e) => e.hp && Math.hypot(player.position.x - e.x, player.position.z - e.z) < 66),
        stage === 3,
        voice.active,
      )
    }
    if (state === 'intro' || state === 'play' || state === 'outro') fxClock += dt
    if (state === 'outro') {
      outro += dt
      const f = T.MathUtils.smoothstep(outro, 0, 9)
      camera.position.set(0, 7 + f * 38, 274 - f * 49)
      camera.lookAt(0, 1 + f * 11, 178 - f * 178)
      for (const m of enemyModels) m.getObjectByName('turret').rotation.x = -0.12 * Math.min(1, outro)
      if (outro >= 9.6) showEnd(true)
    }
    if (state === 'intro') {
      intro += dt
      introVehicles.forEach((m, i) => {
        const move = i === 4 ? 2.5 : 2 + i * 0.12
        if (i === 4) m.position.x += dt * move
        else m.position.z -= dt * move
        advanceTrack(m, dt * move, dt * move)
      })
      const el = q('.subtitle')
      if (intro < 6.4) {
        const shot = intro < STORY_ENDS[0] ? 0 : intro < STORY_ENDS[1] ? 1 : 2,
          start = shot ? STORY_ENDS[shot - 1] : 0,
          t = Math.min(1, (intro - start) / (STORY_ENDS[shot] - start))
        if (shot === 0) {
          camera.position.set(126 - 36 * t, 66 - 6 * t, 140 - 20 * t)
          camera.lookAt(-1, 12, 0)
        } else if (shot === 1) {
          camera.position.set(10 - 10 * t, 50 - 17 * t, 58 + 48 * t)
          camera.lookAt(0, 2, 165)
        } else {
          const tank = introVehicles[1]
          camera.position.set(tank.position.x + 3.6 - 1.2 * t, 4.9, tank.position.z + 14 - 2 * t)
          camera.lookAt(tank.position.x, 1.8, tank.position.z)
        }
      } else {
        introVehicles.forEach((vehicle) => (vehicle.visible = false))
        const t = Math.min(1, (intro - MUSIC_START) / (TITLE_START - MUSIC_START)),
          ease = t * t * (3 - 2 * t),
          end = chaseCameraPosition()
        camera.position.set(4 + (end.x - 4) * ease, 12 + (end.y - 12) * ease, 134 + (end.z - 134) * ease)
        camera.lookAt(player.position.x, 2, player.position.z)
      }
      if (intro >= TITLE_START) {
        el.textContent = '四牌楼\n失控的装甲'
        el.classList.add('title')
        el.style.opacity = String(
          Math.max(0, Math.min(1, (intro - TITLE_START) / 0.25, (INTRO_END - intro) / 0.25)),
        )
      } else {
        const caption = CAPTIONS.find((c) => intro >= c.at && intro < c.until)
        el.classList.remove('title')
        if (caption) {
          el.textContent = caption.text
          el.style.opacity = String(
            Math.max(0, Math.min(1, (intro - caption.at) / 0.25, (caption.until - intro) / 0.3)),
          )
        } else el.style.opacity = '0'
      }
      if (intro >= MUSIC_START && !introMusicQueued) {
        introMusicQueued = true
        playMusic(0.3)
      }
      if (intro >= INTRO_END) begin()
    }
    if (state === 'play' && player) {
      clearWrecks()
      enemies.forEach((e, i) => {
        if (!e.hp && !e.inactive && fxClock >= e.clearAt) park(i)
      })
      const axis = (...codes) => codes.some((k) => keys.has(k))
      let targetSpeed =
        T.MathUtils.clamp(
          Number(axis('KeyW', 'ArrowUp')) - Number(axis('KeyS', 'ArrowDown')) + analog.y,
          -1,
          1,
        ) * 7
      // Brake on entry even when the player is still holding the stick forward.
      // Release and reapply throttle to leave the station intentionally.
      const bay = missionState.braking && insideBay(player.position)
      if (!bay) autoBrake = false
      else if (!autoBrake) autoBrake = 'hold'
      if (autoBrake === 'hold') {
        if (Math.abs(targetSpeed) < 0.5) autoBrake = 'released'
        targetSpeed = 0
      }
      speed = T.MathUtils.damp(speed, targetSpeed, targetSpeed ? 1.6 : 5, dt)
      let turn =
        T.MathUtils.clamp(
          Number(axis('KeyA', 'ArrowLeft')) - Number(axis('KeyD', 'ArrowRight')) - analog.x,
          -1,
          1,
        ) *
        dt *
        0.85
      if (!freeVehicle(player.position.x, player.position.z, yaw + turn)) turn = 0
      yaw += turn
      const lastX = player.position.x,
        lastZ = player.position.z
      turret += (Number(axis('KeyQ')) - Number(axis('KeyE'))) * dt * 1.1
      const dx = -Math.sin(yaw) * speed * dt,
        dz = -Math.cos(yaw) * speed * dt
      if (freeVehicle(player.position.x + dx, player.position.z, yaw)) player.position.x += dx
      if (freeVehicle(player.position.x, player.position.z + dz, yaw)) player.position.z += dz
      player.rotation.y = yaw
      player.getObjectByName('turret').rotation.y = turret
      const travel = Math.sign(speed) * Math.hypot(player.position.x - lastX, player.position.z - lastZ)
      if (!travel && dt) speed = 0
      mix?.drive(speed, false, Number(!!turn))
      player.rotation.order = 'YXZ'
      player.rotation.x = T.MathUtils.damp(
        player.rotation.x,
        (speed - targetSpeed) * 0.006 + kick * 0.04,
        8,
        dt,
      )
      player.rotation.z = T.MathUtils.damp(player.rotation.z, Math.sign(turn) * speed * 0.004, 7, dt)
      if (travel || turn) advanceTrack(player, travel - 1.43 * turn, travel + 1.43 * turn)
      cooldown = Math.max(0, cooldown - dt)
      const reload = cooldown ? cooldown.toFixed(1) + ' 秒' : '就绪'
      if (q('.reload').textContent !== reload) q('.reload').textContent = reload
      if (keys.has('Space')) fire()
      const dir = new T.Vector3(-Math.sin(yaw + turret), 0, -Math.cos(yaw + turret))
      kick *= Math.exp(-dt * 6)
      let distance = 11
      for (let d = 2; d < distance; d += 0.6) {
        if (!world.free(player.position.x - dir.x * d, player.position.z - dir.z * d)) {
          distance = Math.max(3, d - 0.7)
          break
        }
      }
      v.copy(player.position)
        .addScaledVector(dir, -distance - kick * 0.5)
        .add(new T.Vector3(0, 2.4 + distance * 0.32, 0))
      camera.position.lerp(v, 1 - Math.exp(-dt * 5))
      camera.lookAt(player.position.x, 2, player.position.z)
      if (world.sun.target.position.distanceToSquared(player.position) > 16) {
        renderer.shadowMap.needsUpdate = true
        world.sun.target.position.set(player.position.x, 0, player.position.z)
        world.sun.position.copy(world.sun.target.position).add(new T.Vector3(-79, 61, -51))
      }
      camera.updateMatrixWorld()
      if (fxClock >= nextAim) {
        cachedHit = trace(muzzle(dir), dir, 130, player)
        nextAim = fxClock + 0.1
      }
      const range = cachedHit ? cachedHit.distance + 1.5 : 130
      const aim = player.position
        .clone()
        .add(new T.Vector3(0, 2.1, 0))
        .addScaledVector(dir, range)
        .project(camera)
      const cross = q('.cross')
      cross.classList.toggle('locked', !!enemies[targetIndex(cachedHit)]?.hp)
      cross.classList.toggle('loading', cooldown > 0)
      cross.style.left = (aim.x * 0.5 + 0.5) * 100 + '%'
      cross.style.top = (-aim.y * 0.5 + 0.5) * 100 + '%'
      enemies.forEach((e, i) => {
        const marker = markers[i],
          pos = enemyModels[i].position
            .clone()
            .add(new T.Vector3(0, 4.6, 0))
            .project(camera)
        marker.hidden = !e.hp || pos.z >= 1 || Math.abs(pos.x) > 1 || Math.abs(pos.y) > 1
        if (marker.hidden) return
        const label = '▾ 失控坦克 ' + (e.hp === 2 ? '◆◆' : '◆◇')
        if (marker.textContent !== label) marker.textContent = label
        marker.style.left = (pos.x * 0.5 + 0.5) * 100 + '%'
        marker.style.top =
          ((-pos.y * 0.5 + 0.5) * 100 < markerFloor && Math.abs(pos.x) > 0.46
            ? markerFloor
            : (-pos.y * 0.5 + 0.5) * 100) + '%'
      })
      missionState.locate(camera)
      const before = missionState.online
      const complete = missionState.tick(
        dt,
        player.position,
        yaw + turret,
        speed,
        enemies,
        deploy,
        voice.play,
      )
      if (!before && missionState.online) mix?.connect()
      if (complete) {
        if (stage === 3) finishCampaign()
        else continueMission()
        return
      }
      enemies.forEach((e, i) => {
        if (!e.hp) return
        const m = enemyModels[i],
          { travel, turn } = pursue(e, player.position, dt, freeVehicle)
        if (travel || turn) advanceTrack(m, travel - 1.43 * turn, travel + 1.43 * turn)
        m.position.set(e.x, 0, e.z)
        m.rotation.y = e.yaw
        const ally = missionState.ally
        const target =
          stage === 2 &&
          !missionState.repair &&
          m.position.distanceTo(ally.position) < m.position.distanceTo(player.position) + 5
            ? ally
            : player
        const dx = target.position.x - e.x,
          dz = target.position.z - e.z,
          dist = Math.hypot(dx, dz)
        const aimYaw = Math.atan2(-dx, -dz),
          turret = m.getObjectByName('turret')
        const aimDiff = delta(aimYaw - e.yaw - turret.rotation.y)
        turret.rotation.y += T.MathUtils.clamp(aimDiff, -1.6 * dt, 1.6 * dt)
        e.cool = (e.cool ?? 8) - dt
        if (state === 'play' && dist < 65 && e.cool <= 0 && Math.abs(aimDiff) < 0.08) {
          const direction = new T.Vector3(dx, 0, dz).normalize()
          const hit = trace(new T.Vector3(e.x, 2, e.z), direction, dist + 3, m)
          let obj = hit?.object
          while (obj && obj !== player && obj !== ally) obj = obj.parent
          if (!obj || (obj === ally && stage !== 2)) {
            e.cool = 0.3
            return
          }
          e.cool = 5.5
          warFX.emit(e.x, 2, -e.z, aimYaw, fxClock, false)
          mix?.blast('shot', dist, 0)
          if (obj === ally) {
            if (missionState.hurt()) voice.play('repair')
            warFX.emit(ally.position.x, 2, -ally.position.z, aimYaw, fxClock, false)
            return
          }
          hp = Math.max(0, hp - (stage === 0 ? 15 : 10))
          warFX.emit(player.position.x, 2, -player.position.z, aimYaw, fxClock, false)
          mix?.blast('impact', 0, 0)
          q('.hp').textContent = hp
          smoke(player.position.clone().add(new T.Vector3(0, 2, 0)))
          if (!hp) showEnd(false)
        }
      })
    }
    if (state === 'pause' || state === 'end') return
    for (let i = effects.length - 1; i >= 0; i--) {
      const e = effects[i]
      e.life -= dt
      if (e.type === 'tracer') e.obj.material.opacity = Math.max(0, e.life / 0.14)
      if (e.type === 'flash') {
        e.obj.scale.addScalar(dt * 3)
        e.obj.material.opacity = Math.max(0, e.life)
      }
      if (e.life <= 0) {
        scene.remove(e.obj)
        e.obj.geometry.dispose()
        e.obj.material.dispose()
        effects.splice(i, 1)
      }
    }
    damage.update(dt)
    warFX.update(fxClock, 0, camera)
    renderer.render(scene, camera)
  }
  loop()
  return {
    unmount() {
      alive = false
      stopWeChatAudio?.()
      cancelAnimationFrame(frame)
      controller.abort()
      resizeObserver.disconnect()
      radio?.pause()
      stopMusic(true)
      clearWrecks(true)
      musicLayers.dispose()
      voice.stop()
      damage.dispose()
      warFX.dispose()
      for (const track of [music, openingTrack])
        if (track) {
          track.removeAttribute('src')
          track.load()
        }
      ;(audio || warm.ctx)?.close()
      style.remove()
      scene.traverse((o) => {
        o.geometry?.dispose()
        const mats = Array.isArray(o.material) ? o.material : [o.material]
        for (const m of mats) {
          if (!m) continue
          for (const value of Object.values(m)) if (value?.isTexture) value.dispose()
          m.dispose()
        }
      })
      disposeVehicles()
      renderer.dispose()
      renderer.forceContextLoss?.()
      container.innerHTML = ''
    },
  }
}
