// WeChat's in-app browser only unlocks media from its bridge callback on some
// Android / iOS builds. Calling getNetworkType inside that handshake gives us
// one best-effort chance to start audio before the first touch.
const weChatWaiters = new Set()
let weChatListening = false
function invokeWeChat(fn) {
  const bridge = typeof window !== 'undefined' && window.WeixinJSBridge
  if (!bridge || typeof bridge.invoke !== 'function') return false
  try {
    bridge.invoke('getNetworkType', {}, fn)
    return true
  } catch {
    return false
  }
}
export function onWeChatAudioReady(fn) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return () => {}
  let active = true
  const run = () => {
    if (!active) return
    active = false
    weChatWaiters.delete(run)
    try {
      fn()
    } catch {}
  }
  weChatWaiters.add(run)
  if (!invokeWeChat(run) && !weChatListening) {
    weChatListening = true
    document.addEventListener(
      'WeixinJSBridgeReady',
      () => {
        for (const waiter of [...weChatWaiters]) if (!invokeWeChat(waiter)) waiter()
      },
      { once: true },
    )
  }
  return () => {
    active = false
    weChatWaiters.delete(run)
  }
}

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
