// Prime the opening briefing during the user's launcher click so browsers
// can carry playback permission across the asynchronous module load.
let prepared=null
export function prepareIntroAudio(){
 const track=new Audio('./games/campus-armor/assets/audio/briefing.mp3')
 track.preload='auto';track.volume=.8
 const entry={track,ready:null}
 entry.ready=track.play().then(()=>{track.pause();track.currentTime=0;return true}).catch(()=>false)
 prepared=entry
}
export function takeIntroAudio(){const entry=prepared;prepared=null;return entry}
