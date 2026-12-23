# Measures boxes of a finished render: share of deep shadow, mean saturation, share of neon green.
# python leaf_check.py picture.png name=x,y,w,h ...      (needs ffmpeg)
import colorsys,subprocess,sys
for arg in sys.argv[2:]:
    name,box=arg.split('=');x,y,w,h=box.split(',')
    d=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-vf',f'crop={w}:{h}:{x}:{y}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True,check=True).stdout
    p=[d[i:i+3] for i in range(0,len(d),3)];n=len(p)
    s=[colorsys.rgb_to_hsv(a/255,b/255,c/255) for a,b,c in p]
    dark=sum(.299*a+.587*b+.114*c<72 for a,b,c in p)/n
    neon=sum(1/6<q<5/12 and v>.55 and z>.45 for q,v,z in s)/n
    print(f'{name:16s} dark {dark:.0%}  saturation {sum(q[1] for q in s)/n:.2f}  neon green {neon:.1%}')
