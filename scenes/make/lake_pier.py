# Lake pier under one dark wooded hill. Read by eye from a 1080 x 1364 view of the photo.
# Contract: deep blue sky with one real cumulus, dark hill, dense village, teal choppy water, crooked bark posts, worn grey planks, shade at lower right. No props.
from kit import *
import random
r=random.Random(4);K=Land(1080,1364,490,62,2.2,540);K.fine=1;add=K.add;TOP=.55
add('mountain',depth=700,foot=500,order=-8,tones=['#1f3a5e','#2a4a70','#38608a','#4f7ba4','#7fa4c4'],ridge=[[-420,350],[-120,318],[40,322],[138,330],[224,350],[304,384],[380,430],[460,470],[700,480]],mist=.25,air=.2,haze='#6f97bd',veils=[],lights=[[170,372,50,16,34,.4],[60,372,60,20,20,.3],[230,410,60,18,34,-.5]])
add('mountain',depth=500,foot=500,order=-7,tones=['#16294a','#1f365a','#2a466c','#3a5b82','#5c80a4'],ridge=[[-420,300],[-120,322],[0,330],[118,331],[185,361],[251,414],[330,460],[420,486],[520,490]],mist=.22,air=.06,haze='#6189b2',veils=[],lights=[[60,360,60,16,8,.35],[150,392,56,16,38,.35],[20,430,70,22,20,-.6],[190,440,60,16,30,-.5]])
RG=[[230,452],[275,414],[357,361],[450,301],[520,262],[583,222],[630,176],[662,155],[705,116],[748,89],[800,92],[848,93],[905,98],[954,109],[1020,135],[1080,129],[1180,140],[1500,260]]
add('mountain',depth=300,foot=502,order=-6,tones=['#0c1f1e','#112a25','#17352b','#1f4231','#2c5439'],ridge=[[x,y+7] for x,y in RG],mist=0,air=0,veils=[],lights=[])
LG=[[700,170,80,24,-36],[560,290,70,18,-34],[850,140,80,20,6],[800,240,30,70,20],[950,230,34,80,14],[640,330,60,16,-20],[880,360,90,20,8],[1030,300,40,70,-10],[460,380,70,14,-30]]
DR=[[640,235,60,16,-40],[740,320,26,70,16],[880,230,20,80,16],[1000,190,20,80,10],[830,430,110,16,0],[540,400,90,14,-14],[1050,400,50,26,0]]
def lit(x,y):
  v=-.5
  for L,s in((LG,1.15),(DR,-.7)):
    for a,b,A,B,t in L: c,q=math.cos(math.radians(t)),math.sin(math.radians(t));e=math.hypot(((x-a)*c+(y-b)*q)/A,((y-b)*c-(x-a)*q)/B);v+=s*max(0,min(1,(1.35-e)/.7))
  return max(-1,min(1,v))
HT=[['#0a1c18','#12301f','#1f4a28','#356a32','#5f8f40'],['#0e261c','#1c4326','#33662f','#5a8c3a','#96b850'],['#143220','#2a5a2a','#4b8234','#82ac42','#c4d468']]
wood(K,lambda x:K.step(RG,x),lambda x:490 if x>300 else 470,HT,lit=lit,blend=0,x=(225,1130),seed=3,d=(292,262),step=11,hw=(8,14),size=(2.5,3.1),pocket=.42,clump=.7)
# a stand of dark pointed firs across the middle, and bare tan rock near the top
m=[]
for i in range(34):
  x=500+290*r.random();b=350-(x-560)*.1+r.uniform(-34,30);h=r.uniform(20,38)*(1-.4*abs(x-640)/130)
  for u,q in((.9,.12),(.6,.4),(.3,.75),(.05,1)): m.append([round(x,1),round(b-h*u,1),round(h*.16*q,1),round(h*.17,1)])
m.sort(key=lambda q:q[1]);K.bank(273.2,m,['#0a1c18','#12301f','#1f4a28','#356a32','#5f8f40'],size=2.8,leaf='willow',sway=.1,clump=.5)
for p in([[612,250],[632,241],[655,247],[664,254],[640,262],[618,258]],[[708,290],[732,283],[758,292],[744,299],[722,297]],[[690,262],[704,256],[712,264],[698,272]]): add('relief',depth=276,m='stone',v=.6,outline=p,size=3,edge=2.4,chip=.5,joint=.3,tones=dict(stone=['#4b4238','#75624b','#a68b67','#ccb287','#e6d4ae']))
# dense little town, stepped up the shore, every house its own size and colour
WL=['#f3e4c4','#efc98a','#e8a468','#e7d3b4','#db8a60','#f6f0e0','#eab84f','#d97a55'];RF=['#b0553a','#97472f','#c06b45','#8a4432','#a65f45']
H=[]
for i in range(104):
  u=r.random();x=112+u*660;pk=max(0,1-abs(x-318)/170);H.append((x,489-pk*r.random()*72-r.random()*(22 if x<700 else 6),r.uniform(13,33),r.uniform(9,21)))
for i in range(12): H.append((800+r.random()*270,488-r.random()*7,r.uniform(16,34),r.uniform(9,16)))
H.append((752,452,32,15));H.sort(key=lambda h:h[1])
for i,(x,y,w,h) in enumerate(H):
  d=250-i*.03;n=max(1,int(w/8));K.box(x,y-h,x+w,y+3,r.choice(WL),d,thick=.4,dirt=.8,edge='#8f7862',shapes=[dict(rect=[(j+.3)/n,v,(j+.62)/n,v+.22],color='#4a4a58') for j in range(n) if r.random()<.86 for v in ((.2,.58) if h>14 else (.34,))]+[dict(rect=[.7,0,1,1],color='#5f587c',alpha=.34)])
  q=r.uniform(3,6.5);c=r.choice(RF);t=r.uniform(.05,.3)*w
  K.panel([[x+t,y-h-q],[x+w-t,y-h-q],[x+w+1.5,y-h+1],[x-1.5,y-h+1]],c,d-.01,thick=.3,dirt=1.6,edge='#5c3029',shapes=[dict(rect=[0,.7,1,1],color='#6d382e',alpha=.6)])
  if r.random()<.3: K.bank(round(d-.02,2),[[round(x+w*r.random(),1),round(y-2,1),r.uniform(7,13),r.uniform(5,9)]],['#122a20','#1f4a2c','#3a7034','#6d9c3e','#a9c457'],size=2.4,leaf='round',sway=.1)
K.box(259,404,273,466,'#eed9ae',249.6,thick=.4,edge='#8f7862',shapes=[dict(rect=[.3,.1,.7,.22],color='#3f4056'),dict(rect=[.62,0,1,1],color='#5f587c',alpha=.35)]);K.panel([[265,390],[267,390],[276,405],[256,405]],'#97472f',249.4,thick=.3,edge='#5c3029')
K.bank(246,[[x,486,r.uniform(12,26),r.uniform(4,8)] for x in(160,232,300,372,470,560,640,700,760,820,880,940,1000,1060)],['#163020','#2a5a2c','#4d8a34','#86b83f','#c4dc62'],size=2.4,leaf='round',sway=.15)
K.box(108,489,1140,493,'#7f7a70',245,thick=.4,dirt=3,edge='#57565a')
for x,w in [(250,10),(330,12),(410,9),(520,12),(610,14),(842,11)]: K.panel([[x,489],[x+w,489],[x+w-2,493],[x+2,493]],'#f4f1ea',240,thick=.3,edge='#6f7488')
# ---------- water: dark teal chop, silver breaks left of centre, green shallows beside the pier ----------
def wave(x,y,w,h): # one bent lens of water
  a=r.uniform(-.12,.12);n=5;up=[[round(x-w+2*w*i/n,1),round(y+a*w*(i/n-.5)-h*math.sin(math.pi*i/n)*r.uniform(.7,1.2),1)] for i in range(n+1)];lo=[[round(x+w-2*w*i/n,1),round(y+a*w*(.5-i/n)+h*.5*math.sin(math.pi*i/n)*r.uniform(.2,1),1)] for i in range(1,n)];return up+lo
Z=[dict(p=[[-60,1000],[60,1010],[190,1130],[120,1420],[-60,1420]],c='#1d6b52',soft=50,a=.9),dict(p=[[900,960],[1140,900],[1140,1420],[960,1420]],c='#1c7a58',soft=56,a=.95),dict(p=[[1010,1080],[1140,1060],[1140,1300],[1040,1290]],c='#3f9a5c',soft=36,a=.6)]
for i in range(620):
  k=r.random()**.75;y=500+k*k*880;s=(y-486)/300;x=r.uniform(-40,1120);Z.append(dict(p=wave(x,y,r.uniform(10,30)*(.25+s),r.uniform(1.4,4)*(.25+s)),c=r.choice(['#082a3e','#0b3448','#0a3a44']) if r.random()<.62 else r.choice(['#2b7590','#33829a','#24696f']),soft=.9+1.6*s,a=r.uniform(.3,.62)))
for i in range(210):
  k=r.random()**.7;y=503+k*k*420;s=(y-486)/300;x=r.gauss(330,120-40*k);Z.append(dict(p=wave(x,y,r.uniform(7,20)*(.25+s),r.uniform(.7,1.8)*(.3+s)),c=r.choice(['#cfe2ee','#a9c9dd','#e8f1f4']),soft=.7,a=r.uniform(.35,.8),hard=1))
add('water',wave=1.1,amp=1.25,reflect=.16,bend=3.2,ripple=.35,rippleSize=.5,glint=.5,tint='#8fb4c0',stops=[[492,'#2a6684'],[540,'#1d5472'],[700,'#154a63'],[900,'#114455'],[1100,'#135048'],[1364,'#1a6148']],zones=Z)
# ---------- pier ----------
C1=['#a3937f','#8b7f72','#b5a58e','#776c62','#988673']
def deck(d0,d1,half,cols):
  d=d0;L={c:[] for c in cols}
  while d<d1-.03:
    w=r.uniform(.085,.125);x=half(d);a,b=-x-r.uniform(-.015,.04),x+r.uniform(-.015,.04);t=r.uniform(-.007,.007);L[r.choice(cols)].append([a,TOP+t,d+w/2,b,TOP-t,d+w/2+r.uniform(-.008,.008),w-r.uniform(.009,.017),.035]);d+=w
  for c,l in L.items(): K.beams(l,c)
hw=lambda d:1.16 if d<3.12 else 1.08 if d<3.24 else .98 if d<3.36 else .9 if d<3.5 else .85 if d<4.42 else .76 if d<4.5 else .69
deck(1.25,5.35,hw,C1)
K.beams([[x,TOP-.12,1.3,x,TOP-.12,3.2,.1,.16] for x in(-1.0,0,1.0)]+[[x,TOP-.12,3.3,x,TOP-.12,4.4,.1,.16] for x in(-.76,.76)]+[[x,TOP-.12,4.4,x,TOP-.12,5.3,.1,.16] for x in(-.6,.6)]+[[x,TOP-.1,d,x,-.5,d,.12,.12] for x,d in((-.6,5.2),(.6,5.2),(-.76,4.3),(.76,4.3))],'#4a3b33')
# stains, cracks and round nail heads
0 and K.beams([[x,TOP+.0215,d,x+w,TOP+.0215,d+r.uniform(-.01,.01),r.uniform(.03,.06),.003] for x,d,w in [(r.uniform(-1,.9)*hw(d),d,r.uniform(.05,.17)) for d in [1.5+3.7*r.random() for _ in range(26)]]],'#7a5240')
K.beams([[x,TOP+.022,d,x+w,TOP+.022,d+r.uniform(-.012,.012),r.uniform(.002,.004),.003] for x,d,w in [(r.uniform(-1,.7)*hw(d),d,r.uniform(.12,.42)) for d in [1.4+3.6*r.random() for _ in range(70)]]],'#75685d')
d=1.5
while d<4.2:
  for x in((-1.02,-.52,0,.5,1.0) if d<3.1 else (-.72,0,.72)):
    if r.random()<.72: a=x+r.uniform(-.05,.05);K.tube([a,TOP+.026,d],[a,TOP+.0,d],.017,'#3a3230',cap=1)
  d+=r.uniform(.1,.13)
# every post runs 40 cm below the water line, so no foot can show in the air
for A,B,d,w,c,q in [((373,537),(389.8,968.8),5.9,20,'#b18a5e',1),((693,539),(698.8,968.8),5.9,20,'#b8905f',1),((277,560),(292.9,1104.5),4.5,36,'#9a744d',1),((772,557),(775.8,1104.5),4.5,37,'#ab8356',1),((66,598),(117.3,1372.5),3.0,76,'#70503a',.7),((1006,601),(974.6,1372.5),3.0,72,'#2f2623',.6)]: K.post(A,B,d,w,c,cap=1,taper=1.12,grain=.7,rough=q)
add('shadow',poly=[[-.02,1.2],[.08,1.75],[.0,2.1],[.2,2.5],[.42,2.85],[.5,3.3],[.9,3.6],[1.7,3.4],[1.8,1.2]],Y=TOP,rough=.09,step=.1,up=12)
S=dict(kind='photo',gusts=[[.6,.35,.6,1.3],[2.6,.7,.5,1.3],[4.4,1.0,.45,1.4],[6.4,.8,.45,1.5],[8.6,1.05,.45,1.4],[10.6,.5,.6,1.5]],id='lake_pier',seed=21,axis=[540,490],profile=dict(place='rural-station',light='clear-day',why='an old pier on a mountain lake, hard high sun, deep blue sky with one real cloud'),
 photo=dict(width=1080,height=1364,horizon=490,fov=62,eye=2.2,near=.6),
 plan=dict(foreground='worn planks and crooked posts',midground='dark choppy lake, dense village on the far shore',background='one dark wooded hill, blue hills, cumulus',camera='slow push along the pier',moving='chop, leaves on the hill, cloud'),
 sun=dict(SUN,az=-122,el=48),shadowArea=dict(x=0,z=-4,size=8,close=True),ground=dict(none=1),haze=dict(color='#9fc0d6',density=.0004),
 sky=dict(SKY,stops=[[0,'#2f77bb'],[.4,'#4a90cc'],[.75,'#86b8dc'],[1,'#bcd9ea']],exact=1,clouds=[cumulus([[30,240,40],[-6,200,50]],3),cumulus([[425,60,42],[440,110,54],[330,150,60],[390,180,80],[500,150,56],[560,160,46],[250,190,54],[205,240,48],[290,250,84],[400,260,80],[490,220,66],[170,270,40]],5),cumulus([[300,340,50],[250,350,34],[350,345,40]],6)]),
 builds=K.B,camera=dict(x=[-.06,.06],y=[0,.05],forward=[0,.22],pan=[-.3,.3],seconds=12),focus=[9],aperture=0,wind=.8,bloom=BLOOM,look=dict(LOOK,contrast=1.08))
save(S)
