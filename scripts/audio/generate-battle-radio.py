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

ROOT = Path(__file__).resolve().parents[2]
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
    'briefing': '紧急呼叫。校园 AI 突然失控，无人控制坦克闯入校园。请人类驾驶员协助，守住大礼堂。',
}
styles = {
    'briefing': {
        'voice': 'Algenib',
        'instructions': '中年男性军人，标准普通话，中国大陆播音腔，低沉沙哑，短促硬朗，语速偏快，像战术无线电中的现场指挥，句尾干脆下沉，不要温柔或抒情。',
    },
}

campaign = {
    'repeat': '十七点零五分，南门封闭。十七点零五分，南门封闭。',
    'flank': '西侧路口又来了两辆。转炮塔，别让它们绕到背后！',
    'west': '广播又重复了。大礼堂前，沿东西大道向西，赶往西操场！',
    'turn': '前方路口向北，绕过回廊。注意拦截！',
    'rescue': '进入西操场，清除敌车。蓝色双箭头是自己人，靠近停车，接收记录。',
    'escort': '记录到手。护送灰狼返回维修区，替它清路！',
    'crossing': '灰狼要过路口了。前方有车，掩护它！',
    'repair': '灰狼受损！靠近它，停车抢修！',
    'gate-link': '灰狼安全了。向东回到梧桐道，转向南门，突破封锁！',
    'avenue': '沿梧桐道向南，清掉前方两辆封锁车！',
    'approach': '南门前，驶入黄色对接区。停车二十秒，上传结束记录。',
    'docked': '对接成功。保持停车，转动炮塔，守住后方！',
    'lost': '上传暂停。回到对接区，停车续传！',
    'incoming': '第二辆从后面来了！守住！',
    'count': '三，二，一。',
    'clear': '十七点零六分。演习结束，南门开放。',
    'home': '总算走过这一分钟了。辛苦，收车吧。',
}
public_address = ('repeat', 'clear', 'count')
for key in campaign:
    styles[key] = ({
        'voice': 'Kore',
        'instructions': '标准普通话，中国大陆新闻女主播，播音腔，咬字清晰，平静庄重，匀速报时。',
    } if key in public_address else styles['briefing'])
lines.update(campaign)

def generate(item):
    name, text = item
    style = styles.get(name, {})
    payload = {
        'model': config.get('RONE_TTS_AI_MODEL', 'gemini-3.8-flash-tts'),
        'voice': style.get('voice', 'Charon'), 'input': text, 'response_format': 'wav',
        'instructions': style.get('instructions', '标准普通话，声音沉稳清晰，简短有力，像战场对讲机中的指挥员。'),
    }
    response = requests.post(endpoint.rstrip('/') + '/audio/speech',
        headers={'Authorization': 'Bearer ' + config['RONE_AI_TOKEN']},
        json=payload, timeout=(15, 120))
    if not response.ok or not response.headers.get('content-type', '').startswith('audio/'):
        raise RuntimeError(f'{name} 语音请求失败，HTTP {response.status_code}')
    directory = ROOT / ('games/campus-armor/assets/audio' if name in campaign or name == 'briefing' else 'games/sipailou-2058/assets/audio')
    target = directory / (f'{name}.mp3' if name in campaign or name == 'briefing' else f'pa-{name}.mp3')
    # Combat broadcasts already synthesize the open/close cues during playback.
    # The separate stabilizer and armor clips need their own push-to-talk cues.
    cues = name in ('briefing', 'stabilizer') or (name in campaign and name not in public_address)
    if name in public_address:
        filters = ('highpass=f=220,lowpass=f=5500,acompressor=threshold=0.08:ratio=3,'
                   'aecho=0.84:0.83:65|135|240:0.24|0.14|0.08,loudnorm=I=-16:TP=-2:LRA=4')
    elif cues and name != 'stabilizer':
        filters = ('highpass=f=300,lowpass=f=3000,equalizer=f=1700:t=q:w=1.15:g=4.5,'
                   'acompressor=threshold=0.055:ratio=4:attack=3:release=70:makeup=1.8,'
                   'acrusher=bits=11:mix=0.12:mode=log:aa=1,'
                   'alimiter=limit=0.92,loudnorm=I=-14:TP=-1.5:LRA=4')
    else:
        filters = ('highpass=f=320,lowpass=f=3300,equalizer=f=1600:t=q:w=1:g=3,'
                   'acompressor=threshold=0.09:ratio=3:attack=5:release=80,'
                   'loudnorm=I=-16:TP=-2:LRA=5')
    with tempfile.TemporaryDirectory(prefix='campus-radio-') as tmp:
        source = Path(tmp) / 'voice.wav'
        staged = Path(tmp) / 'out.mp3'
        source.write_bytes(response.content)
        if cues:
            # Short filtered static, a restrained carrier tone and a quiet noise
            # bed under the voice give the clip a push-to-talk radio texture.
            graph = ('[0:a]' + filters + '[voice];'
                'anoisesrc=color=white:amplitude=0.11:duration=0.10:r=16000,'
                'bandpass=f=1800:w=1200,afade=t=out:st=0.02:d=0.08[opennoise];'
                'sine=frequency=1150:sample_rate=16000:duration=0.07,volume=0.10,'
                'afade=t=out:st=0.01:d=0.06[tone];'
                '[opennoise][tone]amix=inputs=2:duration=longest[open];'
                'anoisesrc=color=white:amplitude=0.018:duration=30:r=16000,'
                'highpass=f=500,lowpass=f=3200,bandpass=f=2300:w=1700[bed];'
                '[voice][bed]amix=inputs=2:duration=first:normalize=0[radio];'
                'anoisesrc=color=white:amplitude=0.08:duration=0.12:r=16000,'
                'bandpass=f=1500:w=1000,afade=t=out:st=0.02:d=0.10[close];'
                '[open][radio][close]concat=n=3:v=0:a=1[out]')
            command = ['ffmpeg','-loglevel','error','-y','-i',str(source),'-filter_complex',graph,'-map','[out]']
        else:
            command = ['ffmpeg','-loglevel','error','-y','-i',str(source),'-af',filters]
        subprocess.run(command + ['-ac','1','-ar','16000','-b:a','32k',str(staged)], check=True)
        target.write_bytes(staged.read_bytes())
    return name, target.stat().st_size

if __name__ == '__main__':
    names = sys.argv[1:] or list(lines)
    if names == ['--campaign']:
        names = list(campaign)
    unknown = set(names) - set(lines)
    if unknown:
        raise SystemExit('未知台词：' + ', '.join(sorted(unknown)))
    with ThreadPoolExecutor(max_workers=3) as executor:
        for future in as_completed(executor.submit(generate, item) for item in ((name, lines[name]) for name in names)):
            name, size = future.result()
            print(f'{name}: {size} bytes')
