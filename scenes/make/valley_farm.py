# Thatched farm below one wooded slope, with a bending stream, boulders and rice. Read by eye from a 1080 x 1340 view of the photo.
# Contract: sky about 1%, no clouds, no poles, no wires, no coloured flowers; round boulders, shaggy straw, curved water.
from kit import *
import random
r=random.Random(8)
BEND=[[3,1.15],[5.5,.5],[8,.08],[11,0],[14.5,.02],[18,-1.0],[23,-3.6],[30,-9],[40,-20]]
K=Land(1080,1340,800,42,1.7,255,[[-90,1.6],[-14,.8],[-2.5,.34],[-1.55,.12],[-1.35,-.62],[-.02,-.62],[.14,-.04],[.75,.03],[2.2,.03],[2.8,0],[90,0]],bend=BEND);K.fine=1;add=K.add
o=K.off
# ---------- one wooded slope, from the top edge down to the roofs ----------
add('mountain',depth=185,foot=800,order=-8,haze='#163226',tones=['#0b1f1a','#0e2720','#123026','#17392b','#1f4633'],ridge=[[-300,-300],[560,-160],[720,14],[901,70],[1000,88],[1080,106],[1300,140]],mist=0,air=0,veils=[],lights=[])
B3=['#1b3f2c','#30602f','#55853a','#86ad46','#c9d873']
RG=[[-60,-80],[700,-60],[760,0],[901,56],[1000,74],[1080,92],[1140,110]]
LG=[[250,60,190,34,28],[520,150,200,36,30],[820,190,170,34,24],[330,250,150,30,34],[680,330,170,32,26],[980,330,120,34,20],[120,150,120,30,30],[560,40,140,26,20]];DR=[[380,130,220,26,30],[700,230,220,28,28],[160,250,160,28,34],[480,340,170,26,32],[960,250,150,24,22],[860,430,190,24,16],[700,90,150,20,26]]
def lit(x,y):   # long sunny ribs and dark gullies running down the slope
  s=-.15
  for S,k in((LG,.95),(DR,-.95)):
    for a,b,A,B,g in S: c,q=math.cos(math.radians(g)),math.sin(math.radians(g));e=math.hypot(((x-a)*c+(y-b)*q)/A,((y-b)*c-(x-a)*q)/B);s+=k*max(0,min(1,(1.35-e)/.7))
  return max(-1,min(1,s))
wood(K,lambda x:K.step(RG,x),lambda x:560,[['#0c2422','#143530','#1f4a38','#33664a','#5b8a5c'],['#12302a','#1f4a36','#336b40','#5a8f4c','#92b863'],['#1c4028','#336330','#568c38','#8cb846','#cade7c']],d=(178,108),step=19,hw=(11,31),x=(-50,1130),lit=lit,blend=0,seed=5,mix=.6,size=(2.3,3.3),sway=.15)
# the bright young tree crown in the middle of the wood
K.bank(98,[[430,438,60,34],[500,452,64,32],[470,424,40,22],[550,470,40,22]],['#2c5a2c','#4d8433','#7fae3e','#b0cf52','#e2ec8c'],size=4,leaf='broad',sway=.3,clump=.36)
CD=['#081b1c','#0f2a24','#18392b','#2a5337','#567b49'];CE=['#0b2222','#14342a','#224a32','#3a6a3d','#739350']
def cedars(line,d,h,n,t,sd):
  m=[]
  for i in range(n):
    x=-50+1180*(i+.5)/n+r.uniform(-17,17);b=K.step(line,x)+r.uniform(-14,14);H=h*r.uniform(.66,1.24);w=H*r.uniform(.15,.2)
    for u,q in((.95,.13),(.8,.34),(.62,.56),(.44,.78),(.24,.96),(.06,1.05)): m.append([round(x+r.uniform(-.1,.1)*w,1),round(b-H*u,1),round(w*q,1),round(H*.115,1)])
  half=len(m)//12*6
  for j,p in enumerate((m[::1],)): K.bank(d,p,t,size=4.2,leaf='willow',sway=.25,seed=sd,clump=.55,pocket=.52,density=1.1)
def wedge(cx,y0,y1,w0,w1,n,d,sd):
  m=[]
  for i in range(n): u=(i+.5)/n;y=y0+(y1-y0)*u+r.uniform(-8,8);x=cx+(u-.5)*70+r.uniform(-1,1)*(w0+(w1-w0)*u);h=(46+70*u)*r.uniform(.8,1.2);m+=[[round(x+r.uniform(-1,1),1),round(y-h*q,1),round(h*.17*z,1),round(h*.125,1)] for q,z in((.95,.13),(.78,.36),(.6,.58),(.42,.8),(.22,1),(.06,1.05))]
  K.bank(d,m,CE,size=3.1,leaf='willow',sway=.2,seed=sd,clump=.55,pocket=.52)
wedge(190,190,430,20,150,46,104.5,1);wedge(640,300,520,24,130,34,103.5,2);wedge(900,360,560,20,140,34,102.5,3);wedge(420,360,520,16,110,24,101.5,4)
cedars([[-50,430],[300,540],[600,620],[1130,650]],93,170,24,CE,1)
K.bank(90,[[700,640,60,34],[820,650,70,36],[960,640,70,40],[1060,656,60,36],[240,560,54,30]],B3,size=4.4,leaf='broad',sway=.3,clump=.36)
cedars([[-50,540],[300,640],[600,690],[1130,716]],86,200,25,CD,2)
cedars([[-50,690],[1130,775]],79,215,23,CD,3)
K.bank(75,[[930,700,60,46],[1000,730,60,40],[660,740,40,30],[760,730,60,40]],B3,size=4.6,leaf='broad',sway=.35,clump=.36)
K.bank(88,[[x,y,70,60] for x in range(-20,1130,95) for y in(620,700)],['#07150f','#0b1d15','#10281b','#173423','#23472c'],size=4.6,leaf='broad',sway=.1);K.bank(74,[[x,780,60,40] for x in range(-20,1120,90)],CD,size=4.6,leaf='broad',sway=.2)
# ---------- houses ----------
class House:
  def __init__(s,X,D,turn,w,dep): s.o,s.w,s.dep=(X,D),w,dep;t=math.radians(turn);s.c,s.s=math.cos(t),math.sin(t)
  def p(s,u,v,h): return [s.o[0]+u*s.c+v*s.s,h,s.o[1]-u*s.s+v*s.c]
  def q(s,u0,u1,h0,h1,v=0): return [s.p(u0,v,h1),s.p(u1,v,h1),s.p(u1,v,h0),s.p(u0,v,h0)]
  def bar(s,a,b,w,h=None): return [*s.p(*a),*s.p(*b),w,h or w]
  def gable(s,c,eave,apex,h0=0,board=.3): w=s.w;K.sheet([s.p(w/2,0,apex),s.p(w,0,eave),s.p(w,0,h0),s.p(0,0,h0),s.p(0,0,eave)],c,along=[[0,0,0],[s.c,0,-s.s]],board=board,upright=1)
  def sides(s,c,eave,board=.3): K.sheet([s.p(s.w,0,eave),s.p(s.w,s.dep,eave),s.p(s.w,s.dep,0),s.p(s.w,0,0)],c,board=board,upright=1);K.sheet([s.p(0,s.dep,eave),s.p(0,0,eave),s.p(0,0,0),s.p(0,s.dep,0)],c,board=board,upright=1)
  def roof(s,c,eave,apex,out=.7,fore=.6,thick=.2,edge=None,board=.4):
    w=s.w;sl=(apex-eave)/(w/2);lo=eave-out*sl;A,B=s.p(w/2,-fore,apex),s.p(w/2,s.dep+fore,apex);R0,R1=s.p(w+out,-fore,lo),s.p(w+out,s.dep+fore,lo);L0,L1=s.p(-out,-fore,lo),s.p(-out,s.dep+fore,lo)
    K.sheet([A,R0,R1,B],c,along=[A,R0],board=board);K.sheet([A,L0,L1,B],c,along=[A,L0],board=board);e=edge or c
    K.beams([[*s.p(w/2,-fore,apex-thick/2),*s.p(w+out,-fore,lo-thick/2),thick*.9,thick],[*s.p(-out,-fore,lo-thick/2),*s.p(w/2,-fore,apex-thick/2),thick*.9,thick],[*s.p(w+out,-fore,lo-thick/2),*s.p(w+out,s.dep+fore,lo-thick/2),thick*.7,thick]],e)
  def thatch(s,eave,apex,out,fore,thick,k=1):
    """Straw roof: a heavy bowed mass with a blunt ridge, drawn with thousands of fine soft strokes that run down the slope."""
    w=s.w;lo=eave-out*(apex-eave)/(w/2);R=w/2+out;L={c:[] for c in THATCH}
    def top(t): t=abs(t);b=.085;h=t-b/2 if t>b else t*t/(2*b);return apex-(apex-lo)*h/(1-b/2)+.42*k*math.sin(math.pi*min(1,t))
    def at(side,t,deep=0,v=0): return s.p(w/2+side*R*t,v,top(t)-deep+.07*k*math.sin(v*1.3+side*2+t*4))
    for side in(-1,1):
      n=12
      for i in range(n): a,b=i/n,(i+1)/n;K.sheet([at(side,a,.12,-fore+.25),at(side,b,.12,-fore+.25),at(side,b,.12,s.dep+fore),at(side,a,.12,s.dep+fore)],THATCH[2],board=99)
      for i in range(n): a,b=i/n,(i+1)/n;K.sheet([at(side,a,0,-fore+.1),at(side,b,0,-fore+.1),at(side,b,thick,-fore+.1),at(side,a,thick,-fore+.1)],THATCH[2],board=99)
    for side in(-1,1):   # cut front edge: darker toward the underside, ragged below
      for i in range(int(2600*k)):
        t=r.random();q=r.random();ln=r.uniform(.03,.09);dp=thick*q*(1.02+.08*math.sin(t*23+side))+(r.random()**4)*.22;z=q+r.uniform(-.25,.25);c=THATCH[0 if z<.16 else 1 if z<.42 else 2 if z<.68 else 3 if z<.92 else 4]
        L[c].append([*at(side,t,dp,-fore+r.uniform(-.12,.06)),*at(side,min(1.02,t+ln),dp+r.uniform(-.05,.07),-fore+r.uniform(-.12,.06)),.055,.05])
    for i in range(int(5200*k)):   # slope toward the sun, with rain streaks and moss
      t=r.random()**.95;v=-fore+r.random()*(s.dep+2*fore);ln=r.uniform(.04,.13);wet=.5+.5*math.sin(v*2.1+1.6*math.sin(t*2+v));c=THATCH[r.choice([0,0,1,1,2] if wet<.55 else [1,2,2,3])]
      if t<.2 and r.random()<.3 or r.random()<.035: c='#6d7440';L.setdefault(c,[])
      L[c].append([*at(1,t,-.03-r.random()*.05,v),*at(1,min(1.03,t+ln),-.01-r.random()*.05,v+r.uniform(-.05,.05)),r.uniform(.05,.1),.04])
    for i in range(int(420*k)): v=-fore+r.random()*(s.dep+2*fore);L[THATCH[r.choice([1,2,3,4])]].append([*at(1,.985,r.uniform(0,.2),v),*at(1,1.02,r.uniform(.35,.8),v+r.uniform(-.05,.05)),.07,.05])
    for i in range(int(520*k)):   # ragged cap over the ridge
      v=-fore+r.random()*(s.dep+2*fore);z=apex+.1+.2*r.random();a,b=-r.uniform(.2,1.0),r.uniform(.2,1.0);c=THATCH[r.choice([0,1,1,2,3])];L[c].append([*s.p(w/2+a,v,z-.55*a*a),*s.p(w/2,v,z),.09,.06]);L[c].append([*s.p(w/2,v,z),*s.p(w/2+b,v+r.uniform(-.06,.06),z-.55*b*b),.09,.06])
    for c,l in L.items():
      if l: K.beams(l,c,soft=1)
THATCH=['#c2a783','#a3896a','#816b55','#5f4e42','#3f342f']
def panel(F,u0,u1,h0,h1,v=-.12,c='#dfe1d8'):
  K.beams([F.bar((u0-.08,v,h1+.06),(u1+.08,v,h1+.06),.12,.13),F.bar((u0-.08,v,h0-.06),(u1+.08,v,h0-.06),.14,.13),F.bar((u0-.05,v,h0),(u0-.05,v,h1),.11),F.bar((u1+.05,v,h0),(u1+.05,v,h1),.11)],'#4a372e')
  q=[F.p(u0,v,h1),F.p(u1,v,h1),F.p(u1,v,h0),F.p(u0,v,h0)];K.panel([K.px(*p) for p in q],c,round(min(K.z(p[0],p[2]) for p in q)-.05,2),thick=.02,dirt=.3,glow=.3,edge='#6f665c',shapes=[dict(rect=[.49,0,.51,1],color='#9aa09c'),dict(rect=[0,0,1,.14],color='#8d93a4',alpha=.55)])
# far right: a second straw roof
h=House(23.2,63,20,9.4,12);h.gable('#6b5140',3.0,7.0);h.sides('#4a3a32',3.0);h.thatch(3.0,7.4,1.1,.6,1.2,.6)
# far left: low house, dark tiles, red rusted lean-to
h=House(-8.4,48,-6,9.2,9);h.gable('#a07a5a',3.6,6.0);h.sides('#5d4b40',3.6);h.roof('#4b4a50',3.6,6.0,out=1.0,thick=.22,edge='#75685d',board=.45)
K.beams([h.bar((-.2,-.1,z),(9.4,-.1,z),.16,.18) for z in(3.0,4.2)]+[h.bar((u,-.08,3.0),(u,-.08,4.2),.13) for u in(1.2,3.4,5.8,8)],'#7b6452')
K.sheet(h.q(-.4,9.4,0,2.2,-1.2),'#a39a86',board=.24,upright=1)
for i in range(13): u=-.8+i*.86;K.sheet([h.p(u,-.1,3.05),h.p(u+.84,-.1,3.05),h.p(u+.84,-2.0,2.2+r.uniform(-.03,.03)),h.p(u,-2.0,2.2)],r.choice(['#c1402f','#a8392d','#cc5a40','#8e3c34','#b8705c']),board=.21,along=[h.p(0,0,3),h.p(0,-1,2.6)])
h=House(1.2,58,6,6,6);h.gable('#5a493d',2.8,4.6);h.roof('#8b7b6b',2.8,4.6,out=.8,thick=.2,edge='#8f8272')
# the farm
F=House(4.75,50,26,11.2,15.5);E,T=3.3,10.5
F.gable('#7a553c',E,T,board=.4);F.sides('#7d5f48',E,board=.34);F.thatch(E+.1,T+.1,1.15,1.0,1.55)
K.beams([F.bar((a,-.14,z),(b,-.14,z),.26,.24) for a,b,z in((1.2,10,3.75),(2.0,9.2,5.35),(3.5,7.7,7.35),(4.5,6.7,8.75))],'#6a4d3b');K.beams([F.bar((u,-.08,3.8),(u,-.08,5.3),.15) for u in(2.4,4.75,6.45,8.8)]+[F.bar((u,-.08,5.4),(u,-.08,7.3),.14) for u in(3.9,7.3)],'#5f4535')
panel(F,2.65,4.5,3.95,5.15);panel(F,6.7,8.55,3.95,5.15);panel(F,4.85,6.35,5.75,7.1)
K.sheet(F.q(-.2,F.w+.2,0,2.7,-1.5),'#87664e',board=.26,upright=1);K.sheet([F.p(-.5,0,3.5),F.p(F.w+.5,0,3.5),F.p(F.w+.7,-2.4,2.6),F.p(-.8,-2.4,2.6)],'#5a5f6a',board=.45,along=[F.p(0,0,3.5),F.p(0,-2.4,2.6)]);K.beams([F.bar((-.8,-2.4,2.55),(F.w+.7,-2.4,2.55),.12,.16)],'#7b695a')
K.sheet([F.p(4.6,-1.6,3.0),F.p(11,-1.6,3.0),F.p(11.1,-4.2,2.35),F.p(4.5,-4.2,2.35)],'#6d7280',board=.5,along=[F.p(0,-1.6,3),F.p(0,-4,2.35)]);K.sheet(F.q(4.8,10.9,0,2.3,-3.7),'#75675a',board=.3,upright=1);K.beams([F.bar((4.5,-4.2,2.3),(11.1,-4.2,2.3),.1,.14)],'#8c7f72')
K.beams([F.bar((u,-1.62,0),(u,-1.62,2.7),.15) for u in(0,2.0,4.2)],'#6e5748')
K.beams([F.bar((9.4,-4.6,0),(9.4,-4.6,4.1),.09),F.bar((9.4,-4.6,3.9),(8.9,-4.6,3.9),.05)],'#4c4a4c')
# shed: bleached grey-green boards, faded pink-brown tin, no windows
Q=House(7.5,31,6,5.9,6.5);Q.gable('#b98a5c',2.95,4.5,h0=2.4,board=.2);Q.roof('#5a5150',2.95,4.5,out=.72,fore=.6,thick=.12,edge='#4a3f3a',board=.36);Q.sides('#5f4d3f',2.95)
K.sheet(Q.q(-.85,.7,0,2.35,-.12),'#bccdb4',board=.4,upright=1);K.sheet(Q.q(.7,5.3,0,2.3,-.04),'#c9c8a0',board=.2,upright=1);K.sheet(Q.q(5.3,5.9,0,2.3,-.02),'#8b6248',board=.2,upright=1)
K.sheet([Q.p(-.95,-.1,2.62),Q.p(.75,-.1,2.62),Q.p(.75,-.75,2.2),Q.p(-1.05,-.75,2.2)],'#78786f',board=.4)
for i in range(12): u=-.1+i*.51;K.sheet([Q.p(u,0,3.0),Q.p(u+.5,0,3.0),Q.p(u+.5,-1.05,2.36+r.uniform(-.015,.015)),Q.p(u,-1.05,2.36)],r.choice(['#b98f7d','#a97f70','#c49c88','#9c7467']),board=.25,along=[Q.p(0,0,3),Q.p(0,-1,2.4)])
K.beams([Q.bar((u,-.1,0),(u,-.1,2.32),.12) for u in(.72,3.0,5.28)]+[Q.bar((-.1,-1.05,2.32),(6,-1.05,2.32),.05,.07),Q.bar((.72,-.09,.12),(5.28,-.09,.12),.1,.2)],'#6f6a58')
K.sheet(Q.q(2.6,3.2,3.5,3.86,-.03),'#1d1a20',board=99);K.beams([Q.bar((u,-.05,2.98),(u,-.05,3.0+.5*(min(u,5.9-u))),.09) for u in(1.0,2.0,3.9,4.9)],'#644c39')
K.beams([Q.bar((6.1+.12*i,-.2-.1*i,.12+.13*(i%4)),(6.6+.2*i,-.6,.1+.13*(i%4)),.12) for i in range(8)],'#c4ad8a')
# open well house
W=House(3.75,33,8,2.4,2.2);K.beams([W.bar((u,v,0),(u,v,1.95),.17) for u in(0,2.4) for v in(0,2.2)]+[W.bar((0,0,1.9),(2.4,0,1.9),.14),W.bar((.05,0,1.3),(.55,0,1.9),.09),W.bar((2.35,0,1.3),(1.85,0,1.9),.09),W.bar((1.2,0,1.9),(1.2,0,2.5),.1)],'#85705d');W.roof('#8d8a86',1.95,2.72,out=.55,fore=.6,thick=.2,edge='#a89c8c',board=.22);W.gable('#8a7560',1.95,2.62,h0=1.93,board=.2)
K.sheet([W.p(-.55,-.7,1.72),W.p(1.2,-.7,2.76),W.p(1.2,-.78,2.94),W.p(-.62,-.78,1.9)],'#a39a90',board=.2);K.sheet([W.p(1.2,-.7,2.76),W.p(2.95,-.7,1.72),W.p(3.02,-.78,1.9),W.p(1.2,-.78,2.94)],'#8f8780',board=.2)
# trees, long grass at its foot
BU=['#112a22','#1f4a2b','#3a7031','#6e9f3b','#b7cf62'];BV=['#143022','#28562c','#4a8033','#7faa40','#c3d76c'];BK=['#1a1412','#33261f','#574437','#80685a','#a89080']
# real trees by the house, never a bush in the air: trunk in the grass, fork, limbs, leaves on the limbs
tree(K,r,150,800,205,74,75,[BV,BU],size=4,trunk=10,n=11,cls='heavy',bark=BK);tree(K,r,222,800,170,56,74,[BU,BV],size=4,trunk=8,n=9,lean=6,cls='heavy',bark=BK)
tree(K,r,276,874,232,82,40,[BU,BV],size=4.6,trunk=13,n=13,lean=-6,cls='heavy',bark=BK,fork=.34);tree(K,r,372,872,138,50,39,[BV,BU],size=4.2,trunk=7,n=9,lean=8,cls='whippy',bark=BK,fork=.36)
# ---------- stream ----------
def side(X,ds,h): return [K.px(X+o(d),h,d) for d in ds]
ds=[4.6,5.4,6.4,7.6,9,11,13.5,16]
pebbles=[]
for i in range(150):   # stones seen through shallow water, bigger near us
  d=5.2+r.random()**1.6*8;X=r.uniform(-1.25,-.12);x_,y_=K.px(X+o(d),-.36,d);a_=r.uniform(.03,.075)*K.F/d;pebbles.append(dict(p=[[round(x_+math.cos(q)*a_*r.uniform(.8,1.1),1),round(y_+math.sin(q)*a_*.34*r.uniform(.8,1.1),1)] for q in(0,.8,1.6,2.4,3.2,4,4.8,5.6)],c=r.choice(['#9a9382','#4f5450','#857d6c','#5f655f','#a8a08e']),soft=1.6,a=r.uniform(.5,.8),hard=1))
def lens(x,y,w,h):
  a=r.uniform(-.14,.14);n=5;return [[round(x-w+2*w*i/n,1),round(y+a*w*(i/n-.5)-h*math.sin(math.pi*i/n)*r.uniform(.7,1.2),1)] for i in range(n+1)]+[[round(x+w-2*w*i/n,1),round(y+a*w*(.5-i/n)+h*.5*math.sin(math.pi*i/n)*r.uniform(.2,1),1)] for i in range(1,n)]
for i in range(260):
  d=5+r.random()**1.5*9;X=r.uniform(-1.32,-.05);x_,y_=K.px(X+o(d),-.36,d);f=K.F/d;pebbles.append(dict(p=lens(x_,y_,r.uniform(.03,.12)*f,r.uniform(.006,.016)*f),c=r.choice(['#e9f0ee','#c9d6d4','#3b4742','#4a5a3c','#6d7f4a','#2f3a34']),soft=.8,a=r.uniform(.3,.7)))
add('water',level=-.36,wave=.5,amp=.9,reflect=.3,bend=2.6,ripple=0,glint=.6,run=.9,lace=.6,tint='#c9ccc4',stops=[[850,'#8f9aa0'],[1030,'#7e8a90'],[1180,'#6d7577'],[1340,'#5e6260']],
 zones=pebbles+[dict(p=side(-.42,ds,-.36)+side(.02,ds,-.36)[::-1],c='#2f3532',soft=16,a=.75),dict(p=side(-1.4,ds,-.36)+side(-1.12,ds,-.36)[::-1],c='#2c3a2c',soft=14,a=.7)])
# ---------- ground ----------
for a,b in((3.4,5.5),(5.5,8),(8,11),(11,14.7)): K.sheet([[.5+o(a),.034,a],[2.2+o(a),.034,a],[2.2+o(b),.034,b+.02],[.5+o(b),.034,b+.02]],'#cbbfae',board=99,age=.2)
for a,b,n in((4.6,7.5,24000),(7.5,14.6,20000)): add('stones',points=[K.px(X+o(d),.045,d) for X,d in((.55,a),(2.16+.05,a),(2.16,b),(.6,b))],count=n,size=.0125,heap=.045,colors=['#b3a797','#d3c8b8','#e8dfcf','#958b80'])
def line(X,ds): return [(X+o(d),d) for d in ds]
def area(X0,X1,ds): return K.ground(line(X0,ds)+line(X1,ds)[::-1])
RI=['#5c9420','#93c42a','#c3e23c','#f2fb8e'];GR=['#3c6a22','#6c9c2e','#a0c83c','#dff080'];FAR=['#83b42c','#acd236','#cfe64a','#f4fb9c']
def md(q,n,h,t=GR,**k): add('meadow',points=q,count=n,height=h,tones=t,**{**dict(arch=.5,blade=.008,keep=1,dry=0),**k})
fl=dict(share=.012,size=.017,colors=['#fff','#fdfaf0'])
md(K.ground([(2.9,15.5),(30,15.5),(40,30),(2.0,30)]),24000,.4,FAR,arch=.3,seg=3);md(K.ground([(-3,16),(2.8,15.5),(2.6,30),(-9,30)]),9000,.42,GR,seg=3)
md(K.ground([(-30,30),(6,30),(8,46),(-34,46)]),9000,.55,GR,seg=3)
md(K.ground([(4.0,4.4),(7,4.4),(16,15.5),(3.4,15.5)]),34000,.42,RI,arch=.3,far=60)
md(area(2.75,4.6,[4.4,5.5,8,11,15.5]),13000,.2,GR,flowers=fl);md(area(2.12,2.85,[4.4,5.5,8,11,14.6]),9000,.085,GR,flowers=dict(fl,share=.02));md(K.ground([(1.7,14.9),(3,14.5),(3,16.4),(1.3,16.4)]),2200,.22,GR)
md(area(-2.7,-1.5,[5.6,6.6,8,11,15]),9000,.4,GR,arch=.8);md(area(-9,-2.6,[6,8,11,15]),9000,.42,FAR);md(area(-1.62,-1.4,[6.4,7.2,8,11,15]),3000,.26,GR,arch=.8);md(area(-.03,.16,[4.4,5.5,8,11,14.5]),3600,.2,GR,arch=1)
md(area(-1.5,-1.3,[13,14.5,18,23,30]),3000,.34,GR,arch=1.1);md(area(-.16,.7,[14.6,16,18,23,30]),9000,.4,GR,arch=1)
for i in range(26):
  d=5.6+i*.36;x_,y_=K.px(-1.36+o(d)+r.uniform(-.05,.16),-.2,d);f=K.F/K.z(-1.3,d);K.bank(round(K.z(-1.3,d),2),[[x_-.05*f,y_+.05*f,r.uniform(.1,.2)*f,r.uniform(.06,.12)*f]],r.choice([['#12260f','#234416','#3d651d','#648c2a','#94b43e'],['#14301a','#2c5a26','#4a7a2a','#76a038','#a8c652']]),size=max(2.4,.022*f),leaf='round',sway=.3,open=1)
K.sheet([[.5,.036,14.4],[2.2,.036,14.4],[1.5,.036,16.2],[-.2,.036,16.4],[-.5,.036,15.0]],'#c4b8a6',board=99,age=.2)
for X0,X1 in((.8,1.12),(1.6,1.92)): add('stones',points=[K.px(X+o(d),.05,d) for X,d in((X0,4.6),(X1,4.6),(X1,14.6),(X0,14.6))],count=3600,size=.011,heap=.05,colors=['#8d8172','#a09484','#b5a999'])
md(area(-1.62,-1.24,[4.4,5.5,8,11,14.6]),5200,.2,GR);md(area(1.9,2.3,[4.4,5.5,8,11,14.6]),3200,.1,GR);md(area(.56,.8,[4.4,5.5,8,11,14.5]),1700,.1)
# ---------- boulders: one uneven row, far to near ----------
STN=['#1f1a1a','#463b38','#7a675d','#aa9685','#e2d2b6'];ST2=['#1c1b1e','#403c3f','#6f6866','#9f968d','#d9d0c0']
def rock(X,D,s,y,flat=.78):
  x_,y_=K.px(X+o(D),y,D);a=s*K.F/K.z(X,D);crag(K,x_,y_,a*r.uniform(1.05,1.4),a*flat*r.uniform(.85,1.1),K.z(X,D),r.choice([STN,STN,ST2]),r,box=r.uniform(.3,.7),lit=r.uniform(.7,.84))
K.sheet([[-.1+o(d),-.62,d] for d in(4.4,8,14.6)][:1]+[[-.1+o(14.6),-.62,14.6],[.62+o(14.6),.02,14.6],[.62+o(4.4),.02,4.4]],'#3a3024',board=99,age=2)
row=[];D=14.2
while D>4.7: q=r.uniform(.2,.36);row.append((D,q));D-=q*r.uniform(1.15,1.5)
for D,q in row:
  if r.random()<.55: rock(-.04+r.uniform(-.05,.05),D+.14,r.uniform(.12,.2),-.34,.7)
  rock(.24+r.uniform(-.08,.1),D,q,-.06+r.uniform(-.05,.04),r.uniform(.62,.85))
  f=K.F/K.z(0,D)
  for X,Y,w,h in((.52,.03,.2,.07),(.2+r.uniform(-.2,.2),-.2,.12,.09)):
    if r.random()<.8: x_,y_=K.px(X+o(D),Y,D-.16);K.bank(round(K.z(0,D)-.17,2),[[x_,y_,w*f,h*f]],r.choice([['#16301b','#2c5a26','#578c30','#94bc42','#d6e67e'],['#1b2410','#3a4a1a','#657428','#98a03c','#ccc968']]),size=max(2.6,.028*f),leaf=r.choice(['willow','round']),sway=.5,open=1)
for X,D,s in((-1.42,12.2,.2),(-1.45,10.4,.16),(-1.4,9.0,.22),(-1.44,7.6,.17)): rock(X,D,s,-.32)
# pale walkway to the right, and one thick footbridge seated on both banks
A=K.loc(60,938,20.5);Bz=K.loc(556,896,29)
for i in range(9): u,v=i/9,(i+1)/9-.006;P=lambda t:[A[0]+(Bz[0]-A[0])*t,.42-.2*t+.008*math.sin(t*19),A[2]+(Bz[2]-A[2])*t];K.beams([[*P(u),*P(v),.62,.14]],r.choice(['#d6ccb8','#c9bda8','#e0d7c5']))
rock_=lambda x,y,D,s:rock(K.loc(x,y,D)[0]-o(D),D,s,K.loc(x,y,D)[1]);rock_(26,924,19.5,.27);rock_(330,928,19,.32)
a=K.loc(52,972,15.6);b=K.loc(360,1004,14.2)
for i,(dz,c) in enumerate(((.34,'#c2b39b'),(0,'#d0c2aa'))): K.beams([[a[0],a[1],a[2]+dz,b[0],b[1],b[2]+dz,.33,.17]],c)
K.bank(15.4,[[92,1034,34,34],[120,1056,26,20]],['#0b1c17','#15331f','#2a5226','#4f7c30','#8fae4c'],size=4.6,leaf='broad',open=1,sway=.6)
# rope between two thin posts
P=[(2.76,15.95),(3.22,8.75)]
for X,D in P: K.tube([X,.96,D],[X+.01,0,D],.05,'#38363a',cap=1)
K.cable([[557,893,15.9],[620,936,14.6],[700,966,12.6],[790,972,10.6],[856,962,9.4],[898,956,8.72]],8.75,2.4,'#e6dfcc',sway=.006);K.cable([[898,956,8.7],[960,1004,7.6],[1030,1044,6.8],[1100,1074,6.2]],8.7,3,'#e6dfcc',sway=.006)
# the one branch that reaches in on the left
LB=dict(cls='whippy',base=[-120,1000],top=400,cr=220,cx=-110);add('bark',depth=13,wind=dict(LB,k=.45),list=[dict(p=[[-10,470],[30,440],[60,446],[90,452]],w=[5,1.6]),dict(p=[[-10,640],[20,600],[36,560]],w=[5,1.6])]);K.bank(12.8,[[20,430,30,20],[58,446,30,12],[10,470,24,20],[18,520,24,26],[30,556,26,20],[12,600,24,26],[14,650,22,20]],['#3e6a1f','#6b9a28','#a3c936','#d2e552','#f6fbaa'],size=7.5,leaf='broad',wind=dict(LB,pivot=[8,430],reach=80,k=.45),open=1,hang=1,sway=1,density=.75,clump=.5)
G='#8ab032'
S=dict(kind='photo',gusts=[[.6,.35,.6,1.3],[2.6,.7,.5,1.3],[4.4,1.0,.45,1.4],[6.4,.8,.45,1.5],[8.6,1.05,.45,1.4],[10.6,.5,.6,1.5]],id='valley_farm',seed=17,axis=[255,800],profile=dict(place='rural-station',light='clear-day',why='a thatched farm below a wooded slope, bright high summer sun, no open sky'),
 photo=dict(width=1080,height=1340,horizon=800,fov=42,eye=1.7,near=.8),terrain=dict(profile=K.profile,bend=BEND,colors=[G,G,'#557d2b','#4a6a2a',None,'#55503f','#5a5346','#66743c',G,G]),
 plan=dict(foreground='bending stream, boulders, gravel path',midground='rice, rope, plank shed, thatched farm',background='one wooded slope up to the top edge',camera='slow push along the path',moving='rice in waves, stream, branch, tree crowns'),
 sun=dict(SUN,az=140,el=44,ground='#66708a',lit='#fff3cf',gain=1.2),shadowArea=dict(x=6,z=-32,size=34,close=True),ground=dict(none=1),haze=dict(color='#a9c9bd',density=.0011),
 sky=dict(stops=[[0,'#a5d0ee'],[1,'#d3e9f4']],clouds=[]),
 builds=K.B,camera=dict(x=[-.1,.12],y=[0,.05],forward=[0,.9],pan=[-.25,.25],seconds=12),focus=[24],aperture=1.2,wind=.9,bloom=BLOOM,look=dict(LOOK,inkFade=[36,90],saturation=1.06))
save(S)
