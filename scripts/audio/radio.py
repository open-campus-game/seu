import json,os,urllib.request as http
from pathlib import Path
token=os.getenv('MINIMAX_TOKEN')
if not token:
 raise SystemExit('请设置 MINIMAX_TOKEN，仅重新生成广播需要。')
def call(path,body):
 req=http.Request('https://api.minimaxi.com/v1/'+path,json.dumps(body).encode(),{'Authorization':'Bearer '+token,'Content-Type':'application/json'})
 return json.load(http.urlopen(req,timeout=35))
import subprocess,sys
root=Path(__file__).resolve().parents[2]
lines={
 'stabilizer':'陀螺稳定系统已上线，视野校准完毕！',
 'gate':'进门，抬头！别让它敲完第三声！',
 'hall':'钟芯就位，立即登台！',
 'echo':'抬头！它来了！',
 'alert':'黑钟降临！',
 'morning':'四牌楼，早上好！',
 'rehearsal':'乐团准备，起！',
 'lost':'前工院，飞船图纸请认领！',
 'repair':'欢迎来到东大家电维修部！',
 'track':'最后一圈，加速！'
}
for key in sys.argv[1:] or lines:
 campus=key in ('morning','rehearsal','lost','track','repair')
 targets=[root/'campus-walking/assets/audio'] if campus else [root/'games/sipailou-2058/assets/audio']
 if key=='stabilizer':
  targets.append(root/'campus-walking/assets/audio')
 voice='Male_Announcer'
 data=call('t2a_v2',dict(model='speech-2.8-hd',text=lines[key],stream=False,language_boost='Chinese',output_format='hex',
   voice_setting=dict(voice_id='Chinese (Mandarin)_'+voice,speed=1.18 if campus else 1.28,vol=1,pitch=-1),
   audio_setting=dict(sample_rate=32000,bitrate=128000,format='mp3',channel=1)))
 if data['base_resp']['status_code']:raise RuntimeError(data['base_resp']['status_code'])
 for out in targets:
  out.mkdir(parents=True,exist_ok=True)
  subprocess.run(['ffmpeg','-loglevel','error','-y','-i','pipe:0','-af','silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.018:stop_periods=-1:stop_duration=0.14:stop_threshold=-48dB:stop_silence=0.075,highpass=f=260,lowpass=f=4900,equalizer=f=1800:t=q:w=1.1:g=2.5,acompressor=threshold=0.08:ratio=3:attack=4:release=60,loudnorm=I=-15:TP=-2:LRA=5','-ar','32000','-b:a','96k',str(out/f'pa-{key}.mp3')],input=bytes.fromhex(data['data']['audio']),check=True)
 print(key,data.get('extra_info',{}).get('audio_length'),flush=True)
