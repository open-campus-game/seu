// Join downloaded stems to the actual media position. The base can play alone.
export function score() {
  let ctx,
    bus,
    layers = [],
    disposed = false
  function init(context) {
    if (!context || ctx) return
    ctx = context
    bus = ctx.createGain()
    bus.connect(ctx.destination)
    for (const name of ['treads', 'signal']) {
      const layer = { gain: ctx.createGain() }
      layers.push(layer)
      layer.gain.gain.value = 0
      layer.gain.connect(bus)
      fetch('./games/campus-armor/assets/audio/' + name + '.mp3')
        .then((r) => r.arrayBuffer())
        .then((bytes) => ctx.decodeAudioData(bytes))
        .then((buffer) => {
          if (!disposed) layer.buffer = buffer
        })
        .catch(() => {}) // Base score remains playable when a layer is unavailable.
    }
  }
  function stop() {
    for (const l of layers) {
      l.source?.stop()
      l.source = null
    }
  }
  function update(track, fight, final, speech) {
    if (!ctx || ctx.state !== 'running' || !track || track.paused || track.readyState < 3) {
      stop()
      return
    }
    const now = ctx.currentTime
    bus.gain.setTargetAtTime(speech ? 0.11 : 0.24, now, 0.12)
    layers.forEach((l, i) => {
      if (!l.buffer) return
      const phase = track.currentTime % l.buffer.duration
      if (!l.source || Math.abs(((now - l.offset) % l.buffer.duration) - phase) > 0.14) {
        l.source?.stop()
        const src = (l.source = ctx.createBufferSource())
        src.buffer = l.buffer
        src.loop = true
        src.connect(l.gain)
        src.start(now, phase)
        l.offset = now - phase
      }
      l.gain.gain.setTargetAtTime(i === 0 ? (fight ? 1 : 0.32) : final ? 1 : fight ? 0.72 : 0, now, 0.29)
    })
  }
  return {
    init,
    update,
    stop,
    dispose() {
      disposed = true
      stop()
      bus?.disconnect()
      layers = []
    },
  }
}
