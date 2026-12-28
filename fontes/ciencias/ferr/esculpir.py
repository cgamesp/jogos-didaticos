import numpy as np,sys,json;sys.path.insert(0,'/root/ferr')
from skimage.measure import marching_cubes
from multiprocessing import Pool
from pack import pack
V=lambda *a:np.array(a,float)
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
smax=lambda a,b,k:-smin(-a,-b,k)
def U(k,*f):
    def g(p):
        r=f[0](p)
        for q in f[1:]: r=smin(r,q(p),k)
        return r
    return g
def sub(a,b,k=.004): return lambda p:smax(a(p),-b(p),k)
def inter(a,b,k=.004): return lambda p:smax(a(p),b(p),k)
def rotm(r):
    x,y,z=np.radians(r);cx,sx,cy,sy,cz,sz=np.cos(x),np.sin(x),np.cos(y),np.sin(y),np.cos(z),np.sin(z)
    return np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])
def ell(c,r,rot=None):
    c=np.array(c,float);r=np.array(r,float);R=rotm(rot) if rot else None
    def f(p):
        q=p-c
        if R is not None:q=q@R
        k0=np.linalg.norm(q/r,axis=-1);k1=np.linalg.norm(q/(r*r),axis=-1);return k0*(k0-1)/np.maximum(k1,1e-9)
    return f
def cap(a,b,ra,rb=None,ac=1.):
    a=np.array(a,float);b=np.array(b,float);rb=ra if rb is None else rb;d=b-a;L=d@d
    def f(p):
        q=p-a;t=np.clip(q@d/L,0,1);w=q-t[...,None]*d
        return np.linalg.norm(w,axis=-1)-(ra+(rb-ra)*t)
    return f
def capz(a,b,ra,rb,sz):   # capsula achatada em z
    f=cap(np.array(a)*[1,1,1/sz],np.array(b)*[1,1,1/sz],ra,rb);return lambda p:f(p*[1,1,1/sz])*min(1,sz)
def tor(c,R,r,rot=None,sq=(1,1,1)):
    c=np.array(c,float);Q=rotm(rot) if rot else np.eye(3);sq=np.array(sq,float)
    def f(p):
        q=((p-c)@Q)/sq;return np.hypot(np.hypot(q[...,0],q[...,2])-R,q[...,1])-r
    return f
def box(c,h,r,rot=None):
    c=np.array(c,float);h=np.array(h,float);Q=rotm(rot) if rot else np.eye(3)
    def f(p):
        q=np.abs((p-c)@Q)-h+r;return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
    return f
plane=lambda n,d:(lambda p:p@np.array(n,float)-d)
def disp(f,g): return lambda p:f(p)+g(p)
sym=lambda f:(lambda p:f(np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1)))
def malha(f,lo,hi,s,cor,suave=0):
    lo=np.array(lo,float);hi=np.array(hi,float);n=np.ceil((hi-lo)/s).astype(int)+1
    ax=[lo[i]+np.arange(n[i])*s for i in range(3)];vol=np.empty(n,np.float32)
    for i,x in enumerate(ax[0]):
        Y,Z=np.meshgrid(ax[1],ax[2],indexing='ij');vol[i]=f(np.stack([np.full_like(Y,x),Y,Z],-1))
    v,t,_,_=marching_cubes(vol,0);v=v*s+lo;t=t[:,::-1]
    for _ in range(2): # projeta na superfície
        e=1e-4;g=np.stack([(f(v+e*k)-f(v-e*k))/(2*e) for k in np.eye(3)],-1);l=np.maximum(np.linalg.norm(g,axis=1,keepdims=True),.3);v=v-np.clip(f(v)[:,None]/l,-s*.5,s*.5)*g/l
    e=s*.35+suave;g=np.stack([f(v+e*k)-f(v-e*k) for k in np.eye(3)],-1);nn=g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-9)
    a,b,c=v[t[:,0]],v[t[:,1]],v[t[:,2]];
    if (np.einsum('ij,ij->i',np.cross(b-a,c-a),nn[t[:,0]])>0).mean()<.5:t=t[:,::-1]
    ar=np.linalg.norm(np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]),axis=1);t=t[ar>s*s*1e-3]
    C=cor(v,nn) if callable(cor) else np.tile(np.array(cor,float),(len(v),1))
    return {'p':v,'n':nn,'i':t.ravel(),'c':np.clip(C,0,1)}
hx=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
rng=np.random.default_rng(2)
def ruido(p,f):
    r=0
    for a,b,c in((1,1.3,.7),(.8,-1.1,1.4),(-1.2,.9,1.1)): r=r+np.sin((p@V(a,b,c))*f+np.sin(p@V(b,c,a)*f*.7)*1.7)
    return r/3
def mixc(a,b,t): return a+(b-a)*np.clip(t,0,1)[:,None]
def pesos(v,segs):
    # segs: {osso:(a,b)}
    ks=list(segs);D=np.stack([cap(*segs[k],0)(v) for k in ks],1);W=1/(D+.012)**7;W/=W.sum(1,keepdims=True)
    o=np.argsort(-W,1)[:,:4]
    if len(ks)<4:o=np.pad(o,((0,0),(0,4-len(ks))),constant_values=0);w=np.take_along_axis(W,o,1);w[:,len(ks):]=0
    else:w=np.take_along_axis(W,o,1)
    w/=w.sum(1,keepdims=True);w=np.round(w*255).astype(int);w[:,0]+=255-w.sum(1);return w,np.array(ks)[o]
def dizima(m,alvo):
    import fast_simplification as fs;from scipy.spatial import cKDTree
    n=len(m['i'])//3
    if n<=alvo:return m
    P=m['p'].astype(np.float32);p,t=fs.simplify(P,m['i'].reshape(-1,3).astype(np.int32),target_reduction=1-alvo/n,agg=4)
    _,ix=cKDTree(P).query(p,workers=1);o=dict(m);o['p']=p;o['i']=t.ravel()
    for k in('n','c','w','j','u'):
        if k in m:o[k]=m[k][ix]
    a,b,c=p[t[:,0]],p[t[:,1]],p[t[:,2]]
    if (np.einsum('ij,ij->i',np.cross(b-a,c-a),o['n'][t[:,0]])>0).mean()<.5:o['i']=t[:,::-1].ravel()
    return o
# ================= pessoas
def pessoa(a):
    nome,P=a;ad=P.get('adulto',0);M={}
    # proporções (criança x adulto)
    J=dict(hip=(0,.735,0),spine=(0,.86,-.005),neck=(0,1.125,-.012),head=(0,1.19,0),sh=(.128,1.075,-.01),el=(.215,.885,-.02),wr=(.285,.70,.025),th=(.068,.715,0),kn=(.076,.405,.012),an=(.08,.095,-.012)) if not ad else \
      dict(hip=(0,.93,0),spine=(0,1.09,-.005),neck=(0,1.43,-.015),head=(0,1.50,0),sh=(.175*P.get('omb',1),1.375,-.01),el=(.265*P.get('omb',1),1.11,-.02),wr=(.34*P.get('omb',1),.86,.03),th=(.088,.90,0),kn=(.095,.50,.015),an=(.10,.10,-.012))
    J={k:V(*v) for k,v in J.items()};b=P.get('largo',1);k=1.28 if ad else 1.
    pele=hx(P['pele']);s0=P.get('res',1.)
    H=V(0,1.302,.012) if not ad else V(0,1.630,.015);hs=1.12 if not ad else 1.05
    X=lambda x,y,z:(H[0]+x*hs,H[1]+y*hs,H[2]+z*hs)
    fem=P.get('fem',1)
    # ---- cabeça
    j=P.get('queixo',0.)
    cri=0 if ad else 1
    cr=U(.03,ell(X(0,.028,-.018),(.108,.113,.122)),ell(X(0,-.042,.026),(.080+.008*j-.002*cri,.070+.004*j,.076)),ell(X(0,-.092-.012*j+.004*cri,.056),(.030+.014*j,.024,.028)))
    che=sym(ell(X(.048,-.040,.062),(.036+.003*cri,.032+.002*cri,.030+.003*cri)));testa=ell(X(0,.052,.060),(.078,.052,.046))
    f=U(.026,cr,che,testa)
    olho=sym(ell(X(.0415,-.004,.088),(.031,.0245,.030)));f=sub(f,olho,.016)
    nz=P.get('nariz',1. if ad else .82);nar=U(.012,cap(X(0,.000,.092),X(0,-.030,.103+.006*nz),.0068*nz,.0112*nz),sym(ell(X(.0095*nz,-.034,.098),(.0082*nz,.0078,.011))))
    f=U(.014,f,nar)
    ly=-.068;boca=lambda p:np.abs(p[...,0]-H[0])/hs
    lab=U(.008,capz(X(-.013,ly+.0050,.0930),X(.013,ly+.0050,.0930),.0050,.0050,1.1),ell(X(0,ly-.0065,.0932),(.0165,.0068,.0080)));f=U(.012,f,lab)
    cur=lambda p:(p[...,1]-(H[1]+hs*(ly-.0005+7.0*(boca(p)**2))))
    linha=lambda p:np.maximum(np.maximum(np.abs(cur(p))-.0014,boca(p)-.031),-(p[...,2]-H[2]-.07));0
    ore=sym(lambda p:smax(ell(X(.108,-.006,-.012),(.013,.032,.021),(0,18,-8))(p),-ell(X(.120,-.003,-.004),(.010,.020,.012))(p),.007));f=U(.008,f,ore)
    f=U(.03,f,cap(J['neck']-V(0,.05,0),V(0,H[1]-.08,-.018),.044*k*.95,.043*k*.95))
    lb=hx(P.get('labios','#c4685f'))
    if nome=='menina':
        f=U(.040,ell(X(0,.030,-.016),(.103,.112,.116)),ell(X(0,-.032,.022),(.080,.086,.074)));f=U(.030,f,ell(X(0,-.095,.047),(.034,.022,.028)),sym(ell(X(.044,-.040,.050),(.031,.028,.031))),ell(X(0,-.068,.066),(.030,.022,.024)))
        ol=lambda p:np.stack([np.abs(p[...,0]-H[0])/hs-.0375,(p[...,1]-H[1])/hs+.004,(p[...,2]-H[2])/hs],-1)
        def pal(p):
            q=ol(p);return (np.sqrt(q[...,0]**2+q[...,1]**2+(q[...,2]-.0665)**2)-.0268)*hs
        def fenda(p):
            q=ol(p);x=q[...,0];y=q[...,1]-.09*x;e=1-(x/.0205)**2;return np.maximum(np.maximum(y-.0116*e,-.0088*e-y)*.75,.055-q[...,2])*hs
        f=U(.010,f,pal);f=sub(f,fenda,.0018)
        nar=U(.012,cap(X(0,.002,.083),X(0,-.030,.0985),.0050,.0088),sym(ell(X(.0085,-.0335,.0925),(.0068,.0062,.0090))));f=U(.012,f,nar)
        f=U(.008,f,sym(lambda p:smax(ell(X(.0985,-.008,-.014),(.012,.028,.019),(0,14,-6))(p),-ell(X(.110,-.005,-.006),(.009,.018,.011))(p),.006)));f=U(.03,f,cap(J['neck']-V(0,.05,0),V(0,H[1]-.08,-.018),.041,.040))
    def corp(v,n):
        q=(v-H)/hs;c=np.tile(pele,(len(v),1));r=pele*V(1.02,.80,.76)
        c=mixc(c,r,.62*np.exp(-(((np.abs(q[:,0])-.053)/.026)**2+((q[:,1]+.036)/.022)**2))*(q[:,2]>.02));c=mixc(c,r,.4*np.exp(-((q[:,0]/.016)**2+((q[:,1]+.033)/.014)**2))*(q[:,2]>.09))
        c=mixc(c,pele*V(.86,.72,.68),.55*np.exp(-(((np.abs(q[:,0])-.041)/.034)**2+((q[:,1]-.0)/.025)**2)**2)*(q[:,2]>.04))
        c=mixc(c,r*.9,.45*(np.abs(q[:,0])>.1)*(q[:,1]<.04))
        if nome=='menina':
            c=np.tile(pele,(len(v),1));c=mixc(c,hx('#e2847c'),.62*np.exp(-(((np.abs(q[:,0])-.052)/.024)**2+((q[:,1]+.038)/.021)**2))*(q[:,2]>.02));c=mixc(c,r,.35*np.exp(-((q[:,0]/.014)**2+((q[:,1]+.031)/.012)**2))*(q[:,2]>.09));c=mixc(c,r*.9,.4*(np.abs(q[:,0])>.1)*(q[:,1]<.04))
        if P.get('barba'):
            B=np.clip((-.035-q[:,1])/.02,0,1)*np.clip((q[:,2]+.02)/.03,0,1)*(1-np.exp(-((q[:,0]/.024)**2+((q[:,1]+.069)/.010)**2)**2));B=np.maximum(B,.9*np.exp(-((np.abs(q[:,1]+.053)/.008)**2))*(np.abs(q[:,0])<.034)*(q[:,2]>.06));c=mixc(c,hx(P['cabelo']),B*P['barba']*(q[:,1]>-.15))
        if P.get('velha'): c*= (1-.10*np.clip(np.sin(q[:,1]*420+np.abs(q[:,0])*160),0,1)*(q[:,1]>.03)*(np.abs(q[:,0])<.06)*(q[:,2]>.05))[:,None]
        return c
    m=malha(f,H-V(.16,.23 if not ad else .26,.17),H+V(.16,.18,.17),.0040*s0 if nome!='menina' else .0024,corp);v=m['p'];w=np.zeros((len(v),4),int);jn=np.zeros((len(v),4),int);t=np.clip((v[:,1]-(J['neck'][1]-.02))/.06,0,1);w[:,0]=np.round(t*255);w[:,1]=255-w[:,0];jn[:,0]=2;jn[:,1]=1;m['w'],m['j'],m['mat']=w,jn,'pele';m['u']=np.c_[(v-H)[:,0]/hs/.28+.5,(v-H)[:,1]/hs/.28+.5];M['cabeca']=m
    if P.get('barba',0)>=.9:
        bb=inter(lambda p:f(p)-.013+.0012*np.sin(p[...,0]*300+np.sin(p[...,1]*90)*2),lambda p:np.maximum(p[...,1]-(H[1]-.045),-(p[...,2]-H[2]-.0)),.012);bb=sub(bb,ell(X(0,ly,.10),(.026,.012,.03)),.008);m=malha(bb,H-V(.13,.17,.03),H+V(.13,0,.15),.0045*s0,lambda v,n:mixc(np.tile(hx(P['cabelo']),(len(v),1)),hx(P['cabelo'])*.65,.5+.5*np.sin(v[:,0]*300+np.sin(v[:,1]*90)*2)));m['w']=np.tile([255,0,0,0],(len(m['p']),1));m['j']=np.full((len(m['p']),4),2);m['mat']='cabelo';M['barba']=m
    # ---- cabelo
    ch=hx(P['cabelo']);es=P.get('penteado','rabo')
    calo=ell(X(0,.036,-.020),(.119,.121,.134));
    def fios(p,fq=1.):
        q=p-H;an=np.arctan2(q[...,0],q[...,2]+.02+.0*q[...,1]);return .0013*np.sin(an*46*fq+np.sin(q[...,1]*40)*1.3)+.0007*np.sin(an*97*fq+q[...,1]*60)
    linha_cab=lambda p:((p[...,2]-H[2])/hs-(.034+.62*np.maximum((p[...,1]-H[1])/hs-.030,-.02)+.0*p[...,0]))
    if es=='lado':
        eixo=V(-.22,.10,-.97);eixo/=np.linalg.norm(eixo);e1=np.cross(eixo,V(0,-1,0));e1/=np.linalg.norm(e1);e2_=np.cross(eixo,e1)
        ang=lambda q:np.arctan2(q@e1,q@e2_)/(2*np.pi)+.5
        cc=U(.02,ell(X(0,.034,-.018),(.1115,.119,.125)),ell(X(-.045,-.030,-.085),(.050,.045,.050)))
        cc=sub(cc,ell(X(0,-.030,.115),(.089,.122,.088)),.010);cc=sub(cc,sym(ell(X(.114,-.016,.004),(.030,.036,.030))),.008);cc=inter(cc,lambda p:(H[1]-.072*hs)-p[...,1]+.45*(p[...,2]-H[2]),.012)
        rel=lambda p:.0009*np.sin(ang(p-V(*X(0,.03,-.018)))*2*np.pi*38)
        m=malha(disp(cc,rel),H-V(.17,.16,.20),H+V(.17,.20,.16),.0036,np.tile(ch,1));vv=m['p'];m['u']=np.c_[ang(vv-V(*X(0,.03,-.018))),np.zeros(len(vv))];m['w']=np.tile([255,0,0,0],(len(vv),1));m['j']=np.full((len(vv),4),2);m['mat']='cabelo';M['cabelo']=m
        o=V(*X(-.066,-.030,-.118));pts=[o]+[V(*X(*t)) for t in((-.108,-.048,-.128),(-.142,-.095,-.080),(-.146,-.155,-.010),(-.130,-.220,.058),(-.122,-.285,.082),(-.130,-.345,.080),(-.120,-.385,.084))];rr=[.018,.034,.043,.045,.044,.039,.028,.007]
        P0=np.array(pts);T=np.linspace(0,1,60)*(len(pts)-1);i0=np.minimum(T.astype(int),len(pts)-2);h=(T-i0)[:,None];pad=np.vstack([2*P0[0]-P0[1],P0,2*P0[-1]-P0[-2]]);a0,a1,a2,a3=pad[i0],pad[i0+1],pad[i0+2],pad[i0+3]
        C=.5*(2*a1+(a2-a0)*h+(2*a0-5*a1+4*a2-a3)*h*h+(3*a1-a0-3*a2+a3)*h**3);Rr=np.interp(T,range(len(rr)),rr);tg=np.gradient(C,axis=0);tg/=np.linalg.norm(tg,axis=1,keepdims=True);n1=np.cross(tg,V(0,0,1));n1/=np.linalg.norm(n1,axis=1,keepdims=True);n2=np.cross(tg,n1)
        from scipy.spatial import cKDTree;Kt=cKDTree(C)
        nl=8;TT=T/(len(pts)-1);cs=[]
        for l in range(nl):
            fi=l*2*np.pi/nl+2.6*TT+.5*np.sin(TT*9+l*1.7);rd=Rr*(.60 if l else .1)*(1+.35*np.sin(TT*21+l*2.1));cl=C+rd[:,None]*(np.cos(fi)[:,None]*n1+np.sin(fi)[:,None]*n2);cl=cl+(np.sin(TT*24+l*1.3)*.0075*TT**.5)[:,None]*n1;fim=60-(l*5)%13
            cs.append((cKDTree(cl[:fim]),cl[:fim],Rr[:fim]*(.56+.10*np.sin(l*3))*np.clip((fim-np.arange(fim))/9.,.10,1)**.7))
        def tail(p):
            q=p.reshape(-1,3);r=None
            for K_,cl,rl in cs:
                d,i=K_.query(q);g=d-rl[i];r=g if r is None else smin(r,g,.005)
            return r.reshape(p.shape[:-1])*.85
        m=malha(tail,P0.min(0)-.07,P0.max(0)+.07,.0034,np.tile(ch,1));vv=m['p'];D=np.array([(lambda d,i,rl:d-rl[i])(*K_.query(vv),rl) for K_,_,rl in cs]);l=D.argmin(0);u=np.zeros(len(vv));w_=np.zeros(len(vv))
        for k_,(K_,cl,rl) in enumerate(cs):
            z=l==k_;d,i=K_.query(vv[z]);q=vv[z]-cl[i];u[z]=np.arctan2((q*n1[i]).sum(1),(q*n2[i]).sum(1))/(2*np.pi)*.35+k_*.37+1;w_[z]=i/59.
        m['u']=np.c_[u,w_];m['w']=np.tile([255,0,0,0],(len(vv),1));m['j']=np.full((len(vv),4),13);m['mat']='cabelo';M['rabo']=m
        P['_rabo']=o.tolist()
        fx=inter(tor(X(0,.034,.004),.1215,.0056,(80,0,0),(.945,2.1,1.0)),lambda p:(H[1]+.004)-p[...,1],.003)
        m=malha(fx,H-V(.16,.02,.12),H+V(.16,.20,.12),.0036,hx('#c8323c'));m['w']=np.tile([255,0,0,0],(len(m['p']),1));m['j']=np.full((len(m['p']),4),2);m['mat']='roupa';M['fita']=m
        m=malha(tor(o+V(-.012,-.004,-.002),.021,.008,(0,0,65)),o-V(.05,.05,.05),o+V(.05,.05,.05),.004,hx('#c8323c'));m['w']=np.tile([255,0,0,0],(len(m['p']),1));m['j']=np.full((len(m['p']),4),2);m['mat']='roupa';M['elastico']=m
    elif es!='careca':
        corte={'rabo':-.055,'bob':-.115,'curto':-.05,'coque':-.055,'tranca':-.055,'encaracolado':-.075}[es]
        cc=inter(calo,lambda p:linha_cab(p)+np.where(np.abs((p[...,0]-H[0])/hs)>.075,-.012,0),.012)
        cc=inter(cc,lambda p:(H[1]+corte*hs)-p[...,1]+ (0.35*(p[...,2]-H[2])),.015)
        fr=ell(X(-.040,.096,.066),(.066,.026,.036),(18,-16,30));fr2=ell(X(.056,.092,.062),(.050,.025,.034),(18,22,-36));fr3=ell(X(-.092,.030,.044),(.015,.056,.022),(4,0,-7));fr4=ell(X(.095,.026,.040),(.014,.054,.021),(4,0,7))
        cab=U(.018,cc,fr,fr2,fr3,fr4) if es not in('curto',) else U(.018,cc,ell(X(-.01,.112,.055),(.078,.030,.044),(20,0,8)))
        if es=='bob': cab=U(.02,cab,sym(ell(X(.092,-.060,-.010),(.030,.085,.062))),ell(X(0,-.055,-.075),(.095,.088,.050)))
        if es=='coque': cab=U(.012,cab,ell(X(0,.085,-.150),(.050,.050,.046)))
        if P.get('chapeu'): cab=inter(cab,lambda p:p[...,1]-(H[1]+.070*hs),.012)
        if es=='encaracolado': cab=disp(U(.02,cab,sym(ell(X(.095,-.03,-.03),(.036,.075,.065))),ell(X(0,-.03,-.08),(.1,.085,.06)),ell(X(0,.10,-.02),(.105,.06,.105))),lambda p:.012*np.sin(p[...,0]*95+np.sin(p[...,1]*60))*np.sin(p[...,1]*95+1)*np.sin(p[...,2]*95))
        fc=disp(cab,lambda p:fios(p)*(1 if es!='encaracolado' else .4))
        def corc(v,n):
            q=v-H;an=np.arctan2(q[:,0],q[:,2]+.02);t=.5+.5*np.sin(an*46+np.sin(q[:,1]*40)*1.3);return mixc(np.tile(ch*.72,(len(v),1)),ch*1.22,t*.7+.2*ruido(v,60))
        m=malha(fc,H-V(.19,.22,.26),H+V(.19,.24,.18),.0045*s0,corc);m['w']=np.tile([255,0,0,0],(len(m['p']),1));m['j']=np.full((len(m['p']),4),2);m['mat']='cabelo';M['cabelo']=m
        if es in('rabo','tranca'):
            o=V(*X(0,.070,-.128));pts=[o,o+V(0,.012,-.040),o+V(0,-.045,-.075),o+V(0,-.120,-.082),o+V(0,-.195,-.066),o+V(0,-.245,-.052)];rr=[.020,.032,.041,.040,.028,.008]
            if es=='rabo': g=U(.02,*[cap(pts[i],pts[i+1],rr[i],rr[i+1]) for i in range(5)]);g=disp(g,lambda p:.0032*np.sin(np.arctan2(p[...,0],p[...,2]-o[2]+.065)*13+p[...,1]*25)+.0015*np.sin(p[...,0]*700))
            else: g=U(.004,*[ell(o+V((-1)**i*.010,-.018-.030*i,-.030-.012*np.sin(i*.6)),(.021-.0012*i,.024,.019)) for i in range(9)])
            m=malha(g,o-V(.08,.30,.15),o+V(.08,.06,.05),.0045*s0,lambda v,n:mixc(np.tile(ch*.7,(len(v),1)),ch*1.25,.5+.5*np.sin(np.arctan2(v[:,0],v[:,2]-o[2]+.065)*13+v[:,1]*25)));m['w']=np.tile([255,0,0,0],(len(m['p']),1));m['j']=np.full((len(m['p']),4),13);m['mat']='cabelo';M['rabo']=m
            m=malha(tor(o+V(0,.004,-.012),.021,.009,(70,0,0)),o-V(.05,.05,.05),o+V(.05,.05,.05),.004,hx(P.get('fita','#e2574c')));m['w']=np.tile([255,0,0,0],(len(m['p']),1));m['j']=np.full((len(m['p']),4),2);m['mat']='roupa';M['elastico']=m
    # sobrancelhas
    # ---- corpo
    segT={0:(J['hip'],J['spine']),1:(J['spine'],J['neck']),3:(J['sh'],J['el']),4:(J['el'],J['wr']),5:(J['sh']*[-1,1,1],J['el']*[-1,1,1]),6:(J['el']*[-1,1,1],J['wr']*[-1,1,1])}
    segP={0:(J['hip']+V(-.03,.03,0),J['hip']+V(.03,.03,0)),7:(J['th'],J['kn']),8:(J['kn'],J['an']),9:(J['th']*[-1,1,1],J['kn']*[-1,1,1]),10:(J['kn']*[-1,1,1],J['an']*[-1,1,1])}
    prega=lambda a,f1:lambda p:a*np.sin(p[...,1]*f1+np.sin(p[...,0]*f1*.5)*1.5+np.sin(p[...,2]*f1*.6))
    pan=P.get('barriga',0.)
    tr=U(.05,capz(J['spine']+V(-.052*k*b,.13*k,0),J['spine']+V(.052*k*b,.13*k,0),.074*k*b,.074*k*b,.86),capz(J['hip']+V(-.035*k,.055,.0),J['hip']+V(.035*k,.055,0),.086*k*b,.086*k*b,.88),cap(J['sh']*[-1,1,1]+V(.02,-.012,0),J['sh']+V(-.02,-.012,0),.046*k),ell(J['spine']+V(0,-.02,.03+.02*pan),(.09*k*b,.11*k,(.075+.05*pan)*k)))
    man=P.get('manga',1.) # 1 comprida, .35 curta
    e2=J['sh']+(J['el']-J['sh'])*min(1,man*2);w2=J['el']+(J['wr']-J['el'])*max(0,(man-.5)*2)
    br=cap(J['sh'],e2,.047*k,.038*k)
    if man>.5: br=U(.02,br,cap(J['el'],w2,.038*k,.033*k),tor(w2+V(0,.004,0),.027*k,.0085*k,(0,0,20)))
    cam=U(.03,tr,sym(br));cam=U(.03,cam,capz(J['spine']+V(-.038*k,.02*k,0),J['spine']+V(.038*k,.02*k,0),(.082 if not ad else .070)*k*b,(.082 if not ad else .070)*k*b,.86));cam=disp(cam,prega(.0012*k,80/k))
    cam=inter(cam,lambda p:(J['hip'][1]+(.035 if not ad else .0))-p[...,1]+.006*np.sin(p[...,0]*40),.012);cam=sub(cam,ell(J['neck']+V(0,.035,.02),(.050*k,.045*k,.055*k)),.01)
    if P.get('capuz'): cam=U(.018,cam,tor(J['neck']+V(0,-.004,-.026),.058*k,.021*k,(-24,0,0),(1,1.25,1.1)))
    if nome=='menina': cam=U(.008,cam,tor(J['neck']+V(0,-.006,.002),.055,.0105,(13,0,0),(1,1.25,1.05)))
    elif P.get('gola'): cam=U(.01,cam,inter(tor(J['neck']+V(0,.004,0),.050*k,.014*k,(-16,0,0),(1,1.4,1)),lambda p:p[...,2]*0-1))
    cc1=hx(P['cor']);cc2=hx(P.get('cor2',P['cor']))
    def corr(v,n):
        c=np.tile(cc1,(len(v),1))*(1+.05*ruido(v,140))[:,None]
        if P.get('riscas'): c=mixc(c,cc2,(np.sin(v[:,1]*P['riscas'])>.35)*1.)
        if P.get('xadrez'): c=mixc(c,cc2,.55*(np.sin(v[:,1]*150)>.3)+.45*(np.sin(v[:,0]*150)>.3))
        if P.get('fecho'): c=mixc(c,cc1*.45,(np.abs(v[:,0])<.0035)*(v[:,2]>0)*.9)
        return c
    lo=V(-.45*k if not ad else -.62,J['hip'][1]-.08,-.2*k);hi=V(.45*k if not ad else .62,J['neck'][1]+.09,.25*k)
    def corpo(nm,f,lo,hi,s,cor,seg,mat):
        m=malha(f,lo,hi,s*s0,cor);m['w'],m['j']=pesos(m['p'],seg)
        if nm=='camisola':
            v=m['p'];tb={k:seg[k] for k in(0,1)};ab={k:seg[k] for k in(1,3,4,5,6)};d=tr(v)-sym(br)(v);t=np.clip(d/(.030*k)+.5,0,1);t=np.where(v[:,1]>J['sh'][1]-.055*k,np.clip((np.abs(v[:,0])-J['sh'][0]*.62)/(.05*k),0,1),t)
            w1,j1=pesos(v,tb);W=np.zeros((len(v),14))
            for q in range(4): np.add.at(W,(np.arange(len(v)),j1[:,q]),w1[:,q]*(1-t))
            for sg,ks in((1,(3,4)),(-1,(5,6))):
                w2,j2=pesos(v,{k:seg[k] for k in ks});lado=(v[:,0]*sg>0)
                for q in range(4): np.add.at(W,(np.arange(len(v)),j2[:,q]),w2[:,q]*t*lado)
            o=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,o,1);w=np.round(w/w.sum(1,keepdims=True)*255).astype(int);w[:,0]+=255-w.sum(1);m['w'],m['j']=w,o
        m['mat']=mat;M[nm]=m
    corpo('camisola',cam,lo,hi,.0072*k,corr,segT,'roupa')
    if P.get('colete'):
        col=inter(lambda p:tr(p)-.012*k,lambda p:np.maximum((J['hip'][1]+(.05 if not ad else -.02))-p[...,1],np.maximum(.028*k-np.abs(p[...,0])*1.+.05*(p[...,1]-J['neck'][1])-(p[...,2]<.0)*9,np.abs(p[...,0])-.135*k)),.012);col=sub(col,ell(J['neck']+V(0,.03,.03),(.066*k,.07*k,.08*k)),.01);col=U(.006,col,sym(box(J['spine']+V(.068*k,-.055*k,.082*k*b),(.028*k,.028*k,.012*k),.006)),sym(box(J['spine']+V(.068*k,.085*k,.078*k*b),(.024*k,.02*k,.010*k),.005)))
        corpo('colete',col,lo,hi,.0072*k,lambda v,n:np.tile(hx(P['colete']),(len(v),1))*(1+.06*ruido(v,200))[:,None],{0:segT[0],1:segT[1]},'roupa')
    # calças / saia
    lg=P.get('perna',1.);kn=J['kn'];pe=J['th']+(kn-J['th'])*min(1,lg*2);pe2=kn+(J['an']+V(0,.02,0)-kn)*max(0,(lg-.5)*2)
    cal=U(.03,capz(J['hip']+V(-.035*k,.02,0),J['hip']+V(.035*k,.02,0),.090*k*b,.090*k*b,.9),sym(U(.02,cap(J['th']+V(.002,0,0),pe,.074*k,(.060 if lg<=.5 else .054)*k),cap(kn if lg>.5 else pe,pe2 if lg>.5 else pe+V(0,-.004,0),(.054 if lg>.5 else .060)*k,(.050 if lg>.5 else .060)*k))))
    if lg<=.5: cal=inter(cal,lambda p:pe[1]+.004-p[...,1],.008)
    if P.get('saia'): cal=U(.03,cal,inter(cap(J['hip']+V(0,.02,0),J['hip']+V(0,-.34*k,.0),.085*k*b,.185*k),lambda p:(J['hip'][1]-.40)-p[...,1]+.012*np.sin(np.arctan2(p[...,0],p[...,2])*9),.012));cal=disp(cal,lambda p:.006*np.sin(np.arctan2(p[...,0],p[...,2])*11)*(p[...,1]<J['hip'][1]-.06))
    cal=inter(disp(cal,prega(.0020*k,70/k)),lambda p:p[...,1]-(J['hip'][1]+.085*k),.01)
    cp=hx(P['calcas']);corpo('calcas',cal,V(-.26*k,0,-.22*k),V(.26*k,J['hip'][1]+.13*k,.25*k),.0072*k,lambda v,n:np.tile(cp,(len(v),1))*(1+.10*ruido(v,230))[:,None],segP,'roupa')
    # mãos e pernas (pele)
    w0=J['wr'];dr=(J['wr']-J['el'])/np.linalg.norm(J['wr']-J['el']);q=w0+dr*.018*k
    mao=U(.012,cap(J['el'],w0,.030*k,.0215*k),ell(q+dr*.028*k,(.018*k,.036*k,.028*k),(8,0,22)))
    d2=dr*.052*k
    for i,(zz,l) in enumerate([(-.021,.030),(-.007,.037),(.008,.038),(.021,.034)]):
        a0=q+d2+V(0,0,zz*k);mao=U(.006,mao,cap(a0,a0+dr*l*k*.55+V(-.004,-.0,.002)*k,.0082*k),cap(a0+dr*l*k*.55+V(-.004,0,.002)*k,a0+dr*l*k+V(-.012,-.002,.004)*k,.0078*k,.0066*k))
    mao=U(.009,mao,cap(q+dr*.012*k+V(-.004,0,.020*k),q+dr*.045*k+V(-.012,0,.045)*k,.0098*k,.0076*k))
    if man<.5: mao=U(.02,mao,cap(J['sh'],J['el'],.036*k,.031*k))
    pel=sym(mao)
    corpo('maos',pel,V(-.45*k,J['wr'][1]-.16*k,-.12*k),V(.45*k,J['sh'][1]+.05,.14*k),.0052*k,lambda v,n:np.tile(pele,(len(v),1)),{3:segT[3],4:(J['el'],J['wr']+dr*.1),5:segT[5],6:(segT[6][0],(J['wr']+dr*.1)*[-1,1,1])},'pele')
    if lg<=.6:
        an=J['an'];pn=sym(U(.02,cap(J['th'],kn,.056*k,.042*k),cap(kn,kn+(an-kn)*.45+V(0,0,-.008),.041*k,.041*k),cap(kn+(an-kn)*.45+V(0,0,-.008),an,.041*k,.028*k),ell(kn+V(0,.004,.014*k),(.028*k,.034*k,.026*k))))
        me=kn[1]-.15*k;corpo('pernas',pn,V(-.2,.05,-.12),V(.2,kn[1]+.2,.14),.0062*k,lambda v,n:mixc(mixc(np.tile(pele,(len(v),1)),pele*V(.96,.82,.78),.5*np.exp(-((v[:,1]-kn[1])/.03)**2)),hx(P.get('meias','#f2efe6'))*(1-.1*(np.sin(v[:,1]*600)>0))[:,None],(v[:,1]<me)*1.),segP|{},'pele')
    # botas
    an=J['an'];bo=U(.022,cap(an+V(0,.075*k,0),an+V(0,-.01,0),.046*k,.043*k),ell(an+V(.004,-.040*k,.050*k),(.046*k,.042*k,.098*k)),ell(an+V(.004,-.045*k,.098*k),(.043*k,.036*k,.050*k)),tor(an+V(0,.078*k,0),.037*k,.013*k));bo=inter(bo,lambda p:.012-p[...,1],.006)
    so=inter(lambda p:np.maximum(bo(p*[1,0,1]+V(0,.045*k,0))-.006,np.abs(p[...,1]-.014)-.016),lambda p:p[...,2]*0-1)
    atac=U(.002,*[cap(an+V(-.016*k,.055*k-i*.024*k,(.043+i*.011)*k),an+V(.024*k,.050*k-i*.024*k,(.043+i*.011)*k),.0042*k) for i in range(4)])
    ff=sym(U(.003,bo,so,atac));cb=hx(P.get('botas','#7a4a2b'))
    def corb(v,n):
        q=v.copy();q[:,0]=np.abs(q[:,0]);c=np.tile(cb,(len(v),1))*(1+.10*ruido(v,120))[:,None];c=mixc(c,V(.17,.14,.12),(v[:,1]<.031)*1.);return mixc(c,hx('#e8c98a'),(atac(q)<.0012)*1.)
    corpo('botas',ff,V(-.2*k,-.01,-.12*k),V(.2*k,an[1]+.13*k,.2*k),.0060*k,corb,{11:(an+V(0,.02,0),an+V(0,-.05,.1)),12:((an+V(0,.02,0))*[-1,1,1],(an+V(0,-.05,.1))*[-1,1,1])},'couro')
    if P.get('mochila'):
        mc=J['spine']+V(0,.085,-.155);mo=U(.02,box(mc,(.105,.135,.058),.045),box(mc+V(0,-.055,-.062),(.075,.058,.026),.022),box(mc+V(0,.115,-.01),(.095,.040,.062),.034));mo=U(.012,mo,sym(ell(mc+V(.118,-.06,.0),(.026,.055,.036))))
        al=sym(U(.006,capz(J['sh']+V(-.045,.050,-.05),J['sh']+V(-.045,.047,.020),.015,.015,1),capz(J['sh']+V(-.045,.047,.020),J['spine']+V(.080,.135,.094),.015,.014,1),capz(J['spine']+V(.080,.135,.094),J['spine']+V(.116,.01,.046),.012,.011,1),capz(J['spine']+V(.116,.01,.046),J['spine']+V(.10,-.02,-.10),.011,.010,1)))
        r=cap(mc+V(-.11,.185,-.02),mc+V(.11,.185,-.02),.036);mc1=hx(P['mochila'])
        def corm(v,n):
            c=np.tile(mc1,(len(v),1))*(1+.07*ruido(v,170))[:,None];c=mixc(c,hx('#5a3c26'),(al(v)<.002)*1.);c=mixc(c,hx('#4f8f8a'),(r(v)<.0015)*1.);c=mixc(c,hx('#3b2a1c'),((np.abs(np.abs(v[:,0])-.055)<.006)&(v[:,2]<mc[2]-.02)&(v[:,1]>mc[1]-.03)&(r(v)>.002))*1.);return c
        corpo('mochila',U(.004,mo,al,r),V(-.2,.7,-.32),V(.2,1.2,.16),.0062,corm,{1:(J['spine'],J['neck'])},'roupa')
    if P.get('chapeu'):
        T=P['chapeu'];cH=hx(P.get('corch','#c9a873'))
        if T=='palha': fch=U(.014,inter(ell(X(0,.070,-.018),(.127,.110,.140)),lambda p:(H[1]+.070*hs)-p[...,1],.008),lambda p:np.maximum(np.abs(p[...,1]-(H[1]+.072*hs)+.35*(np.hypot(p[...,0]*1.1,p[...,2]-H[2]+.018)-.13)**2*8-.0)-.005,np.hypot(p[...,0]*1.08,p[...,2]-H[2]+.018)-.232))
        elif T=='boina': fch=U(.015,ell(X(0,.108,-.022),(.145,.045,.158),(-10,0,0)),tor(X(0,.078,-.018),.112,.012,(-6,0,0),(1,1.3,1.12)))
        elif T=='capacete': fch=U(.008,inter(ell(X(0,.062,-.016),(.135,.128,.152)),lambda p:(H[1]+.055*hs)-p[...,1],.006),inter(ell(X(0,.060,.03),(.142,.010,.165)),lambda p:-(p[...,2]-H[2]),.02),box(X(0,.13,-.02),(.012,.062,.12),.01))
        else: fch=U(.010,inter(ell(X(0,.058,-.018),(.126,.112,.140)),lambda p:(H[1]+.052*hs)-p[...,1],.006),inter(ell(X(0,.064,.115),(.085,.009,.088),(8,0,0)),lambda p:-(p[...,2]-H[2]-.06),.01))
        fita=lambda v:np.abs(v[:,1]-(H[1]+.086*hs))
        m=malha(fch,H-V(.26,.02,.28),H+V(.26,.22,.26),.0055*s0,lambda v,n:mixc(np.tile(cH,(len(v),1))*(1+(.10*np.sin(np.hypot(v[:,0],v[:,2]-H[2]+.018)*900)+.05*np.sin(np.arctan2(v[:,0],v[:,2])*120) if T=='palha' else .03*ruido(v,200)))[:,None],hx(P.get('fitach','#8a3b2e')),((fita(v)<.013)&(np.hypot(v[:,0],v[:,2]-H[2]+.018)<.15))*(1. if T in('palha','bone') else 0.)));m['w']=np.tile([255,0,0,0],(len(m['p']),1));m['j']=np.full((len(m['p']),4),2);m['mat']='roupa' if T!='capacete' else 'plastico';M['chapeu']=m
    ax=dict(J={k:v.tolist() for k,v in J.items()},H=H.tolist(),hs=hs,olhos=P.get('olhos','#6b4a2c'),oculos=P.get('oculos',0),pele=P['pele'],pestanas=fem,rabo=P.get('_rabo'))
    AL=dict(cabeca=11000,cabelo=6500,rabo=2200,camisola=5500,colete=3000,calcas=3500,maos=5200,pernas=1800,botas=3600,mochila=4200,barba=2500,elastico=300,chapeu=2600,fita=1100)
    if nome=='menina':AL.update(cabeca=17000,cabelo=9000,rabo=7000,camisola=7000)
    M={k:dizima(m,int(AL[k]*(1 if nome=='menina' else .72))) for k,m in M.items()}
    pack(f'/root/game/assets/p_{nome}.bin',M,ax);return nome,sum(len(m['i'])//3 for m in M.values())
G={
 'menina':dict(pele='#f0c3a4',cabelo='#3b241a',penteado='lado',cor='#f1e7d6',gola=1,calcas='#4a6385',perna=.42,mochila='#c8503c',botas='#8a5531',olhos='#6b5a36',labios='#cf7468',res=.92),
 'avo':dict(adulto=1,pele='#e6b796',cabelo='#d9d6d0',penteado='coque',cor='#7d5a86',calcas='#4b5160',saia=1,perna=.6,velha=1,oculos=1,olhos='#4a6a86',gola=1,largo=1.06,barriga=.08,meias='#5a5560',botas='#4a3630'),
 'geologa':dict(adulto=1,pele='#b67a52',cabelo='#2a1c16',penteado='tranca',cor='#d8cdb8',colete='#c4622d',calcas='#5d5a48',chapeu='capacete',corch='#f2c230',olhos='#3a2417',gola=1),
 'agricultor':dict(adulto=1,fem=0,pele='#cf9a72',cabelo='#b9b3a8',penteado='curto',cor='#a8433a',calcas='#3f5876',chapeu='palha',corch='#d8bd84',barba=1.,olhos='#5b4a30',largo=1.12,omb=1.08,barriga=.45,nariz=1.35,queixo=1),
 'engenheira':dict(adulto=1,pele='#8a5638',cabelo='#1d1512',penteado='encaracolado',cor='#2f86a6',colete='#f0e8d8',calcas='#3c4048',olhos='#2c1a10',labios='#9a4a44'),
 'meteo':dict(adulto=1,fem=0,pele='#ecc0a0',cabelo='#a8562c',penteado='curto',cor='#3f6fae',capuz=1,calcas='#6b6152',barba=.5,oculos=1,olhos='#3f7486',omb=1.05,nariz=1.15,queixo=.6),
 'vigilante':dict(adulto=1,fem=0,pele='#d9a27c',cabelo='#33241a',penteado='curto',cor='#8b8f5a',colete='#4d5b34',calcas='#5b5136',chapeu='bone',corch='#4d5b34',fitach='#4d5b34',olhos='#4c3a22',omb=1.1,largo=1.05,nariz=1.2,queixo=1,barba=.35),
 'biologa':dict(adulto=1,pele='#f0c4a4',cabelo='#c98f45',penteado='bob',cor='#4fa08c',calcas='#7a6a4e',botas='#4a7a4a',olhos='#3f7aa0'),
 'cientista':dict(adulto=1,pele='#dba67e',cabelo='#3a2620',penteado='coque',cor='#f2f1ec',calcas='#5a4a78',oculos=1,olhos='#4a3320',gola=1),
}
# ================= cão (lulu da Pomerânia) — base das camadas de pelo
def cao():
    # cachorrinho: creme quase branco, orelhas e testa cor de alperce, focinho curto
    M={}
    alp=hx('#e6b67c');cre=hx('#f6e3c4');bra=hx('#fffaf0');cas=hx('#8a5a38')
    def parte(nm,f,lo,hi,s,cor,comp,alvo):
        m=malha(f,lo,hi,s,cor);m=dizima(m,alvo);L=np.clip(comp(m['p'],m['n']),.0,1);m['u']=np.c_[L,np.zeros(len(L))];M[nm]=m
    corpo=U(.05,ell((0,.212,-.035),(.080,.076,.102)),ell((0,.226,.050),(.084,.088,.076)),ell((0,.280,.066),(.062,.056,.056)))
    def cc(v,n):
        c=np.tile(cre,(len(v),1));c=mixc(c,alp,.55*np.clip((v[:,1]-.245)/.05,0,1)*np.clip((.06-v[:,2])/.05,0,1));return mixc(c,bra,np.maximum(np.clip((v[:,2]-.03)/.05,0,1),np.clip((.20-v[:,1])/.04,0,1)))
    parte('corpo',corpo,(-.13,.10,-.19),(.13,.36,.17),.009,cc,lambda v,n:.60+.30*np.clip((v[:,2]-.0)/.08,0,1),2600)
    cab=U(.024,ell((0,.056,.000),(.073,.065,.064)),ell((0,.030,.050),(.0225,.0185,.031)),sym(ell((.034,.030,.026),(.031,.029,.030))))
    ore=sym(U(.007,inter(ell((.047,.106,.002),(.021,.026,.012),(6,20,-30)),lambda p:-(ell((.047,.106,.013),(.013,.018,.0085),(6,20,-30))(p)),.003),ell((.058,.121,.010),(.013,.0075,.010),(28,20,-34))))
    cab=U(.010,cab,ore)
    def ch(v,n):
        x=np.abs(v[:,0]);c=np.tile(bra,(len(v),1));c=mixc(c,cre,np.clip((v[:,1]-.050)/.03,0,1)*.9)
        c=mixc(c,alp,.75*np.clip((v[:,1]-.082)/.022,0,1));o=np.clip((x-.028)/.012,0,1)*np.clip((v[:,1]-.088)/.010,0,1);c=mixc(c,alp,o)
        c=mixc(c,hx('#e8b3a0'),(np.sqrt(((x-.047)/.012)**2+((v[:,1]-.106)/.016)**2)<1)*(n[:,2]>.35)*.75)
        e=np.exp(-(((x-.0275)/.0125)**2+((v[:,1]-.0485)/.0105)**2)**1.4)*(v[:,2]>.035);c=mixc(c,cas,.85*e);c=mixc(c,alp,.40*np.exp(-(((x-.014)/.008)**2+((v[:,1]-.050)/.018)**2))*(v[:,2]>.04))
        return c
    def cl(v,n):
        r=np.sqrt((v[:,0]/.037)**2+((v[:,1]-.043)/.032)**2);L=.05+.78*np.clip((r-.85)/.8,0,1)*np.clip((.080-v[:,2])/.035,0,1);k=np.clip((np.abs(v[:,0])-.030)/.01,0,1)*np.clip((v[:,1]-.094)/.012,0,1);L=L*(1-.72*k);return np.where((v[:,2]>.052)&(v[:,1]<.031),0.,np.where(v[:,2]>.056,.045,L))
    parte('cabeca',cab,(-.10,-.03,-.07),(.10,.16,.11),.0045,ch,cl,5000)
    parte('cauda',U(.03,cap((0,0,0),(0,.060,-.026),.026,.038),cap((0,.060,-.026),(0,.098,.030),.038,.032)),(-.07,-.05,-.10),(.07,.18,.11),.009,lambda v,n:mixc(np.tile(bra,(len(v),1)),cre,np.clip((.03-v[:,1])/.05,0,1)),lambda v,n:np.full(len(v),.85),1100)
    def cp(v,n): return mixc(np.tile(cre,(len(v),1)),bra,np.clip((.01-v[:,1])/.05,0,1))
    parte('pernaF',U(.012,cap((0,.02,0),(0,-.085,.0),.027,.019),ell((0,-.112,.010),(.021,.015,.026)),cap((0,-.085,0),(0,-.108,.003),.019,.018)),(-.05,-.14,-.05),(.05,.07,.06),.0055,cp,lambda v,n:np.clip(.22+.38*(v[:,1]+.07)/.08,.12,.55),900)
    parte('pernaT',U(.014,ell((0,-.005,.0),(.034,.050,.046)),cap((0,-.03,.012),(0,-.075,-.018),.024,.019),cap((0,-.075,-.018),(0,-.108,-.006),.018,.018),ell((0,-.112,.004),(.021,.015,.026))),(-.06,-.14,-.07),(.06,.07,.07),.0055,cp,lambda v,n:np.clip(.22+.45*(v[:,1]+.06)/.06,.12,.62),1000)
    pack('/root/game/assets/cao.bin',M);return 'cao',{k:len(m['i'])//3 for k,m in M.items()}
# ================= outros animais (malha única)
def bichos():
    M={}
    def B(nm,f,lo,hi,s,cor,alvo): M[nm]=dizima(malha(f,lo,hi,s,cor),alvo)
    pt=lambda v,c,r:np.linalg.norm(v-np.array(c),axis=1)<r
    olh=lambda c,v,pos,r:mixc(mixc(c,V(.02,.02,.02),(np.linalg.norm(np.c_[np.abs(v[:,0]),v[:,1:]]-np.array(pos),axis=1)<r)*1.),V(1,1,1),(np.linalg.norm(np.c_[np.abs(v[:,0]),v[:,1:]]-(np.array(pos)+[r*.45,r*.45,r*.45]),axis=1)<r*.42)*1.)
    # rã
    f=U(.02,ell((0,.055,-.01),(.050,.038,.070),(-18,0,0)),ell((0,.080,.055),(.044,.028,.040)),sym(ell((.030,.106,.052),(.015,.015,.016))));f=U(.010,f,sym(U(.012,cap((.040,.040,-.055),(.085,.050,.0),.022,.015),cap((.085,.050,0),(.070,.012,-.06),.013,.008),cap((.070,.010,-.06),(.095,.006,.005),.008,.010))),sym(U(.008,cap((.040,.055,.035),(.066,.030,.045),.012,.009),cap((.066,.030,.045),(.060,.006,.062),.008,.008),ell((.063,.004,.072),(.014,.004,.014)))))
    B('ra',f,(-.12,-.01,-.11),(.12,.14,.11),.0042,lambda v,n:olh(mixc(mixc(np.tile(hx('#6d9a36'),(len(v),1)),hx('#3a5a20'),(ruido(v,75)>.42)*(v[:,1]>.03)*.9),hx('#e6e2b0'),np.clip((.052-v[:,1])/.02,0,1)*(np.abs(v[:,0])<.045)*.9),v,(.037,.108,.062),.0085),3600)
    # esquilo-vermelho
    f=U(.03,ell((0,.085,-.01),(.045,.065,.050),(-12,0,0)),ell((0,.135,.018),(.034,.045,.034)),ell((0,.190,.040),(.030,.029,.034)),ell((0,.180,.068),(.014,.012,.016)));f=U(.008,f,sym(ell((.020,.226,.030),(.008,.024,.006))),sym(cap((.028,.135,.040),(.012,.115,.075),.010,.008)),sym(U(.01,ell((.038,.045,.015),(.022,.038,.034)),ell((.036,.008,.040),(.012,.008,.030)))))
    f=U(.02,f,disp(U(.03,cap((0,.030,-.050),(0,.10,-.105),.022,.038),cap((0,.10,-.105),(0,.19,-.095),.038,.042),cap((0,.19,-.095),(0,.235,-.130),.040,.020)),lambda p:.004*np.sin(p[...,1]*210+np.abs(p[...,0])*200)))
    B('esquilo',f,(-.08,-.01,-.19),(.08,.27,.10),.005,lambda v,n:olh(mixc(np.tile(hx('#b4531f'),(len(v),1))*(1+.13*ruido(v,190))[:,None],hx('#f6ead6'),np.clip((v[:,2]-.028-.0*v[:,1])/.012,0,1)*(np.abs(v[:,0])<.024)*(v[:,1]<.165)*(v[:,1]>.03)),v,(.024,.196,.060),.0065),4200)
    # coelho
    f=U(.03,ell((0,.080,-.03),(.055,.066,.085)),ell((0,.095,.045),(.040,.048,.045)),ell((0,.145,.080),(.032,.032,.040)),ell((0,.132,.108),(.018,.016,.018)));f=U(.008,f,sym(ell((.016,.205,.052),(.011,.050,.008),(-22,0,-8))),sym(ell((.042,.055,-.050),(.026,.044,.046))),sym(ell((.040,.010,-.020),(.014,.010,.050))),sym(cap((.022,.06,.075),(.022,.008,.085),.012,.010)),ell((0,.085,-.122),(.022,.022,.020)))
    B('coelho',f,(-.09,-.01,-.16),(.09,.27,.14),.0052,lambda v,n:olh(mixc(mixc(np.tile(hx('#9a7f62'),(len(v),1))*(1+.15*ruido(v,200))[:,None],hx('#f3ede2'),(pt(v,(0,.085,-.128),.021)|(v[:,1]<.03))*.9),hx('#d8a48e'),(np.abs(np.abs(v[:,0])-.018)<.006)*(v[:,1]>.17)*(n[:,2]>.3)*.8),v,(.029,.152,.094),.0065),4200)
    # pato-real
    f=U(.03,ell((0,.075,-.01),(.062,.055,.115),(-8,0,0)),cap((0,.100,.075),(0,.165,.090),.028,.022),ell((0,.185,.100),(.028,.028,.032)));f=U(.008,f,ell((0,.176,.142),(.015,.006,.026),(8,0,0)),sym(ell((.052,.088,-.025),(.018,.036,.088),(-10,0,0))),ell((0,.105,-.128),(.022,.012,.035),(-28,0,0)))
    B('pato',f,(-.09,.0,-.18),(.09,.23,.18),.0052,lambda v,n:olh(mixc(mixc(mixc(mixc(np.tile(hx('#b9b2a4'),(len(v),1))*(1+.10*ruido(v,240))[:,None],hx('#5e3423'),(v[:,2]>.055)*(v[:,1]<.135)*1.),hx('#f4f1e8'),(np.abs(v[:,1]-.139)<.005)*(v[:,2]>.05)*1.),hx('#14543c'),(v[:,1]>.144)*(v[:,2]>.05)*1.),hx('#d9b23a'),(v[:,2]>.128)*(v[:,1]>.15)*1.),v,(.0245,.195,.112),.0055),3600)
    # caracol
    es=lambda p:(lambda q:np.linalg.norm(q,axis=-1)-.034+.0028*np.cos(np.arctan2(q[...,1],q[...,2])+np.hypot(q[...,1],q[...,2])*330))((p-V(0,.050,-.010))*V(1.35,1,1))
    f=U(.004,U(.012,ell((0,.008,.0),(.014,.010,.062)),ell((0,.018,.055),(.011,.015,.014)),sym(cap((.005,.028,.060),(.013,.052,.070),.0026,.0034))),es)
    B('caracol',f,(-.04,-.01,-.07),(.04,.095,.08),.0032,lambda v,n:mixc(np.tile(hx('#b39a78'),(len(v),1))*(1+.14*ruido(v,330))[:,None],mixc(np.tile(hx('#c98f4c'),(len(v),1)),hx('#6a3f1e'),.5+.5*np.cos(np.arctan2(v[:,1]-.05,v[:,2]+.01)+np.hypot(v[:,1]-.05,v[:,2]+.01)*330)),(es(v)<.002)*1.),2600)
    # gaivota
    f=U(.03,ell((0,.150,-.01),(.055,.055,.110),(-14,0,0)),cap((0,.185,.065),(0,.235,.085),.030,.026),ell((0,.255,.095),(.030,.028,.034)));f=U(.008,f,cap((0,.247,.120),(0,.240,.165),.0095,.005),sym(ell((.050,.160,-.040),(.014,.036,.115),(-14,0,0))),sym(cap((.022,.10,-.0),(.024,.010,.01),.005,.005)),sym(ell((.024,.004,.022),(.016,.004,.022))))
    B('gaivota',f,(-.09,-.01,-.19),(.09,.30,.19),.0055,lambda v,n:olh(mixc(mixc(mixc(np.tile(hx('#f6f5f1'),(len(v),1)),hx('#a9b2b9'),(np.abs(v[:,0])>.040)*(v[:,1]>.12)*1.),hx('#1d1f22'),(np.abs(v[:,0])>.03)*(v[:,2]<-.115)*1.),hx('#e9b53a'),((v[:,2]>.127)|(v[:,1]<.095))*1.),v,(.026,.263,.108),.0055),3600)
    # galinha
    cr=U(.004,*[ell((0,.374-.004*abs(i-1),.088+.017*i),(.006,.016,.010)) for i in range(4)]);pa=sym(U(.004,cap((.034,.10,.0),(.036,.012,.005),.0075,.006),cap((.036,.009,.005),(.050,.005,.045),.006,.004),cap((.036,.009,.005),(.030,.005,.050),.006,.004),cap((.036,.009,.005),(.034,.005,-.025),.006,.004)));bi=ell((0,.324,.148),(.010,.009,.020),(12,0,0));ba=sym(ell((.007,.296,.134),(.006,.016,.009)))
    f=U(.035,ell((0,.175,-.015),(.082,.082,.125),(12,0,0)),cap((0,.215,.065),(0,.305,.098),.052,.031),ell((0,.332,.104),(.030,.032,.036)));f=U(.025,f,inter(cap((0,.225,-.11),(0,.345,-.185),.052,.034),lambda p:np.abs(p[...,0])-.026,.01));f=U(.006,f,sym(ell((.074,.182,-.030),(.016,.052,.090),(14,0,0))),cr,pa,bi,ba)
    B('galinha',disp(f,lambda p:.0016*np.sin(p[...,1]*230)*np.sin(p[...,2]*210)*(p[...,1]>.11)*(p[...,1]<.28)),(-.11,-.01,-.25),(.11,.41,.19),.0052,lambda v,n:olh(mixc(mixc(mixc(mixc(mixc(np.tile(hx('#a5552a'),(len(v),1))*(1+.16*ruido(v,170))[:,None],hx('#d08a3a'),np.clip((v[:,1]-.22)/.05,0,1)*(v[:,2]>.02)),hx('#2c211c'),np.clip((-.125-v[:,2])/.03,0,1)*np.clip((v[:,1]-.2)/.04,0,1)),hx('#c22a22'),((cr(v)<.004)|(ba(v)<.003)|((np.abs(v[:,1]-.332)<.016)&(v[:,2]>.112)&(np.abs(v[:,0])>.018)))*1.),hx('#d9a640'),((bi(v)<.002)|(v[:,1]<.092))*1.),hx('#7c3c1c'),(np.abs(v[:,0])>.075)*(np.sin(v[:,2]*150)>.2)*(v[:,1]>.12)*.6),v,(.0275,.338,.116),.0058),4600)
    # ovelha
    la=disp(U(.06,ell((0,.51,-.05),(.205,.205,.33)),ell((0,.60,.24),(.125,.14,.13))),lambda p:.011*np.sin(p[...,0]*62+np.sin(p[...,1]*40))*np.sin(p[...,1]*62+1)*np.sin(p[...,2]*62));cb=U(.03,cap((0,.66,.28),(0,.725,.38),.085,.070),ell((0,.735,.42),(.066,.072,.085)),ell((0,.690,.505),(.046,.044,.062)));tu=disp(ell((0,.800,.375),(.070,.045,.062)),lambda p:.007*np.sin(p[...,0]*90)*np.sin(p[...,2]*90))
    f=U(.010,la,cb,tu,sym(ell((.108,.745,.375),(.060,.018,.030),(0,0,-22))),sym(cap((.105,.38,.17),(.105,.03,.18),.044,.030)),sym(U(.03,cap((.11,.42,-.24),(.11,.22,-.28),.075,.042),cap((.11,.22,-.28),(.11,.03,-.26),.040,.030))),cap((0,.56,-.36),(0,.38,-.40),.030,.022))
    B('ovelha',f,(-.25,-.01,-.46),(.25,.88,.60),.0125,lambda v,n:olh(mixc(mixc(np.tile(hx('#e7dec9'),(len(v),1))*(1+.13*ruido(v,75))[:,None],hx('#6a5546'),(((np.minimum(la(v),tu(v))>.012)&(v[:,2]>.30))|(v[:,1]<.335+.02*np.sin(v[:,0]*150)))*1.),hx('#2a201b'),((v[:,1]<.045)|((v[:,2]>.545)&(v[:,1]<.70)&(np.abs(v[:,0])<.018)))*1.),v,(.063,.757,.448),.0165),5600)
    # sardão
    f=U(.012,ell((0,.036,-.01),(.031,.024,.080)),ell((0,.042,.098),(.0235,.018,.034)),cap((0,.036,.05),(0,.040,.085),.021,.018),cap((0,.033,-.07),(.022,.020,-.17),.019,.012),cap((.022,.020,-.17),(-.014,.012,-.27),.012,.007),cap((-.014,.012,-.27),(.020,.008,-.36),.007,.003));f=U(.006,f,sym(cap((.022,.034,.045),(.056,.026,.055),.010,.008)),sym(cap((.056,.026,.055),(.060,.006,.078),.007,.006)),sym(ell((.062,.004,.086),(.011,.004,.013))),sym(cap((.022,.032,-.060),(.060,.028,-.045),.012,.009)),sym(cap((.060,.028,-.045),(.062,.006,-.075),.008,.006)),sym(ell((.066,.004,-.078),(.013,.004,.012))))
    B('sardao',f,(-.09,-.005,-.38),(.09,.07,.145),.0038,lambda v,n:olh(mixc(mixc(mixc(np.tile(hx('#5f8f34'),(len(v),1))*(1+.10*ruido(v,300))[:,None],hx('#1f2a14'),(np.sin(v[:,0]*330)*np.sin(v[:,2]*230)>.25)*.65),hx('#d8d69a'),np.clip((.026-v[:,1])/.01,0,1)*(np.abs(v[:,0])<.028)*(v[:,2]>-.08)),hx('#2f7fc0'),((np.abs(v[:,0])>.022)&(np.abs(v[:,1]-.036)<.006)&(np.abs(v[:,2])<.05)&(np.sin(v[:,2]*260)>.3))*.9),v,(.0205,.047,.110),.0068),4200)
    # javali
    f=U(.08,ell((0,.36,-.10),(.15,.18,.28)),ell((0,.40,.10),(.15,.20,.18)),ell((0,.36,.32),(.10,.12,.16)),cap((0,.33,.40),(0,.29,.55),.070,.045));f=U(.02,f,ell((0,.29,.585),(.043,.038,.014)),sym(ell((.085,.50,.24),(.030,.070,.018),(-20,0,-20))),sym(cap((.085,.28,.12),(.085,.02,.13),.052,.028)),sym(U(.03,ell((.09,.28,-.24),(.065,.12,.10)),cap((.09,.20,-.27),(.09,.02,-.25),.042,.028))),ell((0,.55,.02),(.035,.05,.26)),cap((0,.42,-.37),(0,.24,-.41),.014,.010));f=U(.004,f,sym(cap((.046,.285,.50),(.066,.335,.51),.011,.004)))
    B('javali',disp(f,lambda p:.004*np.sin(p[...,1]*90+p[...,2]*70)),(-.22,-.02,-.45),(.22,.66,.62),.013,lambda v,n:olh(mixc(mixc(np.tile(hx('#5a4636'),(len(v),1))*(1+.22*ruido(v,60))[:,None],hx('#2e241c'),((v[:,1]>.52)|(v[:,1]<.13))*.8),hx('#f0e8d6'),(sym(cap((.046,.285,.50),(.066,.335,.51),.011,.004))(v)<.004)*1.),v,(.080,.415,.415),.016),4600)
    # minhoca
    pts=[(np.sin(i*.75)*.028,.009+.004*np.sin(i),-.085+i*.017) for i in range(11)]
    B('minhoca',U(.003,*[cap(pts[i],pts[i+1],.0075+.001*(4<i<7),.0075+.001*(4<i<7)) for i in range(10)]),(-.05,-.005,-.10),(.05,.03,.10),.003,lambda v,n:np.tile(hx('#c07a6a'),(len(v),1))*(1+.12*np.sin(v[:,2]*900))[:,None],1600)
    pack('/root/game/assets/bichos.bin',M);return 'bichos',{k:len(m['i'])//3 for k,m in M.items()}
if __name__=='__main__':
    q=sys.argv[1:];
    with Pool(4) as p:
        if not q or 'cao' in q:print(*cao())
        if not q or 'bichos' in q:print(*bichos())
        q=[k for k in q if k in G]
        if not q and len(sys.argv)>1:sys.exit()
        for r in p.imap_unordered(pessoa,[(k,G[k]) for k in (q or G)]): print(*r)
