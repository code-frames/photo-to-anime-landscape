# Small helpers shared by the newer scene makers: ground distance, walls in perspective, wheels, plants.
import math,json,sys
class Kit:
  def __init__(s,W,H,HZ,FOV,EYE): s.W,s.H,s.HZ,s.EYE,s.FOV=W,H,HZ,EYE,FOV;s.F=H/2/math.tan(math.radians(FOV/2));s.P=math.atan((H/2-HZ)/s.F);s.B=[]
  def add(s,type,**k): s.B.append(dict(type=type,**k))
  def dist(s,x,y,h=0):   # distance of a photo point that lies at height h
    b=(s.H/2-y)/s.F;c,q=math.cos(s.P),math.sin(s.P);return (h-s.EYE)/(b*c-q)*(b*q+c)
  def post(s,a,b,d,w,c,**k): s.add('post',depth=d,**{'from':a},to=b,width=w,color=c,**k)
  def cable(s,pts,d,w,c,**k): s.add('cable',depth=d,width=w,color=c,points=pts,**k)
  def ring(s,x,y,rx,ry,d,w,c): s.cable([[x+rx*math.cos(i*math.pi/10),y+ry*math.sin(i*math.pi/10)] for i in range(21)],d,w,c)
  def panel(s,q,bg,d,**k): s.add('panel',quad=q,bg=bg,depth=d,**k)
  def box(s,x0,y0,x1,y1,bg,d,**k): s.panel([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],bg,d,**k)
  fine=0   # set K.fine=1 for small slim leaves, soft light and feathered edges (use it for every new scene)
  def bank(s,d,m,tones,**k): s.add('bank',depth=d,mass=m,tones=tones,**{**(dict(fine=s.fine) if s.fine else {}),**k})
class Plane:
  """A wall that runs to a vanishing point: x0 with distance d0, vanishing at photo column vx."""
  def __init__(s,k,x0,d0,vx,x1,y=None): s.k,s.x0,s.d0,s.vx,s.x1=k,x0,d0,vx,x1;s.y=y or k.HZ
  def d(s,x): return s.d0*(s.vx-s.x0)/(s.vx-x)
  def Y(s,x,x0,y0): return s.k.HZ+(y0-s.k.HZ)*s.d(x0)/s.d(x)
  def quad(s,x0,x1,t,b,ref=None): r=x0 if ref is None else ref;return [[x0,s.Y(x0,r,t)],[x1,s.Y(x1,r,t)],[x1,s.Y(x1,r,b)],[x0,s.Y(x0,r,b)]]
  def wall(s,poly,color,items=(),push=0,**k): s.k.add('wall',foot=[[s.x0,s.y,s.d(s.x0)],[s.x1,s.y,s.d(s.x1)]],poly=poly,color=color,items=list(items),push=push,**k)
  def sign(s,x0,x1,t,b,bg,out=.1,ref=None,**k): s.k.panel(s.quad(x0,x1,t,b,ref),bg,s.d(x0)-out,turn=s.d(x1)-s.d(x0),**k)
class Land(Kit):
  """Metres on land: X right of the line to the vanishing column vp, Y up, D away. rise: how the land climbs."""
  def __init__(s,W,H,HZ,FOV,EYE,vp,profile=((-60,0),(60,0)),rise=None,bend=None):
    Kit.__init__(s,W,H,HZ,FOV,EYE);s.vp,s.profile,s.rise,s.bend=vp,[list(q) for q in profile],rise,bend;r=s.ray(vp,HZ);n=math.hypot(r[0],r[2]);s.fw=(r[0]/n,r[2]/n);s.rt=(-s.fw[1],s.fw[0])
  def ray(s,x,y): a=(x-s.W/2)/s.F;b=(s.H/2-y)/s.F;c,q=math.cos(s.P),math.sin(s.P);return (a,b*c-q,-(b*q+c))
  def z(s,X,D): return -(s.rt[1]*X+s.fw[1]*D)
  def px(s,X,Y,D):
    x=s.rt[0]*X+s.fw[0]*D;z=-s.z(X,D);y=Y-s.EYE;c,q=math.cos(s.P),math.sin(s.P);d=-y*q-z*c;return [round(s.W/2+x/d*s.F,1),round(s.H/2-(y*c-z*q)/d*s.F,1)]
  def loc(s,x,y,D): d=s.ray(x,y);k=D/(d[0]*s.fw[0]+d[2]*s.fw[1]);return [round(k*(d[0]*s.rt[0]+d[2]*s.rt[1]),3),round(s.EYE+k*d[1],3),round(D,3)]
  def step(s,p,v):
    if v<=p[0][0]: return p[0][1]
    for a,b in zip(p,p[1:]):
      if v<=b[0]: return a[1]+(b[1]-a[1])*(v-a[0])/(b[0]-a[0])
    return p[-1][1]
  def off(s,D): return s.step(s.bend,D) if s.bend else 0   # sideways swing of paths and streams
  def land(s,X,D): return s.step(s.profile,X-s.off(D))+(s.step(s.rise,D) if s.rise else 0)
  def tube(s,A,B,w,c,**k):   # round post between two points in metres
    a,b=s.z(A[0],A[2]),s.z(B[0],B[2]);s.post(s.px(*A),s.px(*B),round(a,3),round(w*s.F/a,2),c,depth2=round(b,3),**k)
  def beams(s,l,c,**k): s.add('beams',list=[[round(v,3) for v in q] for q in l],color=c,**k)
  def sheet(s,p,c,**k): s.add('sheet',poly=[[round(v,3) for v in q] for q in p],color=c,**k)
  def plant(s,X,D,w,h,tones,leaf=.1,up=0,**k):   # a clump with its foot on the land. leaf: size in metres
    d=s.z(X,D);f=s.F/d;x,y=s.px(X,s.land(X,D)+up+h/2,D);s.bank(round(d,2),[[x,y,round(w*f/2,1),round(h*f/2,1)]],tones,size=round(max(2.2,leaf*f),2),**k)
  def ground(s,q): return [s.px(X,s.land(X,D),D) for X,D in q]
def wood(K,top,foot,tones,d=(320,260),step=15,hw=(10,16),x=(-40,1120),lit=lambda x,y:0,seed=1,leaf='round',size=(2.3,2.9),dep=None,inside=None,mix=.55,blend=1,**kw):
  """A slope closed with tree crowns, row by row from the ridge down. top(x), foot(x): its edges in pixels. tones: dark, middle, sunny. lit(x,y) -1 to 1 picks between them."""
  import random;r=random.Random(seed);y0=min(top(v) for v in range(x[0],x[1]+1,10));y1=max(foot(v) for v in range(x[0],x[1]+1,10));n=max(1,int((y1-y0)/step))
  for i in range(n+1):
    k=i/n;h=hw[0]+(hw[1]-hw[0])*k;G=[[] for _ in tones];m=int((x[1]-x[0])/(h*1.2))
    for j in range(m+1):
      X=x[0]+(x[1]-x[0])*(j+.5*(i%2))/m+r.uniform(-.35,.35)*h;Y=y0+i*step+r.uniform(-.4,.4)*step
      if Y<top(X)+h*.35 or Y>foot(X) or (inside and not inside(X,Y)): continue
      w=h*r.uniform(.65,1.35);t=(lit(X,Y)+1)/2*(len(tones)-1)+r.uniform(-mix,mix);G[min(len(tones)-1,max(0,round(t)))].append([round(X,1),round(Y,1),round(w,1),round(w*r.uniform(.68,.95),1)])
    for q,(g,t) in enumerate(zip(G,tones)):
      if K.fine and blend: kw={**kw,'also':[tones[(q+1)%len(tones)]]} if len(tones)>1 else kw
      e=(dep(y0+i*step) if dep else d[0]+(d[1]-d[0])*k)-q*.02
      if g: K.bank(round(e,2),g,t,**{**dict(size=round((size[0]+(size[1]-size[0])*k)*(1 if isinstance(leaf,str) else r.uniform(.8,1.3)),2),leaf=leaf if isinstance(leaf,str) else leaf[(i+q)%len(leaf)],sway=.1,seed=i*4+q,clump=.42,pocket=.5,density=1.1),**kw})
def crag(K,x,y,a,b,d,tones,r,box=.5,lit=.8,wet=.1,sun=1,**k):
  """A broken boulder: uneven outline, flat faces, one lit top, a dark damp foot. a, b: half sizes in pixels. box: 0 round, 1 blocky."""
  n=r.choice([8,9,10,11]);P=[];t0=r.uniform(-.2,.2)
  for i in range(n):
    t=t0+(i+r.uniform(-.25,.25))*math.tau/n;c,s=math.cos(t),math.sin(t);e=1/max(abs(c),abs(s));m=(1+(e-1)*box)*r.uniform(.86,1.05);P.append([round(x+c*a*m,1),round(y+s*b*m,1)])
  up=sorted([p for p in P if p[1]<y-b*.12]);X0,X1=up[0][0],up[-1][0];w=X1-X0;mid=[[X1+a*.06,y-b*.18],[X0+w*.68,y-b*r.uniform(.02,.3)],[X0+w*.36,y-b*r.uniform(-.06,.22)],[X0-a*.06,y-b*.12]];q=x+a*r.uniform(-.35,.35)
  F=[dict(p=[[p[0],p[1]-2] for p in up]+mid,v=lit,soft=max(1,b*.05)),dict(p=[[x-a*1.2,y+b*.42],[q,y+b*.6],[x+a*1.2,y+b*.36],[x+a*1.2,y+b*1.3],[x-a*1.2,y+b*1.3]],v=wet,soft=max(1.2,b*.1)),
     dict(p=[[q,y-b*.1],[q+a*.1,y+b*.6],[x-sun*a*1.2,y+b*.6],[x-sun*a*1.2,y-b*.1]],v=.3,soft=max(1,b*.06)),dict(p=[[X0+w*.2,up[0][1]],[X0+w*.5,y-b*.85],[X0+w*.74,y-b*.66],[X0+w*.44,y-b*.4]],v=min(1,lit+.16),soft=max(1.2,b*.09))]
  K.add('relief',depth=round(d,2),m='stone',v=.44,outline=P,size=4,edge=1.8,chip=.55,joint=.7,hard=0,tones=dict(stone=tones),facets=F,**k)
def spray(K,limbs,d,tones,r,size=6,rad=(12,26),gap=11,bark=None,dens=.8,leaf='broad',wind=None,piece=70,dim=None,**k):
  """Leaves carried by drawn limbs, in small uneven tufts with gaps of sky. limbs: [{p, w, from}] ; from: where along the limb the leaves begin, 0 to 1.
  wind: the tree they belong to, dict(cls, base, top, cr, cx). Each stretch of `piece` pixels then becomes its own leaf cluster that swings from its joint on the limb, while the wood flexes with it."""
  w=dict(wind=wind) if wind else {}
  if limbs: K.add('bark',depth=round(d+.6,2),list=[dict(p=q['p'],w=q['w'],**({'root':0} if q.get('sub') else {})) for q in limbs],**w,**(dict(tones=bark) if bark else {}))
  P={}
  for n,q in enumerate(limbs):
    p=q['p'];L=[math.dist(a,b) for a,b in zip(p,p[1:])];T=sum(L);s=T*q.get('from',.3)
    def at(u):
      u=min(u,T-.01);i=0
      while u>L[i]: u-=L[i];i+=1
      f=u/L[i];return p[i][0]+(p[i+1][0]-p[i][0])*f,p[i][1]+(p[i+1][1]-p[i][1])*f
    while s<T*1.02:
      X,Y=at(s);j=int(s//piece)
      for _ in range(q.get('n',2)):
        if r.random()>dens: continue
        a=r.uniform(*rad);key=(n,j,int(r.random()*len(tones)*.999)) if wind else (0,0,int(r.random()*len(tones)*.999))
        P.setdefault(key,(at(j*piece),[]))[1].append([round(X+r.uniform(-1.3,1.3)*a,1),round(Y+r.uniform(-1.1,.8)*a,1),round(a*r.uniform(.8,1.5),1),round(a*r.uniform(.4,.75),1)])
      s+=gap*r.uniform(.6,1.4)
  for (n,j,i),(pv,g) in sorted(P.items(),key=lambda v:(v[0][2],v[0][0],v[0][1])):
    e=dict(wind={**wind,'pivot':[round(pv[0],1),round(pv[1],1)],'reach':piece*1.3}) if wind else {}
    if dim: e['shade']=round(max(0,min(.85,dim(sum(m[1] for m in g)/len(g)))),2)
    if K.fine and len(tones)>1: e['also']=[tones[(i+1)%len(tones)]]
    K.bank(round(d-i*.03-(n*7+j)%10*.002,3),g,tones[i],**{**dict(size=round(size*r.uniform(.85,1.2),2),leaf=leaf,open=1,sway=1,seed=i+n*5+j*3,clump=.4,density=1,pocket=.42),**e,**k})
def grow(r,base,tips,w,sub=3,droop=.18):
  """Limbs for a shrub or a bough: from one foot to each tip, arching, with side shoots. Give the result to spray."""
  L=[]
  for tx,ty in tips:
    bx,by=base;dx,dy=tx-bx,ty-by;l=math.hypot(dx,dy);bend=r.uniform(.8,1.2)
    P=lambda t:[round(bx+dx*(t**1.15),1),round(by+dy*(t+(.32*bend)*t*(1-t))+droop*l*t**4*.5,1)]
    L.append(dict(p=[P(t) for t in(0,.25,.5,.75,1)],w=[w,w*.22],**{'from':.3}))
    for _ in range(sub):
      t=r.uniform(.35,.85);x,y=P(t);a=math.atan2(dy,dx)+r.choice((-1,1))*r.uniform(.45,1.0);m=l*r.uniform(.22,.42);L.append(dict(p=[[x,y],[round(x+math.cos(a)*m*.55,1),round(y+math.sin(a)*m*.55,1)],[round(x+math.cos(a)*m,1),round(y+math.sin(a)*m+m*.14,1)]],w=[w*.45,w*.12],sub=1,**{'from':.15}))
  return L
def tree(K,r,x,base,h,w,d,tones,size=4.4,trunk=9,fork=.36,n=11,lean=0,cls='heavy',bark=None,dens=.85,leaf='broad',**k):
  """A small standing tree: a trunk rooted at (x, base), a fork, limbs into a crown h tall and w wide each way, and leaves that hang on those limbs. One wind for all of it."""
  A=dict(cls=cls,base=[x,base],top=base-h,cr=w,cx=x+lean);fx,fy=x+lean*.4,base-h*fork
  K.add('bark',depth=round(d+.55,2),wind=A,list=[dict(p=[[x,base+3],[x+lean*.1+r.uniform(-2,2),base-h*fork*.5],[fx,fy]],w=[trunk,trunk*.72])],**(dict(tones=bark) if bark else {}))
  tips=[]
  for i in range(n):
    a=-math.pi*(-.06+1.12*(i+r.uniform(.25,.75))/n);u=r.choice((.6,.85,1,1.08));cy=base-h*.6;tips.append((x+lean+math.cos(a)*w*u,cy+math.sin(a)*h*.4*u))
  r.shuffle(tips);spray(K,grow(r,(fx,fy),tips,trunk*.5,sub=3,droop=.08),d,tones,r,size=size,rad=(size*2,size*4.4),gap=size*2.2,bark=bark,dens=dens,leaf=leaf,wind=A,piece=max(34,h*.24),dim=lambda Y:(Y-(base-h*.62))/(h*.62),**k)
def dull(t,s=.7,c=.8,mid=.36,v=1):
  """Quieter leaf colours: s saturation, c contrast around mid, v brightness."""
  if isinstance(t[0],(list,tuple)): return [dull(q,s,c,mid,v) for q in t]
  o=[]
  for h in t:
    p=[int(h[i:i+2],16)/255 for i in(1,3,5)];l=.3*p[0]+.59*p[1]+.11*p[2];m=(mid+(l-mid)*c)*v;o.append('#'+''.join('%02x'%round(255*max(0,min(1,m+(q-l)*s*m/max(l,.02)))) for q in p))
  return o
def cumulus(spine,seed=1,n=5):
  """Billows round a few big ones. spine: x, y, radius."""
  import random;r=random.Random(seed);o=[]
  for i,(x,y,R) in enumerate(spine):
    o.append([x,y,R,10+r.random()*20])
    for j in range(n): a=math.radians(200+140*(j+.5)/n+r.uniform(-14,14));k=R*r.uniform(.42,.66);o.append([round(x+math.cos(a)*R*.86),round(y+math.sin(a)*R*.86),round(k),round(r.uniform(-6,10))])
  return [0,0,0,0,0,1,'sculpt',o]
SKY=dict(stops=[[0,'#3a6d9c'],[.4,'#5a90b8'],[.75,'#95bbd0'],[1,'#c8dce2']],drift=6,lit='#fbf4e6',mid='#c6d1dc',shade='#7690ae')   # the approved station sky
LOOK=dict(ink=.7,inkFade=[16,70],brush=.5,saturation=1.0,warm=.6,line='#241f33')
SUN=dict(ground='#6a6f94',shade='#8a8c9f',lit='#fdf0d8',gain=1.14,power=3.1)
BLOOM=dict(strength=.1,radius=.4,threshold=1.05,glow=.05,glowThreshold=.93)
def win(*r,**k): return dict(dict(k='win',r=list(r)),**k)
def door(*r,**k): return dict(dict(k='door',r=list(r)),**k)
def area(p,c,style='plaster',**k): return dict(k='area',p=p,color=c,style=style,**k)
def line(p,w,c,**k): return dict(k='line',p=p,w=w,c=c,**k)
def stain(x,y,w,h,a=.16,c='#4b4a5c',n=40): return dict(k='stain',at=[x,y],w=w,h=h,a=a,c=c,n=n)
def save(S): json.dump(S,open(sys.argv[1],'w',encoding='utf8'))
