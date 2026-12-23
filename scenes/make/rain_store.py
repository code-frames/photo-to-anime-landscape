# All-night corner store in the rain, read from photos/rain_store.jpg at 1080 wide. The brand is invented.
import random
from kit import *
random.seed(5)
K=Kit(1080,674,350,40,1.8);add=K.add
R=Plane(K,470,20,1900,1100);L=Plane(K,470,20,-363,300)
wet=lambda x,y,w,h,c,a,s=6: dict(p=[[x-w,y],[x-w*.5,y-h],[x+w*.5,y-h],[x+w,y],[x+w*.5,y+h],[x-w*.5,y+h]],c=c,soft=s,a=a)
bars=[[[-90+0*i,492+i*22+i*i*1.4],[118+i*52,488+i*22+i*i*1.1],[132+i*52,497+i*23+i*i*1.3],[-90,503+i*24+i*i*1.7]] for i in range(8)]
# rough wet asphalt: stones break the shine, lanes and kerb stay dry and dark, light smears toward us
stripe=lambda i:[[-90,489+i*22+i*i*1.3],[112+i*52,486+i*22+i*i*1.05],[128+i*52,496+i*23+i*i*1.25],[-90,501+i*24+i*i*1.6]]
add('water',wet=2,wave=.5,reflect=.92,tint='#d6dcf2',stops=[[350,'#1d2547'],[430,'#232b50'],[520,'#1e2546'],[680,'#171d3a']],zones=[dict(p=stripe(i),c='#98a3cc',soft=1.6,a=.62,hard=1) for i in range(8)]+[dict(p=[[330,576],[700,521],[1160,476],[1160,481],[700,527],[330,585]],c='#98a3cc',soft=1.4,a=.6,hard=1),dict(p=[[700,462],[1160,488],[1160,492],[700,465]],c='#98a3cc',soft=1.2,a=.55,hard=1)],
 dry=[dict(p=[[500,440],[760,436],[1160,428],[1160,440],[760,449],[520,454]],soft=5,a=1),dict(p=[[292,430],[470,440],[520,452],[400,456],[290,440]],soft=5,a=1),dict(p=[[120,436],[290,436],[300,447],[130,448]],soft=4,a=.9),dict(p=[[820,600],[980,570],[1120,590],[1010,640],[860,644]],soft=16,a=.8),dict(p=[[360,640],[470,606],[540,630],[470,680],[380,690]],soft=14,a=.7)],
 lanes=[dict(p=[[-80,602],[420,538],[1160,470]],w=17,soft=8),dict(p=[[-80,690],[520,582],[1160,502]],w=24,soft=10)])
NV='#3c4674';NV2='#2f3860'
# ---- sleeping city behind
def bld(x0,x1,t,d,c,lit):
  its=[];cw,ch,wd,hg=random.choice([(17,20,10,11),(21,23,12,9),(14,18,7,11)]);gap=random.randint(3,6)
  for ci,x in enumerate(range(x0+8,x1-10,cw)):
    for y in range(t+14,390,ch):
      if ci%gap==gap-1 or random.random()<.16: continue
      on=random.random()<lit*.75;its.append(win(x+random.randint(-1,1),y,x+wd,y+hg*random.choice([1,1,.7]),frame=0,sill=0,glass=random.choice(['#26305a','#2c3764','#222a50']),lamp=1 if on else 0,lampColor=random.choice(['#e8b878','#d8b88a','#c9a070','#a9c4e0']),curtain='#5a5f88' if random.random()<.25 else None))
  add('wall',foot=[[x0,392,d],[x1,392,d]],color=c,poly=[[x0,t],[x1,t],[x1,394],[x0,394]],items=its+[stain((x0+x1)/2,t+60,40,120,.2,'#1c2248')],age=.8,lampPower=.42)
  # roof plant: a lift house, vents, a tank, an aerial
  w=x1-x0
  for u,ww,hh in [(.12,.26,13),(.48,.12,7),(.7,.16,10)]:
    if random.random()<.85: K.box(x0+w*u,t-hh,x0+w*(u+ww),t+2,'#2a3260',d+.4,thick=1.5,edge='#232a54')
  K.post([x0+w*.42,t-20],[x0+w*.42,t],d+.3,1.4,'#39426e');K.post([x0+w*.42-5,t-15],[x0+w*.42+5,t-15],d+.3,1.2,'#39426e')
bld(-60,60,120,60,'#364072',.3);bld(52,130,176,48,'#323b69',.35);bld(126,196,130,44,'#3b4577',.28);bld(188,262,200,70,'#2d3662',.3)
bld(960,1040,196,64,'#323b69',.3);bld(1030,1160,140,58,'#343d6c',.25);bld(250,310,150,72,'#2f3864',.2)
# ---- upper floors of the shop building
R.wall([[470,10],[1160,60],[1160,300],[470,300]],NV,[*[line([[a,20+(a-470)*.05],[a-12,205]],2,'#59649a') for a in (556,582,640,690,716)],stain(620,120,80,110,.3,'#1c2248'),stain(900,140,120,110,.3,'#1c2248'),*[win(x,112+(x-470)*.06,x+44,176+(x-470)*.05,frame=.08,trim='#56619a',glass='#222b55',cols=2,lamp=l) for x,l in [(745,0),(830,1),(905,0),(980,0)]]],age=.8,lampPower=.5)
L.wall([[470,10],[300,60],[300,300],[470,300]],NV2,[win(372,122,408,206,frame=.08,trim='#4a5590',glass='#1e2750',lamp=0),win(318,140,344,212,frame=.08,trim='#4a5590',glass='#1e2750',lamp=1),line([[352,60],[352,220]],3,'#4a558a')],age=.8,lampPower=.5)
for x0,x1,y in [(592,646,40),(668,716,54)]: K.box(x0,y,x1,y+7,'#cfd8f4',R.d(x0)-1.6,thick=.3,glow=.4)
# ---- ground floor: inside light, shelves, glass
SH=['#e6bd7c','#d68a72','#88aac4','#94b48a','#ece0c6','#cf98b0','#e2d28a','#a898c4','#d8cdbb','#c9a98a']
def inside(x0,x1,d,floor=1):
  w=x1-x0;bar=lambda px:px/w
  sh=[dict(rect=[0,0,1,.1],color='#e9dfc8'),dict(rect=[0,.1,1,.78],color='#c9b79c'),dict(rect=[0,.8,1,1],color='#a59a94')]
  for i in range(int(w/34)+1): sh.append(dict(rect=[bar(i*34+4),.03,bar(i*34+26),.07],color='#fffdf2'))   # tube lights
  for s in range(4):   # goods on the back wall, sorted in runs of one colour
    u=0
    while u<1:
      n=random.randint(3,7);c=random.choice(SH)
      for i in range(n):
        h=.06+.04*random.random();sh.append(dict(rect=[u,.3+.14*s-h,min(1,u+bar(4)),.3+.14*s],color=c,alpha=.72));u+=bar(5)
    sh.append(dict(rect=[0,.3+.14*s,1,.312+.14*s],color='#7d7078'));sh.append(dict(rect=[0,.312+.14*s,1,.35+.14*s],color='#5a4a5c',alpha=.28))
  a=-.02
  while a<1:   # dark aisle shelves standing in front: this is what gives the room depth
    W=bar(random.randint(24,44));t=random.choice([.46,.52,.5]);sh.append(dict(rect=[a,t,a+W,.94],color='#3f3448',alpha=.82))
    for q in range(3):
      sh.append(dict(rect=[a,t+.12+.13*q,a+W,t+.135+.13*q],color='#8a7470',alpha=.8))
      for m in range(int(W*w/6)): sh.append(dict(rect=[a+bar(1+m*6),t+.05+.13*q+.02*random.random(),a+bar(5+m*6),t+.12+.13*q],color=random.choice(['#8a5a50','#5a6a80','#7a7050','#6a5070','#94806a']),alpha=.85))
    a+=W+bar(random.randint(12,26))
  sh+=[dict(rect=[0,.94,1,1],color='#2e2840',alpha=.6),dict(poly=[[.1,1],[.34,0],[.44,0],[.2,1]],color='#ffffff',alpha=.12)]
  R.sign(x0,x1,290,432,'#d8c8aa',out=-1.6,ref=470,glow=.6,thick=.02,dirt=.05,shapes=sh)
inside(482,664,0);inside(694,846,0);inside(858,940,0)
L.wall([[470,290],[352,292],[352,382],[470,392]],'#efe9da',[area([[356,296],[448,293],[448,372],[356,368]],'#c9d3dc')],push=-1.2,age=.1)
L.sign(446,360,294,376,'#e6ecec',out=.0,glow=.5,thick=.02,shapes=[dict(rect=[0,.55,1,1],color='#c3cdd4'),dict(rect=[.1,.1,.3,.4],color='#f0c65a'),dict(rect=[.4,.14,.62,.42],color='#d8583c')])
for x in (360,378,424,446): K.post([x,292],[x,374],L.d(x)-.15,3.4,'#c9cedc')
L.wall([[470,372],[350,368],[350,408],[470,433]],'#55608f',[],style='brick',age=.8)
for a,b in [(448,482),(664,694),(846,858),(926,968)]:
  R.wall([[max(a,470),285],[b,285],[b,R.Y(b,470,433)],[max(a,470),R.Y(max(a,470),470,433)]],'#6a6684',[],style='brick',age=.7,push=.05)
L.wall([[470,290],[448,290],[448,429],[470,433]],'#4c5078',[],style='brick',age=.7,push=.05)
for x in (482,536,543,602,632,664,734,738,788,846,858,888,926): K.post([x,294],[x,R.Y(x,470,430)],R.d(x)-.08,3,'#dfe4ee')
K.post([482,320],[536,320],R.d(500)-.1,2.4,'#dfe4ee')
R.sign(532,674,290,312,'#d85a8a',out=.35,thick=.05,glow=.4,ref=470,shapes=[dict(text='あたたかい おにぎり',size=.6,at=[.5,.52],color='#fff2f6')])
R.wall([[694,398],[926,388],[926,412],[694,424]],'#5c5f88',[],push=.06,age=.6)
for x,y,t,c in [(548,322,'新','#c8324a'),(497,330,'茶','#3a8a5a'),(872,330,'夜','#e8a03a')]: R.sign(x,x+22,y,y+34,c,ref=x,out=.12,thick=.01,glow=.4,shapes=[dict(text=t,size=.5,at=[.5,.42],color='#fff4e0'),dict(rect=[.15,.75,.85,.82],color='#fff4e0')])
# striped light band
def band(P,x0,x1,n,out):
  P.sign(x0,x1,236,287,'#fff2d2',out=out,ref=470,thick=.5,glow=.72,edge='#c9b48a',dirt=.05,shapes=[dict(rect=[0,.06,1,.42],color='#ffd23a'),dict(rect=[0,.47,1,.86],color='#ff7a2c')]+[dict(rect=[i/n-.004*8/n,0,i/n+.004*8/n,1],color='#fff6de') for i in range(n+1)])
band(R,470,978,9,.6);band(L,470,337,4,.6)
R.sign(588,658,232,293,'#f0502c',out=.75,ref=588,thick=.2,glow=.7,edge='#a8301c',dirt=.05,shapes=[dict(dot=[.17,.5,.12],color='#ffd84a'),dict(text='ひので',size=.36,wide=.6,at=[.66,.42],color='#ffe36a'),dict(text='24h MART',size=.17,at=[.64,.76],wide=.56,color='#fff2dc')])
R.sign(660,706,250,289,'#ffe04a',out=.7,ref=660,thick=.1,glow=.65,dirt=.05,shapes=[dict(text='パンの店',size=.28,at=[.5,.3],color='#b8361e'),dict(text='Hinode',size=.32,at=[.5,.7],color='#b8361e',serif=1)])
K.box(483,92,531,182,'#f0502c',18.6,thick=.5,glow=.7,edge='#8a2a1c',round=.1,dirt=.05,shapes=[dict(dot=[.5,.36,.32],color='#ffd84a'),dict(text='日',size=.26,at=[.5,.37],color='#c8361e'),dict(text='ひので',size=.17,at=[.5,.8],color='#ffe36a')])
K.box(485,194,532,220,'#f4f4f0',18.6,thick=.4,glow=.7,dirt=.05,shapes=[dict(text='焼きたて',size=.42,wide=.88,at=[.5,.5],color='#c8324a')])
# bins, crates, plants, bicycles rack
BN=[]
for i in range(4):   # each bin: a front that turns from light to shade, a lid lip, a deep slot, drips and splashed dirt
  a,e=i/4+.012,i/4+.238;v=[.0,.06,-.03,.04][i]
  BN+=[dict(rect=[a,.04,e,.97],color=['#8791ae','#7c87a6','#8a93ac','#7f89a9'][i]),dict(fade=[a,.04,e,.97],side=1,color='#dfe6f840',to='#1a214800'),dict(fade=[a+.09,.04,e,.97],side=1,color='#1a214800',to='#1a2148a8'),
   dict(fade=[a,.42,e,.97],color='#161c3c00',to='#161c3cb8'),dict(rect=[a,.04,e,.085],color='#aab4d0'),dict(fade=[a,.085,e,.17],color='#12183aa0'),
   dict(rect=[a+.05,.2,e-.05,.3],color='#0c1028'),dict(rect=[a+.05,.3,e-.05,.318],color='#a9b4d4'),dict(rect=[a+.075,.42,e-.075,.53],color=['#c9785a','#6fa6b8','#8fae7a','#c9b06a'][i],alpha=.75),
   dict(fade=[a+.04+v*.3,.32,a+.062+v*.3,.8],color='#2a2f4a90'),dict(fade=[a+.15-v*.4,.32,a+.163-v*.4,.66],color='#2a2f4a80'),dict(rust=[a+.01,.8,e-.01,1.0],color='#3a3440',n=90,alpha=.55),dict(rust=[a+.1+v,.5,a+.19+v,.68],color='#59608a',n=40,alpha=.4),dict(rect=[e,.02,e+.024,1],color='#0e1330')]
K.panel([[483,384],[560,381],[560,430],[483,434]],'#6c769a',18.9,thick=.6,edge='#4a547e',dirt=.4,shapes=BN)
K.panel([[396,414],[436,414],[436,433],[396,432]],'#6a74a0',19,thick=.4,shapes=[dict(rect=[0,i/4,1,i/4+.06],color='#3a4470') for i in range(4)])
for x in range(334,392,11): K.ring(x,414,7,17,20.5,2,'#232a50')
K.bank(27,[[952,418,24,12],[985,414,14,9]],['#141d3a','#1f3350','#31505a','#4f7a62','#86a878'],size=2.4,leaf='round')
# ---- pavement
add('slab',style='asphalt',color='#4a5380',quad=[[470,428,K.dist(470,428)],[1160,400,K.dist(1160,400)],[1160,432,K.dist(1160,432)],[520,442,K.dist(520,442)]]);add('slab',style='asphalt',color='#434c78',quad=[[300,408,K.dist(300,408)],[470,428,K.dist(470,428)],[520,442,K.dist(520,442)],[300,428,K.dist(300,428)]])
for x in range(700,1080,58): K.post([x,404-(x-700)*.02],[x,432-(x-700)*.018],K.dist(x,434),2.6,'#59649a')
K.post([700,408],[1060,400],K.dist(880,432),2,'#59649a')
# ---- signals and signs
PD=17.5;K.post([838,46],[838,436],PD,9,'#39426e');K.post([838,142],[1160,96],PD,5,'#39426e');K.post([1068,-20],[1068,440],20,13,'#2f3862')
K.panel([[972,98],[1030,90],[1030,117],[972,124]],'#6a739a',PD-.2,thick=.2,round=.12,edge='#2a3158');[add('lamp',at=[x,y],lens=8,board=8.6,depth=PD-.45,off=o,on=n,color='#1d2338',spill=.32 if n=='#ff3a30' else 0,reach=9,blink=0) if n=='#ff3a30' else K.add('disc',at=[x,y],r=8,depth=PD-.4,color=o,thick=.02) for x,y,o,n in [(984,109,'#1f4a5a',''),(1001,106,'#5a4a24',''),(1018,103,'#6d1a24','#ff3a30')]]
K.box(769,228,783,266,'#232a50',PD-.2,thick=.2);K.box(784,226,800,266,'#232a50',PD-.2,thick=.2);add('disc',at=[776,239],r=6,depth=PD-.45,color='#5a2030',thick=.02);add('lamp',at=[792,250],lens=6.4,board=7,depth=PD-.45,off='#134a40',on='#38f0c0',spill=.25,reach=9,blink=0)
K.post([800,262],[838,262],PD,3,'#39426e');add('disc',at=[905,110],r=18,depth=PD-.3,color='#c03a44',thick=.03);add('disc',at=[905,110],r=14,depth=PD-.34,color='#e2e6f2',thick=.03);K.cable([[900,120],[900,106],[907,101],[912,107],[911,116]],PD-.4,3,'#3a56b0');K.box(894,132,922,149,'#ffd84a',PD-.3,thick=.04,glow=.2,shapes=[dict(text='夜',size=.8,at=[.5,.5],color='#2a2a3a')])
K.box(1008,302,1052,386,'#1d2446',24,thick=.3);K.box(1019,320,1050,383,'#4ac0e8',23.8,thick=.02,glow=.7,shapes=[dict(rect=[0,.5,1,1],color='#f0b84a'),dict(dot=[.5,.45,.3],color='#f6f0dc'),dict(text='海',size=.26,at=[.5,.45],color='#3a5ab0')])
# ---- arch sign over the side street
add('panel',depth=27,quad=[[60,84],[292,140],[312,168],[70,150]],bg='#26305c',thick=.4);K.post([296,150],[296,412],27,15,'#2a3360');K.post([-6,60],[-6,420],27,15,'#2a3360');K.post([128,20],[290,150],27.5,5,'#3a4578');K.post([120,20],[0,130],27.5,5,'#3a4578')
add('panel',depth=26.4,quad=[[92,92],[262,112],[262,146],[92,132]],bg='#26305c',thick=.02,glow=.95,dirt=0,shapes=[dict(text='HOSHIMI',size=.92,at=[.5,.52],color='#7dff6a',weight=900,wide=.98)])
add('panel',depth=26.4,quad=[[52,26],[118,26],[118,96],[52,96]],bg='#26305c',thick=.02,glow=.95,dirt=0,shapes=[dict(poly=[[.5,.0],[.62,.36],[1,.38],[.7,.6],[.8,.98],[.5,.75],[.2,.98],[.3,.6],[0,.38],[.38,.36]],color='#7dff6a'),dict(poly=[[.5,.2],[.58,.43],[.78,.45],[.62,.57],[.68,.8],[.5,.67],[.32,.8],[.38,.57],[.22,.45],[.42,.43]],color='#26305c')])
K.box(148,297,219,330,'#c8f04a',40,thick=.3,glow=.6,shapes=[dict(rect=[.03,.08,.97,.92],color='#e6ff7a'),dict(text='コインパーク',size=.34,at=[.5,.36],color='#2a4a2a'),dict(rect=[.1,.66,.9,.74],color='#2a4a2a')]);K.box(88,281,114,300,'#6a5ae8',38,thick=.2,glow=.7,shapes=[dict(text='P',size=.9,at=[.5,.52],color='#fff6d8')]);K.box(22,290,46,312,'#2ab08a',42,thick=.2,glow=.7,shapes=[dict(text='空',size=.7,at=[.5,.5],color='#eafff2')])
K.box(98,340,118,392,'#dfeaff',36,thick=.4,glow=.7,shapes=[dict(rect=[.1+.28*i,.1+.2*j,.32+.28*i,.24+.2*j],color=random.choice(SH)) for i in range(3) for j in range(3)]+[dict(rect=[.1,.78,.9,.95],color='#4a5ab0')])
K.post([84,150],[84,402],33,4,'#3a4578')
for x,y in [(17,172),(34,189),(50,207)]: add('lantern',at=[x,y],r=6,depth=34,color='#ffe2a0',core='#fff6da',halo='#ffc870',haloA=.5,squash=.9,sway=.1,hang=[x,y-12],gain=1.1)
# ---- kei car waiting with its lights on
add('keicar',at=[212,437],scale=44,depth=K.dist(214,437),color='#8c9ecb',plate='23-07')
for p,w in [([[-20,60],[180,40],[420,50],[838,60]],2),([[-20,84],[220,70],[470,72]],1.6),([[838,60],[960,40],[1160,10]],2),([[838,76],[980,70],[1160,50]],1.6)]: K.cable(p,24,w,'#1c2348',sway=.01)
add('mist',depth=44,at=[[40,330,120],[160,300,120],[250,350,90],[1080,320,120]],n=2,a=.16,rise=.04,time=10,flat=.8,color='#6a78c8')
add('mist',depth=16,at=[[560,440,150],[760,436,140],[250,440,90]],n=2,a=.09,rise=.1,time=8,flat=.5,color='#ffcf9a')
# two depths of rain: a faint fine veil far away, and a few long sharp drops close to the lens
add('rain',n=1700,near=15,far=42,len=.7,a=.2,slant=.11,vary=.03,width=1,speed=1.1,color='#9fb0dc')
add('rain',n=95,near=3,far=7,len=.3,a=.85,slant=.15,vary=.05,width=1.7,speed=2.2,color='#dbe6ff')
add('mist',depth=30,at=[[200,250,200],[560,120,220],[960,240,200]],n=2,a=.07,rise=.03,time=11,flat=.6,color='#8496d8')
add('splash',box=[0,446,1080,674],n=300,a=.42,size=.06)
S=dict(kind='photo',id='rain_store',seed=15,rooms=.8,lit=.3,profile=dict(place='dense-city',light='night',why='a lit corner store on a rainy night, road like a dark mirror'),
 photo=dict(width=1080,height=674,horizon=K.HZ,fov=K.FOV,eye=K.EYE,near=1),
 plan=dict(foreground='wet road with stripes and reflections',midground='corner store, signal, kei car',background='sleeping blocks and a neon arch',camera='very slow push toward the store',moving='rain, reflections, neon',removed='four people under umbrellas; shop front rebuilt behind them'),
 sun=dict(az=-140,el=48,lit='#8492d8',shade='#525f9e',ground='#4a5694',gain=1),shadowArea=dict(x=2,z=-22,size=24,close=True),ground=dict(none=1),
 haze=dict(color='#3a4688',density=.0085),sky=dict(stops=[[0,'#141c46'],[.6,'#222d66'],[1,'#454c92']],lit='#5662a4',shade='#2a3470',drift=3,clouds=[[260,60,240,40,0,.8,'soft'],[900,40,260,40,0,.8,'soft']]),
 bloom=dict(strength=.24,radius=.5,threshold=.82,glow=.15,glowThreshold=.72),
 builds=K.B,camera=dict(x=[-.35,.35],y=[0,.05],forward=[0,1.1],pan=[-.4,.4],seconds=12),focus=[20],aperture=0,wind=.6,
 look=dict(ink=.6,inkFade=[26,80],brush=.35,saturation=1.14,contrast=1.08,warm=.3,line='#10142e'))
save(S)
