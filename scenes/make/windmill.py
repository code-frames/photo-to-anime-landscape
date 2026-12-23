# Dutch windmills on a canal, read from photos/windmill.jpg at 1080 wide.
import json,sys
B=[];HZ=349;F=868.;H=1.8
dw=lambda y:H*F/(y-HZ)
pads=[[940,470],[985,473],[1016,512],[1046,470],[990,546],[1068,500],[930,468],[1030,455],[1070,460],[965,500],[1000,490],[905,452],[880,440],[860,432],[920,440]]
B.append(dict(type='water',wave=.2,amp=1.5,reflect=.17,ripple=.6,rippleSize=.07,bend=1.3,glint=.55,tint='#dfe6ee',stops=[[349,'#9fc4e4'],[380,'#6f9ccc'],[440,'#3f70ae'],[520,'#24508c'],[590,'#28406a'],[650,'#3c2f34'],[720,'#5a3414'],[830,'#6e3f10']],
 zones=[dict(p=[[-60,860],[-60,740],[180,690],[420,570],[600,520],[760,560],[700,700],[500,860]],c='#38241f',soft=50,a=.8)]+[dict(p=[[x-13,y],[x,y-2.4],[x+13,y],[x,y+2.4]],c='#a9b86a',soft=.6) for x,y in pads]))
G=['#14281a','#274a22','#416d28','#6a9436','#a4bc58'];GOLD=['#5a4028','#87663a','#b58d52','#d8b878','#eed8a4']
def strip(d,out,fac=(),tones=G,**k): B.append(dict(dict(type='relief',hard=1,depth=d,m='reed',v=.56,size=3.2,edge=1.6,scale=.6,tones=dict(reed=tones),outline=out,facets=list(fac)),**k))
# far tree line and far mills
strip(420,[[-80,350],[-80,336],[20,338],[60,333],[120,338],[200,336],[320,342],[420,344],[540,346],[620,345],[700,342],[840,344],[960,342],[1160,342],[1160,352]],tones=['#28463c','#3e6650','#5f8a62','#86a878','#aac48e'],v=.45,size=2.4,air=.12)
BR=['#1e1720','#3a2a2a','#5b4338','#7d5f4c','#a5846a'];TAN=['#4c3830','#7c5c48','#ab845f','#cfa67a','#ecca9c']
def mill(cx,base,w,h,d,hub,r,start,sq=1,lean=1,body=BR,speed=.3,big=False):
  t=base-h;c=lambda u:cx+w*u;y=lambda v:base-h*v
  if big:
    for a,b in [([cx-22,266],[716,352]),([cx-24,262],[728,318]),([746,268],[738,352]),([716,350],[742,300]),([718,318],[746,276]),([722,264],[748,270])]: B.append(dict(type='post',depth=d+1,**{'from':a},to=b,width=3.2,color='#33262a',soft=1))
  B.append(dict(type='relief',hard=1,depth=d,m='plain',v=.55,edge=.4,warp=.6,tones=dict(plain=body,hull=BR),outline=[[c(-.5),base],[c(-.36),y(.72)],[c(-.38),y(.7)],[c(-.3),y(.9)],[c(-.08),y(1)],[c(.16),y(.99)],[c(.34),y(.84)],[c(.36),y(.7)],[c(.33),y(.7)],[c(.5),base]],
   facets=[dict(p=[[c(-.6),base+4],[c(-.45),y(.72)],[c(-.12),y(.72)],[c(-.2),base+4]],m='plain',v=.26,hard=1,soft=1.4),dict(p=[[c(.14),base+4],[c(.1),y(.72)],[c(.4),y(.72)],[c(.6),base+4]],m='plain',v=.86,hard=1,soft=1.4),
    dict(p=[[c(-.5),y(.69)],[c(-.3),y(1.02)],[c(.3),y(1.02)],[c(.5),y(.69)]],m='hull',v=.16,hard=1,soft=.8,warp=0),dict(p=[[c(-.05),y(1.02)],[c(.3),y(1.0)],[c(.45),y(.69)],[c(.1),y(.69)]],m='hull',v=.4,hard=1,soft=2,warp=1)]+
    ([dict(p=[[c(a-.02),y(b+.012)],[c(a+.1),y(b+.012)],[c(a+.1),y(b-.092)],[c(a-.02),y(b-.092)]],m='plain',v=.8,hard=1,soft=.5,warp=0) for a,b in [(-.16,.6),(.12,.36),(-.22,.17)]]+[dict(p=[[c(a),y(b)],[c(a+.08),y(b)],[c(a+.08),y(b-.08)],[c(a),y(b-.08)]],m='hull',v=.1,hard=1,soft=.6,warp=0) for a,b in [(-.16,.6),(.12,.36),(-.22,.17)]]+[dict(p=[[c(-.42),y(.695)],[c(.42),y(.695)],[c(.42),y(.655)],[c(-.42),y(.655)]],m='plain',v=.95,hard=1,soft=.6,warp=0)] if big else [])))
  B.append(dict(type='sails',depth=d-1,at=hub,r=r,start=start,squeeze=sq,lean=lean,speed=speed,color='#2c2228'))
mill(371,346,17,26,300,[370,322],23,4,.95);mill(408,347,15,20,360,[410,327],14,10,.8);mill(523,348,10,14,480,[523,334],11,20);mill(648,348,24,28,260,[648,323],27,-4,.96);mill(1020,350,22,30,220,[1018,322],31,45,.96,-1);mill(313,346,5,12,520,[313,326],9,0,.4)
mill(236,350,32,50,150,[243,301],37,2,.98,-1)
# small sheds and people-free banks
def shed(x0,x1,y0,y1,d): B.append(dict(type='relief',hard=1,depth=d,m='hull',v=.18,edge=.4,tones=dict(hull=BR),outline=[[x0,y1],[x0+2,y0+7],[(x0+x1)/2,y0],[x1-2,y0+8],[x1,y1]],facets=[dict(p=[[x0-2,y0+8],[(x0+x1)/2,y0-2],[(x0+x1)/2+4,y0+9]],m='hull',v=.55,hard=1,soft=1)]))
shed(664,694,334,357,150);shed(912,950,336,356,150)
T=['#16302a','#274f33','#4a7838','#86a84a','#c6d27a']
def bush(d,m,**k): B.append(dict(dict(type='bank',depth=d,size=2.6,leaf='round',tones=T,density=1.2,mass=m),**k))
bush(170,[[36,321,20,13],[171,327,11,12],[196,337,18,8],[262,340,12,7],[300,341,20,6],[345,342,14,5]]);bush(120,[[850,339,22,13],[826,344,16,9],[872,346,18,8],[966,345,26,11],[990,350,14,7],[720,346,10,8],[630,342,10,6]])
strip(62,[[-80,352],[120,346],[260,349],[392,348],[552,349],[560,352],[430,360],[395,374],[372,374],[250,384],[120,394],[-80,410]],[dict(p=[[-80,346],[380,344],[380,358],[-80,366]],m='reed',v=.8,soft=4),dict(p=[[-80,392],[200,380],[380,368],[380,382],[-80,420]],m='reed',v=.24,soft=5)])
strip(66,[[-80,350],[-80,338],[60,336],[130,338],[200,344],[205,352],[60,354]],tones=GOLD,v=.6)
strip(56,[[372,374],[374,352],[392,350],[394,374]],tones=GOLD,v=.5)
strip(60,[[616,350],[640,347],[680,352],[860,352],[960,356],[1180,356],[1180,436],[1080,430],[960,417],[830,394],[720,376],[640,366],[616,360]],[dict(p=[[680,352],[1180,352],[1180,384],[900,372],[700,362]],m='reed',v=.82,soft=6),dict(p=[[640,364],[830,384],[1000,408],[1180,420],[1180,446],[820,402],[640,372]],m='reed',v=.24,soft=5)])
strip(57,[[612,362],[616,350],[640,347],[662,351],[664,368],[640,368]],tones=GOLD,v=.55)
mill(770,353,70,96,58.5,[794,262],88,-34,.5,-1,body=TAN,speed=.35,big=True)
# reeds along the water
B.append(dict(type='bank',depth=40,size=3,leaf='willow',tones=G,density=1.3,mass=[[1060,416,60,14],[960,404,60,12],[860,390,60,9],[760,376,50,7]]))
B.append(dict(type='bank',depth=40,size=3,leaf='willow',tones=G,density=1.3,mass=[[20,394,70,13],[140,384,70,11],[260,374,60,9],[340,368,40,7]]))
# the weathered white fence stands in the water
inv=lambda x:.2153-.000254*(x-168)
def P(x,y): return [x,y]
def beam(x0,y0,x1,y1,w,w1):
  a,b=1/inv(x0),1/inv(x1);B.append(dict(type='panel',depth=a,turn=b-a,thick=.05,quad=[[x0,y0-w/2],[x1,y1-w1/2],[x1,y1+w1/2],[x0,y0+w/2]],bg='#bcbec8',grain=2.2,edge='#6f6870'))
def pst(x,y0,y1,w,c='#6e6264'):
  d=1/inv(x)-.06;t=w*d/F
  B.append(dict(type='post',square=1,thick=t,grain=1,**{'from':[x,y0]},to=[x,y1+w*.3],depth=d,width=w,color=c));B.append(dict(type='post',square=1,thick=t*1.05,**{'from':[x,y0-1]},to=[x,y0+w*.12],depth=d-.01,width=w*1.06,color='#a59b99'))
beam(-60,607,168,558,38,31);beam(-60,697,168,633,41,33);beam(168,548,523,473,31,19);beam(168,625,523,515,32,20);beam(523,467,661,436,19,15);beam(523,508,661,470,19,15)
pst(168,517,690,34);pst(523,448,545,19);pst(661,423,493,15)
for x,y0,y1,w in [(168,650,702,35),(523,526,552,19.6),(661,480,498,15.4)]: B.append(dict(type='post',square=1,thick=w*(1/inv(x)-.07)/F,grain=1,**{'from':[x,y0]},to=[x,y1],depth=1/inv(x)-.075,width=w,color='#3a2a28'))
for x,y,r in [(176,545,2.6),(176,565,2.6),(176,627,2.6),(176,650,2.6),(527,470,1.6),(527,510,1.6)]: B.append(dict(type='disc',at=[x,y],r=r*1.7,depth=1/inv(x)-.2,color='#2f2a30',thick=.01))
S=dict(kind='photo',id='windmill',seed=4,profile=dict(place='landmark',light='clear-day',why='flat green land and open water under a big summer sky'),
 photo=dict(width=1080,height=810,horizon=HZ,fov=50,eye=H,near=.8),
 plan=dict(foreground='weathered white fence in dark rippling water',midground='reed banks and the brick mill',background='five far mills, big heaped clouds',camera='slow slide along the fence',moving='sails, water, reeds, clouds'),
 sun=dict(az=120,el=48),ground=dict(none=1),haze=dict(color='#bfe0f4',density=.0006),
 sky=dict(stops=[[0,'#1f74d6'],[.45,'#4a9be6'],[.8,'#9ccdf0'],[1,'#d9ecf4']],lit='#fffdf6',mid='#d3e2f0',shade='#8fb4d8',drift=5,clouds=[
  [0,0,0,0,0,1,'sculpt',[[492,106,24],[520,96,30],[560,96,40],[610,102,46],[660,116,46],[700,104,40],[750,92,44],[795,86,38],[826,100,24],[560,140,40],[620,160,40],[690,158,40],[760,140,40],[800,130,28]]],
  [0,0,0,0,0,1,'sculpt',[[300,58,28],[330,40,34],[370,12,40],[420,4,40],[352,86,30],[395,82,28],[412,104,20],[266,58,20],[440,60,16]]],
  [0,0,0,0,0,.95,'sculpt',[[720,214,22],[760,204,30],[810,200,30],[850,188,28],[884,176,16],[740,236,24],[800,230,26]]],
  [0,0,0,0,0,.95,'sculpt',[[330,130,14],[352,140,16],[374,148,12]]],[0,0,0,0,0,.95,'sculpt',[[-10,176,26],[24,166,22],[54,170,18],[74,166,10],[-10,206,26],[30,206,22],[56,212,12]]],
  [0,0,0,0,0,.95,'sculpt',[[166,206,14],[190,208,16],[208,192,12]]],[0,0,0,0,0,.95,'sculpt',[[380,210,14],[440,224,20],[476,228,20],[510,238,12],[404,214,10]]],
  [0,0,0,0,0,.9,'sculpt',[[540,262,14],[570,272,22],[604,270,20],[640,264,20],[660,270,12]]],[0,0,0,0,0,.95,'sculpt',[[960,142,9],[984,148,14],[1002,154,8]]],[0,0,0,0,0,.95,'sculpt',[[920,132,11]]],[0,0,0,0,0,.95,'sculpt',[[940,200,12],[958,204,11]]],
  [900,276,190,34,0,1,'soft'],[1060,250,70,34,0,1,'soft'],[430,292,60,20,0,.9,'soft'],[250,284,60,18,0,.9,'soft'],[110,258,40,16,0,.9,'soft'],[700,300,90,20,0,.8,'soft'],[360,278,30,14,0,.9,'soft'],[84,297,22,7,0,.8,'soft'],[600,318,240,18,0,.6,'soft'],[980,312,180,24,0,.7,'soft']]),
 builds=B,camera=dict(x=[-.12,.18],y=[0,.08],forward=[0,.4],pan=[-.4,.4],seconds=12),focus=[14],aperture=.4,wind=.9,soft=[200,900],
 look=dict(ink=.5,inkFade=[10,40],brush=.4,saturation=1.08,contrast=1.08,warm=.5,line='#2a2036'))
json.dump(S,open(sys.argv[1],'w',encoding='utf8'))
