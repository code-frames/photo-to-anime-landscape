# Red gates over old boulder steps in a dark, damp wood. Read by eye from a 1080 x 1440 view of the photo.
# Contract: sky only as small white holes, wet dark round stones, leaning cloth banners, thick rusty rails, real ferns. No rope, no paper, no open sky.
from kit import *
import random
r=random.Random(12);K=Land(1080,1440,980,60,1.6,525);K.fine=1;add=K.add
P=lambda x,y:[round((x-61)*1.327,1),round((y-43)*1.327,1)]
X_=lambda x:(x-61)*1.327;Y_=lambda y:(y-43)*1.327
DP=[[560,40],[620,30],[700,20],[790,13],[880,9.4],[980,7],[1100,5],[1240,3.9],[1440,3.0]]
dep=lambda y:K.step(DP,y)
def lx(y): return K.step([[470,452],[560,436],[640,418],[720,392],[800,352],[900,318],[960,236],[1130,190]],y/1.327+43)
def rx(y): return K.step([[470,498],[560,560],[640,592],[720,640],[800,642],[900,660],[960,740],[1130,800]],y/1.327+43)
NT=['#070d0d','#0d1a17','#162b20','#25432a','#446634'];DK=['#0a1413','#12261f','#1f3f2a','#356234','#669044'];MD=['#10231c','#1d3f2a','#33632f','#639038','#a9bf52'];LT=['#2a4a22','#527a2a','#8aa838','#c3cf58','#f2f0a4'];WM=['#4a5a24','#829034','#b9b94a','#e2dc7c','#fdf8c8']
# ---------- closed wood behind, with white light only in small holes ----------
add('panel',quad=[[-200,300],[1280,300],[1280,1500],[-200,1500]],bg='#0b1512',depth=62,thick=.01,soft=1,edge='#0b1512',dirt=0)
wood(K,lambda x:-60,lambda x:820,[MD,LT,WM],d=(60,54),step=40,hw=(40,46),x=(-40,1120),size=(5,6),leaf=('broad','round'),seed=2,mix=1.5,sway=.4,open=1,lit=lambda x,y:max(-1,min(1,.9-(y)/330-abs(x-480)/900)),inside=lambda x,y:y>260 or r.random()<.8,density=.95)
TW=['#090b0d','#12151a','#1f2426','#363b36','#5b6050']
limb=[dict(p=[[470,700],[452,480],[430,300],[372,170],[330,40],[340,-60]],w=[40,18],**{'from':2}),dict(p=[[432,300],[500,200],[590,150],[700,140],[800,90]],w=[18,3],**{'from':.35}),dict(p=[[372,170],[290,120],[220,60],[150,50]],w=[14,3],**{'from':.3}),dict(p=[[350,90],[420,40],[520,20],[600,-30]],w=[12,3],**{'from':.3}),dict(p=[[590,150],[640,90],[720,40],[760,-30]],w=[8,2]),dict(p=[[470,240],[540,250],[640,220]],w=[8,2]),dict(p=[[330,40],[270,0],[200,-30]],w=[9,2]),dict(p=[[290,120],[230,150],[160,140]],w=[6,2]),dict(p=[[790,700],[800,420],[760,200],[790,-60]],w=[22,14],**{'from':2}),dict(p=[[766,240],[840,150],[930,110]],w=[9,2]),dict(p=[[60,640],[96,300],[70,60],[90,-60]],w=[34,20],**{'from':2}),dict(p=[[92,240],[170,170],[260,190]],w=[12,2])]
for lb,dd,A in((limb[:8],46,dict(cls='heavy',base=[470,900],top=-60,cr=420,cx=400)),(limb[8:10],46.4,dict(cls='whippy',base=[790,900],top=-60,cr=240)),(limb[10:],45.7,dict(cls='heavy',base=[60,900],top=-60,cr=260))):   # three trees, each with its own wind
  spray(K,lb,dd,[MD,LT,WM,DK,LT],r,size=5,rad=(12,28),gap=12,bark=TW,dens=.8,sway=.9,pocket=.34,wind=A,piece=80)
wood(K,lambda x:240+80*math.sin(x/170),lambda x:900,[NT,DK,MD],d=(43,34),step=34,hw=(30,40),x=(-40,1120),size=(5,6.5),leaf=('broad','round'),seed=4,mix=1.1,sway=.4,open=1,lit=lambda x,y:max(-1,min(1,.5-(y-240)/300)),inside=lambda x,y:abs(x-520)>70+max(0,(700-y))*.12 or y<470)
# ---------- gates, every one set a little differently ----------
VM='#cf4722';VD='#a83819'
FEET=[]   # every foot that must stand in the ground: x, y, width, depth
def reach(a,b,y): return (a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]),y)   # the same leaning line, carried on to height y
def gate(d,L0,L1,R0,R1,w,T,TW_,B,bw,plq=None,c=VM,c2=VD,foot=None):
  for a,b in((L0,L1),(R0,R1)):
    ty=T[0][1]+(T[1][1]-T[0][1])*(a[0]-T[0][0])/(T[1][0]-T[0][0]);a2=reach(a,b,ty+1);b2=reach(a,b,foot or b[1]+6)   # the top always meets the beam, the foot goes into the soil
    K.post(P(*a2),P(*b2),d,w,c,cap=1,taper=1.1,rough=.1,grime=.9);FEET.append((*b2,w/1.327,d))
  K.post(P(*B[0]),P(*B[1]),d,bw,c2,cap=1,rough=.05);K.post(P(*T[0]),P(*T[1]),round(d-.05,2),TW_,c,cap=1,rough=.07)
  if plq: x0,y0,x1,y1,t=plq;a,b=P(x0,y0),P(x1,y1);K.panel([a,[b[0],a[1]-3],[b[0]+2,b[1]-3],[a[0]+2,b[1]]],c,round(d-.34,2),thick=.07,edge='#7c2a14',dirt=1.2,shapes=[dict(rect=[.09,.05,.91,.95],line=.045,color='#8d3016')]+([dict(text=t,at=[.5,.24 if len(t)>2 else .3],size=.23,vertical=1,weight=900,serif=1,color='#33211c')] if t else []))
FR='#b4502f'
gate(33,(449,404),(448,470),(500,402),(501,470),8,((441,402),(508,399)),9,((444,411),(505,409)),6,None,'#c9603a','#b0502f')
gate(26,(436,392),(434,480),(507,390),(509,482),10,((424,388),(520,384)),12,((430,399),(514,396)),8,None,'#c9583a',FR)
gate(18.5,(420,372),(417,500),(522,382),(525,512),14,((404,362),(546,354)),16,((412,381),(538,376)),10,None,'#cb5130','#ab4526')
gate(12.4,(402,328),(392,548),(604,320),(626,546),25,((366,326),(646,304)),27,((378,358),(634,348)),18,(488,311,516,356,'風森'),foot=606)
gate(8.4,(343,238),(294,690),(704,232),(752,690),43,((226,235),(832,188)),50,((300,295),(756,266)),34,(481,196,549,288,'風森社'),foot=744)
# the gate we are standing under: dark, cut off by the frame
K.post(P(96,20),P(40,330),2.9,70,'#8a2c17',cap=1,rough=.1,grime=.6);K.post(P(80,36),P(230,30),2.9,38,'#7a2714',cap=1,rough=.05)
# ---------- banners ----------
W,R_='#ebe5df','#cd3d24'
def flag(q,d,t,red=0,crest=0,pole=None,dim=.3,**k):
  if pole and pole[1][1]-pole[0][1]>60:   # an upright pole, not a crossbar
    g=(K.step([(b_,a_) for a_,b_ in DP[::-1]],d)/1.327+43);a,b=pole[0],pole[1];b=reach(a,b,min(max(b[1],g+4),b[1]+(110 if d<13 else 14 if d>18 else 60)));FEET.append((*b,pole[2]/1.327*2.2,d));pole=(a,b,pole[2])
  if pole:
    K.post(P(*pole[0]),P(*pole[1]),round(d+.05,2),pole[2],'#b9aea0',rough=.12,cap=1,grime=.6)
  K.add('banner',quad=[P(*p) for p in q],depth=d,text=t,bg=R_ if red else W,ink='#f3e6dc' if red else '#c23a26',crest=crest,dim=dim,**k)
N='風森大明神'
flag([(476,386),(494,385),(495,470),(480,472)],22,N,1,pole=((475,380),(479,500),4));flag([(418,370),(438,368),(430,488),(408,490)],20,N,0,pole=((439,362),(428,520),4))
flag([(546,364),(577,362),(576,508),(551,510)],15.5,N,1,pole=((578,356),(574,540),6));flag([(376,350),(424,349),(400,550),(353,548)],12.9,N,0,1,pole=((425,344),(398,590),6))
flag([(661,288),(692,284),(712,470),(684,480)],11.2,'正一位'+N,1,pole=((693,276),(716,560),7));flag([(624,309),(664,302),(693,500),(645,505)],10.6,N,1,1,pole=((665,296),(700,560),7))
flag([(348,312),(383,309),(334,574),(286,570)],10.2,N,0,pole=((384,300),(330,620),7));flag([(722,228),(756,222),(785,476),(748,478)],8.6,N,1,pole=((757,214),(806,600),8))
flag([(242,234),(313,284),(234,558),(196,580)],6.9,'正一位風森',0,1,pole=((243,228),(180,740),10));flag([(98,126),(182,160),(92,470),(30,520)],4.3,N,0,1,pole=((190,150),(80,120),8),dim=.2)
# ---------- stone steps: two or three round boulders to a step, never level ----------
WET=['#0c0b0d','#231e1c','#463a33','#7d6d62','#d7d6d6'];WE2=['#0b0c0e','#1f1f20','#3c3935','#6f6a62','#ccd2d6'];WE3=['#0d0b0a','#261d19','#4a362d','#7f675a','#dad2cd']
TOPS=[972,870,806,746,706,678,656,637,619,602,587,573,560,548,537,527,518,509,502,496];LF=[236,344,354,384,394,417,414,419,434,435,438,440,441,443,445,447,449,450,452,454];RT=[778,644,634,642,632,619,589,586,581,576,563,553,544,535,527,519,512,506,500,495]
for y0,y1 in((490,560),(560,640),(640,740),(740,860),(860,980),(980,1140)):   # earth under the stones, stepping nearer so the air never greys it
  sl=lambda y:K.step(sorted(zip(TOPS,LF)),y)+4;sr=lambda y:K.step(sorted(zip(TOPS,RT)),y)-4
  K.panel([P(sl(y0),y0),P(sr(y0),y0),P(sr(y1),y1+6),P(sl(y1),y1+6)],'#14110d',round(dep(Y_(y0))+.9,2),thick=.01,edge='#14110d',soft=1,dirt=0)
def stone(x0,x1,y0,y1,d,t,wet=.12):
  """One boulder: a bulging block with a sagging lit tread and a dark, cracked face."""
  w,h=x1-x0,y1-y0;sg=r.uniform(-.1,.1);O=[];n=26
  for i in range(n):
    a=i*math.tau/n;c,s=math.cos(a),math.sin(a);e=.42;X=math.copysign(abs(c)**e,c);Y=math.copysign(abs(s)**(e*1.15),s);j=1+.035*math.sin(3*a+x0)+.03*math.sin(5*a+y0)+r.uniform(-.012,.012);O.append([round(x0+w/2+X*w/2*j,1),round(y0+h/2+Y*h/2*j+(sg*h*c if s<0 else 0),1)])
  tr=y0+h*r.uniform(.3,.42);m=[[x0-4,tr+h*.02],[x0+w*.25,tr+h*r.uniform(-.05,.08)],[x0+w*.55,tr+h*r.uniform(-.06,.09)],[x1+4,tr-h*.03]]
  F=[dict(p=[[x0-8,y0-h*.3],[x1+8,y0-h*.3]]+m[::-1],v=.64,soft=max(1,h*.05))]
  for _ in range(3): a=r.uniform(.1,.8);b=r.uniform(.1,.3);F.append(dict(p=[[x0+w*a,y0+h*r.uniform(.08,.14)],[x0+w*(a+b*.6),y0+h*.07],[x0+w*min(.96,a+b),y0+h*r.uniform(.12,.18)],[x0+w*(a+b*.5),y0+h*r.uniform(.2,.28)]],v=r.uniform(.86,.98),soft=max(1,h*.045)))
  F+=[dict(p=[[x0-8,y0+h*.8],[x0+w*.4,y0+h*.86],[x1+8,y0+h*.78],[x1+8,y1+20],[x0-8,y1+20]],v=.06,soft=max(1.5,h*.09)),dict(p=[[x0+w*.2,tr+h*.08],[x0+w*.46,tr+h*.04],[x0+w*.52,y0+h*.7],[x0+w*.26,y0+h*.74]],v=.4,soft=max(1,h*.06))]
  add('relief',depth=round(d,2),m='stone',v=wet+.12,outline=O,size=5,edge=1.6,chip=.32,joint=.5,scale=1.6,tones=dict(stone=t),facets=F)
for i in range(len(TOPS)-1,-1,-1):
  y0=TOPS[i];y1=(TOPS[i-1]+(TOPS[i-1]-y0)*.1) if i else 1122;x0,x1=LF[i],RT[i];d=dep(Y_(y1)) if i else 3.55;n=2 if i<1 else r.choice([2,2,3]);cut=sorted([.5+r.uniform(-.1,.1)] if n==2 else [.33+r.uniform(-.07,.07),.67+r.uniform(-.07,.07)]);cut=[0]+cut+[1]
  for a,b in zip(cut,cut[1:]):
    j=(x1-x0)*.012;h=(y1-y0);stone(X_(x0+(x1-x0)*a-j-r.uniform(0,.03)*(x1-x0)*(a==0)),X_(x0+(x1-x0)*b+j+r.uniform(0,.03)*(x1-x0)*(b==1)),Y_(y0+r.uniform(-.03,.12)*h),Y_(y1+.03*h),d+r.uniform(-.02,.02),r.choice([WET,WET,WE2,WE3]))
  if i==1: stone(X_(300),X_(690),Y_(944),Y_(1000),3.75,WE2,.25);stone(X_(246),X_(376),Y_(934),Y_(985),3.7,WET)
for x,y,a,b in((330,900,30,24),(662,960,32,24),(700,1010,28,26),(800,1090,60,50),(214,1090,40,34),(664,900,26,30),(350,846,18,16),(652,800,16,18),(376,760,14,13),(655,742,12,12)): crag(K,X_(x),Y_(y),a*1.327,b*1.327,dep(Y_(y))+.25,WE2,r,box=.35,lit=.5)
MO=['#141d0c','#2c3c14','#52651f','#85922f','#c0bf56']
for x,y,a in((372,905,26),(352,820,22),(640,822,20),(380,746,18),(648,748,16),(398,704,14),(634,702,12),(228,1112,60),(640,1096,30),(790,1112,50),(486,1010,10),(530,880,8),(300,946,26),(420,672,10),(616,676,10),(700,930,20)): K.bank(round(dep(Y_(y))-.35,2),[[X_(x),Y_(y),a*1.327,a*.42]],MO,size=max(2.4,a*.12),leaf='round',sway=.04,density=.9)
# ---------- slopes left and right: one dark mass, light only on picked tips ----------
ys=[840,910,990,1090,1200,1320,1500]   # solid earth under all the plants, so no pale air shows between them
for y0,y1 in zip(ys,ys[1:]):
  for a in(0,1):
    e=(lambda y:X_(K.step(sorted(zip(TOPS,RT)),y/1.327+43))-6) if a else (lambda y:X_(K.step(sorted(zip(TOPS,LF)),y/1.327+43))+6)
    q=[[e(y0),y0],[1400,y0],[1400,y1+8],[e(y1),y1+8]] if a else [[-320,y0],[e(y0),y0],[e(y1),y1+8],[-320,y1+8]]
    K.panel([[round(u,1),v] for u,v in q],'#0b130e',round(dep(y0)+1.5,2),thick=.01,edge='#0b130e',soft=1,dirt=0)
    x0,x1=(e(y0),1140) if a else (-60,e(y0));n=max(2,int((x1-x0)/34));K.bank(round(dep(y0)+1.4,2),[[round(x0+(x1-x0)*(i+.5)/n+r.uniform(-8,8),1),round(y0+r.uniform(-12,10),1),30,round(r.uniform(20,34),1)] for i in range(n)],['#070d0b','#0b130e','#0e1912','#142419','#1d3324'],size=6,leaf='broad',sway=.15,density=1.2)
for s in(0,1): wood(K,lambda x:610,lambda x:1480,[NT,NT,DK],step=36,hw=(22,52),x=(-40,1120),size=(4,11),leaf=('broad','willow','round'),dep=lambda y:dep(y)+.7,seed=7+s*9,mix=1.0,sway=.5,open=1,lit=lambda x,y:-.35+.3*math.sin(x/90)*math.sin(y/70),inside=(lambda x,y:x<X_(lx(y))-34*(y/900)) if s==0 else (lambda x,y:x>X_(rx(y))+30*(y/900)))
FT=[['#0a1512','#132a1c','#23482a','#3c6a34'],['#0d1c15','#1c3f25','#3a6b2e','#7ea43c'],['#142a18','#2d5a28','#6c9a34','#c9d766']]
L=[]
for i in range(66):
  y=640+(1440-640)*(i/66)**.9+r.uniform(-14,14);k=(y-560)/880;s=1 if i%2 else 0;e=X_(rx(y)) if s else X_(lx(y));o=r.uniform(.1,1)**1.2*(230+120*k);x=e+o+18+30*k if s else e-o-18-30*k
  if -90<x<1170: L.append([round(x,1),round(y,1),round((34+118*k)*r.uniform(.75,1.2),1),round(dep(y)+.3-.2*r.random(),2),0 if r.random()<.42 else 1 if r.random()<.68 else 2])
L+=[[1010,1300,190,3.3,2],[900,1420,150,3.1,1],[70,1190,170,3.6,1],[120,1430,190,3.0,1],[-10,1330,160,3.2,0],[1070,1120,160,3.8,1],[230,1440,110,3.0,0]]
L.sort(key=lambda q:-q[3]);add('ferns',list=L,tones=FT,kinds=5)
for x,y,z,d in((150,930,17,4.8),(210,990,15,4.6),(60,1010,20,4.4),(250,900,13,5.4),(960,980,12,4.9)): K.bank(d,[[x,y,46,26]],['#0d1c15','#1f4426','#477a30','#8fb548','#dbe79a'],size=z,leaf='broad',vein=1,sway=.8,open=1,clump=.8,density=.55)
for i in range(34):
  y=640+780*(i/34)**.9;s=i%2;x=(X_(rx(y))+r.uniform(-6,16) if s else X_(lx(y))-r.uniform(-6,16));k=(y-560)/880;K.bank(round(dep(y)-.15,2),[[x,y,14+34*k,7+15*k]],r.choice([MO,DK,MD]),size=2.6+4*k,leaf=r.choice(['round','broad']),sway=.2,open=1)
# ---------- rails: thick rusty pipe, unbroken from the frame edge up the stairs ----------
def rail(pts,w):
  Q=[(P(x,y),d) for x,y,d in pts]
  for (a,d0),(b,d1) in zip(Q,Q[1:]): K.post(a,b,d0,round(w*K.F/d0,1),'#8e4128',depth2=d1,cap=1,rough=.12,grime=.8)
rail([(48,926,2.7),(212,776,3.7),(374,636,5.6),(414,552,8.2),(430,518,11),(436,496,15),(446,478,22)],.062);rail([(890,846,2.7),(770,740,3.6),(670,641,5.4),(600,562,8.2),(566,524,11),(520,494,15),(478,462,22)],.062)
for a,b,d in(((372,636),(346,826),5.6),((413,553),(404,660),8.2),((431,518),(428,570),11),((670,642),(684,850),5.4),((598,560),(601,650),8.2),((566,524),(568,590),11),((520,494),(522,540),15)): FEET.append((*b,.056*K.F/d/1.327*1.3,d));K.post(P(*a),P(*b),d,round(.056*K.F/d,1),'#9c4426',cap=1,rough=.14,grime=.9)
# ---------- feet: soil, a footing stone and leaves round every post, at the post's own depth, so nothing hangs in the air ----------
SO=['#070b09','#0c130e','#131c13','#1c2819','#2a3820']
for x,y,w,d in FEET:
  if y>930: continue
  X,Y=P(x,y);w*=1.327;big=w>20
  K.bank(round(d-w*d/K.F*.9,2),[[X,Y+w*.75,w*2.1,w*.85],[X-w*1.5,Y+w*1.05,w*1.6,w*.7],[X+w*1.5,Y+w*1.05,w*1.6,w*.7]],SO,size=max(2.6,w*.16),leaf='broad',sway=.05)
  if big:
    for s,q in((-1,1.0),(1,.85),(.1,1.05)): crag(K,X+s*w*.72,Y+w*(.42 if abs(s)>.5 else .62),w*.6*q,w*.42*q,round(d-w*d/K.F*1.25-abs(s)*.02,2),WE2,r,box=.4,lit=.55)
  K.bank(round(d-w*d/K.F*(1.7 if big else 1.2),2),[[X+r.uniform(-1.7,1.7)*w,Y+r.uniform(*((-.25,.7) if big else (.2,1.0)))*w,w*r.uniform(.5,.9),w*r.uniform(.28,.5)] for _ in range(14 if big else 7)],DK,also=[MD],size=max(2.6,w*.17),leaf='broad',sway=.25,open=1,density=.8)
  if big: add('ferns',list=[[round(X+s*w*1.5,1),round(Y+w*1.05,1),round(w*q,1),round(d-w*d/K.F*2-.02*q,2),j] for s,q,j in((-1,2.3,1),(1.1,2.1,1),(-.35,1.6,0),(.5,1.5,2))],tones=FT,kinds=5)
# ---------- boughs hanging over the gate on the right, near and dark ----------
NB=[dict(p=[[1120,120],[980,150],[860,165],[780,172],[715,166]],w=[14,2],**{'from':.05}),dict(p=[[1120,240],[1000,260],[900,330],[870,420]],w=[12,2],**{'from':.05}),dict(p=[[1120,20],[980,40],[880,90]],w=[10,2],**{'from':0}),dict(p=[[1110,340],[1040,400],[990,500]],w=[9,2],**{'from':0})]
spray(K,NB,6.2,[DK,MD,LT,DK],r,wind=dict(cls='whippy',base=[1180,800],top=0,cr=520,cx=1160),piece=110,size=10,rad=(18,40),gap=20,bark=TW,dens=.62,sway=1,vein=1)
for i in range(26):   # a few red-brown leaves on the wet stone
  x=r.uniform(330,650);y=r.choice([880,812,752,712,985,1000])+r.uniform(0,10);a,b=P(x,y);z=r.uniform(4,8)*(y-420)/500;K.panel([[a-z,b],[a,b-z*.4],[a+z,b+z*.1],[a,b+z*.45]],r.choice(['#a8452a','#c9743a','#8a3322']),round(dep(b)-.6,2),thick=.004,edge='#4a2018',dirt=0)
add('rays',depth=20,a=.07,dapple=1,color='#fff6dc',at=[[380,-60,250,900,70],[560,-60,470,960,80],[720,-60,640,900,60]])
add('motes',n=30,near=4,far=16,box=[200,300,900,1200],size=2,color='#fff2d0',rise=.01,a=.5)
S=dict(kind='photo',gusts=[[.6,.35,.6,1.3],[2.6,.7,.5,1.3],[4.4,1.0,.45,1.4],[6.4,.8,.45,1.5],[8.6,1.05,.45,1.4],[10.6,.5,.6,1.5]],id='forest_steps',seed=31,axis=[525,980],profile=dict(place='rural-station',light='clear-day',why='red gates over boulder steps in a dark wet wood, white light breaking through'),
 photo=dict(width=1080,height=1440,horizon=980,fov=60,eye=1.6,near=.8),
 plan=dict(foreground='rails, ferns, two great boulders',midground='gates, banners, wet steps',background='closed dark wood with small white holes',camera='slow rise up the steps',moving='banners, ferns, boughs, light, dust',removed='a visitor and the real shrine name'),
 sun=dict(az=-150,el=52,ground='#5d5f6a',shade='#77706c',lit='#fff1da',gain=1.08,power=3.1),shadowArea=dict(x=0,z=-10,size=16,close=True),ground=dict(none=1),haze=dict(color='#cdd2b2',density=.006),
 sky=dict(stops=[[0,'#fffdf4'],[1,'#fff8e4']],exact=1,clouds=[]),
 builds=K.B,camera=dict(x=[-.05,.06],y=[0,.08],forward=[0,.35],pan=[-.1,.1],seconds=12),focus=[8],aperture=1.2,wind=.8,bloom=dict(BLOOM,strength=.2,glow=.12,glowThreshold=.9),look=dict(LOOK,inkFade=[18,44],warm=.7,line='#1c1518'))
save(S)
