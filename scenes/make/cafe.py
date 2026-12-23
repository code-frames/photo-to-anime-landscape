# Corner coffee shop in a brick building, read from photos/cafe.jpg at 1080 wide. Every shop name is invented.
import random
from kit import *
random.seed(4)
K=Kit(1080,1624,1030,50,2.2);add=K.add
FR=Plane(K,205,9,2400,1080);LF=Plane(K,205,9,-1090,-60)
BR='#b9805e';WH='#efe9de';DK='#2a2730'
q=FR.quad
# ---- brick block, set back behind its balconies
FR.wall([[240,-60],[1140,-60],[1140,1010],[240,1010]],BR,[
 win(403,238,573,372,frame=.05,glass='#4f6374',sash='#2b2a30',trim='#8d8f94',cols=2,curtain=1),win(712,372,832,470,frame=.05,glass='#4f6374',sash='#2b2a30',trim='#8d8f94',cols=2),win(965,476,1036,548,frame=.05,glass='#4f6374',sash='#2b2a30',trim='#8d8f94',cols=2),
 win(560,-40,640,60,frame=.05,glass='#4f6374',sash='#2b2a30',trim='#8d8f94'),win(860,60,960,190,frame=.05,glass='#4f6374',sash='#2b2a30',trim='#8d8f94'),
 area([[735,690],[835,690],[835,960],[735,960]],'#3a3436'),area([[835,690],[972,725],[972,990],[835,980]],'#8f8d88',age=.8),area([[862,806],[940,822],[940,960],[862,950]],'#a86a3a','planks'),win(872,824,932,950,frame=0,sill=0,glass='#3a3a40',sash='#5a3a28'),win(985,800,1046,872,frame=.04,glass='#3b4650',sash='#2b2a30',cols=2),
 stain(620,250,60,150,.12),stain(900,420,70,150,.12)],push=-1.5,style='brick',band=.34,age=.7)
def balcony(xl,xc,top,bot,out=.12,fas='#d9d3c6'):
  t=lambda x:FR.Y(x,xc,top);b=lambda x:FR.Y(x,xc,bot)
  FR.wall([[xc,t(xc)],[1140,t(1140)],[1140,b(1140)],[xc,b(xc)]],BR,[stain(xc+90,(t(xc)+b(xc))/2,70,90,.14),stain(xc+330,(t(xc+330)+b(xc+330))/2-30,90,80,.12)],push=out,style='brick',band=.3,age=.8)
  FR.wall([[xc,b(xc)-3],[1140,b(1140)-3],[1140,b(1140)+15],[xc,b(xc)+20]],fas,[],push=out+.03,age=.7)
  d0,d1=FR.d(xc),FR.d(1140)
  # left return of the parapet and the pale underside
  add('panel',depth=d0-out,quad=[[xc,t(xc)],[xl,t(xc)+(xc-xl)*.3],[xl,b(xc)+(xc-xl)*.16],[xc,b(xc)]],turn=1.4,bg=BR,mat='brick',band=.3,tall=1.3,age=.7,thick=.05)
  add('panel',depth=d0-out-.02,quad=[[xc,b(xc)-2],[xl,b(xc)+(xc-xl)*.16-2],[xl,b(xc)+(xc-xl)*.16+20],[xc,b(xc)+20]],turn=1.4,bg=fas,thick=.03)
  add('slab',under=1,style='plaster',color='#c9c3bb',cast=False,quad=[[xc,b(xc)+19,d0-out],[1140,b(1140)+14,d1-out],[1140,b(1140)+60,d1+1.5],[xl,b(xc)+(xc-xl)*.16+20,d0+1.5]])
balcony(262,375,-320,24);balcony(250,383,285,522);
FR.wall([[790,-60],[1140,-60],[1140,150],[790,-10]],'#ddd6ca',[],push=.2)
for x0,x1,t,b in [(583,622,372,512),(873,900,486,600),(575,610,-20,76),(858,888,112,226)]:   # iron grilles in the parapet
  FR.sign(x0,x1,t,b,'#3a3038',out=.2,thick=.02,shapes=[dict(rect=[i/6-.03,0,i/6+.03,1],color='#17141c') for i in range(7)]+[dict(rect=[0,i/8,1,i/8+.025],color='#6a5a58') for i in range(9)])
FR.sign(405,574,292,452,'#f2d3da',out=.24,thick=.05,shapes=[dict(text='3F',size=.13,at=[.14,.13],color='#8a5a50',serif=1),dict(text='HANA',size=.24,at=[.5,.38],color='#8a5a60',serif=1,weight=400),dict(text='花とおちゃ',size=.12,at=[.5,.62],color='#8a5a60'),dict(rect=[.2,.74,.8,.75],color='#b98a8a'),dict(text='open 11:00 - 19:00',size=.08,at=[.5,.84],color='#8a5a60')])
K.post([668,258],[668,396],11.4,16,'#d8cdb8');FR.sign(885,972,452,470,'#e2ded6',out=.3,thick=.3)
for a,b in [([780,0],[1080,190]),([900,112],[1040,186]),([1010,186],[1080,238])]: K.post(a,b,12.5,7,'#c9c3bb')
# ---- left face of the block
LF.wall([[-80,-60],[250,-60],[250,890],[205,890],[205,960],[-80,960]],'#ad7657',[
 area([[-80,170],[172,142],[172,186],[-80,214]],'#d8d2c6'),win(-40,205,150,350,frame=0,sill=0,glass='#7d8c96',sash='#2b2a30',cols=3,curtain=1),area([[-80,382],[160,348],[160,372],[-80,420]],'#d8d2c6'),
 area([[-80,586],[158,552],[158,600],[-80,640]],'#d8d2c6'),area([[-80,610],[140,592],[140,940],[-80,960]],'#26242c'),win(4,640,66,930,frame=0,sill=0,glass='#4a4f58',sash='#17161c',cols=1),win(76,628,104,930,frame=0,sill=0,glass='#4a4f58',sash='#17161c',cols=1),win(-60,640,-6,930,frame=0,sill=0,glass='#4a4f58',sash='#17161c',cols=1),
 area([[205,545],[250,545],[250,890],[205,890]],'#8f8a86',age=1),stain(120,430,90,110,.16),stain(200,250,50,160,.14)],style='brick',band=.34,age=.8)
LF.wall([[-80,950],[206,945],[206,1490],[100,1500],[-80,1530]],'#c49a6e',[area([[-80,940],[205,935],[205,962],[-80,975]],'#a5703f','brick',band=.3),line([[110,1180],[204,1214]],1.4,'#8a6a50',shadow=0),stain(160,1300,40,160,.14),area([[-80,1010],[100,1005],[100,1490],[-80,1520]],'#8a6248','brick',band=.3)],push=.02,age=.6)
# small lunch shop at the left edge
K.panel([[-60,985],[120,975],[120,1025],[-60,1042]],'#e9e4da',8.9,thick=.4);K.panel([[-80,998],[84,990],[60,1010],[-80,1050]],'#3f8f8c',8.4,thick=.05)
K.panel([[-30,1062],[98,1056],[96,1470],[-30,1500]],'#f3ecd8',8.7,thick=.03,shapes=[dict(rect=[0,0,1,.03],color='#c8433a'),dict(rect=[.9,.03,1,1],color='#6a9a4a'),dict(text='ひだまり',size=.055,at=[.45,.1],color='#5a7a3a'),dict(rect=[.06,.2,.86,.25],color='#c8433a'),dict(text='LUNCH',size=.038,at=[.46,.226],color='#fff4e4'),dict(dot=[.46,.42,.36],color='#ffffff'),dict(dot=[.46,.42,.31],color='#f1e2c0'),dict(dot=[.36,.4,.14],color='#b5562e'),dict(dot=[.58,.39,.11],color='#e8b23a'),dict(dot=[.56,.46,.12],color='#6a9a3a'),dict(dot=[.4,.48,.09],color='#d8483a'),dict(text='おべんとう',size=.036,at=[.45,.66],color='#4a3a34'),dict(text='あります',size=.036,at=[.45,.73],color='#4a3a34')])
def chalk(q_,d,rows,frame='#4a3428',**k): K.panel(q_,frame,d,thick=.04,shapes=[dict(rect=[.06,.04,.94,.96],color='#272b30')]+rows,**k)
chalk([[-30,1346],[40,1340],[36,1480],[-34,1494]],7.7,[dict(text='本日',size=.11,at=[.5,.2],color='#f1ead8'),*[dict(rect=[.2,.36+.1*i,.8,.385+.1*i],color='#d8cfc0') for i in range(5)]])
# ---- white front of the cafe
top=lambda x:FR.Y(x,205,884)
FR.wall([[205,888],[760,918],[890,944],[990,1000],[1030,1046],[1030,1292],[775,1330],[610,1392],[205,1482]],WH,[
 # doorway recess
 area([[232,1066],[600,1064],[600,1398],[232,1470]],'#cfc8bd'),door(300,1078,346,1428,color='#e6dfd0',frame=0),win(306,1100,340,1330,frame=0,sill=0,glass='#6a4630',sash='#efe9dc',cols=1,lamp=0,room=1),
 win(356,1096,392,1326,frame=0,sill=0,glass='#6a4630',sash='#efe9dc',cols=1,lamp=0,room=1),win(402,1094,440,1322,frame=0,sill=0,glass='#6a4630',sash='#efe9dc',cols=1,lamp=0,room=1),win(450,1092,494,1318,frame=0,sill=0,glass='#6a4630',sash='#efe9dc',cols=1,lamp=0,room=1),
 area([[306,1330],[494,1318],[494,1396],[306,1426]],'#b98a5a','planks'),*[line([[x,1076],[x,1410]],7,'#e6dfd0') for x in (300,349,397,445,498)],line([[296,1078],[502,1074]],9,'#e6dfd0'),
 # shop window
 win(612,1078,768,1318,frame=.07,sill=0,trim='#c9a27a',glass='#6a4630',sash='#b98a5e',cols=1,lamp=0,room=1),
 stain(270,1330,40,120,.16),stain(840,1240,60,60,.12),stain(560,1360,40,50,.16),stain(980,1240,40,60,.14),stain(940,1000,40,60,.12),area([[782,1064],[888,1062],[888,1120],[782,1122]],'#d6d2ca'),stain(700,1345,120,26,.2),stain(420,1420,160,30,.2),stain(900,1290,110,24,.18)],wash=.8,age=.7,lampPower=.62)
# things behind the shop window
D=FR.d(612)
FR.sign(616,650,1112,1180,'#f4efe4',out=.06,thick=.01,shapes=[dict(text='珈琲',size=.4,at=[.5,.35],color='#b0483a'),dict(rect=[.2,.65,.8,.7],color='#6a5a50'),dict(rect=[.2,.78,.7,.83],color='#6a5a50')]);FR.sign(616,650,1188,1246,'#f4efe4',out=.06,thick=.01,shapes=[dict(text='ケーキ',size=.24,at=[.5,.3],color='#3a5a8a'),dict(rect=[.2,.6,.8,.66],color='#6a5a50')])
FR.sign(726,758,1130,1176,'#f4f1ea',out=.06,thick=.01,shapes=[dict(dot=[.4,.5,.2],color='#3a3434'),dict(dot=[.65,.6,.2],color='#b98a5a')])
K.ring(688,1160,30,45,D-.05,2.6,'#fff6e2')
FR.sign(664,712,1136,1190,'#7a4a2c',out=.03,thick=.004,glow=.22,shapes=[dict(text='月',size=.8,at=[.5,.5],color='#fff6e2',serif=1)])
for x0,x1,t in [(620,664,1262),(700,762,1236),(668,762,1280)]: FR.sign(x0,x1,t,t+5,'#7a4a2c',out=.02,thick=.02)
for i in range(13):
  x=random.uniform(704,756) if i<7 else random.uniform(624,660);y=1236 if i<7 else 1262;h=random.uniform(12,26);FR.sign(x,x+6,y-h,y,random.choice(['#5a7a6a','#b0563a','#e8d8b0','#4a5a7a','#8a5a3a']),out=.025,thick=.02)
for x in (650,740): K.post([x,1082],[x,1108],FR.d(x)-.03,1.6,'#3a2a28');K.panel([[x-7,1106],[x+7,1106],[x+15,1122],[x-15,1122]],'#5a3a2c',FR.d(x)-.04,thick=.02)
for i in range(12): x=622+i*12.4;K.bank(FR.d(x)-.02,[[x,1296-i*2.6,6,8]],['#4a2a1e','#8a4a2a','#c07a3a','#e2b060','#f6e0a0'],size=2.4,leaf='round')
# name over the shop, awning
FR.sign(236,760,902,988,WH,out=.06,thick=.01,dirt=.15,shapes=[dict(text='Moon & Coffee',size=.86,at=[.5,.55],color='#25222a',serif=1,wide=.97)])
aw=dict(style='plaster',color='#1f7a66')
a0,a1=182,917
FR.sign(a0,a1,1008,1064,'#23806a',out=.95,thick=.02,edge='#14503f',shapes=[dict(rect=[i/46,0,i/46+.004,1],color='#0f4a3c') for i in range(46)]+[dict(rect=[0,.9,1,1],color='#e8f0e0')])
add('slab',style='plaster',color='#2b9078',quad=[[205,997,9.0],[905,1003,FR.d(905)],[917,FR.Y(917,182,1009),FR.d(917)-.95],[182,1009,FR.d(182)-.95]])
# clear winter curtain with string lights on the terrace above
FR.wall([[262,566],[748,650],[750,924],[218,902],[222,800]],'#6d5660',[dict(k='vinyl',p=[[218,566],[750,566],[750,924],[218,924]]),line([[262,570],[748,652]],8,'#d8d4ca'),line([[218,900],[750,922]],5,'#cfc8c4'),
 stain(300,860,60,40,.12),stain(640,890,80,30,.12)],push=.1,age=.2)
L=[(305,606),(286,668),(362,696),(268,750),(258,822),(474,604),(482,690),(546,702),(592,640),(610,730),(392,852),(460,846),(496,846),(534,852),(466,898),(422,882),(568,872),(602,884),(648,878),(612,892),(306,898),(700,700),(716,820)]
for i,(x,y) in enumerate(L): add('lantern',at=[x,y],r=5.2,depth=FR.d(x)-.5,color='#ffb050',core='#fff2c8',halo='#ffa63e',haloA=.5,squash=1,gain=1.2,hang=[x,y-9],sway=.2)
for a,b in [((262,600),(480,612)),((480,612),(748,684)),((222,820),(480,850)),((480,850),(748,870))]: K.cable([[a[0],a[1]],[(a[0]+b[0])/2,(a[1]+b[1])/2+16],[b[0],b[1]]],FR.d(a[0])-.5,1.4,'#3a3436')
# side stair, noren, hanging wood sign
K.box(750,756,816,808,'#6a4a8c',13.2,thick=.02,shapes=[dict(rect=[.49,.2,.51,1],color='#2a1c38')]);K.panel([[748,684],[848,706],[848,754],[748,728]],'#e6dfd2',12.2,thick=.2)
for i in range(6): K.post([752+i*7,824],[752+i*7,906],11.6,3,DK)
for a,b in [([880,856],[948,870]),([880,888],[948,902]),([948,866],[1012,966]),([948,898],[1012,1000]),([884,856],[884,944]),([944,866],[944,950]),([1012,966],[1012,1036])]: K.post(a,b,12.7,8,DK)
K.panel([[786,828],[877,840],[877,954],[786,946]],'#b07a50',10.9,thick=.12,mat='planks',tall=.8,edge='#2b2228',shapes=[dict(text='月と珈琲',size=.14,at=[.5,.36],color='#2a1f1e',serif=1),dict(rect=[.2,.84,.8,.855],color='#2a1f1e')])
for x,y,x2 in [(846,898,760),(978,920,880)]: K.post([x2,y+10],[x,y],10.6,4,'#e6e2da');K.box(x-10,y-10,x+8,y+12,'#f1ede4',10.5,thick=.1)
FR.sign(956,968,1044,1070,'#e9e4da',out=.03,thick=.01);FR.sign(956,968,1078,1104,'#e9e4da',out=.03,thick=.01);FR.sign(974,1010,1048,1078,WH,out=.02,thick=.004,shapes=[dict(text='TSUKI',size=.5,at=[.5,.5],color='#2a2730')]);K.box(988,1006,1004,1034,'#d8b47a',12.4,thick=.1,glow=.35)
# pink neighbour at the right edge
K.add('wall',foot=[[1030,1290,15.4],[1140,1290,15.6]],color='#cf8f92',poly=[[1030,900],[1140,900],[1140,1290],[1030,1290]],items=[area([[1030,860],[1140,860],[1140,918],[1030,916]],'#d6cfc4'),area([[1030,1050],[1140,1050],[1140,1290],[1030,1290]],'#8d7f80')],age=.7)
# step, ramp and pavement edge
add('slab',style='plaster',color='#c9c3b8',quad=[[232,1440,8.95],[560,1392,FR.d(560)],[580,1412,K.dist(580,1412)],[214,1492,K.dist(214,1492)]]);
add('slab',style='metal',color='#9aa09f',quad=[[430,1440,9.0],[545,1450,8.8],[400,1508,7.95],[330,1480,8.4]])
# ---- bicycle
bd=8.15;INK='#22242b'
for x,y,rx,ry in [(331,1382,45,64),(463,1350,41,63)]:
  K.ring(x,y,rx,ry,bd,6.5,INK);K.ring(x,y,rx*.9,ry*.9,bd,2,'#b9bcc2')
  for i in range(9): a=i*math.pi/9;K.cable([[x-rx*.9*math.cos(a),y-ry*.9*math.sin(a)],[x+rx*.9*math.cos(a),y+ry*.9*math.sin(a)]],bd,1.1,'#9a9da6')
for a,b,w in [([331,1382],[394,1384],5),([331,1382],[360,1306],4),([394,1384],[354,1290],6),([360,1304],[430,1282],6),([394,1384],[434,1290],7),([430,1262],[463,1350],6),([430,1262],[426,1244],5),([354,1290],[350,1278],6),([396,1384],[410,1398],4)]: K.post(a,b,bd-.02,w,INK if w!=4 else '#5a5f6a')
K.panel([[334,1272],[368,1268],[372,1278],[338,1286]],'#17171d',bd-.05,thick=.12);K.cable([[392,1248],[410,1240],[432,1246],[452,1236],[462,1244]],bd-.05,5,'#17171d')
K.panel([[432,1254],[472,1248],[466,1290],[438,1294]],'#6d727c',bd-.1,thick=.2,shapes=[dict(rect=[i/7,0,i/7+.03,1],color='#1b1c22') for i in range(8)]+[dict(rect=[0,i/5,1,i/5+.04],color='#1b1c22') for i in range(6)])
for a,b in [([286,1330],[362,1318]),([420,1300],[498,1296])]: K.cable([a,[(a[0]+b[0])/2,a[1]-14],b],bd-.03,4,'#3a3d46')
# boards, stool, planters
chalk([[468,1226],[506,1222],[536,1326],[498,1336]],8.6,[dict(text='本日の',size=.12,at=[.5,.14],color='#f1ead8'),dict(text='プリン',size=.15,at=[.5,.32],color='#f0c86a'),*[dict(rect=[.18,.5+.1*i,.8,.525+.1*i],color='#d8cfc0') for i in range(4)]])
K.box(506,1334,556,1346,'#4f9a9a',8.5,thick=.35);[K.post([x,1346],[x+dx,1400],8.4,8,'#458a8a') for x,dx in [(512,-4),(550,6)]]
chalk([[216,1352],[258,1356],[208,1536],[138,1530]],7.0,[dict(text='月の',size=.11,at=[.5,.17],color='#f6f0e0',serif=1),dict(text='ブレンド',size=.1,at=[.5,.38],wide=.72,color='#f6f0e0',serif=1),dict(rect=[.2,.54,.8,.556],color='#e8c06a'),dict(text='¥480',size=.1,at=[.5,.68],color='#f0c86a'),dict(text='TAKE OUT',size=.07,wide=.7,at=[.5,.86],color='#e9e2d2')],frame='#1d1a20')
K.panel([[258,1354],[266,1354],[314,1520],[300,1524]],'#2a2428',7.4,thick=.03);K.panel([[182,1330],[246,1320],[246,1356],[180,1362]],'#262b2c',7.5,thick=.03,shapes=[dict(text='open',size=.6,at=[.5,.5],color='#a9d08a',serif=1)])
chalk([[912,1136],[958,1130],[980,1288],[924,1298]],12.3,[*[dict(rect=[.14+.38*(i%2),.1+.14*(i//2),.46+.38*(i%2),.21+.14*(i//2)],color=random.choice(['#c98a4a','#e0c08a','#8a5a3a','#d8d0c0','#b5563a'])) for i in range(12)]],frame='#1d1a20')
chalk([[990,1180],[1044,1188],[1036,1290],[976,1276]],12.0,[dict(text='COFFEE',size=.13,at=[.5,.18],color='#f1ead8'),dict(text='LATTE',size=.13,at=[.5,.36],color='#f1ead8'),dict(text='MOCHA',size=.13,at=[.5,.54],color='#f1ead8'),dict(text='SODA',size=.13,at=[.5,.72],color='#f0c86a')],frame='#1d1a20')
GR=['#1f3c28','#3f6a34','#6f9444','#a9bc5c','#dfe092']
for x,y0,y,w,d in [(516,1064,1130,23,8.9),(599,1064,1146,15,8.6)]:
  for s in (-1,1): K.cable([[x,y0],[x+s*w,y]],d,1.4,'#5a4a40')
  K.panel([[x-w,y-4],[x+w,y-4],[x+w*.6,y+22],[x-w*.6,y+22]],'#8a8078',d,thick=.2,mat='stone',tall=.3)
K.bank(8.5,[[599,1128,32,20],[590,1112,16,14],[614,1116,20,12]],GR,size=6,leaf='willow',tips=dict(color='#e6e28a',share=.1));K.bank(8.85,[[516,1126,20,8]],GR,size=3.4,leaf='round')
K.bank(8.0,[[470,1436,20,9]],GR,size=4,leaf='willow');K.bank(9.6,[[756,1372,18,8]],['#5a4a30','#7a6a3a','#a08a4a','#c8b060','#e8d890'],size=3.4,leaf='willow')
for x in (128,150,176): K.bank(7.9,[[x,1492,13,16]],GR,size=4.4,leaf='broad',flowers=dict(n=30,size=3,colors=['#e8707a','#fff2e0','#f0b84a']))
# ---- white posts with an orange band
for x,y0,y1,w,d in [(600,1333,1510,25,7.95),(383,1360,1546,27,K.dist(383,1546)),(1046,1228,1362,18,K.dist(1046,1362))]:
  add('post',depth=d,cap=1,**{'from':[x+(4 if x<400 else 0),y0]},to=[x-(4 if x<400 else 0),y1],width=w,color='#e2dfd8',grime=1,bands=[[0,.03,'#c9c6c0'],[.05,.22,'#d9822c']])
# ---- pale concrete dust and scuffs on the sloping road, damp dirt along the kerb
for q_,a_,c_,gr in [([[250,1545],[760,1470],[900,1560],[300,1660]],.26,'#cdbfae',0),([[640,1440],[1120,1340],[1140,1440],[740,1540]],.24,'#cdbfae',0),([[-60,1560],[330,1575],[330,1680],[-60,1680]],.2,'#cdbfae',0),([[230,1500],[600,1420],[640,1450],[240,1545]],.32,'#4a4048',0),([[620,1400],[1130,1286],[1140,1306],[640,1428]],.28,'#4a4048',0),([[560,1540],[1140,1400],[1160,1640],[600,1690]],.16,'#e0d3c0',1)]: add('grime',quad=q_,a=a_,color=c_,grain=gr,level=.05,light='#d8c4c0')
# ---- wires
for p,w in [([[0,30],[60,60],[96,96],[60,140],[0,180]],4),([[0,60],[80,92],[0,150]],3),([[292,0],[520,150],[800,290],[1080,360]],5),([[430,0],[640,140],[860,250],[1080,300]],6),([[600,0],[760,120],[930,230],[1080,330]],4),([[0,420],[180,330],[400,170],[570,0]],5.5),([[90,60],[250,120],[620,280],[1080,420]],3),([[0,346],[260,410],[640,500],[1080,552]],5),([[0,356],[260,424],[640,512],[1080,546]],3),([[0,380],[130,300],[256,120]],3),([[60,90],[150,70],[256,120],[420,200],[1080,460]],2.4)]: K.cable(p,6.4,w*.9,'#2a2832',sway=.006)
K.box(250,112,264,130,'#4a4650',6.3,thick=.05);K.box(122,62,146,80,'#4a4650',6.3,thick=.05)
S=dict(kind='photo',id='cafe',seed=12,rooms=.6,lit=0,profile=dict(place='old-street',light='golden-hour',why='a small corner cafe in a brick block, late sun, lamps just switched on'),
 photo=dict(width=1080,height=1624,horizon=K.HZ,fov=K.FOV,eye=K.EYE,near=1),
 plan=dict(foreground='white posts, menu board, road line',midground='cafe front, bicycle, awning',background='brick balconies and crossing wires',camera='slow slide along the corner',moving='wires, small lamps, leaves',removed='real shop names; no people'),
 sun=dict(az=128,el=36,lit='#ffdcb0',shade='#9a90b4',ground='#77729c',gain=1.12),shadowArea=dict(x=0,z=-10,size=16,close=True),
 haze=dict(color='#ffe0bc',density=.0015),sky=dict(stops=[[0,'#7fb0dc'],[1,'#ffe6c4']],clouds=[]),
 ground=dict(road='#77747c',far='#8a8790',lift=.1,paint='#efeae0',areas=[dict(color='#b3aca4',tile=2,**{'raise':.04},points=[[-80,1530],[120,1494],[330,1500],[430,1512],[560,1450],[800,1350],[1160,1280],[1160,1262],[775,1320],[600,1390],[205,1470],[-80,1500]])],
  lines=[dict(width=.13,points=[[-60,1556],[180,1562],[400,1550],[620,1512],[860,1440],[1140,1350]]),dict(width=.42,points=[[930,1498],[1140,1446]]),dict(width=.42,points=[[-80,1580],[90,1572]])],crossings=[],hedges=[],wear=dict(soil=.35,cracks=5,manholes=[[500,1618]])),
 builds=K.B,camera=dict(x=[-.22,.26],y=[0,.05],forward=[0,.55],pan=[-.5,.5],seconds=12),focus=[9],aperture=.4,wind=.7,
 look=dict(ink=.7,inkFade=[14,50],brush=.4,saturation=1.1,contrast=1.1,warm=.7,line='#2a1f30'))
save(S)
