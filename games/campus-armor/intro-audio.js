// Prepare the same media element during the user's launcher click so browsers
// can carry playback permission across the asynchronous module load.
let prepared=null
export function prepareIntroAudio(){
 try{if(localStorage.getItem('oc.seu.armor.music')==='off')return}catch{}
 const track=new Audio('./games/campus-armor/assets/audio/intro.mp3')
 track.preload='auto';track.volume=.43
 const entry={track,ready:null}
 entry.ready=track.play().then(()=>{track.pause();track.currentTime=0;return true}).catch(()=>false)
 prepared=entry
}
export function takeIntroAudio(){const entry=prepared;prepared=null;return entry}
