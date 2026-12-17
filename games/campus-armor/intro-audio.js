import { primeAudio } from '../../utils/game-audio.js'
// Preload the opening media during the launcher click without making sound.
let prepared = null
export function prepareIntroAudio() {
  primeAudio('campus-armor')
  const track = new Audio('./games/campus-armor/assets/audio/briefing.mp3')
  track.preload = 'auto'
  track.volume = 0.8
  const music = new Audio('./games/campus-armor/assets/audio/battle.mp3')
  music.preload = 'auto'
  music.loop = true
  prepared = { track, music }
}
export function takeIntroAudio() {
  const entry = prepared
  prepared = null
  return entry
}
