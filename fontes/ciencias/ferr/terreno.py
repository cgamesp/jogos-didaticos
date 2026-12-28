import numpy as np,json,struct,sys
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
rng=np.random.default_rng(11);L=260;O='/root/game/assets/'
perm=rng.permutation(512);G=rng.normal(size=(512,2));G/=np.linalg.norm(G,axis=1)[:,None]
def pn(x,y):
    xi=np.floor(x).astype(int);yi=np.floor(y).astype(int);xf=x-xi;yf=y-yi;s=lambda t:t*t*t*(t*(t*6-15)+10)
    def g(i,j):
        q=G[perm[(perm[(xi+i)&511]+yi+j)&511]];return q[...,0]*(xf-i)+q[...,1]*(yf-j)
    u,v=s(xf),s(yf);return ((g(0,0)*(1-u)+g(1,0)*u)*(1-v)+(g(0,1)*(1-u)+g(1,1)*u)*v)*1.5
def fbm(x,z,sc,o=4,p=.5):
    r=0;a=1
    for i in range(o): r=r+a*pn(x/sc+i*17.3,z/sc-i*9.1);a*=p;sc/=2
    return r
ss=lambda a,b,t:(lambda q:q*q*(3-2*q))(np.clip((t-a)/(b-a),0,1))
def curve(P,n=14):
    P=np.array(P,float);Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
    for i in range(1,len(Q)-2):
        for t in np.arange(n)/n: a,b,c,d=Q[i-1:i+3];o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    o.append(P[-1]);return np.array(o)
rio=curve([(-8,-140,34),(2,-122,29.5),(12,-104,22),(27,-72,14),(22,-38,9),(39,-2,6),(30,35,4),(47,72,2.7),(36,110,1.5),(45,150,.4),(42,200,0),(42,256,0)])
A={'avo':(-55,75,20,5),'pedreira':(135,-85,24,14),'encosta':(-130,-12,9,11),'moinho':(16,4,10,7.4),'colina':(168,48,13,27),'bosque':(-140,-122,11,17),'charco':(112,122,25,3.2),'estufa':(-130,112,16,5.5),'nascente':(-16,-146,11,35)}
trilhos=[curve(p) for p in [
 [(-55,75),(-30,62),(0,45),(30,35),(60,30),(100,38),(140,40),(168,48)],
 [(0,45),(8,25),(16,4)],[(16,4),(2,-20),(-6,-50),(-20,-85),(-30,-115),(-16,-146)],
 [(-55,75),(-80,50),(-105,20),(-130,-12)],[(-130,-12),(-120,-50),(-125,-90),(-140,-122)],
 [(-55,75),(-90,95),(-130,112)],[(60,30),(85,-10),(105,-50),(135,-85)],
 [(-55,75),(-35,100),(0,112),(36,110),(70,115),(112,122)],[(-35,100),(-40,140),(-35,185)],[(-140,-122),(-90,-110),(-30,-115)]]]
def dseg(x,z,c):
    # distancia a polilinha + valor interpolado
    P=np.concatenate([c[i]+(c[i+1]-c[i])*np.linspace(0,1,12,endpoint=False)[:,None] for i in range(len(c)-1)])
    d,i=cKDTree(P[:,:2]).query(np.c_[x.ravel(),z.ravel()],workers=-1);return d.reshape(x.shape),P[i,2].reshape(x.shape) if P.shape[1]>2 else None
def ground(x,z):
    n=fbm(x,z,70,4);h=4.2+n*2.2+ss(60,-150,z)*9
    dm=np.hypot((x+5)*.8,(z+215));rid=1-np.abs(fbm(x+40,z,60,5,.55));h=h+78*np.exp(-(dm/82)**2)*(.62+.45*rid)
    e=ss(200,262,np.abs(x+fbm(x,z,50,2)*14));h=h+e*(34+18*fbm(x,z,38,4))*ss(215,120,z)
    h=h+ss(-195,-258,z)*(30+16*fbm(x,z,40,4))
    h=h+22*np.exp(-(((x-168)/42)**2+((z-48)/46)**2))
    h=h+13*np.exp(-(((x+165)/45)**2+((z+20)/60)**2))
    h=h+9*np.exp(-(((x-165)/40)**2+((z+100)/45)**2))
    zb=z+fbm(x,z,45,3)*9;b=ss(158,176,zb);h=h*(1-b)+(2.5-np.clip(zb-172,0,60)*.085)*b
    c=ss(188,222,zb);h=h*(1-c)+(-7+fbm(x,z,20,3)*.5)*c
    h=np.where(z<205,h,h)
    for k,(X,Z,r,hh) in A.items():
        t=ss(r,r*2.1,np.hypot(x-X,z-Z)+fbm(x,z,14,2)*2);h=(hh+fbm(x,z,9,2)*.12)*(1-t)+h*t
    # degraus da pedreira
    d=np.hypot(x-152,z+98);m=ss(46,30,d)*ss(118,132,x-z*.0)*ss(6,14,(x-135)*.7-(z+85)*.7);st=np.floor((h)/4.2+.3)*4.2+1.2;h=h*(1-m)+(st+8*m)*m
    for t in trilhos:
        d,_=dseg(x,z,t);w=ss(6,1.2,d)*.0;h=h-w
    d,l=dseg(x,z,rio);f=ss(200,170,z);h=np.where(True,h*(1-f*(1-ss(5,26,d)))+(l+.75)*f*(1-ss(5,26,d)),h);ch=(1-ss(2.2,6,d))*f;h=h*(1-ch)+(l-1.0)*ch
    d=np.hypot((x-122)*.9,z-128)+fbm(x,z,9,2)*1.5;p=1-ss(8,14.5,d);h=h*(1-p)+(1.2)*p
    return h
n=261;gx,gz=np.meshgrid(np.linspace(-L,L,n),np.linspace(-L,L,n));H=ground(gx,gz)
# suaviza ligeiramente os trilhos
dt=np.min([dseg(gx,gz,t)[0] for t in trilhos],0);Hs=nd.gaussian_filter(H,2.2);w=ss(6,1.5,dt)*ss(4,8,dseg(gx,gz,rio)[0]);H=H*(1-w)+Hs*w
def alt(x,z): return nd.map_coordinates(H,[(np.asarray(z)+L)/2,(np.asarray(x)+L)/2],order=1)
m=1024;sx,sz=np.meshgrid((np.arange(m)+.5)/m*2*L-L,(np.arange(m)+.5)/m*2*L-L);h=alt(sx,sz);gy,gxx=np.gradient(h,2*L/m);sl=np.hypot(gy,gxx)
ns=fbm(sx,sz,12,4);dT=np.min([dseg(sx,sz,t)[0] for t in trilhos],0);dR,lr=dseg(sx,sz,rio)
terra=ss(2.3,1.0,dT+ns*.7)
for k in('avo','encosta','moinho','bosque','colina'): X,Z,r,_=A[k];terra=np.maximum(terra,.75*ss(r*.55,r*.15,np.hypot(sx-X,sz-Z)+ns*3))
horta=(np.abs(sx+148)<11)&(np.abs(sz-6)<8);terra=np.maximum(terra,nd.gaussian_filter(horta*1.,2))
rocha=np.maximum(ss(.62,.95,sl+ns*.12),ss(38,58,h+ns*7));X,Z,r,_=A['pedreira'];q=ss(48,34,np.hypot(sx-150,sz+95)+ns*5);rocha=np.maximum(rocha,q*.9);rocha=np.maximum(rocha,ss(5.5,2.5,dR)*ss(3,7,lr)*.75)
areia=np.maximum(ss(3.0,2.3,h+ns*.3)*ss(140,165,sz),ss(4.4,2.4,dR+ns)*ss(6,3,lr)*.8);areia=np.maximum(areia,ss(2.75,2.2,h+ns*.25)*ss(30,20,np.hypot(sx-122,sz-128))*.8)
bosque=ss(78,52,np.hypot(sx+150,sz+130)+ns*10)*(1-rocha);folh=bosque*np.clip(.62+fbm(sx,sz,9,3)*.8,0,1)
queim=ss(50,34,np.hypot((sx+40)*1.0,(sz+100)*1.0)+ns*9)*ss(4,10,dR)
Image.fromarray(np.dstack([np.clip(v,0,1)*255 for v in(terra,rocha,areia)]).astype(np.uint8)).save(O+'mapa_a.webp',quality=92)
cob=np.clip((1-np.maximum.reduce([terra,rocha,areia,folh*.75]))*(1-.0*queim)*np.clip(.75+fbm(sx,sz,16,3)*.9,0,1),0,1)*(h>1.3)*ss(3.4,4.6,dR)
Image.fromarray(np.dstack([np.clip(v,0,1)*255 for v in(folh,queim,cob)]).astype(np.uint8)).save(O+'mapa_b.webp',quality=92)
np.round((H+20)*400).astype(np.uint16).tofile(O+'alturas.bin')
# --- plantação
def at(M,x,z): return M[np.clip(((z+L)/(2*L)*m).astype(int),0,m-1),np.clip(((x+L)/(2*L)*m).astype(int),0,m-1)]
def livre(x,z,raio=3):
    ok=(at(dT,x,z)>raio)&(at(dR,x,z)>6)&(at(sl,x,z)<.8)&(alt(x,z)>2.3)&(np.abs(x)<256)
    for k,(X,Z,r,_) in A.items(): ok&=np.hypot(x-X,z-Z)>r*(1.25 if k!='charco' else 1.05)
    ok&=~((np.abs(x+148)<15)&(np.abs(z-6)<12))&(np.hypot(x-150,z+95)>38);return ok
T=[]
def plantar(kind,cond,N,dist,smin,smax):
    x=rng.uniform(-L,L,N*30);z=rng.uniform(-L,L,N*30);k=livre(x,z)&(rng.random(len(x))<cond(x,z));x,z=x[k],z[k];pts=[]
    grid={}
    for q in T:
        if q[0] not in(6,7): grid.setdefault((int(q[1]//4),int(q[2]//4)),[]).append((q[1],q[2]))
    c=0
    for a,b in zip(x,z):
        i,j=int(a//4),int(b//4);R=int(dist//4)+1
        if any((a-u)**2+(b-v)**2<dist*dist for ii in range(i-R,i+R+1) for jj in range(j-R,j+R+1) for u,v in grid.get((ii,jj),())): continue
        kk=kind[rng.integers(len(kind))];T.append((kk,a,b,rng.uniform(smin,smax),rng.uniform(0,6.28)));grid.setdefault((i,j),[]).append((a,b));c+=1
        if c>=N:break
    print(kind,c)
B=lambda x,z:at(bosque,x,z);Q=lambda x,z:at(queim,x,z);aberto=lambda x,z:np.clip(fbm(x,z,60,2)*1.5,0,1)*.7*(1-Q(x,z))
plantar([0,1,1,2,2,3],lambda x,z:B(x,z),420,5.2,.8,1.25)
plantar([8],lambda x,z:Q(x,z)*.9,110,4.5,.7,1.1)                                  # 8 = arvore queimada
plantar([4,4,5],lambda x,z:np.clip(ss(8,16,alt(x,z))*ss(46,36,alt(x,z))*(1-B(x,z))*(1-Q(x,z)),0,1)*np.clip(.55+fbm(x,z,45,2),0,1),620,5,.75,1.3)
plantar([1,2,1,0],aberto,170,8,.8,1.2)
plantar([3,3,1],lambda x,z:ss(24,8,at(dR,x,z))*.8*(z<150)*(1-Q(x,z)),70,6,.7,1.05)
plantar([4,4],lambda x,z:ss(120,140,z)*ss(182,165,z),110,6,.6,1.0)
plantar([6,7,7],lambda x,z:(.25+.5*aberto(x,z)+.3*B(x,z))*(1-.8*Q(x,z)),700,2.6,.7,1.5)
P=[]                                                                                # pedras
x=rng.uniform(-L,L,30000);z=rng.uniform(-L,L,30000);hh=alt(x,z);c=np.clip(ss(14,45,hh)*.25+at(rocha,x,z)*.35+ss(9,4,at(dR,x,z))*.5+.015,0,1);k=(rng.random(len(x))<c)&(at(dT,x,z)>2.4)&(hh>.6)
for X,Z,r,_ in A.values(): k&=np.hypot(x-X,z-Z)>r*.9
for a,b in zip(x[k][:760],z[k][:760]): P.append((int(rng.integers(3)),a,b,float(np.exp(rng.normal(-1.25,.55))),rng.uniform(0,6.28)))
arr=np.array(T+[(20+p[0],*p[1:]) for p in P],np.float32);arr.tofile(O+'plantas.bin');print(len(T),len(P))
json.dump({'rio':[[round(float(v),2) for v in p] for p in rio],'trilhos':[[[round(float(v),1) for v in p] for p in t[::3]] for t in trilhos],'zonas':A},open(O+'mapa.json','w'))
# mini-mapa ilustrado
lx=(np.clip(1-(gxx*.8+gy*.5)*.7,.5,1.5))[...,None];col=np.array([118,142,78.])*np.ones((m,m,3))
def lay(c,t):
    global col;col=col*(1-t[...,None])+np.array(c,float)*t[...,None]
lay((92,112,60),bosque);lay((150,146,138),rocha);lay((96,82,68),queim*.8);lay((226,206,160),areia);col*=lx
for t in T: 
    if t[0] in(0,1,2,3,4,5):
        i,j=int((t[2]+L)/(2*L)*m),int((t[1]+L)/(2*L)*m);r=5;yy,xx=np.ogrid[-r:r+1,-r:r+1];M=(xx*xx+yy*yy<=r*r)
        if r<i<m-r-1 and r<j<m-r-1: s=col[i-r:i+r+1,j-r:j+r+1];s[M]=s[M]*.35+np.array([52,82,44] if t[0]>3 else [70,104,46])*.65*(1.15-.3*((xx+yy)/r*.5+.5))[M][:,None]
lay((222,200,160),ss(2.0,1.2,dT));ag=np.maximum((h<0)*1.,np.maximum(ss(3.6,2.8,dR)*(sz<200),(np.hypot((sx-122)*.9,sz-128)<11.5)*1.));lay((92,150,172),ag)
Image.fromarray(np.clip(col,0,255).astype(np.uint8)).save(O+'minimapa.webp',quality=85);Image.fromarray(np.clip(col,0,255).astype(np.uint8)).save('/tmp/a.jpg')
print(H.min(),H.max(),{k:float(alt([v[0]],[v[1]])[0]) for k,v in A.items()})
