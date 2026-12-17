// Capture the launch gesture before the router awaits the game module.
let pending
export function primeAudio(id, files = []) {
  if (pending) {
    clearTimeout(pending.timer)
    pending.ctx?.close().catch(() => {})
  }
  const entry = { id, clips: new Map() }
  pending = entry
  try {
    entry.ctx = new AudioContext()
    entry.ctx.resume().catch(() => {})
  } catch {}
  for (const name of files) {
    const url = './games/' + id + '/assets/audio/' + name + '.mp3'
    entry.clips.set(
      url,
      fetch(url, { priority: 'high' })
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .catch(() => null),
    )
  }
  entry.timer = setTimeout(() => {
    if (pending !== entry) return
    pending = null
    entry.ctx?.close().catch(() => {})
  }, 30000)
}
export function takeAudio(id) {
  if (pending?.id !== id) return {}
  const entry = pending
  clearTimeout(entry.timer)
  pending = null
  return entry
}
