"""Generate 2058 and armor radio lines using the configured speech gateway.

Requires requests, ffmpeg, and RONE_AI_ENDPOINT / RONE_AI_TOKEN in .env or the
process environment. Only prints status, never credentials or gateway errors.
"""
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
import os
import sys
import subprocess
import tempfile
import requests

ROOT = Path(__file__).resolve().parents[1]
config = {}
if (ROOT / '.env').exists():
    for line in (ROOT / '.env').read_text().splitlines():
        if '=' in line and not line.lstrip().startswith('#'):
            key, value = line.split('=', 1)
            if key.strip() in ('RONE_AI_ENDPOINT', 'RONE_AI_TOKEN', 'RONE_TTS_AI_MODEL'):
                config[key.strip()] = value.strip().strip('"\'')
for key in ('RONE_AI_ENDPOINT', 'RONE_AI_TOKEN', 'RONE_TTS_AI_MODEL'):
    if os.environ.get(key):
        config[key] = os.environ[key]
endpoint = config.get('RONE_AI_ENDPOINT', '')
if not endpoint.startswith('https://') or not config.get('RONE_AI_TOKEN'):
    raise SystemExit('缺少 HTTPS 语音服务地址或令牌。')

lines = {
    'gate': '进门，抬头！别让它敲完第三声！',
    'hall': '钟芯就位，立即登台！',
    'echo': '抬头！它来了！',
    'alert': '黑钟降临！',
    'stabilizer': '陀螺稳定系统已上线，视野校准完毕！',
    'briefing': '维修台呼叫。校园无人坦克已被病毒控制，车辆遍布校园。驾驶员，启动引擎，守住大礼堂。',
}

def generate(item):
    name, text = item
    payload = {
        'model': config.get('RONE_TTS_AI_MODEL', 'gemini-3.8-flash-tts'),
        'voice': 'Charon', 'input': text, 'response_format': 'wav',
        'instructions': '标准普通话，声音沉稳清晰，简短有力，像战场对讲机中的指挥员。',
    }
    response = requests.post(endpoint.rstrip('/') + '/audio/speech',
        headers={'Authorization': 'Bearer ' + config['RONE_AI_TOKEN']},
        json=payload, timeout=(15, 120))
    if not response.ok or not response.headers.get('content-type', '').startswith('audio/'):
        raise RuntimeError(f'{name} 语音请求失败，HTTP {response.status_code}')
    directory = ROOT / ('games/campus-armor/assets/audio' if name == 'briefing' else 'games/sipailou-2058/assets/audio')
    target = directory / ('briefing.mp3' if name == 'briefing' else f'pa-{name}.mp3')
    # Combat broadcasts already synthesize the open/close cues during playback.
    # The separate stabilizer and armor clips need their own push-to-talk cues.
    cues = name in ('briefing', 'stabilizer')
    filters = ('highpass=f=320,lowpass=f=3300,equalizer=f=1600:t=q:w=1:g=3,'
               'acompressor=threshold=0.09:ratio=3:attack=5:release=80,'
               'loudnorm=I=-16:TP=-2:LRA=5')
    with tempfile.TemporaryDirectory(prefix='campus-radio-') as tmp:
        source = Path(tmp) / 'voice.wav'
        staged = Path(tmp) / 'out.mp3'
        source.write_bytes(response.content)
        if cues:
            # Short filtered static and a restrained carrier tone surround the voice.
            graph = ('[0:a]' + filters + '[voice];'
                'anoisesrc=color=white:amplitude=0.11:duration=0.10:r=16000,'
                'bandpass=f=1800:w=1200,afade=t=out:st=0.02:d=0.08[opennoise];'
                'sine=frequency=1150:sample_rate=16000:duration=0.07,volume=0.10,'
                'afade=t=out:st=0.01:d=0.06[tone];'
                '[opennoise][tone]amix=inputs=2:duration=longest[open];'
                'anoisesrc=color=white:amplitude=0.08:duration=0.12:r=16000,'
                'bandpass=f=1500:w=1000,afade=t=out:st=0.02:d=0.10[close];'
                '[open][voice][close]concat=n=3:v=0:a=1[out]')
            command = ['ffmpeg','-loglevel','error','-y','-i',str(source),'-filter_complex',graph,'-map','[out]']
        else:
            command = ['ffmpeg','-loglevel','error','-y','-i',str(source),'-af',filters]
        subprocess.run(command + ['-ac','1','-ar','16000','-b:a','32k',str(staged)], check=True)
        target.write_bytes(staged.read_bytes())
    return name, target.stat().st_size

if __name__ == '__main__':
    names = sys.argv[1:] or list(lines)
    unknown = set(names) - set(lines)
    if unknown:
        raise SystemExit('未知台词：' + ', '.join(sorted(unknown)))
    with ThreadPoolExecutor(max_workers=3) as executor:
        for future in as_completed(executor.submit(generate, item) for item in ((name, lines[name]) for name in names)):
            name, size = future.result()
            print(f'{name}: {size} bytes')
