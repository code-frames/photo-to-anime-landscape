# Fantasy old town seen through a gate arch, shapes read from photos/isekai_town.jpg at 1080 wide. Turned from grey autumn to a bright morning on purpose.
import random
from kit import *
random.seed(9)
K=Kit(1080,1350,800,55,1.6);add=K.add;F=K.F
def side(X,a,b): p=Plane(K,a,X*F/(a-442),442,b);return p      # wall that runs with the street, X metres to the right
T='#5a3a2c';CR='#f1e3c4';OC='#e3b264';RD='#c9563a';SL='#4d5a74';ST='#b7a68c';GN='#2f6a58'
def tm(p,w=8,c=T): return line(p,w,c)
def gw(x0,y0,x1,y1,shut=GN,lamp=0,**k): return win(x0,y0,x1,y1,frame=.08,trim='#efe6d2',glass='#5f7f98',sash='#f3ead8',cols=2,rows=3,shutters=shut,shutW=.5,lamp=lamp,box=['#d8404a','#f0a0a8','#3f7a3a','#5a9a44','#f6e6c0'],**k)
# ---- far hill, far roofs, church
K.bank(300,[[440,752,60,26],[500,744,60,30],[380,750,50,30]],['#4a7a78','#6a9a80','#8db98a','#b3d29a','#d8e6b4'],size=2.6,leaf='round')
def cot(x0,x1,ry,ey,by,d,col,roof): 
  add('wall',foot=[[x0,by,d],[x1,by,d]],color=col,poly=[[x0,ey],[x1,ey],[x1,by],[x0,by]],items=[win(x,ey+8,x+7,ey+20,frame=.1,glass='#5f7f98',lamp=0) for x in range(int(x0)+5,int(x1)-8,14)],age=.4)
  add('slab',color=roof,rows=8,tile=.5,quad=[[x0+4,ry,d+3],[x1-4,ry,d+3],[x1+3,ey+2,d-.6],[x0-3,ey+2,d-.6]])
cot(436,470,712,742,800,62,'#f0dcc0','#d2643f');cot(410,440,722,750,800,70,'#e9e0d0','#8a5a4c')
CD=46
add('wall',foot=[[484,560,CD],[604,560,CD]],color='#ecd9b8',style='ashlar',poly=[[484,474],[604,474],[604,640],[484,640]],items=[win(505,488,524,530,arch=1,frame=.22,trim='#c46a4a',glass='#4a4252',lamp=0),win(572,488,588,530,arch=1,frame=.22,trim='#c46a4a',glass='#4a4252',lamp=0),line([[552,474],[552,640]],7,'#c46a4a'),line([[487,474],[487,640]],7,'#c46a4a')],age=.5)
add('panel',depth=CD-.5,quad=[[478,462],[607,462],[607,476],[478,476]],bg='#b5694c',thick=.8,shapes=[dict(rect=[i/22,.2,i/22+.022,.8],color='#5a3430') for i in range(22)])
SLT=dict(plain=['#2c3a58','#40547a','#5c7298','#86a0c0','#bdd2e4'])
def roofp(o,f,d): add('relief',hard=1,depth=d,m='plain',v=.45,edge=.4,warp=0,tones=SLT,outline=o,facets=[dict(p=p,m='plain',v=v,hard=1,soft=1,warp=0) for p,v in f])
roofp([[495,464],[495,436],[590,436],[590,464]],[([[495,430],[550,430],[550,466],[495,466]],.78),([[550,430],[595,430],[595,466],[550,466]],.3)],CD-.7)
roofp([[492,437],[515,418],[528,340],[540,240],[543,240],[556,340],[568,416],[594,437]],[([[490,440],[515,418],[541,236],[545,440]],.86),([[545,440],[542,236],[570,416],[598,440]],.28),([[490,440],[512,420],[570,418],[598,440],[545,432]],.6)],CD-.8)
for x,r in [(523,9),(569,8)]: add('disc',at=[x,438],r=r+2,depth=CD-1.0,color='#f4e2a8',thick=.05);add('disc',at=[x,438],r=r,depth=CD-1.06,color='#2f3e5c',thick=.05);K.post([x,438],[x+3,431],CD-1.2,1.8,'#f8dc80');K.post([x,438],[x-1,444],CD-1.2,1.8,'#f8dc80')
K.post([541,182],[541,242],CD-.8,2.6,'#8a6a3a');add('disc',at=[541,226],r=4.5,depth=CD-.9,color='#e8b84a');K.post([533,196],[549,196],CD-.8,2,'#e8b84a');add('disc',at=[541,206],r=4,depth=CD-.9,color='#e8b84a')
# ---- left row, far to near
def row(x0,x1,d0,d1,poly,col,its,**k): add('wall',foot=[[x0,830,d0],[x1,830,d1]],color=col,poly=poly,items=its,**k)
row(402,440,30,46,[[402,560],[430,580],[438,660],[438,800],[402,806]],'#8a96a8',[win(410,650,417,676,frame=.08,glass='#4a6278'),win(424,680,430,702,frame=.08,glass='#4a6278'),win(410,720,417,748,frame=.08,glass='#4a6278')],style='planks')
add('slab',color='#c65a3c',rows=8,tile=.4,quad=[[368,578,29],[430,576,42],[440,650,40],[404,652,27]])
row(354,416,23,34,[[354,620],[384,650],[416,690],[416,802],[354,818]],'#f0c46c',[*[win(a,b,a+w,b+h,frame=.1,trim='#fff2d6',glass='#5f7f98',shutters=s,lamp=0) for a,b,w,h,s in [(362,668,7,34,None),(386,682,6,30,'#a8543c'),(402,698,5,26,None),(362,742,7,34,None),(386,744,6,32,'#a8543c'),(402,748,5,28,None)]],tm([[354,722],[416,730]],3,'#c9964a')],age=.5)
add('slab',color='#cf6040',rows=9,tile=.35,quad=[[352,578,24],[388,604,31],[420,692,32],[352,630,21.5]])
row(300,356,15.5,22,[[300,520],[356,566],[356,822],[300,835]],'#f4ebdc',[*[win(a,b,a+w,b+h,frame=.09,trim='#c9583e',glass='#5f7f98',shutters='#c9583e',shutW=.3,lamp=0,box=['#d8404a','#3f7a3a','#5a9a44']) for a,b,w,h in [(306,606,8,48),(322,620,7,44),(337,632,7,40),(306,712,8,54),(322,714,7,52),(337,716,7,48)]],area([[300,786],[356,778],[356,824],[300,836]],'#b08468','stone',band=.3)],wash=1,age=.6)
add('slab',color=SL,rows=8,tile=.35,quad=[[300,470,16.5],[336,500,22.5],[362,570,21],[300,522,14.8]])
L=side(-2.06,133,310)
L.wall([[90,-40],[302,205],[302,936],[212,996],[90,1130]],OC,[
 area([[90,330],[150,368],[215,560],[215,1000],[90,1130]],ST,'stone',age=.9,band=.3,moss=.25),area([[215,500],[302,560],[302,936],[215,1000]],ST,'stone',age=.8,band=.3),
 area([[222,220],[302,250],[302,560],[222,520]],'#f0d79a'),*[tm(p,w) for p,w in [([[222,200],[222,520]],9),([[240,240],[240,540]],6),([[262,250],[262,545]],6),([[300,250],[300,560]],8),([[222,330],[302,352]],7),([[222,430],[302,446]],7),([[240,345],[262,440]],5),([[284,350],[300,440]],5),([[222,525],[302,556]],8)]],
 win(233,222,248,292,frame=.06,trim='#efe6d2',glass='#7fb0cc',shutters=GN,lamp=0),win(279,276,288,420,frame=.06,trim='#efe6d2',glass='#7fb0cc',shutters=GN,lamp=0,closed=0),win(246,356,259,424,frame=.06,trim='#efe6d2',glass='#7fb0cc',lamp=0,box=['#d8404a','#3f7a3a','#5a9a44']),
 door(136,730,154,1060,color='#7a4a34',frame=.04,trim='#8a5a44'),dict(k='vine',p=[[215,560],[205,700],[220,860],[212,980]],w=16,n=460,leaf=5,c=['#2a5a34','#4f8a3c','#93b64c']),stain(180,800,40,160,.14)],wash=1.1,age=.8)
add('slab',under=1,style='planks',color='#6a4a3a',quad=[[300,160,14.4],[322,402,19.2],[302,404,18.9],[250,200,12.2]])
add('slab',color=SL,rows=6,tile=.3,quad=[[170,140,9.6],[296,424,18],[290,520,15.6],[182,440,9.0]]) if 0 else None
add('slab',color='#4a5672',rows=7,tile=.25,quad=[[184,432,9.7],[256,470,12.4],[291,514,11.3],[210,556,8.6]]);add('slab',under=1,style='planks',color='#6a4a3a',quad=[[210,558,8.6],[291,516,11.3],[262,560,12.4],[206,600,9.7]])
K.cable([[289,516],[284,546],[240,560],[224,580],[222,700]],9.6,11,'#7d8aa0');K.post([222,690],[217,990],9.4,12,'#5a6478')
# open iron gate leaf
for a,b,w in [([214,680],[290,672],7),([214,946],[288,944],7),([214,680],[214,946],7),([289,672],[288,944],7)]: K.post(a,b,10.2,w,'#3a3444')
for i in range(8): y=700+i*32;K.post([214,y+30],[288,y-40],10.2,4.5,'#3a3444')
# ---- hanging inn sign
SD=14.2
K.cable([[300,640],[322,600],[352,592],[372,600]],SD,3.4,'#3a3040');K.cable([[300,600],[316,580],[330,592],[322,606],[312,598]],SD,3,'#3a3040');K.post([300,590],[378,590],SD,4,'#3a3040')
K.panel([[312,560],[376,574],[376,596],[312,584]],'#2f5a4e',SD-.1,thick=.06,edge='#c9983a',shapes=[dict(rect=[.02,.08,.98,.92],color='#e8b84a'),dict(rect=[.04,.16,.96,.84],color='#2f5a4e'),dict(text='SILVER SWAN',size=.52,at=[.5,.53],color='#ffe6a0',serif=1,wide=.86)])
add('relief',hard=1,depth=SD-.15,m='plain',v=.7,edge=.3,warp=0,tones=dict(plain=['#3a5a5a','#5a8480','#8ab4a8','#c4dccc','#f4faf0']),outline=[[330,560],[326,550],[334,544],[346,546],[350,536],[344,526],[348,518],[357,520],[360,528],[355,530],[357,544],[364,556],[358,566],[340,566]],facets=[dict(p=[[328,558],[362,556],[358,568],[334,568]],m='plain',v=.3,soft=2)])
add('disc',at=[349,607],r=10,depth=SD-.1,color='#e8b84a',thick=.05);add('disc',at=[349,607],r=6.5,depth=SD-.15,color='#fff0b8',thick=.05)
# ---- timber house in the middle, gable to us
MD=23
add('wall',foot=[[500,850,MD],[636,850,MD]],color=CR,poly=[[503,840],[503,628],[560,548],[655,428],[668,440],[668,840]],items=[*[tm(p,w) for p,w in [([[503,628],[503,840]],9),([[503,634],[640,628]],7),([[503,684],[640,684]],7),([[503,742],[640,742]],10),([[560,580],[640,580]],6),([[596,520],[640,518]],6),([[575,570],[575,742]],7),([[596,515],[596,630]],7),([[628,460],[628,840]],9),([[540,600],[556,632]],5),([[508,640],[524,684]],5),([[526,640],[548,740]],5),([[600,690],[626,740]],5),([[610,530],[626,580]],5),([[540,800],[556,836]],5),([[600,800],[590,836]],5),([[503,800],[640,800]],6)]],
 gw(583,640,619,690),gw(551,752,584,796),stain(530,760,30,50,.14,'#8a6a50'),stain(610,560,30,50,.12,'#8a6a50')],wash=1.3,age=.6)
add('wall',foot=[[469,840,29],[503,846,MD]],color=CR,poly=[[469,642],[503,626],[503,840],[469,836]],items=[tm([[469,712],[503,712]],8),tm([[482,640],[482,836]],5),win(488,650,496,690,frame=.06,glass='#5f7f98',lamp=0),win(488,740,496,786,frame=.06,glass='#5f7f98',lamp=0)],wash=1.2,age=.6)
add('slab',color='#d9623f',rows=16,tile=.32,quad=[[494,506,27.5],[600,505,22.7],[503,632,22.3],[463,644,28]])
add('slab',color='#6a4438',style='planks',quad=[[655,420,22.2],[668,436,22.2],[508,634,22.2],[500,626,22.2]])
add('wall',foot=[[486,880,22.5],[585,880,21]],color='#cf8a74',poly=[[486,838],[585,836],[583,882],[486,866]],items=[],age=.8)
K.bank(19,[[508,866,24,10],[490,858,10,8]],['#2a5a34','#437a3a','#6fa046','#a5c65a','#dfe890'],size=3,leaf='round',flowers=dict(n=24,size=2.6,colors=['#f6a0b0','#fff2e0','#f0c04a']))
# ---- ochre timber house on the right: long side, then its gable
R2=side(3.62,790,606)
R2.wall([[606,556],[752,302],[790,300],[790,770],[606,812]],'#efc98c',[*[tm([[x,R2.Y(x,760,330)],[x,R2.Y(x,760,780)]],w) for x,w in [(622,5),(642,5),(664,6),(688,7),(716,8),(738,8),(772,11)]],*[tm([[606,R2.Y(606,760,y)],[790,R2.Y(790,760,y)]],w) for y,w in [(470,7),(600,12),(622,7)]],
 *[tm([[a,R2.Y(a,760,480)],[b,R2.Y(b,760,596)]],6) for a,b in [(626,640),(668,686),(720,736)]],gw(694,460,707,540),gw(746,372,763,468),gw(650,530,660,580),gw(738,652,757,716,lamp=1),win(642,690,651,730,frame=.05,glass='#5f7f98',lamp=0),stain(730,560,30,80,.16,'#8a5a3a'),stain(676,680,20,60,.16,'#8a5a3a')],wash=1.3,age=.8)
add('slab',under=1,style='planks',color='#7a5240',quad=[[752,286,12.6],[602,560,27],[612,572,28.4],[768,330,14.2]])
add('slab',color='#b8583e',rows=6,tile=.3,quad=[[766,262,14.6],[616,536,29],[600,562,27],[748,298,12.4]])
GD=13.3
add('wall',foot=[[780,560,GD],[925,560,GD]],color=OC,poly=[[776,330],[784,272],[820,232],[930,400],[930,560],[776,560]],items=[*[tm(p,w) for p,w in [([[790,280],[790,540]],24),([[786,290],[870,292]],12),([[800,400],[905,402]],13),([[850,290],[890,380]],11),([[856,400],[856,500]],11),([[780,510],[900,512]],16)]],gw(812,318,842,376),stain(830,440,40,60,.18,'#8a5a3a'),stain(880,340,40,60,.16,'#8a5a3a')],wash=1.4,age=.9)
add('slab',style='planks',color='#8a5a44',quad=[[820,222,GD-.2],[832,226,GD-.2],[950,414,GD-.2],[934,412,GD-.2]])
K.cable([[738,300],[740,340],[766,356],[768,420]],12.2,11,'#93a0b4');K.post([768,410],[768,600],12.2,11,'#93a0b4')
# stone terrace with autumn-gold vine
add('wall',foot=[[582,915,18.5],[684,925,16]],color='#a99a84',style='stone',band=.3,moss=.4,poly=[[584,806],[640,798],[690,800],[690,930],[582,922]],items=[dict(k='vine',p=[[600,810],[640,850],[680,812]],w=14,n=200,leaf=4,c=['#3a6a34','#6f9a3c','#d8b840'])],age=.9)
add('wall',foot=[[682,925,16],[768,962,12.4]],color='#b5a488',style='stone',band=.3,moss=.3,poly=[[684,800],[760,770],[768,770],[768,962],[682,925]],items=[stain(720,860,30,60,.16)],age=.9)
K.bank(15.5,[[668,752,34,34],[690,780,28,26],[650,780,26,20],[636,740,12,20]],['#6a5a24','#a88a2c','#dcb638','#f6da5c','#fff2a4'],size=4,leaf='round',flowers=dict(n=14,size=2.6,colors=['#fff6da']))
for a,b in [([606,740],[592,800]),([606,740],[640,712]),([592,800],[580,880]),([640,712],[708,708]),([708,708],[708,800]),([640,712],[640,798]),([606,740],[606,806])]: K.post(a,b,16.5,3.4,'#3a3444')
K.bank(15,[[600,918,20,10],[570,908,16,10],[640,930,22,8],[700,936,24,9]],['#2a5a34','#437a3a','#6fa046','#a5c65a','#dfe890'],size=3.4,leaf='willow',flowers=dict(n=26,size=2.8,colors=['#f6a0b0','#fff2e0','#f0c04a','#b8a0e8']))
# ---- black and cream stable, nearest on the right
R1=side(3.02,960,764);y=lambda x,v:R1.Y(x,960,v)
R1.wall([[764,664],[980,500],[980,1090],[764,966]],'#4a4048',[
 *[area([[a,y(a,t)],[b,y(b,t)],[b,y(b,q)],[a,y(a,q)]],CR,age=.8) for a,b,t,q in [(798,826,696,846),(800,830,866,1000),(880,920,696,846),(882,922,866,1000)]],
 *[area([[a,y(a,690)],[b,y(b,690)],[b,y(b,1020)],[a,y(a,1020)]],'#6a4a3c','boards') for a,b in [(768,794),(836,876),(928,962)]],
 *[win(a,y((a+b)/2,560),b,y((a+b)/2,650),frame=.04,trim='#3a3038',glass='#e0b468',sash='#3a3038',cols=2,rows=2,lamp=1,sill=0) for a,b in [(772,794),(804,826),(838,870),(888,918),(934,960)]],
 *[line([[764,y(764,v)],[980,y(980,v)]],w,'#2e2630') for v,w in [(546,16),(676,18),(856,10),(1020,14)]],area([[764,y(764,1030)],[980,y(980,1030)],[980,1100],[764,968]],'#a8684c','stone')],age=.6,lampPower=.35)
d1=R1.d
add('slab',color='#5a6884',rows=12,tile=.2,quad=[[832,508,11.4],[1000,340,7.9],[975,476,6.6],[710,658,13.6]]);add('slab',under=1,style='planks',color='#5a3f36',quad=[[708,652,13.6],[978,462,6.6],[990,545,7.1],[764,676,12.2]])
K.cable([[712,662],[830,590],[960,496]],8.2,12,'#8a96ac')
add('slab',style='stone',color='#b8896c',quad=[[882,1046,8.9],[975,1080,8.2],[975,1100,7.7],[882,1058,8.3]]);K.panel([[882,1058],[975,1100],[975,1118],[882,1072]],'#96684f',8.2,turn=-.5,mat='stone',tall=.2,thick=.02)
# shop windows: dark warm glass in timber, and flower boxes standing on real ledges under the upper pair
glass=lambda a,b,t,q,out=.02: R1.sign(a,b,t,q,'#4a3026',out=out,ref=960,glow=.4,thick=.05,edge='#3a2620',dirt=.15,shapes=[dict(shop=(b-a)/(y((a+b)/2,q)-y((a+b)/2,t)))])
ledge=lambda a,b,t,q,out,c: R1.sign(a,b,t,q,c,out=out,ref=960,thick=out*.6,edge='#4a3028',mat='planks',tall=.3,age=.8)
def blooms(a,b,s): K.bank(d1(b)-.36,[[a+(b-a)*(i+.5)/s,y(a+(b-a)*(i+.5)/s,828)-2,(b-a)/s*.72,7] for i in range(s)],['#1c3a2a','#35602f','#5f8f3e','#97b858','#d0dc8c'],size=3.4,leaf='round',flowers=dict(n=70,size=3.4,colors=['#d8404a','#f48a9a','#fff2e0']))
glass(797,827,694,847,.16);blooms(799,827,3);glass(879,921,694,847,.16);blooms(881,920,4)
# ---- street lantern
LD=K.dist(668,955)
K.post([671,640],[669,900],LD,10,'#3a3a4c');K.post([669,880],[668,956],LD,22,'#3a3a4c',taper=1.2);[K.post([670,a],[670,a+7],LD-.03,w,'#4a4a60') for a,w in [(652,18),(780,16),(872,28),(946,34)]]
K.panel([[650,590],[692,590],[684,646],[658,646]],'#3a3a4c',LD-.05,thick=.3,edge='#3a3a4c',glow=.35,shapes=[dict(rect=[.1,.06,.47,.94],color='#ffdc8c'),dict(rect=[.53,.06,.9,.94],color='#ffd27a')]);K.panel([[646,588],[696,588],[680,570],[662,570]][::1] and [[660,570],[682,570],[698,590],[644,590]],'#3a3a4c',LD-.1,thick=.3);add('disc',at=[671,565],r=5,depth=LD-.1,color='#e8b84a')
# ---- cobbles
add('flags',**{'from':[-2.3,3.6,2.4]},to=[-2.2,3.3,13],across=30,length=.2,rough=.03,thick=.06,lift=.0,wash=1,gap=.62,bevel=.13,colors=['#9c9498','#958d92','#a49b9b','#918a92'])
add('flags',**{'from':[-2.2,3.3,13]},to=[-2.4,2.4,30],across=22,length=.3,rough=.03,thick=.05,lift=.0,wash=1,gap=.8,bevel=.1,colors=['#a69ea0','#9e969b','#aea5a2'])
add('slab',style='stone',color='#b0a8aa',quad=[[372,806,90],[450,806,90],[474,830,K.dist(474,830)],[300,838,K.dist(300,838)]])
glass(799,831,864,1002)
add('relief',hard=1,depth=9,m='rock',v=.5,edge=1,warp=3,outline=[[226,1004],[230,945],[250,940],[272,1000],[268,1006]],facets=[])
G5=['#1f4a2c','#3a7236','#69a044','#a4c858','#e2ee94']
K.bank(8.6,[[192,1024,20,12],[176,1062,14,10],[240,1000,14,8]],G5,size=4,leaf='willow',flowers=dict(n=30,size=3,colors=['#fff2e0','#f0c04a']));K.bank(10.5,[[872,1036,14,10]],G5,size=4,leaf='willow')
K.bank(12.5,[[318,866,18,10],[362,822,10,6]],G5,size=3,leaf='round',flowers=dict(n=60,size=2.8,colors=['#d8404a','#fff2e0']))
add('slab',style='metal',color='#4a4452',quad=[[x,yy,K.dist(x,yy,.03)] for x,yy in [(828,1088),(878,1088),(896,1106),(846,1106)]])
# strings of small flags across the street
for a,b,d,n in [([302,452],[700,470],15,13),([330,540],[620,560],20,11)]:
  C=['#e8584a','#f6c84a','#4a9ac8','#f6efe0','#5aa86a'];add('flagline',cord=[[a[0],a[1],d],[(a[0]+b[0])/2,(a[1]+b[1])/2+34,d],[b[0],b[1],d]],width=1.6,color='#6a5a58',flags=[[(i+.6)/n,17,21,C[i%5],-90] for i in range(n)],print=0)
# ---- the gate we stand in
inn=[[128,1420],[129,900],[131,420],[150,300],[196,212],[262,150],[344,116],[440,94],[540,86],[640,92],[720,120],[790,172],[850,246],[904,344],[940,452],[958,540],[962,640],[962,1110],[1000,1140],[1140,1230]]
# The gate is a dark frame: indigo-charcoal stone, a real thickness inside the arch, chipped edges. Its opening stays where it was.
DEEP=.36;kf=(3.5+DEEP)/3.5;rg=random.Random(4);front=[]
rim=[(540+(x-540)*kf,800+(y_-800)*kf) for x,y_ in inn[:17]]+[(1004,1143)]
for (ax,ay),(bx,by) in zip(rim,rim[1:]):   # hand-cut edge: every short piece wanders a little
  n=max(1,int(math.hypot(bx-ax,by-ay)/26))
  for i in range(n): front.append([ax+(bx-ax)*i/n+rg.uniform(-3.4,3.4),ay+(by-ay)*i/n+rg.uniform(-3.4,3.4)])
front.append([1004,1143])
GS='#4a4256'
def joint(i):   # the ring of wedge stones round the opening
  (x,y_),(x2,y2)=front[i],front[min(len(front)-1,i+1)];nx,ny=y2-y_,-(x2-x);l=math.hypot(nx,ny) or 1;nx,ny=nx/l,ny/l
  if (x-540)*nx+(y_-800)*ny<0: nx,ny=-nx,-ny
  L_=rg.uniform(78,104);return line([[x,y_],[x+nx*L_*.5+rg.uniform(-3,3),y_+ny*L_*.5+rg.uniform(-3,3)],[x+nx*L_,y_+ny*L_]],4,'#1c182c',shadow=0)
add('wall',foot=[[0,1350,3.5],[1080,1350,3.5]],color=GS,style='stone',band=.2,unit=.34,mortar=.42,cracks=.3,age=.8,poly=[[-140,1482],[-140,-140],[1240,-140],[1240,1230],[1140,1230]]+front[::-1],items=[joint(i) for i in range(2,len(front)-2,4)]+[stain(1040,700,60,320,.24,'#1a1730'),stain(50,560,70,380,.26,'#1a1730'),stain(300,40,120,90,.2,'#1a1730')])
add('soffit',depth=3.5,deep=DEEP,path=front,color='#5e5468',rim='rgba(255,206,140,.34)')
add('wall',foot=[[0,1350,3.44],[1080,1350,3.44]],color='#4e3a42',style='stone',band=.2,mortar=.4,age=1,poly=[[990,1130],[1004,1141],[1240,1240],[1240,1310],[1004,1176],[984,1160]],items=[])
add('beams',color='#5a4a4c',list=[[0,4.6,-9,0,4.6,3.2,14,.2],[-3.6,2,-9,-3.6,2,3.3,.3,7],[3.9,2,-9,3.9,2,3.3,.3,7],[-7,2.3,-8,7,2.3,-8,.3,6]])
add('bank',depth=3.3,size=8,leaf='broad',hang=1,sway=.5,shade=.62,pocket=.6,tones=['#101a20','#1c3230','#305038','#5a7c40','#a4b860'],density=.9,mass=[[200,170,60,26],[140,270,30,60],[300,96,60,20],[126,380,20,60],[250,120,50,26]],flowers=dict(n=2,size=5,colors=['#d8c0e0']))
add('rays',depth=9,a=.1,dapple=1,color='#ffeec0',at=[[250,120,470,1000,90],[350,90,640,1060,110],[180,200,330,1040,60]])
add('motes',n=60,near=3.6,far=14,box=[130,350,960,1250],size=2.8,color='#fff2b8',rise=.016,a=.9)
glass(881,923,864,1002)
for a,b in [(794,831),(875,926)]: ledge(a,b,847,855,.34,'#5e4236');ledge(a+4,b-4,830,847,.3,'#74493a')
for a,b in [(796,834),(878,927)]: ledge(a,b,1002,1009,.14,'#5e4236')
S=dict(kind='photo',id='isekai_town',seed=21,axis=[442,800],rooms=.35,lit=0,profile=dict(place='old-street',light='clear-day',why='timber houses and a church in fresh morning sun, framed by a cool stone gate'),
 photo=dict(width=1080,height=1350,horizon=K.HZ,fov=K.FOV,eye=K.EYE,near=.8),terrain=dict(profile=[[-60,0],[60,0]],colors=['#37313f']),
 plan=dict(foreground='gate arch in shade, ivy',midground='lantern, stable, timber houses',background='church spire, red roofs, tall clouds',camera='slow step out of the gate',moving='flags, floating light, leaves, clouds',changed='grey autumn turned to a sunny spring morning'),
 sun=dict(az=-128,el=47,lit='#fff0cf',shade='#8f9bc8',ground='#7d86b8',gain=1.12),shadowArea=dict(x=0,z=-13,size=20,close=True),ground=dict(none=1),
 haze=dict(color='#cfe6f6',density=.0045),
 sky=dict(stops=[[0,'#2f86dc'],[.4,'#55a6ea'],[.75,'#a0d2f4'],[1,'#e6f3f6']],lit='#fffaf0',mid='#d9e6f4',shade='#93b6dc',drift=5,clouds=[[0,0,0,0,0,1,'sculpt',[[360,430,46],[400,380,50],[440,330,46],[420,420,60],[470,400,50],[380,500,60],[450,480,60],[350,540,50],[430,560,60]]],[0,0,0,0,0,1,'sculpt',[[640,330,40],[690,290,46],[740,250,44],[660,380,50],[720,340,50],[610,400,40]]],[500,170,130,22,-.05,.8,'soft'],[660,150,90,16,0,.7,'soft']]),
 builds=K.B,camera=dict(x=[-.1,.14],y=[0,.04],forward=[0,.75],pan=[-.4,.3],seconds=12),focus=[14],aperture=.5,wind=.8,
 look=dict(ink=.62,lineFar='#6a4650',lineAt=[8,24],inkFade=[18,60],brush=.4,saturation=1.12,contrast=1.08,warm=.6,line='#2a2036',greenAir=.3))
save(S)
