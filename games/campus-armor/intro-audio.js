import { primeAudio } from '../../utils/game-audio.js'
// Prime the opening briefing during the user's launcher click so browsers
// can carry playback permission across the asynchronous module load.
let prepared = null
export function prepareIntroAudio() {
  primeAudio('campus-armor')
  const track = new Audio('./games/campus-armor/assets/audio/briefing.mp3')
  track.preload = 'auto'
  track.volume = 0.8
  const music = new Audio('./games/campus-armor/assets/audio/battle.mp3')
  music.preload = 'auto'
  music.loop = true
  // Never let a second track interrupt the radio on single-stream devices.
  const entry = { track, music, ready: null }
  entry.ready = track
    .play()
    .then(() => {
      track.pause()
      track.currentTime = 0
      return true
    })
    .catch(() => false)
  prepared = entry
}
export function takeIntroAudio() {
  const entry = prepared
  prepared = null
  return entry
}
