"""Make the armor battle mix from the project's 2058 synchronized stems.

Run from the repository root with ffmpeg installed. The source stems are MP3,
so keep the synthesized masters when available and avoid repeated re-encoding.
"""
from pathlib import Path
import subprocess
root=Path(__file__).resolve().parents[3]
source=root/'games/sipailou-2058/assets/audio'
out=root/'games/campus-armor/assets/audio/battle.mp3'
subprocess.run(['ffmpeg','-v','error','-y',
    '-i',str(source/'assault.mp3'),'-i',str(source/'siege.mp3'),
    '-i',str(source/'overdrive.mp3'),'-filter_complex',
    '[0:a]volume=0.75[a];[1:a]volume=0.50[b];[2:a]volume=0.12[c];'
    '[a][b][c]amix=inputs=3:normalize=0,alimiter=limit=0.88,atempo=0.80,apad,atrim=duration=60,afade=t=in:st=0:d=0.008,afade=t=out:st=59.985:d=0.015',
    '-ac','2','-ar','32000','-b:a','80k',str(out)],check=True)
print(out)
