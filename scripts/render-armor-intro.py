"""Render the steel-frontier-inspired opening music with a local server.

Requires Python Playwright, Chrome and ffmpeg. Set GAME_URL if the preview
server uses a different URL. Writes only the armor intro MP3.
"""
import os
import subprocess
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 page=b.new_page(accept_downloads=True)
 page.goto(os.environ.get('GAME_URL','http://127.0.0.1:8769/'))
 with page.expect_download(timeout=90000) as d:
  page.evaluate('''async()=>{
   const {marchScore}=await import('./games/campus-armor/intro-score.js');
   const c=new OfflineAudioContext(2,Math.ceil(27*32000),32000); let clock=0;
   const proxy=new Proxy(c,{get(target,key){if(key==='currentTime')return clock;const value=target[key];return typeof value==='function'?value.bind(target):value}});
   const score=marchScore(proxy);for(clock=0;clock<26.5;clock+=.2)score(true,100);
   const rendered=await c.startRendering(),n=rendered.length,buf=new ArrayBuffer(44+n*4),v=new DataView(buf);
   const str=(o,s)=>[...s].forEach((x,i)=>v.setUint8(o+i,x.charCodeAt(0)));
   str(0,'RIFF');v.setUint32(4,36+n*4,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,32000,true);v.setUint32(28,128000,true);v.setUint16(32,4,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,n*4,true);
   const l=rendered.getChannelData(0),r=rendered.getChannelData(1);for(let i=0;i<n;i++){v.setInt16(44+i*4,Math.max(-1,Math.min(1,l[i]))*32767,true);v.setInt16(46+i*4,Math.max(-1,Math.min(1,r[i]))*32767,true)}
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([buf],{type:'audio/wav'}));a.download='intro.wav';a.click();
  }''')
 with tempfile.TemporaryDirectory(prefix='armor-intro-') as tmp:
  wav=Path(tmp)/'intro.wav'
  d.value.save_as(str(wav))
  out=Path(__file__).resolve().parents[1]/'games/campus-armor/assets/audio/intro.mp3'
  subprocess.run(['ffmpeg','-v','error','-y','-i',str(wav),'-filter_complex','[0:a]atrim=start=0:end=6.5,asetpts=PTS-STARTPTS[first];[0:a]atrim=start=15.5:end=26,asetpts=PTS-STARTPTS[second];[first][second]acrossfade=d=1:c1=tri:c2=tri[out]','-map','[out]','-b:a','80k','-ar','32000','-ac','2',str(out)],check=True)
  print(f'{out.name}: {out.stat().st_size} bytes')
 b.close()
