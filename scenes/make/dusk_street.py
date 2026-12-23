# Old wooden street at blue dusk with paper lamps, read from photos/dusk_street.jpg at 1080 wide. All sign words are invented.
import random
from kit import *
random.seed(7)
K=Kit(1080,1920,1060,85,1.5);add=K.add
A=Plane(K,470,8.05,2600,-60)          # front of the left house (it runs away to the left)
A.vx=-1900
LS=Plane(K,470,8.05,604,572)          # its side along the alley
R=Plane(K,1080,4.26,600,680)          # long wall on the right
W='#6b4a38';W2='#8a6248';DW='#40302c';PL='#e6e0d6';TILE='#3b4250'
def beam(P,x0,x1,y,w,c,ref=None): r=x0 if ref is None else ref;return line([[x0,P.Y(x0,r,y)],[x1,P.Y(x1,r,y)]],w,c)
# ---- hill and the far end of the alley
K.bank(150,[[600,950,40,34],[640,940,40,40],[570,960,40,30]],['#1c3038','#2b4844','#41624c','#5f7f58','#86a070'],size=3,leaf='round')
add('wall',foot=[[560,1090,60],[700,1090,60]],color='#6a5048',style='boards',poly=[[572,1000],[596,984],[628,984],[640,1000],[640,1090],[572,1090]],items=[win(588,1030,606,1062,frame=.05,lamp=1,grille='#3a2a26'),win(612,1034,626,1060,frame=.05,lamp=1)],lampPower=.8)
add('slab',color=TILE,rows=6,tile=.5,quad=[[582,976,64],[632,976,64],[644,1004,59],[566,1004,59]])
for x,t,w,d in [(608,824,7,34),(622,890,4,48),(600,930,3,60)]:
  K.post([x,t],[x,1090],d,w,'#8b93a4')
  for y in (t+18,t+34,t+60): K.post([x-13*w/7,y],[x+13*w/7,y],d-.1,2.4,'#737b8e')
# right side of the alley: three houses stepping away
def house(x0,x1,push,top0,base,col,wins,roof):   # x0 near edge
  d0,d1=R.d(x0),R.d(x1);t=lambda x:R.Y(x,x0,top0);b=lambda x:1060+1.5*K.F/R.d(x)
  R.wall([[x0,t(x0)],[x1,t(x1)],[x1,b(x1)],[x0,b(x0)]],col,wins,push=push,style='boards',age=.9,lampPower=.9)
  for y,o in roof: add('slab',color=TILE,rows=5,tile=.3,quad=[[x0+6,y-22,d0+.8],[x1+3,R.Y(x1,x0,y-22),d1+.8],[x1-6,R.Y(x1,x0,y),d1-o],[x0-22*8/d0,y+3,d0-o]])
house(664,624,.1,905,0,'#7c4a3c',[win(632,985,642,1016,frame=.05,lamp=1,grille='#3a2522'),win(646,980,658,1016,frame=.05,lamp=1,grille='#3a2522'),area([[628,1040],[660,1045],[660,1078],[628,1072]],'#4a2f2a','planks')],[(940,.7),(1024,.8)])
house(712,664,0,790,0,'#6a4a40',[win(672,905,688,950,frame=.05,lamp=0,glass='#4a5668',grille='#2f2526'),win(692,888,708,940,frame=.05,lamp=0,glass='#4a5668',grille='#2f2526'),win(668,1030,682,1086,frame=.05,lamp=1,grille='#3a2522'),win(688,1032,706,1100,frame=.05,lamp=1,grille='#3a2522'),line([[666,968],[712,955]],5,DW)],[(815,.9),(1005,1.0)])
R.wall([[770,775],[712,812],[712,900],[770,890]],'#5b5f68',[line([[x,770],[x,895]],2,'#40434e') for x in range(716,770,8)]+[line([[712,y],[770,y-6]],1.6,'#3f424c') for y in range(830,890,12)],push=-.6,style='planks',age=.9)
add('slab',color=TILE,rows=7,tile=.3,quad=[[806,738,14.5],[726,776,20.5],[704,808,17.6],[790,778,11.6]])
K.box(660,1062,674,1110,'#ffd98a',19.5,glow=.9,lantern=.25,thick=.3,edge='#6a3a24',shapes=[dict(rect=[.1,.05,.9,.95],color='#ffdf96'),dict(text='宿',size=.4,at=[.5,.4],color='#4a2a1e')])
# ---- long white wall on the right
base=lambda x:1060+1.5*K.F/R.d(x)
R.wall([[1160,330],[1080,470],[690,925],[690,base(690)],[1160,base(1160)]],PL,[
 *[area([[a,R.Y(a,1080,560)],[b,R.Y(b,1080,560)],[b,R.Y(b,1080,600)],[a,R.Y(a,1080,600)]],DW,'planks') for a,b in [(690,1160)]],
 area([[690,962],[797,924],[797,1140],[690,1112]],'#4a4044','boards',age=.8),beam(R,690,800,1140,7,DW,800),
 *[line([[x,R.Y(x,1080,700)],[x,R.Y(x,1080,980)]],w,DW) for x,w in [(740,4),(774,5),(822,6),(892,9)]],beam(R,690,1080,742,11,DW,1080),
 area([[800,928],[886,890],[886,1206],[800,1186]],'#ece7dd'),line([[800,924],[800,1192]],9,DW),area([[862,1014],[888,1008],[908,1010],[908,1228],[876,1218],[862,1200]],'#1f1d26','boards',age=.3),
 dict(k='glow',at=[840,1110],w=120,c='#ffb866',a=.35),
 line([[690,1118],[800,1160],[800,1190],[905,1228]],7,'#2f2a30'),area([[690,1112],[1160,1470],[1160,1700],[690,1140]],'#5c5f68',age=1),
 stain(960,760,80,130,.2,'#565a78'),stain(760,905,40,60,.18,'#565a78'),stain(1040,900,60,190,.22,'#565a78'),stain(850,1120,50,80,.24,'#4a4e68'),stain(990,1180,90,170,.26,'#4a4e68'),stain(1060,620,60,80,.18,'#565a78'),dict(k='glow',at=[1010,980],w=250,c='#ff9e48',a=.5,always=1)],wash=.7,age=.95,lampPower=.55)
R.sign(812,830,980,1008,'#dfe2e4',out=.05,thick=.05,shapes=[dict(rect=[.1,.1,.9,.9],color='#f2f0ea'),dict(text='月見',size=.3,at=[.5,.5],color='#2a2630')])
R.sign(812,832,1050,1082,'#b98a4e',out=.05,thick=.04,shapes=[dict(rect=[.1,.1,.9,.9],color='#c99b5c'),dict(text='茶',size=.6,at=[.5,.5],color='#4a2f1e')])
# upper eave, soffit, tiles; lower little roof
def ev(x,y): return R.Y(x,1080,y)
add('slab',under=1,style='plaster',color='#b9b4b4',quad=[[1160,ev(1160,418),R.d(1160)-.75],[690,ev(690,418),R.d(690)-3],[690,ev(690,560),R.d(690)],[1160,ev(1160,560),R.d(1160)]])
add('panel',depth=R.d(1140)-.8,turn=R.d(700)-R.d(1140),quad=[[1140,ev(1140,405)],[700,ev(700,405)],[700,ev(700,428)],[1140,ev(1140,428)]],bg='#2c303c',thick=.1)
add('slab',color='#4a5262',rows=8,tile=.24,quad=[[1160,ev(1160,300),R.d(1160)+.5],[700,ev(700,300),R.d(700)+.6],[700,ev(700,408),R.d(700)-.9],[1160,ev(1160,408),R.d(1160)-.85]])
for i in range(46):
  D=3.75+i*.36;x=600+480*4.26/ (D+.35);
  if x>706: add('disc',at=[x,ev(x,404)],r=.075*K.F/D,depth=D-.42,color='#59627a' if i%2 else '#4a536a',thick=.12)
add('slab',color='#4a5262',rows=5,tile=.22,quad=[[1160,ev(1160,618),R.d(1160)-.1],[955,ev(955,618),R.d(955)-.1],[960,ev(960,668),R.d(960)-.75],[1160,ev(1160,668),R.d(1160)-.7]])
for i in range(9): D=3.5+i*.17;x=600+480*4.26/(D+.7);add('disc',at=[x,ev(x,664)],r=.045*K.F/D,depth=D-.05,color='#59627a',thick=.02)
K.panel([[1000,ev(1000,672)],[1160,ev(1160,672)],[1160,ev(1160,706)],[1000,ev(1000,706)]],'#d9cdb8',3.7,thick=.05)
R.wall([[1030,ev(1030,690)],[1062,ev(1062,690)],[1062,830],[1030,830]],DW,[],push=.06,style='boards')
# projecting lattice bay with its own little roof
B=Plane(K,1012,4.95,600,880)
B.wall([[878,B.Y(878,1012,806)],[1012,806],[1012,1236],[878,B.Y(878,1012,1236)]],'#4c4244',[line([[x,860],[x,1230]],3.6,'#7a6a66') for x in range(884,1010,9)]+[beam(B,880,1012,y,5,'#352b2e',1012) for y in (850,1020,1200)],push=0,style='boards',age=.8)
K.add('wall',foot=[[1012,1390,4.92],[1160,1390,4.6]],color='#efe6d6',poly=[[1012,806],[1160,800],[1160,1420],[1012,1400]],items=[area([[1008,800],[1160,794],[1160,826],[1008,832]],DW,'planks'),line([[1016,810],[1034,1330]],22,DW),area([[1020,1250],[1160,1262],[1160,1420],[1020,1400]],'#4c5058',age=1),dict(k='glow',at=[1090,960],w=230,c='#ffb45a',a=.5,always=1)],age=.5,lampPower=.5)
K.panel([[985,794],[1160,786],[1160,812],[985,822]],'#2f2a30',4.55,thick=.3)
K.add('wall',foot=[[905,1310,5.6],[1060,1450,4.35]],color='#50545c',poly=[[908,1200],[1012,1250],[1060,1270],[1060,1440],[908,1320]],items=[],age=1)
# ---- left house, front
gy=lambda x:1060+1.5*K.F/A.d(x)
A.wall([[-80,560],[500,556],[500,640],[470,640],[470,1165],[450,1165],[450,1250],[-80,1210]],W,[
 # gable boards under the roof
 area([[-80,570],[470,575],[470,606],[-80,745]],'#5b4c4a','planks',age=.8),*[line([[x,585],[x,740-(x+80)*.25]],4,'#3a302f') for x in range(-60,470,30)],
 area([[-80,745],[470,640],[470,1000],[-80,1000]],W2,'boards'),*[line([[x,700],[x,900]],8,DW) for x in (-8,46,104,164,228,296,372)],
 *[win(a,A.Y(a,372,692),b,A.Y(b,372,736),frame=.05,trim='#5a4438',glass='#7ea3bd',sash='#5a4438',cols=2,lamp=0) for a,b in [(-70,-14),(-2,44),(52,98),(108,160),(168,222),(232,290),(302,366),(378,446)]],
 *[area([[a,A.Y(a,372,744)],[b,A.Y(b,372,744)],[b,A.Y(b,372,836)],[a,A.Y(a,372,836)]],'#b08d6c','boards',age=.8) for a,b in [(-4,42),(50,100),(108,160),(168,224),(234,292),(302,368),(380,446)]],
 area([[-80,880],[470,842],[470,884],[-80,918]],'#4a3b37','planks'),line([[-80,882],[470,842]],6,'#33292a'),
 # ground floor
 area([[-80,918],[470,884],[470,1170],[-80,1150]],'#3a2c2c','boards'),area([[-80,986],[96,978],[96,1138],[-80,1134]],'#5a3a30','boards'),area([[108,974],[262,966],[262,1144],[108,1138]],'#5a3a30','boards'),
 *[line([[x,980],[x,1138]],1.8,'#2c1e1e',shadow=0) for x in range(-74,262,7)],line([[-80,984],[264,966]],7,'#8a5a3c'),line([[268,925],[268,1150]],15,'#9a6a48'),
 area([[-80,1146],[266,1150],[266,1206],[-80,1186]],'#a9c4b8',age=.9),line([[-80,1148],[266,1152]],4,'#7f9a92'),line([[86,1148],[86,1194]],2,'#6f8a84'),line([[176,1150],[176,1200]],2,'#6f8a84'),area([[-80,1190],[266,1206],[266,1245],[-80,1212]],'#6d7280',age=1),
 # entrance
 area([[284,925],[446,900],[446,1178],[284,1178]],'#241b1f'),win(318,986,384,1168,frame=.05,trim='#6a3f2c',sash='#5a3426',cols=9,rows=2,sill=0,lamp=1,lampColor='#e8a85c'),win(396,984,444,1168,frame=.05,trim='#6a3f2c',sash='#5a3426',cols=7,rows=4,sill=0,lamp=1,lampColor='#f0c27c'),
 dict(k='glow',at=[96,1020],w=250,c='#ff9a48',a=.8,always=1),dict(k='glow',at=[380,1080],w=150,c='#ffab5c',a=.3,always=1),stain(200,1010,60,90,.12),stain(420,760,50,80,.14)],age=.8,lampPower=.5)
A.wall([[443,905],[472,905],[472,1165],[443,1165]],'#7a5640',[],push=.25,style='boards');A.wall([[446,1162],[472,1162],[472,1258],[446,1258]],'#7a7f88',[],push=.27,age=1)
A.sign(248,272,974,1004,'#eceae4',out=.35,thick=.05,shapes=[dict(rect=[.48,0,.52,1],color='#8a8a90'),dict(text='月',size=.4,at=[.25,.5],color='#2a2630'),dict(text='宿',size=.4,at=[.75,.5],color='#2a2630')])
def erow(P,x0,x1,t,b,out,c): P.sign(x0,x1,t,b,c,out=out,thick=.14)
# eaves of the left house
d=A.d
add('slab',under=1,style='planks',color='#3a2e2e',quad=[[-80,A.Y(-80,470,560),d(-80)-1.0],[522,556,7.2],[470,606,8.05],[-80,A.Y(-80,470,606),d(-80)]])
add('panel',depth=d(-80)-1.05,turn=7.1-d(-80)+1.05,quad=[[-80,568],[520,552],[520,584],[-80,592]],bg='#4d5260',mat='planks',tall=.24,thick=.1)
add('slab',color='#59607a',rows=4,tile=.3,quad=[[-80,556,d(-80)+.6],[500,550,8.4],[528,556,7.1],[-80,572,d(-80)-1.1]])
add('slab',color='#454c5e',rows=6,tile=.3,quad=[[-80,A.Y(-80,470,596)+60,d(-80)],[470,604,8.0],[506,618,7.35],[-80,735,d(-80)-.75]])
add('panel',depth=d(-80)-.8,turn=7.3-d(-80)+.8,quad=[[-80,732],[506,614],[506,628],[-80,748]],bg='#2c2a32',thick=.1)
add('slab',color='#454c5e',rows=5,tile=.3,quad=[[-80,892,d(-80)],[470,866,8.0],[512,880,7.2],[-80,918,d(-80)-.85]])
add('panel',depth=d(-80)-.9,turn=7.1-d(-80)+.9,quad=[[-80,914],[512,876],[512,888],[-80,930]],bg='#2c2628',thick=.1)
# side of the left house along the alley
LS.wall([[470,560],[516,558],[566,840],[572,900],[572,1100],[470,1255]],'#5c4036',[area([[476,690],[560,900],[560,960],[476,850]],W2,'boards'),win(480,712,500,800,frame=.05,glass='#5f7f98',sash='#4a342c',lamp=0,cols=3),area([[472,905],[560,985],[560,1075],[472,1165]],'#6a3a30','boards'),line([[472,880],[566,985]],8,DW),area([[470,1165],[572,1072],[572,1100],[470,1258]],'#5a5f6a',age=1),dict(k='glow',at=[536,1010],w=130,c='#ff9a48',a=.9,always=1)],style='boards',age=.8,lampPower=.7)
add('slab',color='#3f4656',rows=8,tile=.35,quad=[[500,548,8.4],[562,850,26],[572,868,24],[536,556,7.0]])
add('slab',under=1,style='planks',color='#2f2628',quad=[[534,560,7.0],[570,868,24],[556,874,26],[470,620,8.05]])
add('slab',color='#3f4656',rows=5,tile=.35,quad=[[474,872,8.0],[556,992,21],[566,996,19],[520,884,7.05]])
LS.wall([[541,865],[566,868],[580,865],[580,1090],[541,1130]],'#50545e',[line([[x,866],[x,1120]],1.4,'#33363f',shadow=0) for x in range(543,580,4)],push=.35,style='metal');
# electric box and pipes on the corner
for x,w in [(552,8),(562,6),(545,4)]: K.post([x,1070 if x>550 else 1160],[x,1280],7.0,w,'#3f2a2c')
K.box(523,1078,550,1154,'#5a4644',6.95,thick=.2,edge='#3f3032');K.box(531,1110,543,1124,'#e6e4de',6.8,thick=.02);K.box(500,1100,512,1140,'#4a4048',7.6,thick=.1)
# steps
for t,b,x0,x1,dd in [(1196,1212,272,448,8.1),(1212,1234,262,448,7.75),(1234,1258,252,450,7.4)]:
  add('slab',style='asphalt',color='#8a90a0',quad=[[x0+8,t-6,dd+.35],[x1,t-6,dd+.35],[x1,t,dd],[x0,t,dd]]);K.panel([[x0,t],[x1,t],[x1,b],[x0,b]],'#747a8a',dd,mat='plaster',tall=.17,thick=.02)
add('slab',style='asphalt',color='#7f8492',quad=[[-80,1200,K.dist(-80,1200)],[470,1250,K.dist(470,1250)],[585,1310,K.dist(585,1310)],[-80,1240,K.dist(-80,1240)]])
# ---- paving: wide warm slabs, then the alley
C=['#7b7680','#76727d','#807a82','#747180','#7d7779']   # one slate-taupe family: neighbours differ by a few percent, never by hue
FL=dict(wash=1,rough=.03,thick=.05,lift=.008,gap=.55,bevel=.035)
add('flags',**{'from':[-7.5,5.2,.9]},to=[-7.5,5.2,6.4],across=21,length=.82,colors=C,**FL)
add('flags',**{'from':[-9.5,-1.0,6.45]},to=[-9.5,-1.0,8.4],across=14,length=.62,colors=['#7f7d8a','#797886','#848089'],**FL)
add('flags',**{'from':[-.62,1.28,6.45]},to=[-.62,1.28,40],across=3,length=.62,colors=['#7f7a84','#78747f','#857f86'],**FL)
# covers and drains
def cover(p,c,**k): add('slab',style='asphalt',age=.1,color=c,quad=[[x,y,K.dist(x,y,.085)] for x,y in p],**k)
cover([[470,1450],[624,1450],[640,1558],[436,1552]],'#4a4650');cover([[478,1458],[617,1458],[630,1546],[450,1542]],'#6f6a74')
K.cable([[545,1456],[540,1546]],K.dist(540,1500,.11),2,'#4a4650');K.cable([[462,1500],[624,1502]],K.dist(540,1500,.11),2,'#4a4650')
add('slab',style='metal',color='#3a3a44',quad=[[526,1486,K.dist(526,1486,.11)],[556,1486,K.dist(526,1486,.11)],[558,1504,K.dist(526,1504,.11)],[524,1504,K.dist(526,1504,.11)]])
cover([[862,1340],[912,1340],[946,1386],[890,1386]],'#34343e');cover([[680,1244],[754,1244],[770,1268],[684,1268]],'#6a6670');cover([[446,1306],[536,1312],[524,1332],[416,1326]],'#4c4a54')
R.wall([[1160,1480],[690,1130],[690,1142],[1160,1530]],'#6a6e78',[],push=.5,age=1)
# ---- paper lamps on red posts
def lampost(x,top,bot,foot,w,d,s,txt,sub,reach,tilt=0):
  h=bot-top;tw=w;bw=w*.5
  K.post([x+tilt,bot],[x,foot],d,8*s,'#5a2a2a',cap=1);K.post([x+tilt*.6,(bot+foot)/2],[x+tilt*.6,(bot+foot)/2+22*s],d-.02,13*s,'#4a2226')
  add('wall',foot=[[x-40*s,foot,d+.1],[x+40*s,foot,d+.1]],color='#c9c5c0',age=.8,cast=False,poly=[[x-32*s,foot-6*s],[x+32*s,foot-6*s],[x+32*s,foot+14*s],[x-32*s,foot+14*s]],items=[]) if 0 else add('block',points=[[x+a*36*s,foot+4*s+b*13*s] for a,b in [(-1,0),(-.7,.7),(0,1),(.7,.7),(1,0),(.7,-.7),(0,-1),(-.7,-.7)]],height=.12,color='#b9b7ba')
  X=x+tilt
  def pane(q_,bg,t,tx=None): 
    sh=[dict(poly=[[0,0],[1,0],[1,1],[0,1]],color=bg)]
    K.panel(q_,bg,t,glow=1,lantern=.0001,reach=.01,thick=.01,edge='#c8321e',dirt=.1,shapes=sh+(tx or []))
  y0,y1=top,bot
  a,b_,c,e=X-tw/2,X-tw*.2,X+tw*.24,X+tw/2;p,q2,r_,t_=X-bw/2,X-bw*.22,X+bw*.26,X+bw/2
  gl=lambda q_,col,sh=(): K.panel(q_,col,d,glow=.62,thick=.01,edge='#c8321e',dirt=.12,shapes=list(sh))
  gl([[a,y0+4*s],[b_,y0],[q2,y1],[p,y1-3*s]],'#ffab3c',[dict(dot=[.5,.3,.1],color='#e8783a'),dict(dot=[.45,.55,.07],color='#e8783a')])
  gl([[b_,y0],[c,y0],[r_,y1],[q2,y1]],'#ffc85a',[dict(dot=[.5,.5,.42],color='#ffdc84'),dict(text=txt[0],size=.24,at=[.5,.25],color='#3a1c14',serif=1),dict(text=txt[1],size=.24,at=[.5,.52],color='#3a1c14',serif=1)])
  gl([[c,y0],[e,y0+4*s],[t_,y1-3*s],[r_,y1]],'#ffb54a',[dict(text=sub[0],size=.13,at=[.5,.3],color='#3a1c14',serif=1),dict(text=sub[1],size=.13,at=[.5,.46],color='#3a1c14',serif=1)])
  for u,v in [((a,y0+4*s),(p,y1-3*s)),((b_,y0),(q2,y1)),((c,y0),(r_,y1)),((e,y0+4*s),(t_,y1-3*s)),((a,y0+4*s),(b_,y0)),((b_,y0),(c,y0)),((c,y0),(e,y0+4*s)),((p,y1-2*s),(t_,y1-2*s)),((a+(p-a)*.72,y0+(y1-y0)*.72),(e+(t_-e)*.72,y0+(y1-y0)*.72))]: K.post(list(u),list(v),d-.03,5*s,'#d23c22',glow=.25)
  add('lantern',at=[X,(y0+y1)/2],r=2,depth=d-.1,hang=[X,(y0+y1)/2-5],color='#ffc060',core='#ffe8a8',halo='#ff9436',haloA=0,sway=0)
  add('mist',depth=d-.25,at=[[X,(y0+y1)/2,tw*.95]],n=2,a=.34,rise=0,time=7,flat=2,color='#ff9a3c')
  if reach: add('lantern',at=[X,(y0+y1)/2+4],r=1,depth=d-.45,hang=[X,(y0+y1)/2],color='#ffc060',halo='#ff9a40',haloA=0,sway=0,reach=reach,power=1.25)
  # the pool of light on the stones under the lamp
  if reach: add('lantern',at=[X,foot-70*s],r=1,depth=d-.35,hang=[X,foot-76*s],color='#ffc060',halo='#ff9436',haloA=0,sway=0,reach=reach*.55,power=.85)
lampost(1026,862,1018,1412,143,K.dist(1026,1412),1.75,'月夜','東通',4.2,-22)
lampost(80,943,1024,1232,72,K.dist(80,1232),1,'花見','西町',4.6,26)
lampost(540,946,1024,1270,54,7.0,.75,'灯路','小道',4.4,0)
# ---- damp and edge grime on the stones, lavender air at the end of the alley
for q_,a_ in [([[-60,1252],[600,1300],[620,1340],[-60,1310]],.5),([[640,1180],[1000,1440],[900,1470],[600,1190]],.5),([[120,1500],[900,1480],[1000,1700],[40,1720]],.3),([[300,1330],[760,1330],[800,1440],[260,1440]],.28)]: add('grime',quad=q_,a=a_,color='#2c2a3c',level=.08,marks=6,stretch=2)
add('mist',depth=30,at=[[604,1030,70],[600,980,60]],n=3,a=.34,rise=.06,time=9,flat=1.2,color='#b4aee8');add('mist',depth=17,at=[[604,1075,46]],n=2,a=.2,rise=.05,time=8,flat=.7,color='#b4aee8')
K.cable([[398,-10],[440,190],[500,430],[560,650],[604,826]],14,2.6,'#3a4054',sway=.01);K.cable([[606,840],[590,900],[560,960]],30,1.4,'#3a4054')
K.bank(7.6,[[30,1212,20,7],[200,1236,16,6]],['#1a2c2c','#2b4a38','#4a6a40','#75904c','#a9b468'],size=3,leaf='willow');K.bank(4.8,[[930,1330,16,7]],['#1a2c2c','#2b4a38','#4a6a40','#75904c','#a9b468'],size=5,leaf='willow')
S=dict(kind='photo',id='dusk_street',seed=8,axis=[600,1060],rooms=.8,lit=.1,profile=dict(place='old-street',light='dusk',why='an old timber street just after sunset, paper lamps lit, sky still blue'),
 photo=dict(width=1080,height=1920,horizon=K.HZ,fov=K.FOV,eye=K.EYE,near=.6),terrain=dict(profile=[[-60,0],[60,0]],colors=['#34303e']),
 plan=dict(foreground='paper lamp on a red post, stone slabs',midground='two old timber houses',background='narrow alley, poles, hill',camera='slow walk toward the alley',moving='lamp glow, clouds, small lights, wire',removed='two walkers far away'),
 sun=dict(az=-150,el=42,lit='#c4b8dc',shade='#6d74ac',ground='#666da6',gain=1.22),shadowArea=dict(x=0,z=-9,size=15,close=True),ground=dict(none=1),
 spills=8,haze=dict(color='#aaa8e0',density=.0065),sky=dict(stops=[[0,'#2f5aa8'],[.35,'#4f86cc'],[.65,'#86b2e2'],[.88,'#c9c8e6'],[1,'#f6cfc0']],lit='#f6d2d2',shade='#8f9fd2',drift=4,clouds=[[230,330,420,34,-.06,.8,'soft'],[820,200,360,26,-.09,.7,'soft'],[640,700,260,40,-.03,.95,'soft'],[760,540,300,26,-.06,.8,'soft'],[380,470,240,18,-.05,.6,'soft'],[600,830,300,30,0,.8,'soft']]),
 bloom=dict(strength=.2,radius=.5,threshold=.9,glow=.12,glowThreshold=.8),
 builds=K.B+[dict(type='motes',n=26,near=3,far=14,box=[100,700,1000,1500],size=2.4,a=.6,color='#ffcf80',rise=.012)],camera=dict(x=[-.1,.12],y=[0,.04],forward=[0,.7],pan=[-.4,.3],seconds=12),focus=[7],aperture=.35,wind=.6,
 look=dict(ink=.65,inkFade=[12,45],brush=.4,saturation=1.12,contrast=1.1,warm=.4,line='#1c1a30'))
save(S)
