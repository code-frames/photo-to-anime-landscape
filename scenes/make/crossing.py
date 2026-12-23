# The big scramble crossing from high up, read from photos/shibuya.jpg at 1080 x 1920. Every brand and word is invented.
import json,sys,math,random
random.seed(8)
W,Hh,HZ,FOV,EYE=1080,1920,190,50,85;F=Hh/2/math.tan(math.radians(FOV/2));P=math.atan((Hh/2-HZ)/F)
def dist(x,y,h=0):   # z distance of a photo point lying at height h
  a=(x-W/2)/F;b=(Hh/2-y)/F;c,s=math.cos(P),math.sin(P);ry=b*c-s;rz=-(b*s+c);return (h-EYE)/ry*-rz
def bl(id,front,top,depth,wall,at=0,**k): return dict(dict(id=id,front=front,top=top,topAt=at,depth=depth,wall=wall),**k)
wi=lambda c,g='#6f8ea5',**k:dict(dict(type='windows',color=c,glass=g,floor=3.6,bay=2.8),**k);ti=lambda c,**k:dict(dict(type='tiles',color=c),**k);ba=lambda c,g,**k:dict(dict(type='bands',color=c,glass=g,floor=3.6,bay=2.4),**k);cu=lambda c,g,**k:dict(dict(type='curtain',color=c,glass=g,floor=4,bay=1.8,lit=.01),**k)
SH=['#b3202c','#e8b51c','#2f8ccd','#e9e4d8','#1c1e28','#8d2430']
b=[
 bl('tower',[[593,470],[655,482],[823,462]],-40,60,dict(type='bands',color='#41587a',glass='#14223c',floor=4,bay=1.7,lit=.01),1,roof='#7a8896',into=[720,440]),
 bl('towerR',[[1040,500],[1200,520]],-40,60,cu('#5a6f80','#35506a')),
 bl('grid',[[-40,640],[62,650]],352,40,wi('#a89c8c','#5a5a60')),bl('spire',[[36,560],[52,560]],290,6,ti('#c9c6c0')),
 bl('sb',[[84,640],[164,646]],366,36,wi('#dfe2e4')),bl('dark1',[[78,560],[195,560]],336,30,ti('#3a4656')),
 bl('twin',[[340,540],[446,544]],300,34,wi('#8b9098','#4a5a70',bay=2)),bl('w1',[[484,610],[574,612]],405,34,wi('#dedfdd')),bl('w0',[[524,520],[566,520]],304,24,wi('#e8e8e4')),
 bl('perf',[[566,690],[660,696]],440,34,wi('#cfd3d4','#8a9aa4',bay=4)),bl('cyl',[[576,560],[620,560]],362,20,ti('#d4d6d4')),
 bl('ikb',[[678,650],[846,650]],492,30,wi('#d8dadc')),bl('red',[[756,540],[822,542]],332,26,wi('#a8463c','#6a3a3a')),bl('r1',[[845,560],[966,566]],342,34,wi('#c9ccce','#5f7a90',bay=2)),bl('r2',[[964,580],[1032,584]],360,30,ba('#d5d8cc','#6f8a80')),bl('r3',[[1028,620],[1200,630]],368,40,ti('#dcd2cc')),
 bl('m1',[[190,560],[290,562]],330,30,wi('#cfd2d2')),bl('m2',[[446,560],[500,562]],340,30,wi('#d8d6d0')),bl('m3',[[880,500],[960,502]],300,28,wi('#4a4a52','#6a7a88')),bl('m4',[[690,540],[760,542]],340,28,wi('#e2e0da')),
 bl('a109',[[126,850],[160,858]],640,20,dict(type='shops',color='#8a8a90',colors=SH,floor=4,bay=2.4)),bl('b1',[[104,780],[150,786]],545,24,wi('#b8bcbe')),
 bl('mall',[[250,860],[474,900]],660,40,wi('#f4f3ee','#7a8a98',bay=4),1,roof='#bfc2c2',clutter=1.4),
 bl('pin',[[148,890],[178,908],[274,880]],406,17,ti('#eceae6'),1,into=[226,850]),
 bl('slash',[[182,918],[270,972],[330,952]],650,34,ba('#d9d9d6','#2c343e',bay=3),1,roof='#c9cac8'),
 bl('glassy',[[268,962],[318,990],[424,1016]],768,20,ba('#dcdcd4','#6fa098',floor=4.4,bay=2.6,accent='#c9d8d0'),1),
 bl('redf',[[424,1010],[474,1052]],872,12,dict(type='shops',color='#c9574c',colors=['#dc5a4c','#e06a56','#e9e6dc'],floor=4.4,bay=3)),
 bl('corner',[[468,1060],[584,1078],[642,975]],748,14,ti('#b9b2aa'),1,into=[560,965],roof='#b8b6b2',edges=True),
 bl('alley',[[612,960],[648,900]],720,14,ba('#cfc8bc','#8a6a5a')),bl('slim',[[646,880],[694,940]],560,18,ba('#d5dcd6','#7a9a94')),bl('low',[[664,900],[694,930]],716,10,wi('#e0d2c4','#a08a80')),
 bl('drum',[[690,1112],[706,1140],[752,1172],[820,1192],[886,1202]],480,30,dict(type='windows',color='#9a958d',glass='#1b1818',floor=7.2,bay=.8,lit=.01),4,into=[860,1090],roof='#9a9c9c',clutter=2),
 bl('drumR',[[886,1202],[1006,1136]],480,12,dict(type='tiles',color='#c4c2be',age=.8),0,roof='#9a9c9c',into=[930,1110]),
 bl('black',[[1008,1190],[1160,1230]],768,30,cu('#4a4c54','#1f2430')),
 bl('left',[[-80,1200],[74,1092]],770,30,dict(type='shops',color='#8f8178',floor=4.3,bay=2.4,colors=SH,glass='#6a5a50'),1),
 bl('mag',[[990,1262],[1090,1420],[1200,1600]],930,30,dict(type='tiles',color='#55555c'),0,into=[1150,1250]),
 bl('kiosk',[[676,1162],[730,1196],[786,1176]],1150,4,dict(type='glass',color='#dfe2dc',glass='#51707a',floor=3,bay=1.8),1,flat=True,clutter=0,roof='#dcdad2'),
 bl('shelterA',[[388,1088],[412,1104],[438,1090]],1056,4,dict(type='glass',color='#b9d0c8',glass='#7fa598',floor=3,bay=1.6),1,flat=True,clutter=0,roof='#c9d2cc'),
 bl('shelterB',[[460,1118],[510,1138],[540,1118]],1100,5,dict(type='glass',color='#dfdcd4',glass='#8a8a88',floor=3,bay=1.8),1,flat=True,clutter=0,roof='#d9d6ce'),
 bl('koban',[[664,1600],[738,1648],[850,1612]],1592,7,dict(type='glass',color='#c9c6c0',glass='#8a9298',floor=3.4,bay=2),1,flat=True,clutter=.3,roof='#8f8f8d'),
 bl('cafe',[[930,1470],[990,1530],[1062,1506]],1462,8,dict(type='glass',color='#d8d4cc',glass='#7a5a58',floor=3.2,bay=2),1,flat=True,clutter=.3,roof='#a5a39e'),
 bl('gate',[[-60,1720],[130,1790],[320,1690]],1724,13,ti('#c9c5bd'),1,flat=True,clutter=.5,roof='#8c8d8c')]
def sg(on,face,r,text,**k): return dict(dict(on=on,face=face,rect=r,text=text,push=.6),**k)
def pl(p,r,text,**k): return dict(dict(plane=p,rect=r,text=text),**k)
s=[pl([[676,652],[848,654]],[680,384,844,502],'NORA',style='plain',font='900',bg='#2456a8',ink='#f6d21c',frameTo=520),
 sg('pin',1,[186,404,274,536],'UG',sub='0284',style='badge',bg='#f1f0ec',bg2='#1d3f93'),sg('pin',0,[146,404,174,536],'UG',style='badge',bg='#f1f0ec',bg2='#1d3f93'),sg('pin',0,[150,600,166,744],'くらげ',style='vertical',bg='#f1efe9',ink='#201c26'),sg('pin',0,[158,778,180,878],'道',style='poster',bg='#2f9a5c',ink='#0f2a1c',ink2='#eaf6e8'),
 pl([[292,880],[464,886]],[292,430,462,524],'夏空/サイダー|夏空/ソーダ',style='split',bg='#2a94ac',bg2='#dd3d5c',frameTo=610),
 pl([[484,612],[566,614]],[490,432,564,472],'カラオケまる',style='plain',bg='#f2efe8',ink='#c43a4a'),
 pl([[108,646],[148,648]],[108,430,146,486],'MINI|HALO',style='split',bg='#e9ecee',bg2='#b8242e'),
 sg('a109',0,[126,634,157,700],'矢',style='plain',bg='#f0cc1e',ink='#1a1820'),sg('a109',0,[126,736,160,820],' ',bg='#8d86b8'),
 sg('glassy',1,[308,668,422,780],'星の歌まつり',sub='4.26 港アリーナ',style='poster',bg='#5a7ac0',ink='#241a3a',ink2='#f6e4f0',push=1),sg('glassy',0,[272,778,306,832],'矢',style='plain',bg='#f0cc1e',ink='#1a1820'),
 sg('glassy',1,[416,742,441,850],'もんじ',style='vertical',bg='#f3f2ec',ink='#1c2130',push=1.6),sg('glassy',1,[316,782,414,824],'みどりの市場',style='plain',bg='#d8cdb8',ink='#6a4a3a'),
 sg('redf',0,[441,872,474,1018],'本くず',style='vertical',bg='#d8452c',ink='#fff2e0',push=.5),sg('redf',0,[443,784,466,872],'電脳',style='vertical',bg='#3d5fa8',ink='#ffffff',push=.5),
 pl([[472,1062],[584,1080]],[474,609,580,738],'HOSHIMITSU',sub='サロンハス',style='stack',bg='#1c5fae',bg2='#2a8a42',ink='#ffffff',frameTo=752),
 sg('corner',0,[468,796,584,898],'Rakuda',sub='さくら咲く',style='poster',bg='#e88ab4',ink='#8a2a5c',ink2='#fbe4ee',glow=.25,push=.8),sg('corner',0,[468,794,584,824],'Rakuda',style='plain',bg='#c41f5c',ink='#ffffff',push=1.1),
 sg('corner',0,[514,926,576,1004],'夜の猫',style='poster',bg='#efd01e',ink='#15121c',ink2='#ffffff'),sg('corner',0,[476,924,512,1004],' ',bg='#4a403e'),sg('corner',0,[480,1006,576,1036],'大空堂書店',style='plain',bg='#e8edf2',ink='#2347a0',push=.9),sg('corner',0,[470,1036,582,1050],' ',bg='#2f86d8',push=1.6),
 sg('corner',1,[607,826,621,978],'焼肉横丁',style='vertical',bg='#7a3422',ink='#ffd9a0',push=.8),
 sg('drum',2,[697,474,843,628],'夏まつり',sub='Hoshi Cola',style='screen',bg='#8a7a78',bg2='#c8202c',ink='#fff4ea',push=.8),sg('drumR',0,[912,752,1012,928],'夏のくま',sub='TOWA',style='poster',bg='#efc822',ink='#c43a2a',ink2='#fff2d0',push=.6),
 pl([[846,1198],[888,1204]],[850,486,894,630],'Hoshi',style='plain',font='italic 900',bg='#e9e6e0',ink='#c8202c'),
 sg('drum',2,[716,816,846,934],'LIVE SORA',sub='空の生放送',style='stack',bg='#3f86d8',bg2='#3f6fc8',ink='#ffffff',push=.9,glow=.2),sg('drum',3,[728,1076,800,1092],'HOSHIBUCKS',style='plain',bg='#3a3432',ink='#f2efe8',push=.9),
 sg('left',0,[-60,512,50,748],'夏の夜',style='screen',bg='#141018',bg2='#c8242c',ink='#2a56d0',glow=.5,push=.8,thick=1.2,frameTo=790),sg('left',0,[36,756,72,1070],'春いちばん',style='vertical',bg='#d8343c',ink='#fff4ea',push=1.4),sg('left',0,[-20,776,32,816],'しおり',style='plain',bg='#ece6da',ink='#c4343c'),sg('left',0,[-20,820,32,858],'ナイト',style='plain',bg='#8d1c25',ink='#f6e2c0'),sg('left',0,[-20,872,32,912],'ガス燈',style='plain',bg='#1f1b22',ink='#efc02a'),sg('left',0,[-20,1060,34,1140],'黄金亭',style='plain',bg='#e0941e',ink='#fff6e0'),
 sg('mag',0,[1010,958,1078,1036],'MAGNE',style='plain',bg='#5a5a60',ink='#e0403a'),sg('mag',0,[1000,1066,1080,1190],'未来の歌',style='poster',bg='#58c4c8',ink='#4a3a78',ink2='#fbe6f2',glow=.3),sg('mag',0,[1016,1300,1080,1360],'冬の写真展',style='plain',bg='#1b1a20',ink='#f2efe8')]
G=dict(road='#7d7c7e',far='#c9c4bc',areas=[
 dict(color='#c98f80',**{'raise':.15},points=[[96,1462],[172,1420],[252,1402],[330,1420],[430,1430],[520,1446],[590,1490],[640,1560],[640,1640],[380,1700],[150,1640],[60,1560]]),
 dict(color='#cfc4b8',**{'raise':.15},points=[[150,960],[190,925],[330,970],[470,1050],[590,1085],[640,980],[640,900],[694,900],[690,1110],[600,1130],[560,1150],[480,1160],[430,1136],[330,1080],[230,1016]]),
 dict(color='#cfc4b8',**{'raise':.15},points=[[600,1090],[700,1100],[900,1200],[1010,1130],[1160,1160],[1160,1250],[990,1236],[900,1236],[820,1240],[740,1232],[676,1200],[640,1150]]),
 dict(color='#cbbfb4',**{'raise':.15},points=[[-80,1160],[70,1086],[146,1050],[176,1120],[190,1190],[166,1240],[90,1250],[-80,1254]]),
 dict(color='#cbbfb4',**{'raise':.15},points=[[800,1376],[820,1356],[880,1370],[980,1440],[1160,1580],[1160,1660],[1010,1570],[900,1500],[830,1440]]),
 dict(kind='asphalt',color='#d0705f',points=[[246,1160],[292,1148],[304,1168],[252,1182]]),dict(kind='asphalt',color='#d0705f',points=[[418,1184],[470,1166],[494,1178],[432,1192]]),dict(kind='asphalt',color='#d0705f',points=[[836,1482],[886,1470],[952,1532],[900,1540]]),dict(kind='asphalt',color='#d0705f',points=[[168,1416],[248,1396],[256,1412],[180,1440]]),dict(kind='asphalt',color='#d0705f',points=[[930,1262],[984,1250],[990,1300],[944,1306]]),dict(kind='asphalt',color='#8d857e',points=[[-80,1840],[1160,1620],[1160,2100],[-80,2100]])],
 crossings=[dict(quad=[[248,1182],[456,1146],[472,1174],[264,1208]],bars=19),dict(quad=[[550,1228],[690,1244],[568,1406],[412,1392]],bars=16),dict(quad=[[166,1274],[244,1262],[352,1398],[250,1412]],bars=17),dict(quad=[[688,1396],[792,1370],[834,1438],[648,1476]],bars=15),dict(quad=[[744,1262],[884,1244],[946,1306],[790,1316]],bars=14)],
 lines=[dict(color='yellow',width=.9,**{'raise':.17},points=[[336,1436],[390,1510],[430,1600]]),dict(color='yellow',width=.8,**{'raise':.17},points=[[214,1548],[300,1530],[390,1508],[470,1486]]),dict(color='yellow',width=.8,**{'raise':.17},points=[[806,1376],[812,1400],[860,1450],[940,1510],[1040,1580]]),dict(color='yellow',width=.8,**{'raise':.17},points=[[600,1088],[606,1120],[580,1150]]),
  dict(width=.4,points=[[104,1010],[246,1130]]),dict(width=.3,points=[[160,1010],[330,1130]]),dict(width=.4,points=[[118,1290],[190,1310],[216,1370],[200,1400]]),dict(width=.4,points=[[0,1392],[80,1360]]),dict(width=.4,points=[[740,1480],[880,1590]]),dict(width=.35,points=[[690,1330],[760,1310],[770,1340]])],
 hedges=[],wear=dict(tracks=[[[130,1010],[280,1130],[430,1260],[600,1360],[800,1470],[960,1600]],[[180,1010],[340,1130],[500,1240],[680,1340],[880,1450]],[[980,1250],[800,1300],[600,1330],[400,1340],[200,1330],[0,1300]]],patches=[[[360,1220],[420,1214],[440,1250],[372,1260]]],manholes=[[380,1220],[620,1310],[300,1230],[720,1350]],cracks=30))
wk=lambda p,w,c,**k:dict(dict(path=p,width=w,count=int(c*2)),**k)
walk=[wk([[255,1195],[462,1160]],9,34),wk([[620,1235],[490,1398]],15,110),wk([[205,1268],[300,1405]],12,80),wk([[690,1435],[810,1405]],9,20),wk([[760,1290],[915,1275]],9,44),wk([[300,1260],[480,1400]],24,60),wk([[420,1240],[640,1220]],14,50),
 wk([[230,1430],[420,1440],[580,1490]],16,120,**{'raise':.15}),wk([[260,1560],[420,1560],[560,1560]],15,70,**{'raise':.15}),wk([[480,1130],[580,1130],[660,1150]],9,80,**{'raise':.15}),wk([[640,960],[650,1040],[630,1120]],10,90,**{'raise':.15}),wk([[700,1180],[820,1224],[960,1200]],8,90,**{'raise':.15}),wk([[180,950],[320,1040],[420,1120]],7,46,**{'raise':.15}),wk([[90,1150],[170,1200],[110,1230],[0,1230]],8,44,**{'raise':.15}),wk([[840,1390],[930,1470],[1040,1560]],6,24,**{'raise':.15}),wk([[70,760],[84,860],[96,940]],8,40),wk([[150,1460],[260,1480]],10,16,**{'raise':.15})]
def tree(x,y,rx,ry,base,s): 
  random.seed(s);cr=[[x,y,rx*.8,ry*.7]]+[[x+math.cos(a)*rx*.55,y+math.sin(a)*ry*.5,rx*.5,ry*.46] for a in [i*1.05+s for i in range(6)]]
  return dict(base=[x,base],trunk=[[x,base,rx*.14],[x+2,(base+y)/2,rx*.1],[x,y,rx*.06]],crown=cr,leaf=dict(shape='round',size=3.2,tones=['#14180a','#2c3012','#4a4a1c','#7a742a','#b0a648'],density=1.9),bark=['#33282c','#6a5548'],wind='light',seed=s,light=[.4,-.9])
T=[tree(120,870,44,40,930,2),tree(112,966,46,40,1040,3),tree(94,1128,58,70,1232,4),tree(590,1414,86,68,1500,5),tree(886,1330,64,54,1430,6),tree(40,1506,66,58,1600,7),tree(20,280,30,18,310,9),tree(130,286,24,14,306,10),tree(500,340,16,12,360,11)]
V=[dict(type='bus',at=[210,1040],toward=[250,1066],color='#ece6d4',accent='#8a8a80'),dict(type='bus',at=[292,1068],toward=[320,1088],color='#d8642c',accent='#ece6d4'),dict(type='van',at=[340,1078],toward=[366,1100],color='#dfe3e6'),dict(type='car',at=[333,1126],toward=[352,1142],color='#2a2c34'),dict(type='car',at=[378,1128],toward=[398,1146],color='#2a2c34'),dict(type='car',at=[352,1108],toward=[372,1122],color='#2a2c34'),dict(type='bus',at=[950,1262],toward=[990,1250],color='#e6e2d2',accent='#9a4a3a'),dict(type='van',at=[88,1278],toward=[50,1282],color='#2f62b0'),dict(type='car',at=[6,1290],toward=[-30,1294],color='#22242c'),dict(type='van',at=[748,1524],toward=[790,1560],color='#eab02a'),dict(type='van',at=[70,824],toward=[74,850],color='#e4e4e0'),dict(type='car',at=[60,690],toward=[64,710],color='#dfe5e8'),dict(type='car',at=[56,650],toward=[60,664],color='#8a929a'),dict(type='car',at=[64,740],toward=[68,760],color='#e9e6e0')]
B=[]
def beam(x0,y0,x1,y1,h,w,c,**k):
  a,q=dist(x0,y0,h),dist(x1,y1,h);B.append(dict(dict(type='post',square=1,**{'from':[x0,y0]},to=[x1,y1],depth=a,depth2=q,width=w,color=c),**k))
def deck(q,h,c,style='metal',**k): B.append(dict(dict(type='slab',style=style,color=c,quad=[[x,y,dist(x,y,h)] for x,y in q],cast=False),**k))
for x,y,w,c in [(300,996,30,'#e8c42c'),(334,1012,24,'#2f8a5a'),(392,1034,30,'#d8402c'),(424,1046,30,'#e6e2d8'),(462,1062,34,'#3f7ab8'),(500,1072,30,'#e07a2c'),(256,980,22,'#d8402c')]: deck([[x,y],[x+w,y+w*.3],[x+w-6,y+w*.3+9],[x-6,y+9]],4,c,'plaster')
# the building site in front: wall, decks, orange girders
deck([[560,1640],[700,1606],[740,1700],[620,1740]],9,'#a8a49c','stone');deck([[690,1760],[880,1650],[1010,1700],[830,1860]],10,'#d9dbdc','metal');deck([[900,1700],[1160,1600],[1160,1660],[960,1760]],8.6,'#8a6a58','planks')
deck([[0,1760],[640,1590],[650,1616],[20,1800]],12,'#9a958c','plaster');beam(-20,1772,636,1580,12.6,5,'#8f8c88');beam(-20,1800,640,1606,12.4,5,'#b0a596')
deck([[60,1880],[520,1700],[840,1830],[620,2000],[60,2000]],8,'#9aa4ac','metal')
for i in range(8):
  t=i/7;x0,y0=80+440*t,1880-180*t;beam(x0,y0,x0+330,y0+130,10,15,'#e8801c');beam(x0+22,y0-8,x0+350,y0+122,10.4,9,'#d5dade')
beam(80,1884,520,1692,11,12,'#e8801c');beam(520,1692,850,1822,11,13,'#e8801c');beam(300,1796,640,1928,11,12,'#e8801c');beam(200,1836,540,1968,11,12,'#e8801c')
for i in range(26): t=i/25;x,y=-10+650*t,1770-186*t;beam(x,y,x,y-22,12.6,2.4,'#7a7a80')
for q,c in [([[540,1664],[600,1640],[640,1668],[580,1694]],'#9fb9c4'),([[606,1640],[664,1618],[700,1644],[646,1668]],'#c9a9ae'),([[590,1696],[648,1672],[690,1700],[632,1724]],'#b7cbd2'),([[652,1668],[704,1648],[730,1684],[694,1700]],'#8fa9b6')]: deck(q,11.2,c,'plaster')

# near roof, drawn: ducts, fans on boxes, a hatch and a handrail, all inside the roof outline
for x,y,w in [(30,1560,34),(86,1586,30),(150,1560,40),(214,1590,30),(110,1536,24),(176,1612,26)]:
  deck([[x,y],[x+w,y+w*.36],[x+w*1.5,y+w*.16],[x+w*.5,y-w*.2]],14.6,'#d0d2d0','metal');deck([[x,y],[x+w,y+w*.36],[x+w,y+w*.7],[x,y+w*.34]],14.2,'#6f7376','metal');deck([[x+w,y+w*.36],[x+w*1.5,y+w*.16],[x+w*1.5,y+w*.5],[x+w,y+w*.7]],14.2,'#54585c','metal')
for a in [(0,1602,90,1634,'#8e9294'),(20,1536,240,1530,'#b4b6b4'),(130,1628,250,1570,'#7c8084')]: beam(*a[:4],14,4,a[4])
# the station roofs in front: plant and pipes on the flat roof, tracks, a ribbed roof and stacked containers
for q,h,c in [([[10,1716],[60,1732],[90,1718],[40,1702]],13.6,'#8b8d8c'),([[120,1700],[170,1716],[196,1702],[146,1688]],13.6,'#a3a4a0'),([[176,1740],[214,1752],[236,1740],[198,1728]],13.4,'#77797c')]: deck(q,h,c,'metal')
for a,c in [([60,1752,250,1702],'#8f9290'),([70,1758,262,1707],'#77797c')]: beam(*a,13.8,4,c)

for i in range(5):
  y=1600+i*17;beam(850-i*8,y+26,1160,y-52,9.2,3.2,'#3a2c2c')
for i in range(20): t=i/19;x=850+300*t;beam(x,1626-78*t,x+18,1694-78*t,9,3,'#7c6a5e')
for i in range(15): t=i/14;beam(690+190*t,1760-110*t,832+178*t,1858-156*t,10.4,2.6,'#a9adb0' if i%2 else '#f2f2ee')
for i,(x,y) in enumerate([(980,1790),(1030,1770),(1000,1850),(1050,1830),(930,1820)]):
  c=['#2f6f9e','#3a86b4','#8a5040','#27608c','#b8bcbc'][i];deck([[x,y],[x+60,y-24],[x+96,y+4],[x+36,y+30]],12,c,'metal');deck([[x,y],[x+36,y+30],[x+36,y+48],[x,y+18]],11.5,'#1f4a6c','metal')
# red and white crane jib, close to the lens
A0,A1,B0,B1=[1062,1100],[1110,1140],[800,1960],[868,1960]
L=lambda a,b_,t:[a[0]+(b_[0]-a[0])*t,a[1]+(b_[1]-a[1])*t];N=15
for i in range(N):
  t0,t1=i/N,(i+1)/N;c='#f0603c' if i in(0,1,4,5,8,9,12) else '#fbf8f0'
  p,q,u,v=L(A0,B0,t0),L(A0,B0,t1),L(A1,B1,t0),L(A1,B1,t1);D=lambda t:52-8*t
  for m,n,w in [(p,q,8),(u,v,8),(p,v,4),(u,q,4),(p,u,4)]: B.append(dict(type='post',**{'from':m},to=n,depth=D(t0),depth2=D(t1),width=w,color=c,soft=1,glow=.1))
  z=lambda e:[e[0]+16,e[1]-10];B.append(dict(type='post',**{'from':z(L(p,u,.5))},to=z(L(q,v,.5)),depth=D(t0)-2,depth2=D(t1)-2,width=6,color=c,soft=1,glow=.1))
for x in (0,14): B.append(dict(type='cable',depth=54,width=1.6,color='#3a3438',points=[[1078+x,1090],[960+x,1400],[840+x,1640]],sway=.001))
B.append(dict(type='relief',hard=1,far=1,order=-9,depth=3000,m='plain',v=.6,edge=.6,tones=dict(plain=['#8fa9c0','#a3bacb','#b4c6d2','#c5d2d8','#d5dcdc']),outline=[[-80,188],[60,184],[200,187],[380,183],[540,186],[700,184],[900,187],[1160,184],[1160,262],[-80,262]],facets=[dict(p=[[-80,216],[1160,214],[1160,262],[-80,262]],m='plain',v=.82,soft=8)]))
# thin rooftop cranes far away
for x,y in [(296,126),(338,134),(352,130)]: B.append(dict(type='post',depth=1800,**{'from':[x,y]},to=[x+(12 if x<330 else -10),y+56],width=3,color='#d8806a',soft=1))
sky=[[155,206,144,1500,'windows','#8fa8b4','#5f8098'],[8,40,170,1700,'glass','#8aa2b4','#6a88a0'],[383,424,155,1300,'windows','#c9d0d4','#8aa0b0'],[306,376,182,1300,'windows','#9aa8b2','#6f8698'],[378,410,200,900,'tiles','#b0463e','#8a3a36'],[126,180,212,900,'windows','#a9b4ba','#6f8698'],[228,250,206,1200,'windows','#c4c8c8','#8aa0b0'],[466,516,216,900,'windows','#8f8a8a','#5f6a78'],[520,560,206,1100,'windows','#b8a89c','#7a7a80'],[560,592,216,1000,'windows','#c9b8b0','#8a8a90'],[440,470,184,2200,'glass','#a8b8c8','#8aa2b4'],[544,560,168,2400,'glass','#a8b8c8','#8aa2b4'],[824,836,178,1500,'windows','#a8b4bc','#7f94a4'],[860,900,214,1100,'windows','#d5d2ca','#8f9ea8'],[912,960,220,1000,'windows','#c0c4c4','#8296a4'],[950,1010,222,900,'windows','#dcd8d0','#8f9ea8'],[1016,1044,170,1700,'glass','#9aaab8','#7a94a8'],[950,962,168,2400,'glass','#b0bcc8','#8aa2b4'],[270,300,196,1700,'windows','#b8c0c4','#8aa0b0'],[90,120,186,1700,'windows','#b4bcc0','#8aa0b0'],[610,640,200,900,'windows','#b4bcc0','#8aa0b0']]
S=dict(kind='photo',id='crossing',seed=17,photo=dict(width=W,height=Hh,horizon=HZ,fov=FOV,eye=EYE),
 plan=dict(foreground='building site with orange girders and a crane jib',midground='scramble crossing, corner blocks, glass drum tower',background='low white city to the horizon, dark blue tower',camera='slow crane over the crossing',moving='the crowd, video walls, buses, leaves, thin cloud'),
 sun=dict(az=104,el=54,color='#fff2dc',power=3.1,lit='#fff4e0',shade='#a2a8b6',ground='#8f94a4',gain=1.16),ambient=dict(sky='#c4d2e6',ground='#a09a9c',power=2),shadowArea=dict(x=0,z=-190,size=230),haze=dict(color='#bcd8ec',density=.00012),
 sky=dict(stops=[[0,'#7fb2dc'],[.4,'#a3cae6'],[.75,'#c6deee'],[1,'#dde8ee']],drift=7,lit='#f8fafa',shade='#c2d4e4',clouds=[[120,36,150,10,-.03,.8],[330,66,120,8,.04,.7],[480,40,110,10,-.05,.7],[900,60,130,12,.03,.8],[260,110,170,8,0,.6],[1000,110,90,9,-.04,.6]]),
 skyline=dict(towers=sky),ground=G,buildings=b,signs=s,vehicles=V,trees=T,crowd=dict(seed=5,walk=walk),poles=[dict(at=[232,1190],top=1080,dark=True,arm=[260,1100],signal=True),dict(at=[376,1390],top=1300,dark=True),dict(at=[528,1370],top=1300,dark=True),dict(at=[184,1130],top=1030,dark=True),dict(at=[154,1270],top=1150),dict(at=[960,1540],top=1440,dark=True)],
 builds=B,camera=dict(move='crane',seconds=12,x=[-2.4,2.4],y=[-1.4,2.4],forward=[0,6],tilt=[.4,-.8]),focus=[220],aperture=0,age=.75,
 bloom=dict(strength=.18,radius=.45,threshold=1,glow=.07,glowThreshold=.95),look=dict(greenAir=.1,ink=.8,saturation=1.0,contrast=1.18,warm=.35,shade='#5e5f6a',brush=.5),
 profile=dict(place='dense-city',light='clear-day',why='midday sun over packed mixed blocks, pale spring sky'))
old=json.load(open('scenes/shibuya.json',encoding='utf8'))['skyline']
S['skyline']=dict(old,towers=sky)
json.dump(S,open(sys.argv[1],'w',encoding='utf8'),ensure_ascii=False)
