from PIL import Image;import numpy as np
from scipy import ndimage as nd
S='/root/dl/_dgreenheck_ez-tree/package/src/';O='/root/game/assets/'
def sv(a,n,q=82):Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(O+n,quality=q)
for b in ['birch','oak','pine']:
    Image.open(S+f'lib/assets/bark/{b}_color_1k.jpg').convert('RGB').resize((512,512)).save(O+f'casca_{b}.webp',quality=80)
    Image.open(S+f'lib/assets/bark/{b}_normal_1k.jpg').convert('RGB').resize((512,512)).save(O+f'casca_{b}_n.webp',quality=80)
for l in ['ash','aspen','oak','pine']: 
    im=Image.open(S+f'lib/assets/leaves/{l}_color.png').convert('RGBA');im.thumbnail((512,512));im.save(O+f'folha_{l}.webp',quality=85,exact=True);print(l,im.size)
Image.open(S+'app/public/grass.jpg').convert('RGB').resize((1024,1024)).save(O+'erva.webp',quality=80)
Image.open(S+'app/public/dirt_color.jpg').convert('RGB').resize((1024,1024)).save(O+'terra.webp',quality=80)
Image.open(S+'app/public/dirt_normal.jpg').convert('RGB').resize((512,512)).save(O+'terra_n.webp',quality=85)
Image.open('/tmp/wn.jpg').convert('RGB').resize((512,512)).save(O+'agua_n.webp',quality=85)
rng=np.random.default_rng(3);N=1024
def fbm(n,oct,b=2,p=.5,ax=(1,1)):
    # ruido periodico por FFT em bandas
    out=np.zeros((n,n));a=1
    for o in range(oct):
        f=b*2**o;w=rng.normal(size=(n,n));F=np.fft.fft2(w);ky=np.fft.fftfreq(n)*n/ax[1];kx=np.fft.fftfreq(n)*n/ax[0];K=np.hypot(*np.meshgrid(kx,ky));F*=np.exp(-((K-f)/(f*.35))**2);g=np.fft.ifft2(F).real;out+=a*g/g.std();a*=p
    return out/out.std()
def vor(n,k,ax=(1,1)):
    P=rng.random((k,2));Q=np.concatenate([P+[i,j] for i in(-1,0,1) for j in(-1,0,1)])*[n*ax[0],n*ax[1]]
    from scipy.spatial import cKDTree
    y,x=np.mgrid[0:n,0:n];d,i=cKDTree(Q).query(np.c_[x.ravel()*ax[0],y.ravel()*ax[1]],k=2,workers=-1)
    return d.reshape(n,n,2),(i[:,0]%k).reshape(n,n)
def nrm(h,s):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*s;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*s
    v=np.dstack([-gx,gy,np.ones_like(h)]);v/=np.linalg.norm(v,axis=2,keepdims=True);return v*127.5+127.5
def mix(a,b,t):return a+(b-a)*t[...,None]
C=lambda *c:np.array(c,float)
# rocha granitica com musgo/liquenes
h=fbm(N,7,2,.62);d,_=vor(N,40);cr=np.clip((d[...,1]-d[...,0])/9,0,1);cr=nd.gaussian_filter(cr,1.2,mode='wrap')
fr2=np.clip(1.3+fbm(N,3,2)*1.1,0,1);cr=1-(1-cr)*(1-fr2)*.7;hh=h*.8+cr*.6;g,_i=vor(N,30000);sp=rng.random(30000)[_i]
col=mix(C(104,100,95),C(168,162,152),np.clip(.5+h*.22,0,1));col*=(.72+.28*cr)[...,None]
col+=np.where(sp>.86,-38,np.where(sp<.2,22,0))[...,None];col+=((sp-.5)*14)[...,None]
li=np.clip((fbm(N,5,3)-1.0)*1.8,0,1);col=mix(col,C(150,150,96),li*.45)
col*=(1+.10*fbm(N,3,1))[...,None];sv(col,'rocha.webp');sv(nrm(nd.gaussian_filter(hh,1,mode='wrap'),7),'rocha_n.webp')
# areia
h=fbm(N,6,4,.7);w=np.sin((np.mgrid[0:N,0:N][0]/N*2*np.pi*14)+h*1.1)*.5+.5
col=mix(C(196,170,126),C(226,204,162),np.clip(.5+h*.15+w*.12,0,1))+rng.normal(0,7,(N,N,1));sv(col,'areia.webp',75)
# muro de granito (blocos)
def wall(n,rows,nm,base,var,mort):
    lab=np.zeros((n,n),int);e=np.zeros((n,n));y0=0;k=0;hs=rng.uniform(.8,1.2,rows);hs=np.round(np.cumsum(hs)/hs.sum()*n).astype(int)
    Y,X=np.mgrid[0:n,0:n];wob=nd.gaussian_filter(rng.normal(size=(n,n)),9,mode='wrap');wob*=5/np.abs(wob).max();X2=(X+wob);Y2=Y+np.roll(wob,200,0)
    for r in range(rows):
        y1=hs[r];ws=rng.uniform(.6,1.5,rng.integers(4,7));xs=np.round(np.cumsum(ws)/ws.sum()*n).astype(int);x0=0;off=rng.integers(0,n)
        for x1 in xs:
            XX=(X2+off)%n;dx=np.minimum(XX-x0,x1-XX);dy=np.minimum(Y2-y0,y1-Y2);dd=np.minimum(dx,dy);m=dd>0
            rr=np.where((dx<14)&(dy<14),14-np.hypot(14-np.clip(dx,0,14),14-np.clip(dy,0,14)),dd)
            e=np.where(m,rr,e);lab=np.where(m,k,lab);k+=1;x0=x1
        y0=y1
    b=np.clip((e-3)/9,0,1);b=b*b*(3-2*b);f=fbm(n,6,4,.6);tone=rng.normal(0,1,k+1)[lab];warm=rng.random(k+1)[lab]
    c=mix(C(*base),C(*var),np.clip(.5+f*.18+tone*.22,0,1));c=mix(c,C(170,140,100),warm*.25);gr,gi=vor(n,20000);s2=rng.random(20000)[gi];c+=np.where(s2>.85,-30,np.where(s2<.2,14,0))[...,None]
    c=mix(C(*mort)+f[...,None]*8,c,b);li=np.clip((fbm(n,5,3)-.9)*1.6,0,1);c=mix(c,C(120,124,70),li*.45);sv(c,nm+'.webp');sv(nrm(b*3+f*.35,3),nm+'_n.webp')
wall(1024,7,'muro',(118,112,104),(176,168,156),(74,68,60))
# telha de canudo
n=512;Y,X=np.mgrid[0:n,0:n];cols=8;r=6;u=(X/n*cols)%1;v=(Y/n*r)%1;arch=np.abs(np.sin(np.pi*u));idc=(X*cols//n)*31+(Y*r//n)*7
hh=np.sqrt(np.clip(arch,0,1))*1.0+(1-v)*.0+v*.5;t=rng.normal(0,1,2000)[idc];f=fbm(n,5,4)
c=mix(C(134,62,38),C(206,118,76),np.clip(.5+t*.2+f*.13,0,1));c*=(.45+.55*np.clip(arch*1.3,0,1)*np.clip(v*7,.35,1))[...,None];li=np.clip((fbm(n,5,3)-1)*1.4,0,1);c=mix(c,C(120,116,72),li*.5)
sv(c,'telha.webp');sv(nrm(hh*5,3),'telha_n.webp')
# madeira
pl=6;u=(X/n*pl)%1;i=X*pl//n;f=fbm(n,6,3,.6,(8,1));f2=np.stack([np.roll(f[:,(np.arange(n)+q*97)%n],q*83,0) for q in range(pl)]);ff=np.take_along_axis(f2,i[None],0)[0]
e=np.clip(np.minimum(u,1-u)*22,0,1);c=mix(C(92,66,44),C(160,124,86),np.clip(.5+ff*.2+rng.normal(0,.13,pl)[i],0,1))*(.35+.65*e)[...,None]
sv(c,'madeira.webp');sv(nrm(e*2+ff*.25,3),'madeira_n.webp')
# solo queimado / folhas do bosque
f=fbm(N,7,3,.7);_,vi=vor(N,2600);d,_=vor(N,2600);lv=rng.random((2600));e=np.clip((d[...,1]-d[...,0])/6,0,1)
pal=np.array([[96,62,34],[128,86,46],[78,54,34],[142,104,58],[66,60,34],[110,74,40]],float);cc=pal[(rng.integers(0,6,2600))[vi]];c=cc*(.55+.45*e)[...,None]*(1+.13*f)[...,None];sv(c,'folhada.webp',72)
