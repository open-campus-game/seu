"""Avenue lantern prop in local game coordinates."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[2]/'scripts/blender'))
from meshkit import *

reset()
group('Lantern')
paint('Cast','394346',.47,.32)
paint('Bronze','af8145',.44,.31)
paint('Glass','ffce87',0,.34,2.1)
shaft('Cast',(0,0,0),(0,4,0),[(0,.235),(.065,.21),(.09,.138),(.19,.11),(.24,.072),(.94,.047),(1,.089)],16)
for y,r in [(.31,.192),(.88,.118),(3.78,.109),(4,.274),(4.63,.345)]:
    rod('Bronze',(0,y-.023,0),(0,y+.023,0),r,16)
shaft('Glass',(0,4.024,0),(0,4.63,0),[(0,.166),(1,.272)],8)
for i in range(8):
    a=tau*i/8
    rod('Cast',(.18*cos(a),4, .18*sin(a)),(.295*cos(a),4.65,.295*sin(a)),.021,8)
shaft('Cast',(0,4.65,0),(0,5.1,0),[(0,.38),(.1,.37),(.34,.169),(.63,.083),(1,.011)],8)
finish('avenue-lamp',0)
