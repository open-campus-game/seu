"""Offline Web Audio demonstration, using the running game's actual mixer."""
import base64, os, subprocess, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

battle='--battle' in sys.argv
film='--film' in sys.argv
journey='--journey' in sys.argv
url=os.environ.get('GAME_URL','http://127.0.0.1:8976/')
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    page=browser.new_page()
    page.route('**/audio-preview.html',lambda r:r.fulfill(content_type='text/html',body='<title>2058</title>'))
    def offline(route):
        rsp=route.fetch()
        code=rsp.text().replace('new AudioContext()','window.offline')
        code=code.replace('ctx.resume().catch(()=>{})','void 0').replace('   load()','   window.loaded=load()')
        code=code.replace("   announce('echo')","   window.echo=announce('echo')")
        route.fulfill(response=rsp,body=code)
    page.route('**/sound.js',offline)
    page.goto(url.rstrip('/')+'/audio-preview.html')
    samples=page.evaluate("""async ([battle,film,journey])=>{
      const {sound}=await import('./sound.js')
      const ctx=window.offline=new OfflineAudioContext(2,32000*(film?17:32),32000)
      const audio=sound(journey?{ambience:0}:{})
      audio.play();await window.loaded
      const events=journey?[
       [6.4,()=>audio.scene(2,0,false)],[11.2,()=>audio.scene(4,0,false)],
       [14.4,()=>audio.scene(0,0,true)],[19.2,()=>audio.scene(1,1,false)],
       [24,()=>audio.scene(3,2,false)],[27.2,()=>audio.scene(2,3,false)]
      ]:film?[
       [.01,()=>{audio.scene(1,1,false);audio.signal(1);return window.echo}],
       [2.45,()=>{audio.signal(0);return audio.announce('alert')}],
       [80/18,()=>{audio.impact(true,0);audio.scene(3,2,false);audio.signal(2)}],
       [111/18,()=>audio.impact(true,-.52)],[117/18,()=>audio.impact(true,.52)],
       [123/18,()=>{audio.scene(1,3,false);audio.signal(3)}],
       [160/18,()=>audio.signal(4)],
       ...[.08,.56,1.15,1.63,2.24].map((offset,i)=>[160/18+offset,()=>audio.impact(true,[ -.45,.45,-.2,.2,0 ][i])]),
       [12.53,()=>audio.finish(true)]
      ]:battle?[
       [.01,()=>audio.scene(2,0,false)],[6.4,()=>audio.scene(4,0,false)],
       [12.8,()=>audio.scene(1,1,false)],[19.2,()=>audio.scene(3,2,false)],
       [25.6,()=>audio.scene(2,3,false)]
      ]:[
       [0.2,()=>audio.announce('gate')],
       ...['stone','stone','water','water','grass','grass'].map((kind,i)=>[4+i*.41,()=>audio.step(false,kind)]),
       [6.65,()=>audio.pickup()],[7.5,()=>audio.scene(0,0,true)],
       [7.8,()=>audio.step(false,'hall')],[8.3,()=>audio.step(false,'hall')],
       [9.55,()=>audio.scene(1,0,false)],
       ...Array.from({length:8},(_,i)=>[10+.28*i,()=>audio.approach(0,.54-i*.09,16-i*1.6)]),
       [12.45,()=>audio.scene(4,0,false)],[12.65,()=>audio.flyby(1)],
       [15.2,()=>{audio.scene(1,1,false);audio.signal(1)}],
       [17.8,()=>{audio.signal(0);return audio.announce('alert')}],
       [20.45,()=>{audio.scene(3,2,false);audio.signal(2)}],
       [23,()=>{audio.scene(1,3,false);audio.signal(3)}],
       [26.4,()=>audio.signal(4)],[28.5,()=>audio.finish(true)]
      ]
      const pending=events.map(([t])=>ctx.suspend(t))
      const done=ctx.startRendering()
      for(const [i,[t,run]] of events.entries()){
        await pending[i];await run()
        if(t===15.2)await window.echo
        await ctx.resume()
      }
      const buf=await done,pcm=new Int16Array(buf.length*2)
      for(let c=0;c<2;c++){
       const samples=buf.getChannelData(c)
       for(let i=0;i<samples.length;i++)pcm[2*i+c]=Math.max(-32768,Math.min(32767,samples[i]*32767))
      }
      const bytes=new Uint8Array(pcm.buffer)
      let str=''
      for(let i=0;i<bytes.length;i+=16384)str+=String.fromCharCode(...bytes.subarray(i,i+16384))
      return btoa(str)
    }""",[battle,film,journey])
    browser.close()
if film:
    video=Path(__file__).resolve().parents[1]/'docs/views/flagship-finale.mp4'
    result=video.with_suffix('.mix.mp4')
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(video),'-f','s16le','-ar','32000','-ac','2','-i','pipe:0',
                    '-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-af','volume=5dB,alimiter=limit=0.94:level=false',
                    '-b:a','160k','-movflags','+faststart',str(result)],input=base64.b64decode(samples),check=True)
    result.replace(video)
    sys.exit()
out=Path(__file__).resolve().parents[1]/'docs'/('2058-journey.mp3' if journey else '2058-siege.mp3' if battle else '2058-soundscape.mp3')
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar','32000','-ac','2','-i','pipe:0','-af','afade=t=out:st=31.35:d=0.65,volume=6dB,alimiter=limit=0.94:level=false','-b:a','160k',str(out)],input=base64.b64decode(samples),check=True)
