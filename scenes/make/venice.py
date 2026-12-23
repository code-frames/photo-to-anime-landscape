# Small Venice canal, read from photos/venice.jpg at 1080 wide.
import json,sys
B=[];F=1055.;H=3.4;HZ=790
dw=lambda y:H*F/(y-HZ)          # distance of a point on the water
B.append(dict(type='water',wave=.55,amp=.5,reflect=.72,bend=.7,tint='#628f8b',glint=.12,zones=[dict(p=[[528,985],[600,980],[612,1010],[596,1030],[622,1060],[604,1090],[616,1120],[570,1140],[582,1160],[540,1168],[548,1130],[522,1100],[540,1070],[518,1040],[536,1015]],c='#a9c6d2',soft=4,a=.5),dict(p=[[480,1440],[600,1400],[700,1420],[790,1500],[800,1660],[440,1660]],c='#7fa9c0',soft=20,a=.6)],stops=[[790,'#4c7f7c'],[1000,'#12484a'],[1300,'#073234'],[1620,'#05282b']]))
stone='#cfc9c0'
# left, white plaster house
LF=[[60,1500,dw(1500)],[370,1100,dw(1100)]]
B.append(dict(type='wall',foot=LF,style='plaster',color='#e0e3ea',age=1,poly=[[-140,-300],[374,-60],[372,1100],[345,1128],[280,1205],[60,1498],[-140,1760]],items=[
 dict(k='area',p=[[-140,900],[70,930],[70,1500],[-140,1760]],color='#d5d3d6',age=1),
 dict(k='stain',at=[170,500],w=120,h=330,n=46,a=.26,c='#5a5868'),dict(k='stain',at=[300,560],w=60,h=330,n=60,a=.34,c='#4c4a5c'),dict(k='stain',at=[300,20],w=70,h=260,n=60,a=.3,c='#565466'),
 dict(k='stain',at=[330,300],w=36,h=300,n=60,a=.36,c='#4a4858'),dict(k='stain',at=[215,600],w=40,h=300,n=90,a=.2,c='#6a6876'),dict(k='stain',at=[330,620],w=30,h=260,n=90,a=.26,c='#55535f'),dict(k='stain',at=[30,980],w=60,h=460,n=80,a=.16,c='#6a6672'),dict(k='stain',at=[240,1000],w=50,h=160,n=60,a=.2,c='#5a5a5e'),dict(k='shade',p=[[-60,240],[304,470],[304,520],[230,500],[60,420],[-60,380]],a=.34,soft=18),
 dict(k='win',r=[249,62,278,276],arch=1,frame=.16,glass='#24323c',shutters='#2f4d55',closed=1),dict(k='win',r=[343,250,358,500],arch=1,frame=.14,glass='#24323c',shutters='#2f4d55',closed=1),
 dict(k='win',r=[380,430,386,660],arch=1,frame=.1,glass='#24323c'),
 dict(k='door',r=[62,475,148,890],color='#2a4644',frame=.17,style='boards',trim='#b9b2a8'),
 dict(k='win',r=[260,612,284,766],frame=.12,glass='#33485c',shutters='#3d5876',closed=1),dict(k='win',r=[352,650,364,760],frame=.1,glass='#33485c',shutters='#4a6078',closed=1),
 dict(k='line',p=[[-20,392],[330,585]],w=3,c='#6a5a58'),*[dict(k='stain',at=[x,y],w=w,h=h,n=60,a=.36,c='#3c3a46') for x,y,w,h in [(230,770,40,130),(268,770,30,150),(356,762,20,150),(180,560,50,200),(30,560,40,180),(300,800,40,170),(130,930,90,90)]],
 dict(k='area',p=[[60,985],[200,925],[196,1230],[72,1440]],color='#6b4b43',style='boards',shade=.35),
 dict(k='area',p=[[72,1310],[180,1190],[180,1330],[70,1470]],color='#9a5a44',style='brick',rough=.05),
 dict(k='win',r=[74,1020,196,1290],frame=0,glass='#2a2e36',sill=0,grille='#4a3a3c',lampColor='#ffc06a'),
 dict(k='win',r=[205,985,230,1090],frame=.05,glass='#2a2a30',sill=0,grille='#3a3036'),
 dict(k='door',r=[276,948,304,1170],color='#33506a',frame=.09,style='planks',trim='#8c857c'),dict(k='door',r=[334,900,356,1110],color='#2c3c40',frame=.07,style='boards',trim='#8c857c'),
 dict(k='line',p=[[266,915],[356,884]],w=13,c='#b9b3aa'),dict(k='line',p=[[58,968],[208,900]],w=16,c='#c9c3b9'),
 dict(k='vine',p=[[70,1470],[180,1325],[280,1205],[345,1130]],w=7,n=420,leaf=5,c=['#30402c','#5a6a34','#93994a']),
 dict(k='stain',at=[100,1330],w=70,h=150,n=30,a=.3,c='#3d4a34'),dict(k='stain',at=[250,1120],w=60,h=110,n=30,a=.25,c='#3d4a34'),
 dict(k='line',p=[[340,-60],[340,540],[350,880],[352,1110]],w=11,c='#5b5a62'),dict(k='line',p=[[365,-60],[368,880]],w=4,c='#6d6a70')]))
# orange palace behind it, same line
OF=[[372,1097,dw(1097)],[548,858,dw(858)]]
arc=[dict(k='win',r=[a,560,b,690],arch=1,frame=.08,glass='#35424c',trim='#e4ddcf') for a,b in [(448,456),(460,468),(472,479),(483,489)]]
B.append(dict(type='wall',foot=OF,push=-.25,color='#d9917a',age=.75,poly=[[372,-80],[400,-20],[430,130],[452,265],[500,400],[538,505],[538,872],[372,1097]],items=[
 dict(k='win',r=[381,130,396,300],arch=1,frame=.13,glass='#35424c',shutters='#6d3f3a',shutW=.7),dict(k='win',r=[432,320,441,425],arch=1,frame=.1,glass='#35424c',shutters='#6d3f3a',shutW=.7),
 dict(k='win',r=[381,430,388,540],arch=1,frame=.08,glass='#35424c'),
 *[dict(k='win',r=[a,360,b,450],arch=1,frame=.09,glass='#35424c',trim='#e4ddcf') for a,b in [(454,461),(466,473),(478,484)]],
 dict(k='win',r=[499,490,504,560],frame=.07,glass='#35424c',shutters='#6d3f3a'),dict(k='win',r=[516,515,521,580],frame=.06,glass='#35424c',shutters='#6d3f3a'),*arc,
 dict(k='win',r=[384,520,392,660],frame=.08,glass='#35424c',shutters='#7a3a36'),dict(k='win',r=[414,560,422,680],arch=1,frame=.08,glass='#35424c',shutters='#7a3a36'),
 *[dict(k='win',r=[a,c,b,d],frame=.06,glass='#35424c',shutters='#7a3a36') for a,b,c,d in [(500,505,640,710),(514,518,660,720),(526,530,672,726)]],
 *[dict(k='area',p=[[a,c],[b,c-2],[b,d],[a+(b-a)/2,d+10],[a,d]],color='#c8202c',age=.2) for a,b,c,d in [(390,398,665,704),(424,431,690,722),(462,468,705,742),(471,477,712,746),(479,485,718,748),(513,517,738,752)]],
 dict(k='stain',at=[420,480],w=60,h=240,n=30,a=.14,c='#8a4a3c'),dict(k='stain',at=[500,560],w=40,h=200,n=30,a=.14,c='#8a4a3c'),
 dict(k='line',p=[[446,290],[446,880]],w=5,c='#4a4048'),dict(k='win',r=[478,785,490,850],arch=1,frame=.08,glass='#2a3038'),dict(k='win',r=[500,790,506,830],frame=.05,glass='#2a3038'),
 dict(k='area',p=[[372,900],[540,800],[540,880],[372,1100]],color='#b88a76',style='brick',a=.5)]))
# cornice of the palace: stone teeth under a tiled eave
for i in range(34):
  t=i/33; t=t**.8; x0=398+(538-398)*t; y0=(-40+(505+40)*(t**.86))
  d=H*F/max(60,(HZ+(600-x0)/.76*1.0)-HZ)
  B.append(dict(type='post',depth=d,**{'from':[x0-2,y0+6]},to=[x0+9*8/d+2,y0+6+4*8/d],width=70/d,color='#d8cbb8',square=1,thick=.2))
B.append(dict(type='slab',quad=[[384,-120,8.2],[402,-120,8.2],[543,500,36],[532,500,36]],color='#a5614a',rows=3,tile=.5))
# end of the canal
B.append(dict(type='wall',foot=[[540,850,46],[672,850,46]],color='#dc9170',age=.6,poly=[[540,612],[662,604],[664,850],[540,850]],items=[dict(k='area',p=[[540,690],[664,690],[664,850],[540,850]],color='#c97850',style='brick',a=.7)]+
 [dict(k='win',r=[a,y,a+w,y+h],arch=1,frame=.16,glass='#4a3a3c',trim='#f1e4cf',cols=1) for y,h,xs,w in [(628,16,[594,629,641],8),(664,20,[594,612,622,632,643],8),(700,20,[594,612,622,632,643],8),(744,22,[584,594,612,622,632,643],8),(782,18,[584,596,628,641],9)] for a in xs]+[dict(k='line',p=[[548,734],[664,734]],w=2.5,c='#efe0c8'),dict(k='line',p=[[548,691],[664,691]],w=2,c='#efe0c8'),dict(k='line',p=[[540,612],[662,606]],w=7,c='#c9a184')]))
for px in (562,576,588,616): B.append(dict(type='post',depth=47,**{'from':[px,585 if px<600 else 594]},to=[px,612],width=9 if px<600 else 5,color='#c9a08c'))
B.append(dict(type='wall',foot=[[540,860,38],[556,850,44]],color='#a87a5c',poly=[[536,590],[556,640],[582,680],[582,860],[536,870]],items=[dict(k='win',r=[546,680,550,720],frame=.1,glass='#2b3138'),dict(k='win',r=[560,700,564,734],frame=.1,glass='#2b3138'),dict(k='win',r=[546,760,550,800],frame=.1,glass='#2b3138')]))
# grey house on the right, then the orange corner house
B.append(dict(type='wall',foot=[[664,860,40],[682,860,30]],color='#a9a095',poly=[[664,530],[682,434],[682,870],[664,860]],items=[dict(k='win',r=[670,560,674,600],frame=.1,glass='#2b3a3a',shutters='#31564c')]))
B.append(dict(type='wall',foot=[[676,870,28],[716,870,28]],color='#b5ab9c',age=.9,poly=[[677,434],[716,434],[716,880],[677,870]],items=[dict(k='win',r=[699,466,712,496],frame=.12,glass='#33444a',shutters='#2f5a50',closed=1),dict(k='win',r=[699,548,712,590],frame=.12,glass='#33444a',shutters='#2f5a50',closed=1),dict(k='win',r=[698,645,713,690],arch=1,frame=.12,glass='#8a8a4a',closed=0),dict(k='win',r=[698,735,713,786],frame=.12,glass='#33444a',shutters='#2f5a50',closed=1),dict(k='area',p=[[677,815],[716,815],[716,880],[677,870]],color='#a06a50',style='brick'),dict(k='line',p=[[677,437],[716,437]],w=6,c='#c9b8a0')]))
B.append(dict(type='wall',foot=[[712,905,25.5],[753,975,16]],color='#c98d78',age=.8,poly=[[713,440],[753,222],[753,985],[713,905]],items=[
 dict(k='win',r=[717,480,723,530],frame=.1,glass='#33444a',shutters='#24443f'),dict(k='win',r=[729,440,735,510],frame=.1,glass='#33444a',shutters='#24443f'),dict(k='win',r=[744,330,750,410],frame=.1,glass='#33444a',shutters='#24443f'),dict(k='win',r=[717,580,722,640],frame=.1,glass='#33444a',shutters='#3a4a4a'),dict(k='win',r=[729,570,735,640],frame=.1,glass='#33444a',shutters='#3a4a4a'),
 dict(k='area',p=[[713,790],[753,690],[753,985],[713,905]],color='#9a5f48',style='brick',rough=.12),dict(k='line',p=[[738,400],[738,930]],w=4,c='#3f3a42')]))
RC=[[752,980,16],[1080,980,16]]
B.append(dict(type='wall',foot=RC,color='#eba48c',age=.55,poly=[[752,224],[1130,214],[1130,990],[752,980]],items=[
 dict(k='area',p=[[760,780],[1130,780],[1130,990],[760,980]],color='#dcd6cc',style='ashlar'),dict(k='area',p=[[752,784],[762,784],[762,980],[752,980]],color='#a5634a',style='brick'),dict(k='line',p=[[756,780],[1130,780]],w=8,c='#dedad0'),
 dict(k='win',r=[832,284,882,380],frame=.13,glass='#5f707c',curtain=1,shutters='#24463f',shutW=.46,trim='#efe6d6'),dict(k='win',r=[1056,280,1100,376],frame=.13,glass='#5f707c',curtain=1,shutters='#24463f',shutW=.46,trim='#efe6d6'),
 dict(k='win',r=[824,466,886,622],frame=.15,glass='#6b7f8a',curtain=1,trim='#efe6d6',sash='#7a4a3a',sill=0),dict(k='win',r=[1046,462,1100,560],frame=.15,glass='#4a4a40',trim='#efe6d6',sash='#6a4a3a',blind='#7d7a5a',blindTo=.4),
 dict(k='area',p=[[826,466],[884,466],[884,492],[826,492]],color='#3a5a44',style='planks'),
 dict(k='win',r=[822,672,886,774],frame=.1,shutters='#1f3b3a',closed=1,trim='#d8cfc0'),dict(k='win',r=[824,852,888,922],frame=.06,glass='#2f3c3a',grille='#1c2a2c',trim='#bdb7ae'),
 dict(k='line',p=[[762,445],[820,445]],w=5,c='#efe6d6'),dict(k='line',p=[[762,445],[762,458]],w=8,c='#efe6d6'),
 dict(k='line',p=[[802,660],[1000,655],[1130,650]],w=4,c='#6b5a60'),dict(k='line',p=[[796,655],[794,850],[790,980]],w=5,c='#8b8d96'),dict(k='line',p=[[788,770],[786,860],[806,856]],w=3,c='#8b8d96'),
 dict(k='area',p=[[776,698],[790,698],[790,712],[776,712]],color='#d8d4cc'),dict(k='area',p=[[782,738],[792,738],[792,754],[782,754]],color='#b8b6b2'),dict(k='area',p=[[758,626],[786,626],[786,648],[758,648]],color='#e6ddcf'),dict(k='area',p=[[772,640],[788,640],[788,662],[772,662]],color='#c4c8cc'),
 dict(k='stain',at=[900,660],w=120,h=110,n=26,a=.12,c='#8a4a3c'),dict(k='stain',at=[950,880],w=110,h=90,n=26,a=.12,c='#6a6a72'),dict(k='stain',at=[980,250],w=160,h=120,n=22,a=.1,c='#a85a44'),
 dict(k='glow',at=[812,700],w=150,c='#ffb45c',a=.7)]))
# eaves of the corner house
B.append(dict(type='slab',quad=[[740,214,16.6],[1140,204,16.6],[1140,232,15.3],[734,240,15.3]],color='#b3705a',rows=2,tile=.4))
B.append(dict(type='slab',quad=[[712,434,26],[745,222,16.2],[737,226,15.6],[707,436,25.6]],color='#a5634c',rows=2,tile=.5))
for i in range(22): B.append(dict(type='post',depth=15.6,**{'from':[762+i*17.6,234]},to=[762+i*17.6,246],width=8,color='#e6d8c6',square=1,thick=.25))
# chimney, aerials
B.append(dict(type='wall',foot=[[930,215,16.6],[976,215,16.6]],color='#c9805e',poly=[[933,142],[975,142],[975,214],[930,214]],items=[]))
B.append(dict(type='slab',quad=[[922,122,16.4],[982,120,16.4],[978,142,16.4],[928,144,16.4]],color='#8f4a3a',rows=2,tile=.3))
for a,b,w in [([1022,0],[1022,208],2.4),([994,14],[1024,4],2),([999,144],[999,208],1.8),([978,160],[1000,153],1.6)]: B.append(dict(type='post',depth=17,**{'from':a},to=b,width=w,color='#7a7f8c',soft=1))
# flower balcony on the corner house
def rail(x0,x1,y0,y1,d,n,c='#2a2530',w=2.6,dy=0):
  B.append(dict(type='post',depth=d,**{'from':[x0,y0]},to=[x1,y0+dy],width=w*1.5,color=c)); B.append(dict(type='post',depth=d,**{'from':[x0,y1]},to=[x1,y1+dy],width=w*1.3,color=c))
  for i in range(n+1):
    t=i/n; X=x0+(x1-x0)*t; B.append(dict(type='post',depth=d,**{'from':[X,y0+dy*t]},to=[X,y1+dy*t],width=w,color=c))
B.append(dict(type='slab',quad=[[800,622,15.9],[922,622,15.9],[934,628,15.1],[792,630,15.1]],color='#cbbfb0',style='plaster'))
B.append(dict(type='slab',under=1,quad=[[792,630,15.1],[934,628,15.1],[934,638,15.1],[792,640,15.1]],color='#d8cdbd',style='plaster'))
rail(794,932,572,628,15.05,17)
B.append(dict(type='bank',depth=15,size=4.4,leaf='broad',tones=['#22382c','#3f6238','#6f8b48','#a3a95a','#d7cf86'],density=1.2,mass=[[815,572,24,9],[862,570,26,8],[908,570,28,9]],flowers=dict(n=26,size=3,colors=['#c9566a','#e9d9a0','#b56a8a'])))
# near brick house on the right
B.append(dict(type='wall',foot=[[1024,1060,9.8],[1090,1115,7.6]],color='#a9836c',style='brick',age=.7,poly=[[1026,548],[1130,470],[1130,1190],[1024,1062]],items=[dict(k='area',p=[[1024,840],[1130,850],[1130,1190],[1024,1070]],color='#8f5d4a',style='brick'),dict(k='win',r=[1064,606,1110,790],arch=1,frame=.12,glass='#33403c',shutters='#22443c',shutW=.55),dict(k='line',p=[[1028,560],[1028,1056]],w=6,c='#a8623f'),dict(k='line',p=[[1022,838],[1130,850]],w=4,c='#5c4a50'),dict(k='line',p=[[1061,850],[1061,1100]],w=5,c='#9a98a0')]))
B.append(dict(type='slab',quad=[[1016,536,10.1],[1140,450,7.3],[1130,476,7.0],[1018,550,9.6]],color='#8f8a86',rows=2,tile=.3))
# quay on the right
def qy(px,py,l=.62): return (H-l)*F/(py-HZ)
B.append(dict(type='slab',style='stone',color='#b9b1a4',quad=[[762,970,qy(762,970)],[1080,970,qy(1080,970)],[1300,1290,qy(1300,1290)],[884,1086,qy(884,1086)]]))
B.append(dict(type='wall',foot=[[872,1118,dw(1118)],[1085,1262,dw(1262)]],color='#a98a78',style='brick',age=.9,poly=[[872,1080],[1085,1196],[1160,1238],[1160,1320],[1085,1264],[872,1120]],items=[dict(k='line',p=[[872,1088],[1085,1203],[1160,1245]],w=17,c='#d3ccc2'),dict(k='stain',at=[980,1170],w=100,h=60,n=40,a=.3,c='#2f3a30')]))
for i in range(17):
  t=i/16; X=905+(1090-905)*t; Y=978+(1068-978)*t; d=10.4-3.6*t; B.append(dict(type='post',depth=d,**{'from':[X,Y+6]},to=[X,Y+92+36*t],width=2.4+1.4*t,color='#22222c'))
for k in (0,1): B.append(dict(type='post',depth=10.4,depth2=6.8,**{'from':[902,982+k*84]},to=[1092,1070+k*122],width=5,color='#22222c'))
for X,Y0,Y1,d,w in [(901,972,1082,10.4,11),(1005,1022,1160,8.3,15)]: B.append(dict(type='post',depth=d,**{'from':[X,Y0]},to=[X,Y1],width=w,color='#24242e'))
for a,b,d,w in [([932,1000],[905,1160],8.6,15),([1060,1036],[1024,1228],7.0,19)]: B.append(dict(type='post',depth=d,**{'from':a},to=b,width=w,color='#8d7f78',taper=1.1))
# the bridge: dark underside first, then its stone face, deck and iron parapet
arch=[[840,1098],[822,1062],[790,1024],[745,994],[690,976],[640,969],[590,974],[540,990],[490,1018],[448,1052],[412,1092],[388,1128]]
up=lambda p,k,dx=0:[[x+dx,y-k] for x,y in p]
B.append(dict(type='wall',foot=[[372,1100,14.6],[880,1080,14.6]],color='#5a5658',age=.9,poly=[[372,980],[530,935],[720,935],[880,990],[880,1080]]+[[a*.93+44,b*.93+68] for a,b in arch]+[[372,1100]]))
B.append(dict(type='slab',style='stone',color='#c2bab0',quad=[[536,880,15.5],[708,880,15.5],[724,908,12.0],[526,908,12.0]]))
B.append(dict(type='wall',foot=[[356,1130,11.9],[876,1108,11.9]],color='#cbc4b8',style='plaster',age=1,poly=[[356,1002],[388,1004],[528,928],[722,924],[872,996],[874,1108]]+arch+[[352,1136]],items=[
 dict(k='line',p=up(arch,13),w=26,c='#efe9dd'),dict(k='line',p=up(arch,27),w=2.4,c='#77707a',shadow=0),
 dict(k='line',p=[[356,1006],[388,1006],[528,934],[722,930],[874,1002]],w=13,c='#d6cfc4'),
 dict(k='stain',at=[640,945],w=200,h=26,n=60,a=.3,c='#4a4f48'),dict(k='stain',at=[420,1020],w=60,h=80,n=30,a=.28,c='#4a4f48'),dict(k='stain',at=[830,1010],w=50,h=70,n=30,a=.28,c='#4a4f48')]))
V=['#1c3626','#3f6a34','#7d9a45','#b7bf6a','#dcd98c']
B.append(dict(type='bank',depth=11.6,size=5,leaf='broad',tones=V,hang=1,density=1.1,mass=[[562,942,36,10],[600,938,30,7],[700,942,44,14],[742,952,16,18],[812,1004,18,14],[856,1030,24,28],[866,1062,22,20],[480,990,12,5]]))
def pillar(x,y0,y1,w): B.append(dict(type='post',depth=11.75,square=1,thick=.34,**{'from':[x,y0]},to=[x,y1],width=w,color='#d9d2c6')); B.append(dict(type='post',depth=11.7,square=1,thick=.42,**{'from':[x,y0-8]},to=[x,y0+2],width=w*1.18,color='#e4ddd1'))
rail(556,696,846,916,11.7,17); rail(552,660,832,872,14.4,16,w=1.8)
def slope(x0,y0,x1,y1,h,n):
  for k in (0,h): B.append(dict(type='post',depth=11.7,**{'from':[x0,y0+k]},to=[x1,y1+k],width=4,color='#2a2530'))
  for i in range(n+1):
    t=i/n;X=x0+(x1-x0)*t;Y=y0+(y1-y0)*t;B.append(dict(type='post',depth=11.7,**{'from':[X,Y]},to=[X,Y+h],width=2.5,color='#2a2530'))
slope(386,924,528,852,72,17); slope(722,848,872,930,68,17)
pillar(541,842,924,24); pillar(708,850,920,23); pillar(657,838,870,15); pillar(371,928,1002,24); pillar(885,930,1008,24)
# plants, lamp and lantern on the left quay
B.append(dict(type='bank',depth=13.2,size=5,leaf='broad',tones=V,density=1.2,mass=[[402,840,20,68],[404,920,16,40]]))
B.append(dict(type='bank',depth=12.9,size=9,leaf='palm',tones=['#1b3a2c','#3d6a40','#7a9a50','#b7c070','#e2dc9a'],density=.6,mass=[[482,862,34,28]]))
for x,y in [(396,950),(424,945),(468,910),(495,905)]: B.append(dict(type='post',depth=12.6,**{'from':[x,y-14]},to=[x,y+18],width=22,taper=.7,color='#a85a44'))
B.append(dict(type='lantern',depth=12,at=[458,792],r=11,squash=1.4,color='#c9c2a8',core='#ffe6a8',halo='#ffae52',haloA=.0,gain=.7,hang=[446,742],sway=.5,when='x'))
# balconies of the white house: stone balustrade above, iron one below
def onleft(px,py,out=0): return None
def bal(px,yt,yb,w,d):
  T=['#8f8c92','#c3bfbd','#e4dfda'];h=yb-yt
  prof=[(0,.62),(.05,.62),(.06,.36),(.16,.3),(.3,.42),(.46,.66),(.6,.74),(.72,.6),(.82,.36),(.9,.34),(.92,.62),(1,.62)]
  L_=[[px-w*a,yt+h*t] for t,a in prof];R_=[[px+w*a,yt+h*t] for t,a in reversed(prof)]
  B.append(dict(type='relief',hard=1,depth=d,m='plain',v=.62,edge=.3,warp=0,tones=dict(plain=['#4c4a54','#807d84','#aeaaab','#d2cdc9','#efeae4']),outline=L_+R_,facets=[dict(p=[[px-w,yt],[px-w*.12,yt],[px-w*.16,yb],[px-w,yb]],m='plain',v=.86,soft=w*.18),dict(p=[[px+w*.2,yt],[px+w,yt],[px+w,yb],[px+w*.26,yb]],m='plain',v=.3,soft=w*.16)]))
def _old(px,yt,yb,w,d): B.append(dict(type='post',cast=False,depth=d,**{'from':[px,yt]},to=[px,yb],width=w,color='#cfcac6',taper=1.0)); B.append(dict(type='post',cast=False,depth=d-.02,**{'from':[px,yt+(yb-yt)*.5]},to=[px,yt+(yb-yt)*.86],width=w*1.5,color='#d8d3cd',taper=.72))
edge=lambda x,a:(a[1]+(x-a[0])*(a[3]-a[1])/(a[2]-a[0]))
top=(-60,-160,304,352); bot=(-60,120,304,470)
dl=lambda x:3.0+ (x+60)/364*4.5
for i in range(15):
  t=i/14; x=30+(292-30)*(1-(1-t)**1.5); d=dl(x); bal(x,edge(x,top)+16,edge(x,bot)-24,96/d,d)
B.append(dict(type='slab',cast=False,style='plaster',color='#c2bdb9',quad=[[-120,-90,3.2],[330,340,8.0],[304,352,7.4],[-60,-160,2.9]]))
B.append(dict(type='wall',cast=False,foot=[[-60,200,2.95],[304,472,7.4]],color='#cdc8c4',age=1,poly=[[-60,-172],[304,334],[304,356],[-60,-132]]))
B.append(dict(type='wall',cast=False,foot=[[-60,200,2.95],[304,472,7.4]],color='#b7b2b0',age=1,poly=[[-60,96],[304,446],[306,474],[-60,176]],items=[dict(k='stain',at=[120,300],w=160,h=60,n=50,a=.3,c='#3d3c4a')]))
B.append(dict(type='slab',under=1,style='plaster',color='#5a5660',cast=False,quad=[[-60,176,2.95],[306,474,7.4],[262,470,7.9],[-60,280,3.6]]))
for x,y,z,s in [(96,356,4.6,1.0),(198,444,6.0,.72),(262,494,7.2,.56)]:
  B.append(dict(type='relief',hard=1,depth=z,m='plain',v=.42,edge=.8,warp=2,outline=[[x-54*s,y-36*s],[x+54*s,y-34*s],[x+56*s,y-6*s],[x+34*s,y+0*s],[x+6*s,y+16*s],[x-14*s,y+44*s],[x-44*s,y+54*s],[x-54*s,y+30*s]],tones=dict(plain=['#1c1a20','#35323a','#575258','#807a7a','#b0a9a3']),facets=[dict(p=[[x-50*s,y-34*s],[x+54*s,y-34*s],[x+50*s,y-16*s],[x-10*s,y-10*s],[x-50*s,y+20*s]],m='plain',v=.16,soft=5*s),dict(p=[[x+20*s,y-26*s],[x+56*s,y-30*s],[x+56*s,y-6*s],[x+36*s,y-2*s]],m='plain',v=.72,soft=2)]))
IF=[[48,890,5.4],[214,880,7.6]]
B.append(dict(type='slab',cast=False,style='plaster',color='#cfc9c2',quad=[[60,886,5.0],[212,878,7.0],[210,900,5.66],[50,915,3.98]]))
B.append(dict(type='wall',cast=False,foot=[[50,915,3.98],[210,900,5.66]],color='#cbc5be',age=1,poly=[[50,892],[210,880],[206,906],[54,922]]))
for i in range(15):
  t=i/14; x=52+(212-52)*t; d=3.98+1.68*t; B.append(dict(type='post',depth=d,**{'from':[x,714+t*26]},to=[x,892-t*12],cast=False,width=4.6-1.4*t,color='#5a4c50'))
for y0,y1,w in ((716,740,7),(890,880,5)): B.append(dict(type='post',depth=3.98,depth2=5.66,**{'from':[48,y0]},to=[214,y1],cast=False,width=w,color='#4a3e44'))
B.append(dict(type='disc',at=[44,960],r=15,depth=5.0,color='#6a6670',thick=.05))
# boats
TARP=dict(plain=['#575259','#918a87','#b9b0a5','#d5ccbf','#efe9de'])
def smooth(q,n=6):
  o=[]
  for i in range(len(q)):
    p0,p1,p2,p3=q[i-1],q[i],q[(i+1)%len(q)],q[(i+2)%len(q)]
    for j in range(n):
      t=j/n;o.append([(2*t**3-3*t*t+1)*p1[k]+(t**3-2*t*t+t)*.45*(p2[k]-p0[k])+(3*t*t-2*t**3)*p2[k]+(t**3-t*t)*.45*(p3[k]-p1[k]) for k in (0,1)])
  return o
def boat(d,out,fac,**k):
  out=smooth(out); fac=[dict(f,p=smooth(f['p'])) if f.get('hard') else f for f in fac]; B.append(dict(type='relief',hard=1,depth=d,m='plain',tones=TARP,edge=.5,v=.7,outline=out,facets=[dict(dict(m='plain',warp=1.5,soft=2),**f) for f in fac],**k))
boat(7.6,[[692,1160],[720,1146],[790,1140],[865,1140],[930,1170],[1000,1210],[1050,1262],[1074,1322],[1074,1380],[1056,1404],[1010,1408],[930,1388],[850,1340],[780,1288],[730,1236],[700,1194]],[
 dict(p=[[690,1150],[716,1160],[770,1222],[850,1290],[940,1330],[1078,1346],[1080,1412],[930,1396],[780,1296],[690,1200]],v=.96,hard=1,warp=0,soft=1),   # white hull
 dict(p=[[694,1172],[760,1250],[850,1318],[940,1358],[1076,1374],[1076,1381],[940,1366],[850,1327],[760,1260],[694,1182]],m='hull',v=.3,hard=1,warp=0,soft=.8),
 dict(p=[[700,1194],[770,1272],[850,1335],[930,1376],[1030,1398],[1010,1414],[920,1394],[780,1294],[700,1204]],m='hull',v=.12,hard=1,warp=0,soft=.8),
 dict(p=[[712,1154],[790,1142],[866,1142],[935,1174],[1002,1212],[1050,1264],[1072,1330],[960,1322],[860,1280],[775,1212]],v=.68),
 dict(p=[[712,1156],[776,1210],[862,1274],[960,1314],[1070,1326],[1072,1342],[940,1334],[850,1292],[764,1222]],v=.34,soft=5),
 dict(p=[[790,1146],[866,1144],[930,1176],[990,1212],[1030,1258],[980,1240],[900,1196],[840,1168]],v=.86,soft=9),
 dict(p=[[742,1152],[756,1150],[800,1206],[842,1258],[828,1250],[780,1206]],v=.6,soft=5),dict(p=[[800,1144],[812,1146],[880,1216],[930,1290],[916,1288],[862,1220]],v=.6,soft=5),dict(p=[[884,1158],[896,1164],[964,1240],[1000,1318],[986,1316],[948,1246]],v=.58,soft=5),
 dict(p=[[836,1170],[900,1200],[950,1250],[930,1254],[880,1212]],v=.6,soft=4),dict(p=[[1002,1230],[1040,1280],[1056,1322],[1036,1322],[1016,1276]],v=.5,soft=3)])
B.append(dict(type='relief',hard=1,depth=8.2,m='plain',v=.62,edge=.6,tones=dict(plain=['#5a1f22','#92362c','#c8553a','#e27a52','#f3a274']),outline=[[740,1112],[758,1100],[784,1104],[802,1126],[804,1144],[744,1146]],facets=[dict(p=[[740,1126],[780,1120],[804,1140],[800,1148],[740,1148]],m='plain',v=.3,soft=3),dict(p=[[752,1108],[764,1102],[790,1130],[776,1130]],m='plain',v=.86,soft=2)]))
for x,y0,y1 in [(684,1158,1206),(775,1274,1324)]: B.append(dict(type='post',depth=7.3,**{'from':[x+3,y0]},to=[x-2,y1],width=15,color='#e8e8ea',cap=1))
for a,b in [([826,1122],[866,1114]),([830,1138],[828,1122]),([866,1138],[858,1114])]: B.append(dict(type='post',depth=8.1,**{'from':a},to=b,width=3.4,color='#e0e2e6'))
boat(4.7,[[902,1650],[908,1560],[924,1526],[944,1516],[1000,1534],[1130,1556],[1160,1720],[900,1720]],[dict(p=[[946,1518],[1130,1556],[1160,1720],[976,1720],[958,1610]],v=.5),dict(p=[[964,1526],[1130,1562],[1140,1604],[1020,1578]],v=.7),dict(p=[[926,1526],[946,1518],[962,1610],[980,1720],[958,1720],[942,1610]],m='hull',v=.5),dict(p=[[902,1560],[926,1528],[942,1612],[956,1720],[900,1720]],v=.95),dict(p=[[1030,1580],[1048,1584],[1070,1660],[1054,1660]],v=.3,soft=2)])
for x,y0,y1,w in [(880,1540,1600,22)]: B.append(dict(type='post',depth=4.5,**{'from':[x+26,y0]},to=[x-10,y1],width=w,color='#e6e6ea',cap=1))
boat(4.9,[[976,1450],[1000,1440],[1024,1448],[1036,1424],[1130,1430],[1130,1548],[1070,1550],[1010,1510]],[dict(p=[[1024,1446],[1036,1424],[1130,1430],[1130,1548],[1076,1530]],v=.62),dict(p=[[1036,1428],[1130,1434],[1130,1470],[1050,1470]],v=.9),dict(p=[[974,1448],[1006,1442],[1072,1550],[1008,1514]],m='hull',v=.4),dict(p=[[1000,1440],[1024,1448],[1078,1536],[1066,1540]],v=.94)])
S=dict(kind='photo',id='venice',seed=9,profile=dict(place='landmark',light='clear-day',why='a quiet canal between old painted houses, soft bright morning'),
 photo=dict(width=1080,height=1620,horizon=790,fov=75,eye=3.4,near=.8),
 plan=dict(foreground='stone balcony, covered boats, mooring posts',midground='arched bridge with iron rails and pots',background='orange houses, chimneys, pale sky',camera='slow glide toward the bridge',moving='reflections, water, leaves, clouds'),
 sun=dict(az=168,el=46,lit='#f3f2f2',shade='#8b8da2',ground='#7d7f94',gain=.97),shadowArea=dict(x=2,z=-14,size=22,close=True),ground=dict(none=1),
 haze=dict(color='#dfe8ee',density=.0035),
 sky=dict(stops=[[0,'#bcd6e8'],[.5,'#d9e7ef'],[1,'#f3f6f6']],lit='#ffffff',shade='#c9d8e6',drift=4,clouds=[[560,120,300,120,.1,.95,'soft'],[700,330,240,80,-.05,.9,'soft'],[600,480,200,60,0,.8,'soft'],[860,60,200,50,0,.8,'soft']]),
 builds=[b for b in B if b.get('when')!='x'],camera=dict(x=[-.05,.12],y=[0,.06],forward=[0,.75],pan=[-.3,.35],seconds=12),focus=[13],aperture=.9,wind=.6,soft=[60,500],
 look=dict(ink=.62,inkFade=[16,60],brush=.4,saturation=.98,contrast=1.15,warm=.25,line='#2a2036'))
json.dump(S,open(sys.argv[1],'w',encoding='utf8'))
