# Red arched bridge over an autumn river. Read by eye from a 1080 x 1500 view of the photo.
# Contract: empty cream haze for a sky, low amber light, one gold slope falling from the left, tall cedars right, dark lower river. No blue, no clouds, no floating leaves.
from kit import *
import random
r=random.Random(6);K=Land(1080,1500,640,50,9.0,540);K.fine=1;add=K.add
RUST=['#2e1a18','#5c2e1c','#96501f','#cf8330','#f3bd5c'];OCH=['#33241a','#6b4a1e','#a87a26','#dcae3c','#f8da7c'];OLV=['#1f1a10','#43371a','#756026','#a88a36','#dcc163'];GLD=['#4a321a','#94651f','#d19a2c','#f0c44a','#fde695'];RED=['#321316','#6d1c1b','#a93222','#dc5a2c','#f69a55'];GRN=['#10180f','#1f2d18','#38481f','#67702c','#a8a044'];BRN=['#1f1614','#41291d','#6d4527','#9c6a34','#cf9a50']
RUST,OCH,OLV,GLD,RED,GRN,BRN=dull([RUST,OCH,OLV,GLD,RED,GRN,BRN],.66,.76)   # anime autumn is quiet: soft, close tones
PALE=['#c79a55','#d8b069','#e6c582','#f0d69c','#f8e6bb'];MID=['#8a5a26','#b98432','#d9a745','#edc566','#fae09a']
PALE,MID=dull([PALE,MID],.74,.92,.6)
KP=dict(keep=1)
add('mountain',depth=2600,foot=720,order=-8,tones=['#dfcdb2','#e4d4ba','#e9dbc4','#eee2ce','#f3e9d8'],ridge=[[340,640],[430,600],[500,578],[560,566],[620,574],[700,600],[800,630]],mist=.2,air=0,haze='#efe0c6',veils=[],lights=[])
# the slope: pale and small far away, dark gold and big near us
SL=[[-60,-300],[120,40],[236,190],[314,392],[372,460],[404,502],[450,560],[507,640],[560,668],[620,672]]
wood(K,lambda x:K.step([[300,560],[420,570],[507,642],[600,668],[700,652],[800,640]],x),lambda x:724,[PALE,['#b98f52','#cfa662','#e0bd79','#ecd092','#f6e3b4']],pocket=.36,d=(170,150),step=12,hw=(13,18),x=(330,800),size=(2.6,3),seed=2,mix=1,sway=.2)
wood(K,lambda x:K.step(SL,x),lambda x:730 if x<470 else 0,[OCH,MID,GLD,RUST],pocket=.34,d=(128,100),step=22,hw=(24,34),x=(-40,500),size=(3.4,4.4),leaf=('broad','round'),seed=5,mix=1.2,lit=lambda x,y:max(-1,min(1,(x-150)/260)),sway=.3,open=1)
add('bark',depth=99,tones=['#1c1210','#2f1f18','#4b3324','#6d4d33','#8f6c49'],list=[dict(p=[[60,740],[120,640],[200,590],[300,560]],w=[10,2]),dict(p=[[150,612],[230,520],[330,500]],w=[7,1.6]),dict(p=[[20,740],[60,600],[150,480],[260,430]],w=[12,2]),dict(p=[[120,520],[170,420],[270,350]],w=[6,1.6])])
wood(K,lambda x:470,lambda x:740,[RUST,OCH,RED,OLV],pocket=.36,d=(96,84),step=26,hw=(20,34),x=(-40,330),size=(4,5),leaf=('broad','broad'),seed=8,mix=1.6,sway=.4,open=1,density=.8,inside=lambda x,y:r.random()<.7)
# ---------- right: tall cedars, straight trunks, boughs in flat clumps ----------
C1=['#241d10','#4c3d17','#836a24','#bb9833','#ecd070'];C2=['#1c1a10','#383016','#665424','#9c8130','#d6b95c'];C3=['#33270f','#6b521a','#a88529','#d8b23e','#f7e08a'];C1,C2,C3=dull([C1,C2,C3],.7,.82)
def cedar(x,base,h,w,d,sd,lean=0,crown=.72):
  q=random.Random(sd);A=dict(cls='conifer',base=[x,base],top=base-h,cr=w*.5,cx=x+lean);tw=max(4,w*.085)
  add('bark',depth=d+.5,wind=A,tones=['#2a1812','#4b2d1f','#7a4c31','#a87148','#d29f6c'],list=[dict(p=[[x,base],[x+lean*.5,base-h*.5],[x+lean,base-h*.98]],w=[tw,tw*.35])]+[dict(p=[[x+lean*u,base-h*u],[x+lean*u+s*w*.34*(1.1-u),base-h*(u+.03)]],w=[tw*.4,1.2]) for u,s in [(q.uniform(.3,.9),q.choice((-1,1))) for _ in range(9)]])
  G=[[],[],[]];u=1-crown
  while u<1.0:
    k=(u-1+crown)/crown;half=w*.5*(1-k)**.6*(.75+.35*math.sin(k*9+sd));
    for s in(-1,1,-.5,.5):
      if q.random()<.2: continue
      o=half*q.uniform(.25,.75);G[q.randrange(3)].append([round(x+lean*u+s*o,1),round(base-h*u+q.uniform(-7,7),1),round(max(8,half*q.uniform(.34,.62)),1),round(max(7,h*.02*q.uniform(.8,1.5)),1)])
    u+=.021+.02*q.random()
  for i,(g,t) in enumerate(zip(G,(C2,C1,C3))):
    if g: K.bank(round(d-i*.12,2),g,t,wind=A,size=round(4.1+w*.004,2),leaf='willow',also=[(C1,C3,C2)[i]],open=1,gap=.3,twig='#3a2517',sway=.35,seed=sd+i,clump=.6,pocket=.4,density=1.5)
cedar(700,712,360,170,98,1,6);cedar(660,716,250,120,102,2,-4);cedar(765,714,400,180,96,3,8);cedar(856,716,455,200,92,4,-8,.66);cedar(812,716,330,150,94,5);cedar(1090,730,860,300,80,6,-20,.8);cedar(985,726,700,240,84,7,10,.76);cedar(1040,726,560,230,82,8,0,.8)
RM=dict(cls='heavy',base=[960,760],top=500,cr=190)
wood(K,lambda x:K.step([[600,690],[800,640],[930,520],[1000,500],[1120,560]],x),lambda x:744,[RUST,RED,GLD,OCH],pocket=.34,d=(79,70),step=20,hw=(18,28),x=(600,1120),size=(3.8,4.6),leaf='broad',wind=RM,seed=11,mix=1.5,sway=.5,open=1)
add('bark',depth=74,wind=RM,tones=['#1c1210','#2f1f18','#4b3324','#6d4d33','#8f6c49'],list=[dict(p=[[1000,740],[985,640],[940,560]],w=[8,2]),dict(p=[[996,680],[1040,600],[1080,560]],w=[6,1.6])])
# ---------- river ----------
def wave(x,y,w,h,t=0):
  c,s=math.cos(t),math.sin(t);n=5;pt=lambda u,v:[round(x+u*c-v*s,1),round(y+u*s+v*c,1)]
  return [pt(-w+2*w*i/n,-h*math.sin(math.pi*i/n)*r.uniform(.7,1.2)) for i in range(n+1)]+[pt(w-2*w*i/n,h*.6*math.sin(math.pi*i/n)*r.uniform(.2,1)) for i in range(1,n)]
Z=[dict(p=[[330,810],[540,810],[560,900],[600,1010],[560,1190],[330,1210]],c='#c3d0d0',soft=40,a=.75),dict(p=[[640,1060],[800,1110],[940,1150],[1120,1210],[1120,1560],[420,1560],[470,1400],[560,1270]],c='#171f14',soft=52,a=.93),dict(p=[[240,1170],[380,1150],[400,1230],[380,1400],[480,1470],[200,1470]],c='#141a14',soft=30,a=.9),
 dict(p=[[560,1190],[690,1160],[720,1240],[690,1350],[600,1380],[550,1290]],c='#6e5a22',soft=44,a=.5),dict(p=[[500,900],[580,960],[690,1050],[640,1070],[560,1010]],c='#5b5228',soft=22,a=.65)]
for i in range(520):   # broken strokes that follow the bend
  y=815+660*r.random()**.8;s=(y-740)/300;c=430+max(0,y-1000)*.42;x=c+r.gauss(0,90+max(0,y-900)*.34);t=.06+.5*max(0,min(1,(y-960)/300))*(1 if x>c else .3);dark=y>1180 and x>560
  Z.append(dict(p=wave(x,y,r.uniform(9,30)*(.35+s*.8),r.uniform(1,2.8)*(.4+s*.6),t),c=r.choice(['#34402c','#46503a','#0e140e','#5d6440'] if dark else ['#f0f0e6','#dfe6e2','#6d8488','#54696c','#8fa3a3']),soft=.8+s,a=r.uniform(.25,.6)))
for cx,cy,sx,sy,n,cs in((630,1265,62,80,150,dull(['#a5822c','#c79c36','#7d6424','#dcb74c'],.7,.85)),(985,1435,38,40,80,dull(['#a62c1c','#c8452c','#7c2016','#dc6a40'],.72,.85)),(872,1470,26,34,34,['#8fa3ac','#b4c4ca']),(800,1200,110,26,60,['#6e5a22','#8d7028','#4c4a22'])):   # trees mirrored in moving water: only broken strokes
  for i in range(n): x,y=r.gauss(cx,sx*.6),r.gauss(cy,sy*.6);Z.append(dict(p=wave(x,y,r.uniform(8,30),r.uniform(1.6,4),r.uniform(-.05,.16)),c=r.choice(cs),soft=1.2,a=r.uniform(.45,.85)))
F=[]
for i in range(46): y=808+r.random()**1.2*165;x=430+(y-808)*.28+r.gauss(0,52);F.append(dict(p=[[x-r.uniform(14,40),y+r.uniform(-3,3)],[x,y+r.uniform(-4,4)],[x+r.uniform(14,40),y+r.uniform(-2,6)]],w=r.uniform(4,10),a=r.uniform(.6,.95),soft=3))
add('water',wave=1.3,amp=1.1,reflect=.1,bend=3.5,ripple=0,glint=.4,run=1.2,lace=1.6,tint='#b8a67a',stops=[[790,'#d9dcd2'],[900,'#a9b8b6'],[1040,'#7f9294'],[1200,'#556360'],[1500,'#222a20']],zones=Z,foam=F,foamColor='#fffaf0',foamShade='#c9d4d0')
ST=['#15120f','#2f2820','#544838','#80704f','#b8a06a']
DD=lambda y:K.dist(540,y)
def boulder(x,y,a,b,moss=1,**k):
  crag(K,x,y,a,b,DD(y+b*.7),ST,r,box=.55,lit=.72,sun=-1,**k)
  if moss: K.bank(round(DD(y+b*.7)-.2,2),[[x-a*.1+r.uniform(-.2,.2)*a,y-b*.7,a*.6,b*.24]],GRN,size=max(2.2,a*.05),leaf='round',sway=.05,density=.8)
for x,y,a,b,m in((404,888,20,11,0),(470,862,11,6,0),(446,910,14,9,1),(535,908,38,30,1),(500,846,16,9,0),(380,850,14,8,0),(590,930,22,16,1),(425,838,10,5,0)): boulder(x,y,a,b,m)
# ---------- bridge: heavier, higher, running on into the right bank ----------
VM='#c23a26';VD='#8f2a20';BD=48;K0,K1=-13.4,18.4
yb=lambda X:5.75-2.05*(abs(X-1.2)/14.6)**2;dz=lambda X:BD+X*.10
N=40;seg=[(K0+(K1-K0)*i/N,K0+(K1-K0)*(i+1)/N) for i in range(N)]
def arc(dy,w,h,c,o=0,**k): K.beams([[a,yb(a)+dy,dz(a)+o,b,yb(b)+dy,dz(b)+o,w,h] for a,b in seg],c,**k)
arc(-1.25,.7,1.15,'#2f2621',o=.55);arc(-.55,.9,.34,'#4c3b2c',o=0);arc(-1.75,.5,.16,'#51402f',o=.3);arc(-.12,4.8,.14,'#5a4836',o=2.8);arc(-.2,.4,.3,'#6d2a20',o=-.12,fresh=1)
arc(.12,.34,.3,VD,fresh=1);arc(.52,.2,.2,VM,fresh=1);arc(.86,.16,.16,VM,fresh=1);arc(1.26,.34,.28,VM,fresh=1);arc(1.42,.42,.07,'#dc5a38',fresh=1);arc(1.2,.3,.24,VD,o=5.2,fresh=1);arc(.6,.18,.18,VD,o=5.2,fresh=1)
K.beams([[X,yb(X)+.05,dz(X)-.02,X,yb(X)+1.2,dz(X)-.02,.2,.2] for X in [K0+.5+i*.78 for i in range(40)]],VM,fresh=1)
for i in range(11):   # drips and worn paint
  X=r.uniform(-12,14);K.beams([[X,yb(X)-.35,dz(X)-.45,X+.02,yb(X)-r.uniform(.8,1.5),dz(X)-.1,.1,.03]],'#1c1613')
for X in(-13.2,-10.6,-5.2,-.6,2.6,6.8,11.2,15.2):
  K.tube([X,yb(X)+1.75,dz(X)-.08],[X,yb(X)-.3,dz(X)-.08],.44,VM,cap=1);x,y=K.px(X,yb(X)+1.86,dz(X)-.08);f=K.F/dz(X)
  add('disc',at=[x,y-f*.05],r=f*.24,depth=dz(X)-.12,thick=.2,color='#2f3b30');K.post([x,y-f*.62],[x,y-f*.06],dz(X)-.12,f*.17,'#5d6b45',cap=1,taper=1.9)
PS='#7d6d50'
for X,y1 in((-6.4,-.8),(-5.1,-.8),(7.3,.2),(8.5,.2),(10.6,1)):
  K.tube([X,yb(X)-1.7,dz(X)+.7],[X,y1,dz(X)+.7],1.05,PS,cap=1,rough=.22,grime=1,grain=.6);K.tube([X,yb(X)-1.7,dz(X)+4],[X,y1,dz(X)+4],1.0,'#4e4332',cap=1,rough=.22)
for a,b in((-7.2,-4.3),(6.4,11.5)): K.beams([[a,yb((a+b)/2)-1.95,dz(a)+.6,b,yb((a+b)/2)-1.95,dz(b)+.6,1.2,.62]],'#8c7a59');K.beams([[a+.4,2.2,dz(a)+.7,b-.4,2.2,dz(b)+.7,.5,.5]],'#5f523c')
# moss and stains on the stone
for X in(-6.4,-5.1,7.3,8.5,10.6): x,y=K.px(X,1.2 if X<0 else 2.2,dz(X)+.1);K.bank(dz(X)+.05,[[x-6,y,9,20],[x+6,y+22,12,16]],GRN,size=2.6,leaf='round',sway=.05,density=.8,open=1)
# ---------- right bank: rough, steep, uneven edge ----------
WR=[[480,908],[577,972],[640,1030],[700,1062],[777,1108],[850,1130],[916,1152],[1000,1186],[1120,1222]]
WT=[[560,835],[640,810],[720,850],[800,860],[900,800],[980,770],[1120,760]]
dr=lambda y:K.step([[780,58],[900,52],[980,43],[1080,33],[1220,26]],y)
K.bank(60,[[640,900,90,50],[760,960,120,80],[900,980,140,120],[1050,1000,120,150]],['#120e0c','#1f1712','#2e2219','#443222','#5f472e'],size=5,leaf='broad',sway=.05)
wood(K,lambda x:K.step(WT,x),lambda x:K.step(WR,x)-8,[BRN,RUST,OLV,OCH,GRN],step=20,hw=(13,27),x=(560,1130),size=(3.4,5.4),leaf=('broad','round'),dep=dr,seed=21,mix=2.4,sway=.5,open=1,inside=lambda x,y:r.random()<.8)
add('bark',depth=33,tones=['#1c1210','#2f1f18','#4b3324','#6d4d33','#8f6c49'],list=[dict(p=[[x,y],[x+dx*.5,y-h*.6],[x+dx,y-h]],w=[4,1]) for x,y,dx,h in [(r.uniform(640,1060),0,r.uniform(-50,50),r.uniform(50,110)) for _ in range(15)] for y in [K.step(WR,x)-r.uniform(20,150)]])
for i in range(17):
  x=590+i*31+r.uniform(-12,12);y=K.step(WR,x)-r.uniform(-4,14);s=.7+i*.035;boulder(x,y,r.uniform(16,34)*s,r.uniform(12,24)*s,r.random()<.4)
wood(K,lambda x:K.step(WR,x)-34,lambda x:K.step(WR,x)-2,[GRN,OLV,BRN],step=14,hw=(9,17),x=(600,1130),size=(3.6,5),leaf=('round','broad'),dep=lambda y:dr(y)-1.2,seed=23,mix=2,sway=.6,inside=lambda x,y:r.random()<.55)
# ---------- left bank: tall, overgrown, dark at the foot ----------
LE=[[700,300],[780,356],[960,372],[1030,412],[1120,420],[1170,390],[1220,270],[1340,262],[1390,330],[1440,470],[1500,560]]   # right edge of the leaves for each height
dl=lambda y:K.step([[700,50],[900,40],[1100,30],[1250,22],[1400,16],[1500,13]],y)
K.bank(47,[[70,980,200,140],[230,1030,120,100],[100,1200,160,160]],['#100d0b','#1b1511','#281f17','#3a2b1d','#523d28'],size=6,leaf='broad',sway=.05)
for x,y,a,b in((318,1040,60,62),(364,1088,50,48),(300,1130,56,40),(398,1120,30,26)): crag(K,x,y,a,b,30.5+(1130-y)*.03,ST,r,box=.6,lit=.6,sun=-1)
K.bank(29.6,[[340,1000,44,16],[376,1050,30,12],[402,1104,24,9]],GRN,size=4,leaf='round',sway=.1)
# the left bank: separate shrubs, one behind the other, each with its own stems, colour, light top and dark foot
MOS=['#101a10','#22331a','#43571f','#7d8a30','#bdbb58'];LIM=['#1a2612','#3c5018','#75831f','#b6b23a','#ecdf84'];COP=['#1f110f','#4a2116','#8a441f','#c97a30','#f3bb66'];WINE=['#220f12','#4d1719','#8a2a20','#c5502c','#f0915a']
MOS,LIM,COP,WINE=dull([MOS,LIM,COP,WINE],.62,.74)
SB=['#130d0c','#241813','#3d2a1f','#5f4331','#86654a']
def shrub(x,y,w,h,d,T,sd,size,n=9,lean=0,leaf='broad',dens=.66,foot=1):
  q=random.Random(sd)
  if foot: K.bank(round(d+1.2,2),[[x+q.uniform(-.3,.3)*w,y-h*.2,w*.62,h*.26],[x-w*.35,y-h*.1,w*.4,h*.2],[x+w*.35,y-h*.1,w*.4,h*.2]],[T[0][0],T[0][0],T[0][1],T[0][1],T[0][2]],size=size*1.05,leaf=leaf,sway=.35,seed=sd)
  tips=[]
  for i in range(n): a=-math.pi*(.08+.84*(i+q.uniform(.2,.8))/n);u=q.choice((.62,.8,.95,1.08,1.2))*q.uniform(.92,1.06);tips.append((x+math.cos(a)*w*u+lean*h*.3,y+math.sin(a)*h*u*(.86+.2*abs(math.sin(a)))))
  q.shuffle(tips);A=dict(cls='whippy',base=[x,y],top=y-h,cr=w,cx=x+lean*h*.2)
  spray(K,grow(q,(x,y),tips,max(2.2,h*.03),sub=3),d,T,q,size=size,rad=(size*1.9,size*4),gap=size*2.4,dim=lambda Y:(Y-(y-h*.72))/(h*.95),bark=SB,dens=dens,leaf=leaf,wind=A,piece=max(46,h*.42))
shrub(60,930,150,190,43,[MOS,OLV,LIM],101,4.6);shrub(215,940,120,190,41,[COP,RUST,GLD],102,4.6);shrub(-10,1010,130,170,38,[WINE,RED,COP],103,5)
shrub(290,1010,92,120,34,[LIM,MOS,OLV],104,5);shrub(120,1110,165,200,31,[GLD,OCH,LIM],105,5.6);shrub(-20,1190,130,190,27,[MOS,LIM,OLV],106,6.2)
shrub(300,1190,104,140,26.5,[COP,RUST,WINE],107,6);shrub(175,1290,130,170,22.5,[MOS,OLV,LIM],108,6.8);shrub(20,1360,130,190,18.5,[COP,GLD,RUST],109,8)
add('ferns',list=[[262,1100,64,29.5,0],[345,1200,58,25.6,1],[90,1215,74,25,0],[230,1330,84,20.5,1],[110,1392,92,17.6,0],[300,1392,80,17.2,2],[395,1440,66,15.6,1]],tones=dull([['#1a2210','#3a4a18','#75801f','#c2b542'],['#2a1a10','#6a3c18','#b8742a','#eec06a'],['#28120f','#6d2a18','#b5502a','#eb9a58']],.62,.74),kinds=5)
add('tufts',list=[[r.uniform(-20,500),y,r.uniform(74,128),round(K.step([[1390,17.4],[1540,12.4]],y),2),r.randrange(3)] for y in sorted(r.uniform(1425,1550) for _ in range(46)) if 1],tones=dull([['#2a1510','#6b3218','#b8662a','#f0b566'],['#2e1c10','#7a4a1c','#c08a34','#f2d48a'],['#2b1210','#6e2418','#ad4526','#e58c50']],.62,.76),n=54,plume=.12)
K.bank(18.3,[[x,y,70,44] for x,y in((180,1440),(260,1440),(340,1452),(420,1470),(490,1492),(140,1490),(230,1500),(320,1500),(400,1510),(470,1525))],['#120c0b','#1d1310','#2b1c14','#3d281a','#543823'],size=5,leaf='broad',sway=.05,seed=66);K.bank(17.9,[[x,1452+q,60,34] for x,q in((-10,0),(80,10),(170,0),(260,16),(350,30),(430,52))],BRN,also=[RUST],size=6,leaf='broad',sway=.3,seed=64)
shrub(40,1500,120,150,11.6,[LIM,MOS],110,12,n=8,foot=0)
# leaves behind both ends of the bridge, so no water shows through there
K.bank(56,[[x,y,46,34] for x,y in((-10,770),(50,780),(110,790),(170,800),(20,830),(90,840))],RUST,also=[OCH,BRN],size=4.6,leaf='broad',sway=.4,seed=61);K.bank(62,[[x,y,40,30] for x,y in((985,752),(1040,770),(1090,790),(1060,740))],RUST,also=[OCH],size=4.4,leaf='broad',sway=.4,seed=62)
K.bank(46.6,[[20,930,110,90],[60,1060,130,120],[130,1180,140,110]],BRN,also=[RUST],size=5,leaf='broad',sway=.2,seed=63)
# ---------- the big maple over the upper left: a full crown on forking limbs ----------
WB=['#17100f','#2b1c18','#4b3226','#74533c','#a27c58'];MA=dict(cls='heavy',base=[-20,900],top=-90,cr=370,cx=20)
add('bark',depth=33.4,tones=WB,wind=MA,list=[dict(p=[[-40,900],[-4,640],[16,400],[26,180],[50,-80]],w=[62,24])])
def bough(q,x,y,tx,ty,w,n=5):
  dx,dy=tx-x,ty-y;l=math.hypot(dx,dy);P=lambda t:[round(x+dx*t,1),round(y+dy*t-.13*l*math.sin(math.pi*t)+.05*l*t*t,1)];L=[dict(p=[P(t) for t in(0,.25,.5,.75,1)],w=[w,max(2.2,w*.16)],**{'from':.2},n=3)]
  for i in range(n):
    t=.2+.72*(i+q.random()*.8)/n;s=1 if i%2 else -1;a=math.atan2(dy,dx)+s*q.uniform(.5,1.05);m=l*q.uniform(.24,.42)*(1.15-.5*t);bx,by=P(t);c=[round(bx+math.cos(a)*m*.5,1),round(by+math.sin(a)*m*.5-m*.05,1)];e=[round(bx+math.cos(a)*m,1),round(by+math.sin(a)*m+m*.1,1)];L.append(dict(p=[[bx,by],c,e],w=[max(3.4,w*.42),max(1.7,w*.12)],sub=1,**{'from':.1},n=3))
  return L
q=random.Random(77)
for i,(x,y,tx,ty,w,d,T) in enumerate(((22,250,250,40,20,33,[OCH,RUST,GLD]),(30,60,300,-30,16,32.8,[GLD,OCH,RUST]),(16,420,300,250,24,32.4,[RUST,OCH,RED]),(20,330,345,140,22,31.8,[GLD,OCH,RUST]),(26,170,360,30,18,31.2,[RUST,GLD,OCH]),(10,500,270,390,18,30.8,[OCH,GLD,OLV]),(6,560,215,510,14,30.4,[RUST,RED,OCH]),(24,240,-60,120,14,30.2,[OCH,RUST]),(14,430,-70,360,14,30,[GLD,RUST]),(40,20,150,-70,12,29.8,[RUST,OCH]),(2,600,130,600,10,29.4,[OCH,OLV,RUST]))):
  spray(K,bough(q,x,y,tx,ty,w,6),d,T,q,size=5.2,rad=(14,30),gap=12,bark=WB,dens=.8,leaf='broad',wind=MA,piece=84)
S=dict(kind='photo',gusts=[[.6,.35,.6,1.3],[2.6,.7,.5,1.3],[4.4,1.0,.45,1.4],[6.4,.8,.45,1.5],[8.6,1.05,.45,1.4],[10.6,.5,.6,1.5]],id='autumn_bridge',seed=41,axis=[540,640],profile=dict(place='rural-station',light='clear-day',why='a red arched bridge in high autumn, warm haze and low amber sun'),
 photo=dict(width=1080,height=1500,horizon=640,fov=50,eye=9,near=2),
 plan=dict(foreground='overgrown bank, maple limbs',midground='heavy red bridge on stone piers, river with dark boulders',background='gold slope, tall cedars, cream haze',camera='slow slide and rise',moving='current, riffles, boughs, twigs',removed='visitors on the bridge'),
 sun=dict(az=-118,el=34,ground='#7a6a5c',shade='#8a7a68',lit='#ffe9ba',gain=1.16,power=3.1),shadowArea=dict(x=0,z=-46,size=36,close=True),ground=dict(none=1),haze=dict(color='#ecd9b4',density=.0021),
 sky=dict(stops=[[0,'#e9d9bd'],[.5,'#f0e3cb'],[1,'#f8eedb']],exact=1,clouds=[]),
 builds=K.B,camera=dict(x=[.3,-.3],y=[0,.25],forward=[0,.7],pan=[.1,-.1],seconds=12),focus=[46],aperture=1,wind=.9,bloom=BLOOM,look=dict(LOOK,inkFade=[60,110],greenAir=0,saturation=.97,warm=.95,line='#2a1a16',shade='#4a3a34'))
save(S)
