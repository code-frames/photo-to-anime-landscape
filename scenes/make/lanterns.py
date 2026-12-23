# Lantern alley at night, read from photos/lanterns.jpg at 1080 wide. The words on the lanterns are invented.
import json,sys
B=[];F=938.;HZ=790
L=lambda x,X=1.0:X/((540-x)/F+.053)      # distance of the left wall at a photo column
R=lambda x,X=.95:X/((x-540)/F-.053)      # and of the right wall
RED='#ff4a22';WARM='#ff7a3a'
def lamp(at,w,a=.9,c='#ff3a18'): return dict(k='glow',at=at,w=w,c=c,a=a,always=1)
# night behind everything: dark houses down the hill and a few cold lights
B.append(dict(type='relief',hard=1,depth=60,m='hull',v=.2,edge=.6,outline=[[400,640],[470,650],[505,660],[540,700],[590,690],[630,650],[690,640],[690,900],[400,900]],facets=[dict(p=[[480,690],[520,655],[545,690],[545,760],[480,760]],m='hull',v=.34,hard=1),dict(p=[[560,700],[600,680],[640,700],[640,780],[560,780]],m='hull',v=.28,hard=1)]))
for a,b,w in [([546,612],[534,760],7),([556,640],[560,668],3)]: B.append(dict(type='post',depth=40,**{'from':a},to=b,width=w,color='#5a6068',soft=1))
B.append(dict(type='wall',foot=[[388,900,8],[492,900,12]],color='#4a3436',style='brick',age=.9,poly=[[386,-200],[440,-60],[446,300],[492,470],[488,760],[470,900],[386,1000]],items=[dict(k='area',p=[[386,-200],[430,-60],[434,150],[386,200]],color='#3a2c30',style='planks'),dict(k='win',r=[404,40,424,130],frame=.05,glass='#141820',lamp=0),dict(k='win',r=[420,480,452,560],frame=.06,glass='#141820',lamp=0),dict(k='line',p=[[392,-100],[398,100],[430,270],[434,420],[420,640]],w=5,c='#6a5a5c'),lamp([410,760],149,0.80),lamp([440,360],80,0.69,'#d8d49a')]))
B.append(dict(type='bank',depth=9.4,size=7,leaf='willow',tones=['#1b2c1c','#3a5a2c','#7c9a48','#c3cf80','#f2f0c0'],mass=[[462,340,34,20],[456,372,30,30],[470,400,22,16]]))
B.append(dict(type='panel',depth=9.2,quad=[[426,372],[490,398],[488,440],[428,424]],bg='#2a2c28',thick=.3,edge='#1c1c20'))
B.append(dict(type='wall',foot=[[604,900,24],[660,900,9]],color='#4d3f42',style='planks',age=.9,poly=[[624,150],[668,-100],[690,-100],[690,760],[640,720],[626,640]],items=[dict(k='area',p=[[624,150],[640,120],[648,600],[626,640]],color='#6d6a6c',style='ashlar'),lamp([655,640],126,0.69)]))
# path going down the hill, wet and cool where a street lamp falls on it
B.append(dict(type='slab',style='stone',color='#a9a6a0',glow=.3,quad=[[554,798,22],[592,798,22],[606,846,16],[540,846,16]]))
B.append(dict(type='slab',style='stone',color='#a2a7ae',glow=.2,quad=[[532,842,15.5],[608,842,15.5],[616,1000,9.6],[482,998,9.6]]))
B.append(dict(type='slab',style='stone',color='#6a4e56',glow=.05,quad=[[474,996,9.4],[612,998,9.4],[628,1088,7.4],[446,1084,7.4]]))
# the stairs
ys=[1446,1384,1328,1286,1240,1200,1172,1144,1118,1096,1078]
dp=lambda y:1/(.4545-.00079*(1440-y))
lx=lambda y:430-(y-1060)*.60 if y>1130 else 412+(1130-y)*.3
rx=lambda y:640+(y-1100)*.56 if y>1100 else 632
for i in range(len(ys)-1):
  a,b=ys[i+1],ys[i];h=(b-a)*.30;cool=i>=6
  B.append(dict(type='slab',style='stone' if cool else 'asphalt',seed=i,color='#9fb0b4' if cool else '#6e4240',glow=.2 if cool else .06,quad=[[lx(a),a,dp(a)],[rx(a),a,dp(a)],[rx(b),b-h,dp(b)*1.02],[lx(b),b-h,dp(b)*1.02]]))
  B.append(dict(type='panel',seed=i,depth=dp(b),quad=[[lx(b),b-h],[rx(b),b-h],[rx(b),b],[lx(b),b]],bg='#5d7076' if cool else '#4a2529',mat='plaster',age=1.2,thick=.02,edge='#2a1a24'))
# recess and side strip on the left, under the big wall
B.append(dict(type='wall',foot=[[40,1300,L(40,1.25)],[430,1000,L(430,1.25)]],color='#5a3032',age=1,poly=[[40,800],[430,700],[418,1060],[388,1160],[300,1330],[225,1480],[40,1700]],items=[dict(k='area',p=[[272,1000],[330,950],[332,1210],[276,1330]],color='#24161c',style='boards'),dict(k='line',p=[[404,860],[396,1130]],w=22,c='#a07a72'),lamp([390,900],229,0.69)]))
B.append(dict(type='panel',depth=5.6,quad=[[430,930],[478,940],[470,1070],[434,1090]],bg='#a8606c',mat='boards',tall=1.2,thick=.1,edge='#4a2a34'))
B.append(dict(type='panel',depth=5.4,quad=[[424,876],[468,882],[466,936],[420,928]],bg='#4c2026',thick=.2,edge='#2a141a'))
# big red plaster wall
B.append(dict(type='wall',foot=[[0,1440,L(0)],[400,1000,L(400)]],color='#c08a70',age=1.8,lampPower=.5,poly=[[-260,-500],[400,-160],[416,760],[352,850],[236,1112],[100,1450],[-260,1900]],items=[*[dict(k='stain',at=[x,y],w=w,h=h,n=n,a=a,c=c) for x,y,w,h,n,a,c in [
  (40,560,90,390,34,0.17,'#5a2c24'),(110,640,60,312,34,0.14,'#5a2c24'),(190,560,51,338,34,0.14,'#6a3428'),(20,900,90,286,34,0.23,'#33201e'),(70,1010,66,208,34,0.24,'#2c1c1c'),(150,860,54,221,34,0.17,'#4a2822'),(230,760,45,234,34,0.17,'#4a2822'),(300,660,39,260,34,0.15,'#4a2822'),(120,1090,90,208,34,0.19,'#33201e'),(30,1230,90,260,34,0.28,'#241818'),(270,900,45,156,34,0.17,'#40241f'),
  (90,760,75,117,34,0.17,'#f0b89c'),(210,680,60,91,34,0.14,'#f0b89c'),(30,700,60,104,34,0.14,'#e8c0a8'),(170,1000,60,104,34,0.14,'#e8b8a0')]],
 dict(k='win',r=[74,130,176,452],frame=.05,glass='#2a2226',trim='#8a5a50',sash='#5a3834',cols=2,rows=1,lamp=0),dict(k='area',p=[[108,170],[164,210],[166,420],[112,430]],color='#5e5a5a',style='planks',age=.2),
 dict(k='win',r=[268,190,300,410],frame=.05,glass='#241c22',trim='#8a5a50',sash='#5a3834',lamp=0),dict(k='win',r=[368,310,380,460],frame=.05,glass='#241c22',trim='#8a5a50',sash='#5a3834',lamp=0),
 dict(k='stain',at=[74,490],w=22,h=80,n=30,a=.3,c='#3a1c20'),dict(k='stain',at=[130,900],w=50,h=180,n=20,a=.24,c='#4a2024'),dict(k='stain',at=[16,1000],w=50,h=330,n=40,a=.32,c='#3a1c20'),dict(k='stain',at=[270,620],w=26,h=240,n=40,a=.3,c='#4a2024'),dict(k='stain',at=[40,260],w=44,h=130,n=20,a=.24,c='#3a1c20'),dict(k='stain',at=[320,700],w=40,h=200,n=40,a=.25,c='#4a2024'),
 dict(k='line',p=[[100,470],[118,780]],w=16,c='#c9907f',shadow=0),dict(k='line',p=[[206,440],[214,900]],w=5,c='#9a6a60'),dict(k='line',p=[[236,180],[300,420]],w=6,c='#6a3a38'),dict(k='line',p=[[306,-60],[318,520],[330,800]],w=4,c='#7a4a48'),
 dict(k='shade',p=[[-260,1100],[60,1180],[230,1000],[360,840],[240,1130],[90,1470],[-260,1900]],a=.3,soft=60,c='#1c0c1e'),
 lamp([170,190],264,0.86),lamp([290,560],287,1.00,'#ff3814'),lamp([345,690],195,1.00),lamp([375,770],138,1.00),lamp([60,640],299,0.40)]))
# right side: ribbed metal, concrete below, a ledge with a gas bottle
RF=[[1080,1440,R(1080)],[690,1000,R(690)]]
B.append(dict(type='wall',foot=RF,color='#a98e8a',style='metal',age=1.1,lampPower=.6,poly=[[668,300],[700,200],[740,110],[1000,40],[1300,-120],[1300,900],[905,900],[782,920],[720,830],[672,740]],items=[dict(k='area',p=[[800,210],[1300,60],[1300,800],[812,890]],color='#8d7a7a',style='boards',age=.6),dict(k='line',p=[[812,200],[806,905]],w=10,c='#b49a94'),dict(k='area',p=[[690,350],[735,330],[735,470],[692,480]],color='#9a9088',style='planks',age=.2),
 dict(k='line',p=[[826,552],[950,566]],w=11,c='#a57a70'),dict(k='line',p=[[1000,540],[990,620],[1050,614]],w=12,c='#a57a70'),dict(k='stain',at=[900,560],w=60,h=200,n=40,a=.25,c='#4a2a30'),
 *[dict(k='area',p=[[a,b],[c,b],[c,d],[a,d]],color=q,age=.2) for a,b,c,d,q in [(820,642,866,672,'#2c5a9a'),(836,616,852,640,'#d8703a'),(820,690,840,706,'#e8e2d8'),(820,712,848,724,'#26242c'),(842,682,858,698,'#7a9a4a'),(834,734,850,768,'#c9c2b8'),(812,770,832,790,'#d8a83a'),(812,794,836,818,'#e8e2d8'),(810,828,846,856,'#d9d4ca'),(806,858,844,886,'#f0ece2')]],
 lamp([930,640],420,.62,'#ffd9c4'),lamp([770,290],299,1.00),lamp([715,540],241,1.00,'#ff3814'),lamp([690,640],149,1.00)]))
B.append(dict(type='wall',foot=RF,push=.02,color='#a0665e',age=.8,lampPower=.8,poly=[[650,720],[676,726],[718,826],[704,1236],[654,1120],[646,900]],items=[dict(k='line',p=[[668,860],[664,1000],[690,1060],[694,900],[676,870]],w=3,c='#7a3438',shadow=0),lamp([670,740],149,1.00)]))
B.append(dict(type='wall',foot=RF,push=.01,color='#b59a84',age=1.3,lampPower=.85,poly=[[716,820],[770,800],[1300,800],[1300,1200],[912,1140],[888,1500],[830,1440],[704,1238]],items=[*[dict(k='stain',at=[x,y],w=w,h=h,n=60,a=a,c=c) for x,y,w,h,a,c in [(760,900,40,240,.36,'#3a2420'),(840,950,50,260,.34,'#4a4a30'),(900,1000,40,200,.34,'#565a38'),(800,1200,60,200,.4,'#2a2018'),(870,880,40,90,.3,'#d8b090'),(780,1060,40,120,.26,'#d0a888')]],dict(k='stain',at=[800,1000],w=90,h=300,n=60,a=.24,c='#4a4a34'),dict(k='stain',at=[960,1040],w=90,h=160,n=60,a=.2,c='#5a5a3c'),dict(k='glow',at=[820,1180],w=330,c='#8a3a24',a=.4),lamp([730,870],229,0.69)]))
MO=dict(plain=['#20221c','#45483a','#737560','#a09f86','#cbc6b0'],rock=['#26302a','#50624e','#82967a','#aebc9e','#d6dcc0'],jungle=['#1c2616','#34441f','#53662c','#76863c','#a2a85c'])
B.append(dict(type='relief',hard=1,depth=1.62,m='rock',v=.44,edge=1.2,warp=3,scale=1.4,chip=.28,joint=.25,tones=MO,outline=[[812,990],[846,962],[1130,944],[1130,1520],[884,1520],[893,1070]],facets=[
 dict(p=[[800,985],[846,955],[1140,938],[1140,1046],[893,1072]],m='rock',v=.7,soft=2,hard=1),dict(p=[[880,1072],[934,1066],[916,1520],[870,1520]],m='rock',v=.24,soft=10),
 dict(p=[[893,1068],[1140,1042],[1140,1056],[893,1084]],m='rock',v=.86,soft=2,hard=1),dict(p=[[960,1060],[1010,1056],[1000,1220],[976,1300],[956,1180]],m='jungle',v=.4,soft=12),dict(p=[[1050,1050],[1130,1046],[1130,1330],[1080,1240]],m='jungle',v=.3,soft=16),dict(p=[[870,1380],[1140,1330],[1140,1520],[870,1520]],m='rock',v=.26,soft=30),dict(p=[[893,1078],[960,1072],[940,1300],[905,1300]],m='rock',v=.56,soft=20)]))
if 0: B.append(dict(type='panel',depth=2.35,turn=-.35,quad=[[908,1118],[1008,1088],[1004,1500],[884,1500]],bg='#6f7058',mat='stone',tall=.5,age=1.3,thick=.2,edge='#5a4a48'))
if 0: B.append(dict(type='slab',style='plaster',color='#85835f',glow=.1,quad=[[806,912,3.1],[968,950,2.75],[1066,1078,2.2],[884,1112,2.3]]))
if 0: B.append(dict(type='panel',depth=1.95,turn=-.2,quad=[[980,1090],[1100,1060],[1100,1500],[990,1500]],bg='#6d5a54',mat='stone',tall=.8,thick=.1,edge='#3a2a2c'))
B.append(dict(type='wall',foot=[[1010,1100,2.05],[1100,1100,1.7]],color='#8d5f56',age=1,poly=[[1012,-100],[1200,-200],[1200,1010],[1070,960],[1010,900]],items=[dict(k='stain',at=[1060,700],w=40,h=300,n=50,a=.3,c='#3a2024'),lamp([1040,300],299,0.46)]))
# beam and roof edge at the top right
B.append(dict(type='panel',depth=2.9,quad=[[730,196],[1022,124],[1022,196],[734,238]],bg='#8a5a54',mat='planks',tall=.24,thick=.1,edge='#3a2226'))
B.append(dict(type='panel',depth=3.4,quad=[[622,-60],[1000,-60],[1000,120],[640,180]],bg='#3a2024',mat='planks',tall=1.4,thick=.1,edge='#241419'))
# rusty water heater
B.append(dict(type='panel',depth=1.76,glow=.12,quad=[[940,246],[1040,232],[1030,536],[926,526]],bg='#d8a094',thick=.04,edge='#a86a60',shapes=[dict(rect=[0,0,.12,1],color='#f0c4b4'),dict(rect=[.55,.2,1,.3],color='#5a2a28')]+[dict(rect=[.55,.2+.03*i,1,.215+.03*i],color='#2a1418') for i in range(4)]+[dict(rust=q,color=c,n=n) for q,c,n in [([.5,.3,1.05,.5],'#8a4426',700),([.55,.84,1.1,1.05],'#7a3420',700),([.2,.92,.6,1.04],'#7a3420',360),([-.06,.02,.16,.2],'#8a4426',300),([.02,.7,.2,.86],'#7a3420',260),([.8,.02,1.05,.16],'#8a4426',260)]]+[dict(rect=[.5,.76,.72,.86],color='#c9c4c0')]))
B.append(dict(type='panel',depth=1.72,quad=[[1036,232],[1082,236],[1072,520],[1026,536]],bg='#b87468',thick=.05,edge='#8a4a44'))
B.append(dict(type='disc',at=[944,470],r=11,depth=1.74,color='#5a3430',thick=.03))
for a,b,c,d,q,t,k in [(822,640,866,670,'#3a70b8','ABUST','#f2f0e8'),(820,690,850,706,'#eae4da','YUKI','#b03028'),(818,712,852,728,'#2a2830','NORTH','#efe8dc'),(822,734,856,752,'#d8703a','KAZE','#fff2dc'),(816,772,840,794,'#d8a83a','3P','#2a2430'),(814,798,846,824,'#f0ece2','MOON','#2a4a8a'),(812,832,846,860,'#e2ded4','GLASS','#24222a'),(808,864,842,888,'#b8c8c4','WIP','#b03028')]: B.append(dict(type='panel',depth=2.62,glow=.1,quad=[[a,b],[c,b-3],[c,d-3],[a,d]],bg=q,thick=.002,shapes=[dict(text=t,size=.5,at=[.5,.52],color=k,wide=.86)]))
# gas bottle: body, shoulders, collar
def cyl(x,y0,y1,w,c,d=2.35,t=1): B.append(dict(type='post',depth=d,**{'from':[x,y0]},to=[x,y1],width=w,taper=t,color=c))
cyl(909,730,962,132,'#b9bcc2',cap=0) if False else None
BT=dict(plain=['#3c4046','#7c868c','#aab6ba','#d0dada','#f4faf8'])
def blob(o,fac,d,v=.6,**k): B.append(dict(dict(type='relief',hard=1,depth=d,m='plain',v=v,edge=.3,warp=0,tones=BT,outline=o,facets=[dict(p=p,m='plain',v=q,soft=w,warp=0) for p,q,w in fac]),**k))
blob([[880,640],[886,634],[958,632],[966,638],[966,696],[880,698]],[([[900,652],[946,650],[946,676],[900,680]],.12,1.5),([[950,630],[970,630],[970,700],[952,700]],.3,4),([[880,634],[900,634],[900,698],[880,698]],.8,4)],2.36)
blob([[844,752],[848,728],[860,710],[880,698],[910,692],[940,696],[960,706],[972,724],[977,750],[976,946],[970,964],[956,974],[910,978],[864,974],[850,962],[845,944]],[([[940,690],[985,700],[985,985],[944,985],[950,820]],.34,12),([[962,720],[985,730],[985,980],[966,980]],.2,7),([[866,716],[892,706],[888,960],[862,960]],.92,9),([[840,948],[980,948],[980,985],[840,985]],.3,6),([[844,758],[977,758],[977,764],[844,764]],.42,1.5)],2.33)
B.append(dict(type='panel',depth=2.2,quad=[[846,752],[976,748],[976,960],[846,966]],bg='#000000',thick=.001,shapes=[])) if 0 else None
blob([[880,694],[912,688],[940,692],[960,702],[958,707],[936,699],[910,696],[884,701]],[],2.3,v=.2)
blob([[846,942],[878,952],[920,954],[976,942],[976,950],[920,962],[878,960],[846,950]],[],2.3,v=.16)
for u,v,sz in [(930,800,1),(930,830,1),(930,860,1),(930,888,1)]: pass
B.append(dict(type='panel',depth=2.3,quad=[[846,976],[976,974],[968,990],[854,992]],bg='#7a6468',thick=.02))
B.append(dict(type='disc',at=[924,664],r=12,depth=2.31,color='#a8843c',thick=.04));B.append(dict(type='post',depth=2.3,**{'from':[934,660]},to=[974,654],width=9,color='#8a7040'))
B.append(dict(type='panel',depth=2.12,quad=[[916,700],[968,698],[968,720],[916,722]],bg='#b7a6a8',thick=.001,shapes=[dict(text='2608',size=.95,at=[.5,.5],color='#c0202a')]))
for pts,w,c in [([[826,596],[832,650],[828,760],[846,810]],7,'#d8a03a'),([[1000,560],[990,640],[976,700],[960,660]],6,'#c98a4a'),([[976,834],[1010,850],[1050,900],[1100,960]],15,'#8f7a74'),([[976,834],[1000,832],[1020,838]],15,'#8f7a74'),([[1012,1080],[1010,1130],[1024,1160]],16,'#6e625e'),([[1040,1090],[1056,1130],[1056,1240]],20,'#675c5a'),([[1072,1090],[1078,1280]],14,'#6e625e'),
 ([[596,0],[600,70],[640,140],[716,208]],8,'#8a6a66'),([[650,560],[640,440],[660,390],[694,372]],10,'#a4685c'),([[640,250],[650,400],[640,500],[660,590]],6,'#7a5450'),([[668,200],[690,230],[650,330]],12,'#8a5a54')]: B.append(dict(type='cable',depth=1.58 if w>12 else 3.4,width=w,color=c,points=pts))
for pts,w in [([[250,-20],[330,140],[470,350],[650,598]],2.6),([[496,-10],[560,190],[610,400],[655,600]],2.6),([[300,60],[350,170],[420,260],[480,372]],2.2)]: B.append(dict(type='cable',depth=5,width=w,color='#6a3a3e',points=pts,sway=.004))
B.append(dict(type='panel',depth=2.36,quad=[[848,990],[886,988],[886,1016],[848,1020]],bg='#3a5a4a',thick=.01,shapes=[dict(rect=[.1,.1,.45,.9],color='#d8c8a8'),dict(rect=[.55,.1,.9,.9],color='#c86a5a')]));B.append(dict(type='panel',depth=2.34,quad=[[898,984],[942,982],[942,1006],[898,1008]],bg='#e8e6e0',thick=.01,shapes=[dict(text='猫道',size=.7,at=[.5,.5],color='#22202a')]))
B.append(dict(type='bank',depth=2.2,size=9,leaf='willow',tones=['#16301e','#2c5a2c','#5a8a3c','#94b45a','#c8d890'],density=.8,mass=[[944,1004,28,26]]));B.append(dict(type='bank',depth=2.0,size=6,leaf='broad',tones=['#16301e','#2c5a2c','#5a8a3c','#94b45a','#c8d890'],mass=[[996,1160,14,10],[950,1360,16,30]]))
# steps rail on the right of the path, pots
B.append(dict(type='panel',depth=8.2,turn=-2,quad=[[602,880],[622,880],[648,1100],[606,1070]],bg='#a4acae',mat='ashlar',tall=2,thick=.3,edge='#5a6266'))
B.append(dict(type='bank',depth=9,size=5,leaf='broad',tones=['#141c18','#26402a','#4a6a38','#8a9a50','#d0c880'],mass=[[632,870,12,30],[602,940,10,30],[505,890,14,30],[592,790,20,26],[545,776,14,14]]))
# lanterns, near to far
T='月灯'
big=[([165,84],136,[175,-120],1.75,T,.36,4.0,.42),([302,494],75,[286,388],2.7,T,.42,3.2,.42),([351,648],52,[340,560],3.7,T,.42,None,0),([379,717],40,[372,650],4.6,T,.4,None,0),([401,758],31,[398,716],5.6,'灯',.36,None,0),([421,762],25,[420,730],6.6,'',.34,None,0),([431,776],18,[430,756],7.8,'',.3,None,0),
 ([791,266],73,[820,20],2.75,T,.42,3.2,.42),([722,527],51,[726,430],3.8,T,.42,2.6,.34),([688,636],39,[700,570],4.9,T,.4,None,0),([660,693],31,[664,640],6.0,'灯',.36,None,0),([640,712],24,[646,670],7.1,'',.34,None,0),([628,738],19,[634,700],8.2,'',.32,None,0),([616,752],16,[620,728],9.2,'',.3,None,0)]
for at,r,h,d,t,a,re,pw in big:
  b=dict(type='lantern',at=at,r=r,hang=h,depth=d,text=t,haloA=a*.7,squash=.86,turn=0,gain=.86 if r<100 else .74,shell=1,core='#ffc85a',color='#f02a12')
  if re: b.update(reach=re,power=pw)
  B.append(b)
import random;random.seed(3)
for x,y,r in [(500,797,9),(497,818,10),(491,840,10),(452,866,14),(480,882,11),(474,900,10),(437,832,15),(520,800,8),(526,776,8),(536,764,7),(545,750,7),(530,790,7),(540,788,7),(552,762,6),(560,770,6),(572,756,6),(584,752,7),(596,762,6),(606,770,7),(626,802,10),(622,780,8),(610,790,7),(516,820,7),(524,806,6),(578,768,5),(566,780,5)]:
  B.append(dict(type='lantern',at=[x,y],r=r,depth=14 if r<9 else 10,squash=.9,haloA=.3,color='#ff7a22' if r<9 else '#ff4a1e',on=1,gain=.9 if (x,y)!=(437,832) else .4))
# reflections of the lamps on wet stone
for x,y,w,h in [(420,1346,60,9),(630,1298,30,4),(520,1420,50,8),(590,1200,26,5),(470,1250,30,5),(540,1060,50,20),(400,1390,44,8),(700,1400,30,6)]:
  B.append(dict(type='mist',depth=dp(max(1078,y))*.96,at=[[x,y,w*.6]],n=1,a=.8,rise=0,time=9,flat=.35,color='#ff5a2a'))
S=dict(kind='photo',id='lanterns',seed=6,rooms=0,lit=0,profile=dict(place='old-street',light='night',why='a narrow stair street lit only by red paper lanterns'),
 photo=dict(width=1080,height=1440,horizon=HZ,fov=75,eye=1.6,near=.4),
 plan=dict(foreground='big lanterns, gas bottle, heater',midground='wet stairs between red walls',background='path of tiny lanterns, black sky',camera='slow walk down the stairs',moving='lanterns sway, glow, wires'),
 sun=dict(az=150,el=62,lit='#cf9e94',shade='#8f6462',ground='#8a6260',gain=1.05),shadowArea=dict(x=0,z=-7,size=10,close=True),ground=dict(none=1),leaves='#c0a092',
 haze=dict(color='#1a0c16',density=.012),sky=dict(stops=[[0,'#030306'],[.6,'#050409'],[1,'#0c0a12']],clouds=[]),
 bloom=dict(strength=.2,radius=.5,threshold=.8,glow=.12,glowThreshold=.7),
 builds=B,camera=dict(x=[-.03,.05],y=[0,-.04],forward=[0,.38],pan=[-.3,.3],seconds=12),focus=[3.2],aperture=.5,wind=.8,
 look=dict(ink=.55,inkFade=[5,16],brush=.45,saturation=1.12,contrast=1.09,warm=.4,line='#1a0a14',shade='#2a1a3a'))
json.dump(S,open(sys.argv[1],'w',encoding='utf8'))
