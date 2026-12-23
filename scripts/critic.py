"""Anime quality check: five yes/no questions, two passes at most. Rules: references/CRITIC.md

  python scripts/critic.py card.json [card.json ...]

Exit code 0: stop and deliver (passed, or out of passes). Exit code 1: one fix pass is left. Exit code 2: the card is wrong.
"""
import json,sys
MAX_ITERATIONS=2     # 1 baseline render + 1 fix pass
CHECKS=dict(haze='clear foreground, midground and background with air between them',shadows='shadows are cool-tinted and directional, not muddy grey',surfaces='surfaces are weathered and painterly, not flat untextured CG',sky_water='sky and water are clean, without harsh seams',people='no people close to the camera')
def judge(c):
  P=c['passes']
  if not 1<=len(P)<=MAX_ITERATIONS: raise SystemExit(f"{c['scene']}: {len(P)} passes. The limit is {MAX_ITERATIONS}: deliver the last render.")
  for p in P:
    if set(p['checks'])!=set(CHECKS) or any(type(v) is not bool for v in p['checks'].values()): raise SystemExit(f"{c['scene']}: answer exactly these with true or false: "+', '.join(CHECKS))
  failed=[k for k,v in P[-1]['checks'].items() if not v]
  if not failed: return 'PASS, stop',failed
  return ('FIX ONCE' if len(P)<MAX_ITERATIONS else 'STOP, deliver and report'),failed
if __name__=='__main__':
  if len(sys.argv)<2: print(__doc__);sys.exit(2)
  left=0
  for f in sys.argv[1:]:
    c=json.load(open(f,encoding='utf8'));r,failed=judge(c);left|=r=='FIX ONCE'
    print(f"{c['scene']:<12} pass {len(c['passes'])} of {MAX_ITERATIONS}  {5-len(failed)}/5  {r}"+''.join(f'\n   no: {CHECKS[k]}' for k in failed))
  sys.exit(int(left))
