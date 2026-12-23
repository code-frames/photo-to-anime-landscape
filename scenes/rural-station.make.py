import json,sys,math
W,H,HZ,FOV,EYE=1080,1340,782,58,1.55
F=H/2/math.tan(math.radians(FOV/2));p=math.atan((H/2-HZ)/F);VP=732
def ray(x,y):
  a=(x-W/2)/F;b=(H/2-y)/F;c,s=math.cos(p),math.sin(p);return(a,b*c-s,-(b*s+c))
r=ray(VP,HZ);n=math.hypot(r[0],r[2]);fw=(r[0]/n,r[2]/n);rt=(-fw[1],fw[0])
def loc(x,y,D):
  d=ray(x,y);k=D/(d[0]*fw[0]+d[2]*fw[1]);return[round(k*(d[0]*rt[0]+d[2]*rt[1]),3),round(EYE+k*d[1],3),round(D,3)]
def depthX(px,X,y=700):
  d=ray(px,y);return X/(d[0]*rt[0]+d[2]*rt[1])*(d[0]*fw[0]+d[2]*fw[1])
def gd(X,Y,D):  # local -> photo
  x=rt[0]*X+fw[0]*D;z=rt[1]*X+fw[1]*D;y=Y-EYE;c,s=math.cos(p),math.sin(p);dz=y*(-s)*1+(-z)*c;up=y*c+(-z)*s;return(W/2+x/dz*F,H/2-up/dz*F)
b=[];A=b.append
FL=.5;GW=10.0
fx=loc(349,890,GW);XW=fx[0];print('F',F,'wall X',XW,'floor',fx[1],'eave',loc(580,468,9),'ridge',loc(195,262,9),'left eave',loc(38,345,9),'end',depthX(490,XW))
DE=round(depthX(490,XW),2)
RX,RY=loc(195,266,9)[:2];EX,EY=loc(582,470,9)[:2];LX,LY=loc(36,350,9)[:2]
DEV=depthX(650,EX)
wood='#5b4539';dark='#3c2e2b';lt='#8a6b50';red='#6b4236'
g=lambda x,y,D=GW:loc(x,y,D)
# mountain
A(dict(type='mountain',depth=1500,foot=800,crown=4.6,count=42000,order=-7,ridge=[[480,520],[560,470],[600,446],[640,441],[670,450],[700,470],[800,500],[1200,520]],mist=.6,air=.32,haze='#7fa3bd'))
A(dict(type='mountain',depth=1200,foot=800,crown=5,count=34000,order=-6,tones=['#173647','#22494f','#33604f','#527a52','#86a062'],
 ridge=[[470,640],[540,560],[600,505],[640,468],[668,436],[690,420],[712,414],[738,422],[770,446],[800,470],[835,482],[870,475],[910,466],[940,478],[985,488],[1040,484],[1090,490],[1200,470]],
 lights=[[738,445,56,13,38,.8],[748,532,40,20,75,.9],[802,555,46,15,80,.8],[668,572,58,20,28,.7],[778,612,44,16,18,.8],[700,600,40,14,40,.4],[905,492,44,13,20,.8],[965,590,70,16,24,.9],[1012,505,46,12,14,.6],[858,560,30,18,60,.6],[1040,560,40,20,30,.4],[640,640,50,18,30,.35],
  [664,488,62,30,-48,-1],[776,562,52,13,84,-1],[712,520,40,14,70,-.7],[822,628,46,20,-20,-.9],[935,545,40,20,40,-.9],[882,530,44,14,75,-.8],[1005,640,70,22,10,-.7],[1050,520,40,14,30,-.6],[735,668,90,22,8,-.4],[620,590,40,18,50,-.6]],
fold=120,peak=[712,410],mist=.6,air=.1,haze='#6b98b8'))
# far belts, both sides of the line
def landat(X,D):
  pr=terr['profile'];y=pr[-1][1]
  if X<=pr[0][0]:y=pr[0][1]
  else:
    for i in range(1,len(pr)):
      if X<=pr[i][0]:k=(X-pr[i-1][0])/(pr[i][0]-pr[i-1][0]);y=pr[i-1][1]+(pr[i][1]-pr[i-1][1])*k;break
  if X<terr['dropTo']:
    for d,h in terr['drop']:
      if D<d:y-=h
  return y
def onland(px,py):
  y=0
  for i in range(12):
    d=ray(px,py);k=(EYE-y)/-d[1];X=k*(d[0]*rt[0]+d[2]*rt[1]);D=k*(d[0]*fw[0]+d[2]*fw[1]);y=(y+landat(X,D))/2
  return D
terr=dict(profile=[[-60,2.2],[-9,.75],[-5.5,.5],[-.52,.5],[-.5,.02],[2.25,.02],[2.9,.35],[4.6,.95],[8,1.15],[60,2.4]],colors=['#4a6238','#4a6238','#525638','#7b7263','#6a5748','#46522f','#46643a','#4f6e3a','#4f6e3a'],drop=[[6.15,.1],[4.7,.1]],dropTo=-.51)
def bk(**k):
  if 'depth' not in k:  # a plant on the ground stands where its foot meets the land
    k['depth']=round(onland(k['mass'][0][0],max(m[1]+m[3] for m in k['mass']))-.05,2)
  A(dict(type='bank',**k))
bk(depth=95,size=3.2,tones='far',leaf='round',sway=.3,mass=[[610,760,60,24],[668,768,46,18],[705,776,26,9]])
bk(depth=95,size=3.2,tones='far',leaf='round',sway=.3,mass=[[782,777,30,8],[830,768,36,16],[900,764,60,24],[985,756,70,30]])
bk(depth=60,size=3.6,tones=['#1c3a34','#2f5a40','#55823f','#8fae52','#cdd97e'],leaf='round',sway=.5,mass=[[560,722,50,52],[622,716,48,56],[660,748,40,30],[696,770,22,12]])
# pole line going away
for i,(x,t,z) in enumerate([(805,655,778),(797,668,779),(789,672,780),(782,690,781),(775,702,781),(769,714,781),(764,724,782),(760,733,782),(756,742,782),(752,750,782)]):
  D=40+i*13;A(dict(type='post',**{'from':[x,t]},to=[x,z+3],width=max(1.1,4.2-i*.4),depth=D,color='#8f8a84',soft=1))
  if i<6:A(dict(type='post',**{'from':[x-8+i,t+6]},to=[x+8-i,t+6],width=1.6-i*.14,depth=D,color='#7e7a78',soft=1))
for i,(x,t) in enumerate([(688,712),(694,728),(700,740),(618,684),(638,700)]):A(dict(type='post',**{'from':[x,t]},to=[x,784 if i<3 else 830],width=2.2 if i<3 else 5,depth=55 if i<3 else 21,color='#8a8580' if i!=4 else '#4c4a50',soft=1))
for x,t,z in((955,655,770),(925,714,772),(1050,676,770)):A(dict(type='post',**{'from':[x,t]},to=[x,z],width=2.6,depth=70,color='#a3a3a4',soft=1));A(dict(type='post',**{'from':[x-12,t+10]},to=[x+12,t+10],width=1.5,depth=70,color='#a3a3a4',soft=1))
bk(depth=44,size=3.8,tones=['#1c3a34','#2f5a40','#55823f','#8fae52','#cdd97e'],leaf='round',sway=.4,mass=[[520,768,40,26],[580,770,44,24],[640,774,36,18],[688,778,26,9]])
# thin birches behind the platform
bk(depth=34,size=4.2,tones=['#23402f','#40693c','#71994a','#a9c05d','#e0e59a'],leaf='round',density=.7,open=1,sway=1,stems=[[546,792,541,640,5],[566,790,563,650,4],[578,792,584,655,5],[530,792,522,655,4],[598,790,601,690,3.4]],bark='#b5a78e',mass=[[528,690,26,40],[560,672,34,30],[590,664,28,34],[604,700,24,30],[545,722,26,22]])
# track
A(dict(type='track',X=.87,gauge=1.067,to=170))
def poly(X0,X1,D0,D1,Y):return[[round(v,1) for v in gd(*q)] for q in((X0,Y,D0),(X1,Y,D0),(X1,Y,D1),(X0,Y,D1))]
A(dict(type='stones',points=poly(-.4,2.2,2.6,30,0),count=9000,size=.022,heap=.05,colors=['#6b5345','#8a6f5c','#b09a84','#7a6a62']))
A(dict(type='stones',points=poly(-.3,2.1,2.4,9,0),count=170,size=.04,heap=.05,ink=1,colors=['#a39788','#c6bbab','#8b8078']))
# platform: path and kerb stones
A(dict(type='flags',**{'from':[-2.0,-1.12,2.0]},to=[-2.35,-1.15,6.1],length=.62,rough=.06,colors=['#d0c7b6','#bdb4a5','#dbd3c3','#aaa297']))
A(dict(type='flags',**{'from':[-2.4,-1.08,6.22]},to=[-3.0,-1.45,24],length=.8,rough=.06,colors=['#c3b9a6','#aea594','#d1c8b6','#a0978b']))
A(dict(type='flags',**{'from':[-3.0,-1.7,24]},to=[-3.0,-1.7,40],length=1.6,rough=.06,colors=['#c3b9a6','#aea594']))
kc=['#8d8a86','#7d7a7a','#9a958d','#716f73']
A(dict(type='flags',**{'from':[-1.02,-.5,2.0]},to=[-1.04,-.5,4.6],across=1,length=.95,thick=.34,lift=.07,rough=.03,colors=kc))
A(dict(type='flags',**{'from':[-1.0,-.5,4.85]},to=[-1.0,-.5,5.9],across=1,length=1.1,thick=.36,lift=.07,rough=.03,colors=kc))
A(dict(type='flags',**{'from':[-1.05,-.5,6.25]},to=[-1.05,-.5,44],across=1,length=1.7,thick=.42,lift=.09,rough=.02,colors=['#958b80','#867c74','#a59a8c','#79726e']))
# ---------- the station ----------
S=lambda **k:A(dict(type='sheet',**k))
B=lambda l,c=wood:A(dict(type='beams',list=[[round(v,3) for v in q] for q in l],color=c))
def P(x0,y0,x1,y1,D=GW):return[g(x0,y0,D),g(x1,y0,D),g(x1,y1,D),g(x0,y1,D)]
def bm(x0,y0,x1,y1,w,h=None,D=GW-.06,D2=None):return[*g(x0,y0,D),*g(x1,y1,D2 or D),w,h or w]
top=lambda px:RY-(abs(loc(px,300,GW)[0]-RX))*((RY-EY)/(EX-RX) if loc(px,300,GW)[0]>RX else (RY-LY)/(RX-LX))-.06
xl=g(40,600)[0]
# gable above the beam, walls, wainscot
y490=g(200,497)[1]
S(poly=[[RX,RY-.08,GW],[XW+.02,RY-.08-(XW-RX)*(RY-EY)/(EX-RX),GW],[XW+.02,y490,GW],[xl,y490,GW],[xl,RY-.08-(RX-xl)*(RY-LY)/(RX-LX),GW]],along=[[0,0,0],[1,0,0]],color=dark,board=.2,upright=1)
S(poly=[[XW,y490,GW],[XW+1.45,y490,GW],[XW+1.45,RY-.1-(XW+1.45-RX)*(RY-EY)/(EX-RX),GW],[XW,RY-.1-(XW-RX)*(RY-EY)/(EX-RX),GW]],along=[[0,0,0],[1,0,0]],color=dark,board=.2,upright=1)
S(poly=P(40,497,350,600),color=dark,board=.2)
S(poly=P(40,600,190,785,GW+.7),color='#33282a',board=.22,upright=1)
S(poly=P(40,788,350,925),color='#7a614c',board=.12,upright=1)
S(poly=P(175,388,265,446,GW-.04),color='#4a3b36',board=.055)
B([bm(150,497,560,497,.12,.13),bm(160,466,470,466,.09,.08),bm(168,380,320,380,.06,.06),bm(175,448,335,448,.06,.07),bm(272,385,272,448,.05),bm(212,388,212,446,.06),bm(328,385,328,448,.05)]+[bm(x,470,x,493,.06) for x in(212,268,315,362,420)],'#54423a')
B([bm(186,601,345,601,.1,.13),bm(40,786,346,786,.34,.12,GW-.12),bm(193,603,193,778,.12),bm(158,610,158,780,.1,.1,GW+.6),bm(100,640,165,640,.08,.08,GW+.6)],'#5a4438')
A(dict(type='sash',poly=P(199,608,331,774,GW+.02),cols=2,rows=3,frame=.075,color='#6a4e40',sky='#9ab8c6',mid='#5e7f92',deep='#2b4052',glow=.16,spill=[0,-.3,-.8]))
A(dict(type='sash',poly=P(100,648,156,742,GW+.66),cols=2,rows=2,frame=.06,color='#54403a',sky='#6f8f86',mid='#48685e',deep='#22332f'))
B([[XW,FL-.05,GW-.05,XW,y490+.02,GW-.05,.2,.2]],'#80604a')
# side wall along the platform
def sd(px):return depthX(px,XW)
def Q(px0,px1,Y0,Y1,o=0):
  d0,d1=sd(px0),sd(px1);return[[XW+o,Y1,d0],[XW+o,Y1,d1],[XW+o,Y0,d1],[XW+o,Y0,d0]]
ytop=y490;sill=g(349,775)[1]
wtop=FL+2.05
S(poly=Q(351,412,FL,sill),color='#b08a64',board=.13,upright=1);S(poly=Q(471,491,FL,sill),color='#a98460',board=.13,upright=1)
S(poly=Q(351,491,wtop,ytop+.1),color='#4a3930',board=.18)
ot=[.05,0,0]
A(dict(type='sash',poly=Q(360,393,sill+.08,wtop),cols=2,rows=3,frame=.07,color='#94704f',out=ot,sky='#a9c2c6',mid='#6e8f98',deep='#3a5360',glow=.16,spill=[.7,-.6,1.5]))
A(dict(type='sash',poly=Q(473,489,sill+.08,wtop),cols=2,rows=3,frame=.07,color='#94704f',out=ot,sky='#a9c2c6',mid='#6e8f98',deep='#3a5360',glow=.16))
S(poly=Q(396,412,FL,wtop,-.02),color='#6b4f3f',board=.14,upright=1)
def post(px,y1,w,c='#80604a',o=.02):B([[XW+o,FL,sd(px),XW+o,y1,sd(px),w,w]],c)
for px_,w in((412,.13),(436,.1),(468,.17),(491,.16)):post(px_,ytop,w)
B([[XW+.04,sill,GW,XW+.04,sill,sd(412),.16,.08],[XW+.04,sill,sd(471),XW+.04,sill,DE,.16,.08],[XW+.03,wtop+.05,GW,XW+.03,wtop+.05,DE,.1,.13]],'#a07d5b')
# inside: dark floor and back wall, with a bright opening at the back
S(poly=[[XW-2.6,ytop,GW+.7],[XW-2.6,ytop,DE],[XW-2.6,FL,DE],[XW-2.6,FL,GW+.7]],color='#2d2629',board=.2,upright=1)
S(poly=[[XW-2.6,ytop,DE],[XW,ytop,DE],[XW,FL,DE],[XW-2.6,FL,DE]],color='#54443a',board=.18,upright=1)
S(poly=[[XW-2.6,FL+.03,GW],[XW+.3,FL+.03,GW],[XW+.3,FL+.03,DE],[XW-2.6,FL+.03,DE]],color='#7c6654',board=.2)
A(dict(type='sash',poly=[[XW-1.1,2.35,DE-.04],[XW-.25,2.35,DE-.04],[XW-.25,1.1,DE-.04],[XW-1.1,1.1,DE-.04]],cols=1,rows=2,frame=.05,color='#7d5d47',sky='#d7e39a',mid='#93b25a',deep='#4f7a3e',glow=.75))
S(poly=[[XW-2.6,RY-.15-(RX-XW+2.6)*(RY-LY)/(RX-LX),DE],[RX,RY-.1,DE],[EX-.25,EY+.1,DE],[EX-.25,EY-.02,DE],[XW+1.5,3.35,DE],[XW-2.6,3.35,DE]],along=[[0,0,0],[1,0,0]],color='#4a3930',board=.18,upright=1)
# roof: underside, rafters, barge boards, tiles, ridge
sl=(RY-EY)/(EX-RX);D0,D1=9.0,DEV
S(poly=[[RX,RY-.03,D0],[RX,RY-.03,D1],[EX,EY-.03,D1],[EX,EY-.03,D0]],along=[[0,0,0],[0,0,1]],color='#4b3730',board=.17)
S(poly=[[LX,LY-.03,D0],[LX,LY-.03,D1],[RX,RY-.03,D1],[RX,RY-.03,D0]],along=[[0,0,0],[0,0,1]],color='#46342f',board=.17)
raf=[]
d=D0+.25
while d<D1:raf.append([RX+1.6,RY-.09-1.6*sl,d,EX-.02,EY-.09,d,.07,.09]);d+=.42
B(raf,'#7b5a45')
B([[XW+1.45,ytop+.1,D0+.05,XW+1.45,ytop+.1,D1-.3,.14,.16],[EX-.03,EY-.06,D0,EX-.03,EY-.06,D1,.05,.11],[EX-.32,EY+.06,D0,EX-.32,EY+.06,D1,.06,.08]],'#6f5243')
for dd,ww in((GW-.05,.13),(DE,.12),((GW+DE)/2,.1)):B([[XW,FL+1.75,dd,XW+1.4,ytop+.05,dd,ww,ww*1.15],[XW,ytop,dd,XW+1.62,ytop,dd,ww,ww]],'#7a5a47')
B([[XW+1.45,ytop+.05,GW-.05,XW+1.75,ytop+.3,GW-.05,.1,.1]],'#7a5a47')
# weathered barge boards, stacked
for k,(o,h,c) in enumerate(((.06,.11,'#a39a95'),(.17,.1,'#b3aaa5'),(.27,.08,'#857a76'))):
  B([[RX,RY-o,D0-.02+k*.03,EX,EY-o,D0-.02+k*.03,.05,h],[LX,LY-o,D0-.02+k*.03,RX,RY-o,D0-.02+k*.03,.05,h]],c)
A(dict(type='tiles',a=[RX,RY+.06,D0],b=[EX+.03,EY+.05,D0],n=13,r=.085,colors=['#6d4238','#7a4a3e','#5b3a35','#6b5550']));A(dict(type='tiles',a=[RX,RY+.06,D0],b=[LX-.03,LY+.05,D0],n=6,r=.085,colors=['#6d4238','#7a4a3e','#5b3a35','#6b5550']))
A(dict(type='tiles',a=[RX,RY+.2,D0-.05],b=[RX,RY+.2,D1],n=16,r=.12));A(dict(type='tiles',a=[RX+.12,RY+.1,D0],b=[RX+.12,RY+.1,D1],n=16,r=.08))
A(dict(type='disc',at=[190,273],r=15,depth=8.86,thick=.09,color='#7d4738'));A(dict(type='disc',at=[190,273],r=9,depth=8.8,thick=.05,color='#7f4d40'))
A(dict(type='disc',at=[197,254],r=22,depth=9.3,thick=.34,color='#a4a9ad'));A(dict(type='disc',at=[197,254],r=17.5,depth=9.1,thick=.03,color='#343c48'));A(dict(type='disc',at=[197,254],r=7,depth=9.05,thick=.05,color='#8e979d'))
# signs
sg=lambda q,D,**k:A(dict(type='panel',quad=q,depth=D,**k))
sg([[178,517],[292,515],[292,556],[178,558]],GW-.15,thick=.05,bg='#dfe3dc',edge='#6f6a63',dirt=1.6,shapes=[dict(text='山ノ端驛',at=[.5,.52],size=.72,wide=.92,weight=900,color='#2a3550')])
sg([[307,543],[340,542],[340,574],[307,575]],GW-.12,thick=.04,bg='#e8ebe6',edge='#6f6a63',dirt=1,shapes=[dict(text='1番',at=[.5,.54],size=.7,wide=.9,weight=900,color='#2a3550')])
sg([[421,580],[541,577],[540,620],[422,622]],9.72,thick=.09,bg='#eef0ea',edge='#6a5140',round=.03,dirt=.9,shapes=[dict(rect=[.01,.03,.99,.97],line=.02,color='#7a5a44'),dict(text='やまのは',at=[.38,.36],size=.44,wide=.62,weight=900,color='#27344f'),dict(text='Yamanoha',at=[.38,.76],size=.27,wide=.6,color='#27344f'),dict(dot=[.82,.5,.13],color='#1f7a5c'),dict(poly=[[.71,.5],[.82,.36],[.93,.5],[.82,.6]],color='#eef0ea'),dict(rect=[.7,.62,.94,.68],color='#eef0ea')])
sg([[525,641],[603,639],[602,672],[526,674]],14.6,thick=.1,bg='#c9cdc2',edge='#3e3a3a',round=.05,dirt=1.2,shapes=[dict(rect=[.01,.03,.99,.97],line=.035,color='#4c4745'),dict(text='のりば',at=[.5,.52],size=.52,wide=.7,color='#2f3a4c')])
for x,y0,y1,D in((438,506,579,9.72),(523,506,578,9.72),(541,622,641,14.6),(588,618,640,14.6)):A(dict(type='post',**{'from':[x,y0]},to=[x,y1],width=2,depth=D,color='#3a3338'))
li=lambda n,c='#4a5670':[dict(rect=[.1,.34+i*.6/n,.1+.8*(.6+.4*((i*7)%5)/5),.34+(i+.42)*.6/n],color=c) for i in range(n)]
sg([[203,728],[262,726],[262,776],[203,778]],GW-.24,thick=.05,bg='#eef0ec',edge='#7a5a48',dirt=.6,shapes=[dict(text='時刻表',at=[.5,.17],size=.2,wide=.7,weight=900,color='#2b3a5a'),*li(6)])
sg([[201,615],[231,614],[230,655],[201,656]],GW-.03,thick=.01,bg='#d9ddd2',edge='#8a8a84',shapes=[dict(text='お知らせ',at=[.5,.2],size=.15,wide=.8,color='#33415c'),*li(4)])
sg([[287,652],[333,628],[335,668],[289,682]],GW-.05,thick=.01,bg='#e3ebec',edge='#8a8a84',shapes=[dict(dot=[.75,.27,.13],color='#e8b23c'),dict(poly=[[0,1],[.3,.5],[.5,.75],[.72,.45],[1,1]],color='#3f8a6e'),dict(text='夏の山',at=[.38,.22],size=.24,wide=.55,color='#2b4a7a')])
sg([[168,651],[184,650],[184,742],[168,744]],GW+.55,thick=.01,bg='#e2e4dc',edge='#7c7a75',shapes=[dict(rect=[.1,.05,.9,.2],color='#c8493c'),dict(rect=[.1,.3,.9,.55],color='#7f9cae'),*[dict(rect=[.15,.62+i*.08,.85,.65+i*.08],color='#4a5670') for i in range(4)]])
sg([[309,735],[329,734],[329,770],[309,771]],GW-.03,thick=.01,bg='#d98a3c',edge='#7c5a35',shapes=[dict(rect=[.15,.15,.85,.4],color='#f0dfb4'),dict(rect=[.15,.55,.85,.85],color='#a9402f')])
# things on the platform
def tab(x0,x1,y,D,yb,t=.05,dp=.4,c='#8a694d'):
  a=loc(x0,y,D);e=loc(x1,y,D);Y=a[1];gy=loc(x0,yb,D)[1]
  B([[a[0],Y,D+dp/2,e[0],Y,D+dp/2,dp,t],*[[a[0]+(e[0]-a[0])*u,Y,D+v,a[0]+(e[0]-a[0])*(u+w),gy,D+v,.06,.06] for u,w in((.12,-.05),(.88,.05)) for v in(.06,dp-.06)],[a[0]+.06,(Y+gy)/2,D+dp/2,e[0]-.06,(Y+gy)/2,D+dp/2,.05,.05]],c)
tab(377,467,858,8.9,922);tab(484,530,833,14.2,882,dp=.5);tab(533,566,811,17,846,dp=.4,c='#7a5a48')
sg([[531,798],[565,798],[563,812],[533,812]],16.9,thick=.35,bg='#c1583f',edge='#8a3f30',round=.04,shapes=[dict(rect=[.12,.3,.88,.45],color='#e9d9c0'),dict(rect=[.12,.58,.7,.7],color='#e9d9c0')])
sg([[571,803],[583,803],[583,828],[571,828]],19,thick=.25,bg='#39404c',edge='#252b36')
sg([[497,822],[519,822],[517,833],[499,833]],14.2,thick=.25,bg='#d9d3c4',edge='#a29a8b')
sg([[402,836],[438,836],[436,858],[404,858]],8.95,thick=.24,bg='#6d8a78',edge='#4a6153',dirt=2)
sg([[388,850],[402,850],[402,858],[388,858]],8.95,thick=.24,bg='#a8794f',edge='#7a5638',dirt=1)
sg([[258,848],[325,848],[325,892],[259,893]],9.35,thick=.4,bg='#5b8a96',edge='#3f6773',dirt=2.6,shapes=[dict(rect=[0,.46,1,.5],color='#3b5f6b'),dict(rect=[.48,0,.5,1],color='#3b5f6b')])
sg([[254,843],[329,843],[329,849],[254,849]],9.25,thick=.5,bg='#a5764f',edge='#76553c',dirt=1)
sg([[-10,680],[18,680],[18,802],[-10,802]],9.6,thick=.4,bg='#8c8a88',edge='#6b6a6c',dirt=4,shapes=[dict(rect=[0,i*.13,1,i*.13+.012],color='#4c4b52') for i in range(8)])
bk(depth=8.9,size=3.6,tones='leaf',leaf='broad',sway=.5,mass=[[420,834,20,8]],flowers=dict(n=26,size=2.6,colors=['#e0634c','#f2f0ea']))
bk(depth=9.2,size=4,tones='leaf',leaf='broad',sway=.5,mass=[[290,833,34,13]],flowers=dict(n=26,size=3,colors=['#f0a08c','#f6efe4','#dd6a55']))
# ---------- poles and wires on the right ----------
pw=lambda x0,y0,x1,y1,w,D,c,**k:A(dict(type='post',**{'from':[x0,y0]},to=[x1,y1],width=w,depth=D,color=c,**k))
wd='#8f7258'
pw(998,122,988,872,21,12,wd,cap=1,taper=1.15);pw(895,420,895,858,14,18,'#8d735c',cap=1,taper=1.12)
A(dict(type='beams',list=[[*loc(930,145,11.9),*loc(1078,150,11.9),.1,.13],[*loc(968,203,11.9),*loc(1040,206,11.9),.07,.09]],color='#8b6f58'))
for x in(936,962,1052,1070):pw(x,131,x,146,9,11.9,'#d9dbd8',cap=1)
for x in(972,1034):pw(x,193,x,204,8,11.9,'#c9ccca',cap=1)
sg([[985,205],[1010,205],[1010,243],[985,243]],11.85,thick=.2,bg='#6f7479',edge='#474c54',round=.02)
sg([[1012,186],[1032,186],[1032,212],[1012,212]],11.85,thick=.16,bg='#7e8388',edge='#4c525a',round=.02)
sg([[1003,290],[1043,291],[1043,346],[1003,345]],11.75,thick=.3,bg='#9aa09e',edge='#5d646a',round=.02,dirt=2);sg([[1046,308],[1070,309],[1070,350],[1046,349]],11.7,thick=.26,bg='#8d9493',edge='#555c62',round=.02,dirt=2)
pw(985,352,1070,352,4,11.8,'#5a5450');pw(1000,378,1050,358,3,11.8,'#5a5450')
A(dict(type='post',**{'from':[866,440]},to=[925,440],width=4,depth=17.9,color='#6b5b50'));pw(870,436,870,428,5,17.9,'#d9dbd8',cap=1);pw(888,434,888,426,5,17.9,'#d9dbd8',cap=1)
WR=lambda pts,w=1.6,**k:A(dict(type='cable',points=pts,width=w,depth=pts[0][2],color=k.pop('c','#2b3040'),**k))
WR([[1004,560,11.8],[1006,520,11.8],[1022,488,11.8],[1048,482,11.8]],3,c='#4a4440')
lm=lambda x,y,s,D,L=.6:(sg([[x-11*s,y+6*s],[x+11*s,y+6*s],[x+8*s,y+44*s],[x-8*s,y+44*s]],D,thick=.16*s,bg='#e6e2cc',edge='#59564f',shapes=[dict(rect=[0,0,1,1],line=.09,color='#4c4a48'),dict(rect=[.46,0,.54,1],color='#4c4a48')],glow=.12,lantern=L),sg([[x-6*s,y-2*s],[x+6*s,y-2*s],[x+14*s,y+6*s],[x-14*s,y+6*s]],D-.02,thick=.2*s,bg='#5c5a58',edge='#3c3b3e'),sg([[x-9*s,y+44*s],[x+9*s,y+44*s],[x+6*s,y+49*s],[x-6*s,y+49*s]],D-.02,thick=.18*s,bg='#5c5a58',edge='#3c3b3e'))
lm(1054,483,1,11.8);lm(908,544,.5,17.8,0)
# signal
pw(878,535,878,808,8,24,'#3f424b');pw(864,538,892,538,4,24,'#7b7a7c');pw(866,570,886,570,3.4,24,'#6b6a70');pw(864,616,892,612,2.6,24,'#6b6a70')
sg([[862,641],[882,641],[882,668],[862,668]],23.8,thick=.3,bg='#1d212c',edge='#12151d',round=.05);A(dict(type='lamp',at=[872.5,656],lens=5.4,board=8.4,depth=23.6,hood=2.4,on='#ff4a22',off='#5a1c1c',blink=0,reach=6))
sg([[858,674],[877,674],[877,698],[858,698]],23.8,thick=.3,bg='#232833',edge='#12151d',round=.05,shapes=[dict(dot=[.5,.5,.24],color='#3a4152')])
sg([[868,730],[888,730],[888,746],[868,746]],23.8,thick=.3,bg='#262b36',edge='#12151d')
sg([[842,770],[874,768],[874,796],[842,796]],30,thick=1,bg='#a9aaa6',edge='#6f7078',dirt=2,shapes=[dict(rect=[0,0,1,.2],color='#5d6470'),dict(rect=[.15,.4,.4,.7],color='#4a5a6b'),dict(rect=[.58,.4,.83,.7],color='#4a5a6b')])
# wires
WR([[1066,-20,10],[1030,70,11],[1004,130,11.9]],1.8,sway=.01)
WR([[936,132,11.9],[905,280,14],[866,432,17.9]],2,sway=.012);WR([[1008,205,11.9],[960,360,15],[905,540,17.9]],2.2,sway=.012)
WR([[1070,134,11.9],[1062,200,11.6],[1090,300,9]],2,sway=.01);WR([[1050,134,11.9],[1040,190,11.8],[1064,230,11.8],[1052,300,11.7]],1.8)
WR([[1022,212,11.8],[1040,260,11.7],[1090,330,10]],2,sway=.01);WR([[1060,350,11.7],[1066,420,11],[1100,500,9]],1.8,sway=.012);WR([[1044,205,11.8],[1068,190,11.8],[1072,230,11.8]],1.4)
WR([[962,132,11.9],[930,300,14.5],[888,430,17.9]],1.3,sway=.012);WR([[1052,134,11.9],[985,330,14.5],[900,470,17.9]],1.2,sway=.012)
WR([[1100,440,11],[1040,480,14],[905,590,24],[806,656,40]],1.4,sway=.012);WR([[870,436,18],[840,560,28],[805,660,40]],1.1,sway=.01)
WR([[806,656,40],[850,672,45],[955,664,70],[1100,650,80]],1.3,c='#c9d3da');WR([[806,670,40],[880,676,50],[1100,676,80]],1,c='#b9c5ce')
for y in(660,668):WR([[806,y,40],[782,y+34,79],[752,y+88,150]],.9,c='#4c5668')
# ---------- plants ----------
G0=['#1b3629','#385f35','#6a8c41','#b9c672']
M=lambda pts,count,height,**k:A(dict(type='meadow',points=pts,count=count,height=height,**k))
W2=dict(share=.02,size=.026,colors=['#ffffff','#fdfaf0'])
# beyond the platform and along the left of the line
M([[495,800],[600,790],[720,785],[728,790],[700,822],[640,836],[560,862],[495,880]],6500,.55,seg=3,tones=['#2c4c33','#557a3d','#8ea34d','#cfcf84'],flowers=dict(share=.0016,size=.0355,colors=['#fff']))
M([[705,822],[722,795],[737,795],[748,880],[762,960],[722,985],[668,1000],[690,900]],2600,.3,tones=G0,dry=.2)
M([[668,985],[735,960],[752,1060],[745,1180],[700,1340],[540,1345],[590,1190],[640,1060]],5200,.42,tones=['#1f3c2a','#456c36','#83a048','#d3d88c'],blade=.012,arch=.8,flowers=dict(share=.003,size=.016,colors=['#fff','#f0b83c']))
M([list(gd(*q)) for q in((-1.2,FL,2.3),(-.98,FL,2.3),(-1.02,FL,12),(-1.5,FL,30),(-1.75,FL,30),(-1.2,FL,12))],2600,.07,tones=['#2f4a2a','#54703a','#86974a','#bdbd70'],arch=.9,blade=.008,flowers=dict(share=.01,size=.012,colors=['#fff']))
M([list(gd(*q)) for q in((-2.4,FL-.1,4.4),(-1.0,FL-.1,4.4),(-1.0,FL-.1,4.95),(-2.4,FL-.1,4.95))]+[list(gd(-2.4,FL-.1,4.4))],500,.09,tones=['#2f4a2a','#54703a','#86974a','#bdbd70'],arch=.9,blade=.008)
M([list(gd(*q)) for q in((-1.1,FL,5.85),(-.5,FL,5.85),(-.5,FL,6.4),(-1.1,FL,6.4))],500,.12,tones=['#2f4a2a','#54703a','#86974a','#bdbd70'],arch=.9,blade=.008)
M([list(gd(X,landat(X,D),D)) for X,D in((2.0,4),(2.0,10),(2.0,45),(4.2,45),(4.2,10),(4.2,4))],9000,.42,tones=['#1a372c','#355f37','#6b8f45','#c6d084'],arch=.9,blade=.011,dry=.15)
# track weeds
M([[745,800],[770,800],[960,1100],[1000,1300],[880,1330],[800,1050]],1500,.12,tones=['#4b5a35','#7d8c45','#b4b560','#dcd598'],dry=.35)
# right bank
M([[755,790],[830,786],[900,790],[1120,790],[1120,1010],[1060,1010],[930,900],[850,850]],14000,1.15,seg=4,tones=['#1a372c','#355f37','#6b8f45','#c6d084'],blade=.014,arch=.75,dry=.1,flowers=dict(share=.0016,size=.035,colors=['#fff']))
M([[900,860],[1120,860],[1120,1090],[1030,1030],[960,950]],6000,1.0,tones=['#1a372c','#375f35','#6f9145','#cbd487'],blade=.016,arch=.9,flowers=dict(share=.004,size=.028,colors=['#ffffff']))
bk(depth=30,size=5,leaf='broad',density=.8,sway=1,mass=[[1050,690,50,60],[1000,700,38,48],[980,742,36,30],[1040,750,64,34],[935,772,40,18]],tones=['#17342f','#275038','#4a7440','#7f9c4c','#c3cb74'])
bk(size=4,tones='leaf',leaf='round',sway=.6,mass=[[800,790,34,8],[850,800,30,12],[905,806,30,14]])
# in front of the wall
bk(size=5.2,tones='leaf',leaf='broad',sway=.6,vein=1,cast=1,mass=[[250,905,34,28],[300,900,44,34],[352,908,38,32],[395,928,34,20],[205,915,40,24],[430,942,24,10]],flowers=dict(n=6,size=2.8,colors=['#ffffff','#f4f4ee']))
bk(size=3.6,tones='leaf',leaf='broad',sway=.5,mass=[[508,872,22,14],[478,886,12,8]])
M([[225,945],[440,925],[470,945],[330,985],[250,990]],1500,.16,tones=G0,flowers=dict(share=.01,size=.015,colors=['#fff']))
M([[560,880],[640,840],[690,830],[640,880],[560,960],[535,985]],1500,.07,tones=['#4a6334','#7f9643','#b0b85c','#d8d790'])
# foreground left
M([[-20,900],[230,925],[275,990],[262,1100],[235,1200],[110,1300],[-20,1345]],11000,.3,tones=['#1a3529','#36603a','#688d42','#bccb74'],blade=.01,arch=.8,flowers=dict(share=.004,size=.014,colors=['#fff','#fff','#f6e7a0']))
bk(size=6,tones='leaf',leaf='broad',vein=1,sway=.6,mass=[[60,960,70,40],[150,975,60,34],[215,1010,40,36],[225,965,40,20]],flowers=dict(n=2,size=3,colors=['#fff']))
bk(size=9,tones=['#142b27','#2a4e2e','#4f7836','#8ba648','#d2da84'],leaf='broad',vein=1,sway=.7,mass=[[60,1150,70,40],[130,1185,60,40],[185,1165,34,34],[30,1230,60,40],[110,1250,50,26],[215,1118,30,24]],flowers=dict(n=1.4,size=3.6,colors=['#fff']))
bk(size=9,tones='leaf',leaf='broad',vein=1,sway=.6,mass=[[150,1290,70,16],[40,1300,50,20],[245,1262,18,10]])
# between the kerb stones
bk(size=5.6,tones='leaf',leaf='broad',vein=1,sway=.6,mass=[[470,1062,50,20],[545,1062,54,26],[600,1040,34,28],[520,1086,60,14]],flowers=dict(n=2.5,size=2.4,colors=['#fff']))
bk(size=7.5,tones='leaf',leaf='broad',vein=1,sway=.7,mass=[[470,1220,50,28],[530,1235,44,36],[420,1240,46,16],[560,1200,28,24]],flowers=dict(n=4,size=3.2,colors=['#ffffff','#f0b83c']))
bk(size=5,tones=['#23402c','#4d6f35','#8a9a44','#b9b45a','#e0d58a'],leaf='round',sway=.5,mass=[[352,1190,22,16],[372,1165,22,14],[395,1138,20,12],[358,1240,26,12]],flowers=dict(n=70,size=3.4,colors=['#e0522f','#f0a33a','#d9402f']))
M([[330,1300],[470,1290],[560,1250],[560,1345],[330,1345]],260,.3,tones=['#2f4f30','#6a8a40','#b2bd62','#e8e6a4'],blade=.009,arch=.9)
M([[255,1000],[300,1040],[270,1090],[235,1075]],500,.14,tones=G0,flowers=dict(share=.12,size=.018,colors=['#fff']))
# vines on the wall and the big plant at the left
bk(depth=9.7,size=5.4,tones=['#101f26','#1a3a34','#2c5538','#4d7a42','#8aa95a'],leaf='broad',shade=.4,hang=1,sway=.4,density=.9,mass=[[130,430,34,54],[104,380,46,36],[140,510,32,48],[150,572,26,18],[196,572,44,7],[120,566,40,44],[136,620,30,34],[90,660,30,60]])
bk(depth=8.6,size=6.4,tones=['#142c28','#264a30','#46713a','#7d9f48','#c9d57e'],leaf='broad',vein=1,hang=1,sway=.6,cast=1,light=-.06,mass=[[30,380,60,60],[50,460,60,60],[20,540,50,70],[92,420,34,40]])
bk(depth=8.2,size=13,light=-.1,tones=['#17342b','#2c5a34','#548840','#94b64e','#dbe38c'],leaf='broad',vein=1,hang=1,sway=.8,density=.9,clump=.5,mass=[[20,610,50,60],[78,622,48,50],[50,690,46,44],[92,590,36,30],[30,760,30,30]])
A(dict(type='cable',points=[[108,800,9.7],[96,830,9.7],[70,858,9.7],[46,870,9.7]],width=1.6,depth=9.7,color='#4a5a38'));bk(depth=9.65,size=4,tones='vine',leaf='broad',shade=.25,sway=.2,mass=[[104,812,8,8],[92,836,9,8],[70,856,10,6],[235,802,18,6],[262,812,8,10]])
bk(depth=5.4,size=8,tones=['#3f5a2a','#6f8d35','#a8b944','#d6d768','#f3efa8'],leaf='willow',sway=.9,mass=[[10,900,40,40],[26,960,36,44],[8,1020,30,34]])
# moss along the eave
e0=gd(EX,EY,D0);e1=gd(EX,EY,D1)
bk(depth=11,size=3.6,tones=['#2c4024','#4c6230','#768539','#a5a751','#cfca85'],leaf='round',sway=.2,mass=[[e0[0]+(e1[0]-e0[0])*u+3,e0[1]+(e1[1]-e0[1])*u-4,7-3*u,11-5*u] for u in(.06,.18,.3,.42,.54,.66,.78,.9)])
lob=lambda *a:[list(q) for q in a]
C1=lob((575,110,38,0),(605,150,58,10),(540,170,60,0),(480,195,60,-10),(450,235,46,-10),(660,190,58,5),(600,235,80,20),(520,260,80,15),(690,250,62,10),(740,235,40,0),(765,280,46,0),(640,310,88,30),(560,340,80,30),(720,330,72,20),(480,330,62,5),(445,300,40,0),(790,330,40,0),(690,390,76,30),(610,410,76,30),(530,400,66,20),(770,390,54,10),(460,380,52,0),(425,290,28,-10),(420,340,40,-6),(810,430,40,0),(740,440,60,10),(570,450,60,10))
C2=lob((905,225,48,0),(960,190,52,6),(1010,160,50,0),(1050,200,60,6),(930,280,70,12),(1000,260,80,20),(1080,270,70,10),(890,330,58,6),(960,350,84,20),(1050,360,84,20),(880,400,60,4),(930,430,70,10),(1020,440,80,10),(1110,420,80,0),(860,365,34,0),(1130,200,70,0),(1130,330,80,0))
C3=lob((395,110,24,0),(425,90,34,6),(460,105,40,8),(440,130,40,8),(490,80,26,0),(500,45,24,0),(530,40,22,0),(480,125,34,4),(410,130,26,0),(550,60,12,0))
A(dict(type='mountain',when='day',depth=700,foot=800,crown=5,count=1,order=-5.5,tones=['#1b3a44','#28504c','#3f6a50','#5f8455','#8fa266'],veils=[.55,.85],
 ridge=[[470,672],[530,650],[590,662],[650,694],[700,728],[732,745],[775,732],[820,700],[880,668],[940,646],[1000,656],[1060,640],[1200,612]],lights=[[900,672,60,14,-24,.8],[1030,662,50,14,10,.6],[560,668,44,12,10,.6],[820,722,40,12,-38,-.8],[660,718,36,12,40,-.8]],mist=.95,air=.12,haze='#93b4c6'))
scene={'kind':'photo','id':'rural-station','seed':11,'axis':[VP,HZ],
 'profile':{'place':'rural-station','light':'clear-day','why':'an old wooden halt on a country line: dark weathered timber, overgrown stone, high summer sun with towering cloud'},
 'photo':{'width':W,'height':H,'horizon':HZ,'fov':FOV,'eye':EYE,'near':.6},
 'plan':{'foreground':'weeds, stone path, kerb stones, two rails on old sleepers','midground':'the wooden station with its deep eave, vines, benches, leaning poles','background':'poles running to one point, wooded mountain, towering cumulus','camera':'slow push along the line: eave, poles and grass slide past the still mountain','moving':'grass in waves, vines, leaves, wires, cloud, signal lamp'},
 'sun':{'az':110,'el':33,'ground':'#6a6f94','shade':'#8a8c9f','lit':'#fdf0d8','gain':1.14,'power':3.1},
 'shadowArea':{'x':-1,'z':-13,'size':22,'close':True},'terrain':terr,
 'haze':{'color':'#b7d0de','density':.0042},
 'sky':{'stops':[[0,'#3a6d9c'],[.4,'#5a90b8'],[.75,'#95bbd0'],[1,'#c8dce2']],'drift':6,'lit':'#fbf4e6','mid':'#c6d1dc','shade':'#7690ae',
  'clouds':[[0,0,0,0,0,.75,'sculpt',C3],[0,0,0,0,0,1,'sculpt',C2],[0,0,0,0,0,1,'sculpt',C1]]},
 'ground':{'road':'#5f7a3c','far':'#6c8a52','lift':.1,'areas':[],'lines':[],'wear':{'soil':.3,'cracks':0}},
 'builds':b,
 'trees':[{'base':[190,880],'trunk':[[190,880,40],[180,600,30],[170,400,24],[160,220,14]],'raise':.6,
   'crown':[[40,110,70,70],[110,90,80,62],[190,130,80,60],[270,170,72,64],[60,200,90,70],[160,210,90,70],[250,250,90,60],[330,240,60,50],[20,290,70,70],[330,310,70,50],[400,330,56,34],[120,300,80,60],[380,215,26,22]],
   'leaf':{'shape':'spray','size':9.5,'tones':['#12291f','#223f28','#42662f','#7f9a42','#d6d98a'],'density':1.5,'gap':.62},'bark':['#3a3430','#7c6b58'],'wind':'heavy','light':[.6,-.8],'seed':6}],
 'camera':{'x':[-.05,.07],'y':[0,.04],'forward':[0,.55],'pan':[-.3,.25],'seconds':12},'focus':[10],'aperture':1.5,'wind':.9,
 'bloom':{'strength':.1,'radius':.4,'threshold':1.05,'glow':.05,'glowThreshold':.93},
 'look':{'ink':.7,'inkFade':[16,70],'brush':.5,'saturation':1.0,'warm':.6,'line':'#241f33'}}
json.dump(scene,open(sys.argv[1]+'/scenes/rural-station.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
