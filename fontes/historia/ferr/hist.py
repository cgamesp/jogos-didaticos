# Esculpe as personagens históricas, os figurantes e a roupa da menina em cada época.
import sys;sys.path.insert(0,'/home/user/hist/ferr')
from base import *
OUT='/home/user/hist/game/assets/'
smoo=lambda a,b,t:(lambda q:q*q*(3-2*q))(np.clip((t-a)/(b-a),0,1))
def peso1(m,b): n=len(m['p']);m['w']=np.tile([255,0,0,0],(n,1));m['j']=np.full((n,4),b);return m
def mistura(m,pares): # pares: [(osso, peso por vértice)]
    n=len(m['p']);W=np.zeros((n,14))
    for b,w in pares: W[:,b]+=w
    o=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,o,1);w=w/np.maximum(w.sum(1,keepdims=True),1e-6);w=np.round(w*255).astype(int);w[:,0]+=255-w.sum(1);m['w'],m['j']=w,o;return m
def juntas(ad,omb=1.):
    if not ad: d=dict(hip=(0,.735,0),spine=(0,.86,-.005),neck=(0,1.125,-.012),head=(0,1.19,0),sh=(.128,1.075,-.01),el=(.215,.885,-.02),wr=(.285,.70,.025),th=(.068,.715,0),kn=(.076,.405,.012),an=(.08,.095,-.012))
    else: d=dict(hip=(0,.93,0),spine=(0,1.09,-.005),neck=(0,1.44,-.015),head=(0,1.50,0),sh=(.178*omb,1.385,-.012),el=(.262*omb,1.115,-.025),wr=(.325*omb,.87,.035),th=(.088,.90,0),kn=(.095,.50,.015),an=(.10,.10,-.012))
    return {k:V(*v) for k,v in d.items()}
EYE=dict(x=.0335,y=-.002,z=.0655,r=.0205,w=.0165,up=.0082,lo=.0062,sl=.06)
# ---------------------------------------------------------------- cabeça de adulto
def cabeca(P,J,M):
    pele=hx(P['pele']);ch=hx(P['cabelo']);fem=P.get('fem',0);H=V(0,1.612,.018);hs=1.0;j=P.get('queixo',.5 if not fem else 0);nz=P.get('nariz',1.);nl=P.get('narizc',1.)
    X=lambda x,y,z:(H[0]+x*hs,H[1]+y*hs,H[2]+z*hs);gordo=P.get('cheio',0)
    cr=ell(X(0,.034,-.018),(.0985,.108,.118))
    fa=ell(X(0,-.034,.020),(.075+.006*gordo,.088,.073));f=U(.038,cr,fa)
    f=U(.026,f,ell(X(0,-.100-.006*j,.046),(.030+.010*j,.021+.004*j,.027)),sym(cap(X(.060+.004*j,-.048,.0),X(.030,-.098,.036),.020+.004*j,.019)))
    f=U(.020,f,sym(ell(X(.043,-.028,.052),(.029+.005*gordo,.023+.006*gordo,.026)))) # maçãs do rosto
    f=U(.020,f,ell(X(0,-.066,.064),(.028,.024,.021)))
    if not fem: f=U(.014,f,sym(cap(X(.012,.0245,.080),X(.050,.0235,.066),.0075,.0070)))
    e=EYE
    ol=lambda p:np.stack([np.abs(p[...,0]-H[0])/hs-e['x'],(p[...,1]-H[1])/hs-e['y'],(p[...,2]-H[2])/hs],-1)
    f=U(.012,sub(f,sym(ell(X(e['x'],e['y']+.001,.096),(.022,.0135,.017))),.012),lambda p:(lambda q:(np.sqrt(q[...,0]**2+q[...,1]**2+(q[...,2]-e['z'])**2)-(e['r']+.0028))*hs)(ol(p)))
    def fenda(p):
        q=ol(p);x=q[...,0];y=q[...,1]-e['sl']*x;k=1-(x/e['w'])**2;return np.maximum(np.maximum(y-e['up']*k,-e['lo']*k-y)*.75,.055-q[...,2])*hs
    f=sub(f,fenda,.0016)
    nar=U(.010,cap(X(0,.010,.080),X(0,-.0335*nl,.0985+.007*nz),.0058*nz,.0092*nz),sym(ell(X(.0094*nz,-.0365*nl,.0915),(.0072*nz,.0068,.0100))),ell(X(0,-.0385*nl,.0965),(.0055,.0045,.0090)))
    f=U(.011,f,nar)
    ly=-.0665;B=1.12 if fem else 1.
    lab=U(.005,capz(X(-.013,ly+.0040,.0838),X(.013,ly+.0040,.0838),.0044*B,.0044*B,1.1),capz(X(-.010,ly-.0062,.0832),X(.010,ly-.0062,.0832),.0052*B,.0052*B,1.));f=U(.010,f,lab)
    f=sub(f,lambda p:np.maximum(np.abs(p[...,1]-(H[1]+ly-.0008+3.2*(p[...,0]**2)))-.0009,np.maximum(np.abs(p[...,0])-.0245,.070-(p[...,2]-H[2]))),.003)
    f=U(.008,f,sym(lambda p:smax(ell(X(.0935,-.010,-.012),(.011,.031,.019),(0,16,-7))(p),-ell(X(.105,-.007,-.004),(.009,.020,.011))(p),.006)))
    f=U(.034,f,capz(J['neck']-V(0,.06,.01),V(0,H[1]-.075,-.012),.057 if not fem else .046,.054 if not fem else .043,.95))
    def cor(v,n):
        q=(v-H)/hs;c=np.tile(pele,(len(v),1));r=pele*V(1.0,.80,.74)
        c=mixc(c,r,(.55 if fem else .38)*np.exp(-(((np.abs(q[:,0])-.046)/.024)**2+((q[:,1]+.034)/.021)**2))*(q[:,2]>.02));c=mixc(c,r,.45*np.exp(-((q[:,0]/.015)**2+((q[:,1]+.034)/.013)**2))*(q[:,2]>.08));c=mixc(c,r*.92,.45*(np.abs(q[:,0])>.088)*(q[:,1]<.03))
        if P.get('sombra'): # barba feita
            B_=np.clip((-.040-q[:,1])/.018,0,1)*np.clip((q[:,2]+.01)/.03,0,1);c=mixc(c,pele*.62+V(.03,.05,.07),P['sombra']*B_*(q[:,1]>-.14))
        return c
    m=malha(f,H-V(.14,.23,.17),H+V(.14,.17,.15),.0027,cor);v=m['p'];t=np.clip((v[:,1]-(J['neck'][1]-.02))/.06,0,1);mistura(m,[(2,t),(1,1-t)]);m['mat']='pele';m['u']=np.c_[(v-H)[:,0]/.28+.5,(v-H)[:,1]/.28+.5];M['cabeca']=m
    # cabelo
    es=P.get('penteado','curto');ang=lambda p:np.arctan2(p[...,0],p[...,2]-H[2]+.03)
    def fio(p,a=.0012): q=ang(p);return a*np.sin(q*44+np.sin(p[...,1]*38)*1.4)+a*.55*np.sin(q*93+p[...,1]*50)
    def corc(v,n):
        q=ang(v);t=.5+.5*np.sin(q*44+np.sin(v[:,1]*38)*1.4);return mixc(np.tile(ch*.62,(len(v),1)),ch*1.22,.65*t+.35*(.5+.5*np.sin(q*93+v[:,1]*50)))
    if es!='careca':
        c0=ell(X(0,.036,-.019),(.1080,.1165,.1265))
        if es=='romano': cut=ell(X(0,-.050,.112),(.090,.112,.074));topo=ell(X(0,.075,.060),(.072,.028,.040),(18,0,0))
        elif es=='franja': cut=ell(X(0,-.048,.110),(.084,.100,.070));topo=ell(X(0,.078,.058),(.070,.030,.044),(16,0,0))
        elif es=='calvo': cut=ell(X(0,.060,.075),(.088,.115,.125));topo=None
        elif fem: cut=ell(X(0,-.028,.112),(.078,.112,.080));topo=None
        else: cut=ell(X(0,-.034,.112),(.081,.114,.078));topo=None
        cc=sub(c0,cut,.010);cc=sub(cc,sym(ell(X(.108,-.016,.004),(.026,.036,.026))),.008) if es in('romano','curto','calvo') else cc
        if topo: cc=U(.012,cc,topo)
        L=dict(curto=-.052,romano=-.050,calvo=-.055,franja=-.10,medio=-.115,comprido=-.20,coque=-.06,tranca=-.06)[es]
        if es in('franja','medio','comprido'):
            k=abs(L)
            lad=U(.02,sym(ell(X(.086,L*.55,-.012),(.027,k*.60+.02,.052))),ell(X(0,L*.55,-.070),(.088,k*.62+.02,.046)))
            cc=U(.022,cc,lad);cc=sub(cc,ell(X(0,-.075,.090),(.070,.12,.078)),.008)
            cc=inter(cc,lambda p:(H[1]+L*1.05)-p[...,1]+.006*np.sin(ang(p)*13),.010)
        else: cc=inter(cc,lambda p:(H[1]+L)-p[...,1]+.35*(p[...,2]-H[2]),.012)
        if es=='coque': cc=U(.012,cc,ell(X(0,.035,-.150),(.045,.045,.036)))
        if es=='romano': cc=disp(cc,lambda p:.0032*np.sin(p[...,0]*130+np.sin(p[...,1]*70)*1.6)*np.sin(p[...,1]*85+p[...,2]*60))
        if P.get('chapeu') in('barrete','gorro','turbante','cogula','chaperon','feltro','palha','veu') or 'nasal' in P.get('ac',[]): cc=inter(cc,lambda p:p[...,1]-(H[1]+.058),.01)
        a=.0022 if es in('medio','comprido','franja') else .0014
        m=peso1(malha(disp(cc,lambda p:fio(p,a)),H-V(.16,.26,.21),H+V(.16,.18,.15),.0037,corc),2);m['mat']='cabelo';M['cabelo']=m
        if es=='tranca':
            o=V(*X(0,-.045,-.120));m=peso1(malha(U(.004,*[ell(o+V((-1)**i*.009,-.026*i,-.012-.002*i),(.021-.0008*i,.022,.018)) for i in range(11)]),o-V(.05,.33,.07),o+V(.05,.05,.05),.0045,corc),2);m['mat']='cabelo';M['tranca']=m
    b=P.get('barba');cb=hx(P.get('corbarba',P['cabelo']))
    corb=lambda v,n:mixc(np.tile(cb*1.15,(len(v),1)),cb*.58,.5+.5*np.sin(v[:,0]*310+np.sin(v[:,1]*85)*2.2))
    if b:
        rug=lambda p:.0013*np.sin(p[...,0]*310+np.sin(p[...,1]*85)*2.2)
        P_=[]
        if b in('curta','media','longa'):
            q=inter(lambda p:f(p)-dict(curta=.007,media=.013,longa=.014)[b],lambda p:np.maximum(p[...,1]-(H[1]-.050+.42*np.maximum(np.abs(p[...,0])-.042,0)*2.2),-(p[...,2]-H[2]-.004)),.010)
            q=inter(q,lambda p:(H[1]-.150)-p[...,1],.01)
            if b=='media': q=U(.018,q,ell(X(0,-.125,.052),(.044,.040,.034)))
            if b=='longa': q=U(.022,q,ell(X(0,-.128,.056),(.050,.046,.036)),cap(X(0,-.135,.058),X(0,-.225,.062),.040,.012))
            P_.append(sub(q,ell(X(0,ly-.001,.100),(.0235,.0085,.030)),.006))
        if b in('pera','media','longa'): P_.append(U(.006,cap(X(0,-.083,.0835),X(0,-.112,.082),.0085,.011),cap(X(0,-.112,.082),X(0,-.142 if b=='pera' else -.13,.084),.010,.0035)))
        if b!='curta0': P_.append(sym(U(.006,cap(X(.002,-.0535,.0935),X(.021,-.0585,.0850),.0048,.0052),cap(X(.021,-.0585,.0850),X(*((.037,-.052,.074) if b in('pera','bigode') else (.032,-.072,.076))),.0052,.0022))))
        m=peso1(malha(disp(U(.006,*P_),rug),H-V(.12,.28,.03),H+V(.12,-.02,.15),.0034,corb),2);m['mat']='cabelo';M['barba']=m
    return H,f
# ---------------------------------------------------------------- chapéus esculpidos
def chapeu(P,H,M):
    T=P.get('chapeu')
    if not T:return
    X=lambda x,y,z:(H[0]+x,H[1]+y,H[2]+z);c=hx(P.get('corch','#c9a873'));rn=lambda v,k=.08:(1+k*ruido(v,60))[:,None];mat='roupa';lo,hi=V(.2,.10,.24),V(.2,.26,.22)
    if T=='turbante':
        f=ell(X(0,.085,-.016),(.112,.082,.124))
        for i,(rx,rz,y) in enumerate([(-14,16,.062),(-14,-16,.062),(-6,24,.088),(-6,-24,.088),(-2,8,.110),(0,-9,.122)]): f=U(.004,f,tor(X(0,y,-.016),.108-.012*(i//2)*1.2,.021,(rx,0,rz),(1,1,1.12)))
        col=lambda v,n:np.tile(c,(len(v),1))*rn(v,.05)
    elif T=='chaperon': # chapeirão borgonhês do Infante
        ro=tor(X(0,.070,-.012),.128,.037,(-9,0,0),(1,.95,1.10));f=U(.02,ro,ell(X(0,.092,-.020),(.112,.060,.120)))
        f=U(.018,f,ell(X(-.02,.135,-.02),(.090,.040,.095),(0,0,14)),capz(X(.120,.07,-.05),X(.150,-.13,-.055),.030,.040,.55));f=disp(f,lambda p:.0035*np.sin(np.arctan2(p[...,0],p[...,2]-H[2])*17+p[...,1]*40));lo=V(.24,.24,.24)
        col=lambda v,n:np.tile(c,(len(v),1))*rn(v,.12)
    elif T=='gorro': # gorro baixo do séc. XVI
        f=U(.014,ell(X(0,.100,-.026),(.138,.040,.150),(-9,0,0)),inter(ell(X(0,.062,-.018),(.116,.060,.128)),lambda p:(H[1]+.050)-p[...,1],.006));col=lambda v,n:np.tile(c,(len(v),1))*rn(v,.10)
    elif T=='barrete':
        f=U(.02,inter(ell(X(0,.060,-.018),(.114,.090,.127)),lambda p:(H[1]+.045)-p[...,1],.006),cap(X(0,.13,-.05),X(.09,.10,-.12),.05,.018));col=lambda v,n:np.tile(c,(len(v),1))*rn(v,.08)
    elif T=='cogula': # touca de malha, deixa só o rosto à vista
        f=U(.03,ell(X(0,.030,-.018),(.112,.122,.130)),ell(X(0,-.06,-.004),(.092,.085,.092)),capz(X(0,-.10,-.02),X(0,-.20,-.024),.082,.128,.85))
        f=sub(f,ell(X(0,-.022,.105),(.066,.088,.070)),.008);col=lambda v,n:np.tile(c,(len(v),1));mat='malha';lo=V(.22,.30,.22);hi=V(.22,.2,.2)
    elif T=='veu': # véu branco e toucado
        f=lambda p:np.abs(U(.03,ell(X(0,.036,-.018),(.118,.122,.134)),capz(X(0,-.05,-.040),X(0,-.33,-.075),.110,.165,.62))(p))-.0045
        f=sub(f,ell(X(0,-.055,.130),(.083,.142,.125)),.006);f=sub(f,lambda p:-(p[...,2]*-1+H[2]+.04)-.0*p[...,1]+np.maximum(0,p[...,1]-(H[1]-.09))*9,.004)
        f=inter(f,lambda p:(H[1]-.32)-p[...,1]+.012*np.sin(p[...,0]*60),.006);f=disp(f,lambda p:.004*np.sin(p[...,0]*75)*np.clip((H[1]-p[...,1])*6,0,1));col=lambda v,n:np.tile(c,(len(v),1))*rn(v,.03);lo=V(.24,.36,.26);hi=V(.24,.2,.2)
    elif T=='palha':
        f=U(.014,inter(ell(X(0,.066,-.018),(.120,.105,.134)),lambda p:(H[1]+.062)-p[...,1],.008),lambda p:np.maximum(np.abs(p[...,1]-(H[1]+.064)+.10*(np.hypot(p[...,0],p[...,2]-H[2]+.018)-.12))-.005,np.hypot(p[...,0],p[...,2]-H[2]+.018)-.225));lo=V(.26,.05,.28);hi=V(.26,.2,.24)
        col=lambda v,n:np.tile(c,(len(v),1))*(1+.12*np.sin(np.hypot(v[:,0],v[:,2]-H[2]+.018)*850))[:,None]
    elif T=='feltro': # chapéu de aba larga do séc. XVII
        f=U(.012,inter(ell(X(0,.066,-.018),(.112,.125,.124)),lambda p:np.maximum((H[1]+.058)-p[...,1],p[...,1]-(H[1]+.165)),.012),lambda p:np.maximum(np.abs(p[...,1]-(H[1]+.062)-.45*np.maximum(0,p[...,0])*np.maximum(0,p[...,0])*6)-.005,np.hypot(p[...,0],p[...,2]-H[2]+.018)-.215));lo=V(.25,.03,.27);hi=V(.25,.22,.24);col=lambda v,n:np.tile(c,(len(v),1))*rn(v,.06)
    m=peso1(malha(f,H-lo,H+hi,.0050,col),2);m['mat']=mat;M['chapeu']=m
# ---------------------------------------------------------------- corpo e roupa
def corpo(P,J,M,ad):
    k=1.28 if ad else 1.;b=P.get('largo',1.);fem=P.get('fem',1 if not ad else 0);pele=hx(P['pele']);pan=P.get('barriga',0.);sk=.90 if (ad and not fem) else 1.
    seg=dict(a=(J['sh'],J['el']),b=(J['el'],J['wr']))
    def pesos_braco(v,t): # t: 0 tronco, 1 braço
        L=[];s=np.where(v[:,0]>0,1,-1)
        d=J['wr']-J['el'];q=np.c_[np.abs(v[:,0]),v[:,1:]]-J['el'];u=smoo(-.035*k,.045*k,(q@d)/np.linalg.norm(d))
        for lado,(A,B) in((1,(3,4)),(-1,(5,6))): z=(s==lado);L+=[(A,t*(1-u)*z),(B,t*u*z)]
        return L
    def pesos_tronco(v,t):
        y=v[:,1];h=1-smoo(J['hip'][1]-.02*k,J['spine'][1]+.07*k,y);return[(0,t*h),(1,t*(1-h))]
    def pesos_saia(v,t,forca=.62):
        y=v[:,1];a=smoo(J['hip'][1],J['hip'][1]-.36*k,y)*forca;e=smoo(-.10*k,.10*k,v[:,0]);return[(0,t*(1-a)),(7,t*a*e),(9,t*a*(1-e))]
    prega=lambda a,f1:lambda p:a*np.sin(p[...,1]*f1+np.sin(p[...,0]*f1*.5)*1.5+np.sin(p[...,2]*f1*.6))
    tr=U(.05,capz(J['spine']+V(-.052*k*b,.13*k,0),J['spine']+V(.052*k*b,.13*k,0),.074*k*b*sk*1.06,.074*k*b*sk*1.06,.86),capz(J['hip']+V(-.035*k,.055,.0),J['hip']+V(.035*k,.055,0),.084*k*b*sk,.084*k*b*sk,.88),cap(J['sh']*[-1,1,1]+V(.02,-.012,0),J['sh']+V(-.02,-.012,0),.046*k),ell(J['spine']+V(0,-.02,.02+.04*pan),(.088*k*b*sk,.11*k,(.075+.05*pan)*k)))
    if not (fem and ad): tr=U(.045,tr,capz(J['hip']+V(-.040*k*b,.03*k,0),J['hip']+V(.040*k*b,.03*k,0),.080*k*b,.080*k*b,.86),capz(J['spine']+V(-.040*k*b,.0,0),J['spine']+V(.040*k*b,.0,0),(.083 if ad else .080)*k*b,(.083 if ad else .080)*k*b,.86))
    if ad: tr=U(.05,tr,sym(cap(J['sh']+V(-.03,.0,0),J['neck']+V(.035,.012,-.01),.040,.030)))
    if fem and ad: tr=U(.03,tr,sym(ell(J['spine']+V(.062,.135,.070),(.056,.060,.050))))
    man=P.get('manga',1.);ml=P.get('mangalarga',0);e2=J['sh']+(J['el']-J['sh'])*min(1,man*2);w2=J['el']+(J['wr']-J['el'])*max(0,(man-.5)*2)
    br=cap(J['sh'],e2,.047*k,(.038+.02*ml*(man<=.5))*k)
    if man>.5: br=U(.02,br,cap(J['el'],w2,.038*k,(.032+.052*ml)*k))
    if man>.5 and ml>.3: br=sub(br,cap(w2-(w2-J['el'])*.12,w2+(w2-J['el'])*.4,(.024+.046*ml)*k,(.034+.05*ml)*k),.006)
    cam=U(.03,tr,sym(br));cam=disp(cam,prega(.0013*k,70/k))
    cam=sub(cam,ell(J['neck']+V(0,.042*k,.018*k),(.048*k,.052*k,.055*k)),.008);cam=inter(cam,lambda p:(J['hip'][1]-.02)-p[...,1],.012)
    c1=hx(P['cor']);c2=hx(P.get('cor2',P['cor']));c3=hx(P.get('saiacor',P['cor']));hem=J['hip'][1]-(J['hip'][1]-.02)*P.get('saia',0.);cf=P.get('faixa')
    mx=lambda P_: P.get('mat','roupa')
    def pinta(v,c0,borda=True):
        c=np.tile(c0,(len(v),1))*(1+.06*ruido(v,130/k))[:,None]
        pass
        if P.get('pelo'): c=c*(1+.30*ruido(v,45)*ruido(v*[1,1,1.3],95))[:,None];c=mixc(c,c2,(ruido(v,24)>.40)*.75)
        return c
    bd={}
    if cf: bd['camisola']=[*w2.tolist(),.050*k*(1+ml),*(J['neck']+V(0,.02*k,.01)).tolist(),.072*k,cf,P.get('abotoa')];bd['saia']=[hem+P.get('faixal',.045)*k,cf,P.get('frente')]
    if P.get('manto') and P.get('mantob'): fu=.12*k+(1-P.get('mantol',1.))*.7*k;bd['manto']=[P.get('mantoab',1.45)-.10,fu+.05*k,J['neck'][1]-.02*k,P['mantob']]
    P['band']=bd;P['pad']=[1,P['riscas'],P['cor2']] if P.get('riscas') else [2,85,P['cor2']] if P.get('quadros') else None
    lo=V(-.46*k if not ad else -.52,J['hip'][1]-.10*k,-.22*k);hi=V(.46*k if not ad else .52,J['neck'][1]+.08*k,.25*k)
    nomat=P.get('mat','roupa')
    def corm(v,n):
        c=pinta(v,c1)
        return c
    m=malha(cam,lo,hi,.0068*k,corm);v=m['p'];d=tr(v)-sym(br)(v);t=np.clip(d/(.030*k)+.5,0,1);t=np.where(v[:,1]>J['sh'][1]-.055*k,np.clip((np.abs(v[:,0])-J['sh'][0]*.62)/(.05*k),0,1),t);mistura(m,pesos_tronco(v,1-t)+pesos_braco(v,t));m['mat']=nomat;M['camisola']=m
    # saia / túnica / hábito
    if P.get('saia'):
        ab=P.get('roda',.10);R0=.096*k*b*1.04;npl=P.get('pregas',11);am=P.get('fundo',.010)
        def saia(p):
            y=p[...,1];t=np.clip((J['hip'][1]+.05*k-y)/(J['hip'][1]+.05*k-hem),0,1.2);an=np.arctan2(p[...,0],p[...,2]);R=R0*1.12+ab*k*t**.85+am*k*t*np.sin(an*npl+np.sin(an*3)*1.2+t*1.5)+.3*am*k*t*np.sin(an*npl*2.3+1)
            return (np.hypot(p[...,0]/1.16,p[...,2]/.92)-R)*.72
        s=inter(saia,lambda p:np.maximum(hem-p[...,1]+.006*np.sin(np.arctan2(p[...,0],p[...,2])*7),p[...,1]-(J['hip'][1]+.075*k)),.010)
        s=sub(s,lambda p:np.maximum(saia(p)+.014*k,p[...,1]-(hem+.10*k)),.006)
        def cs(v,n):
            c=pinta(v,c3)
            return c
        e=(R0+ab*k)*1.35+.03
        m=malha(s,V(-e,hem-.03,-e),V(e,J['hip'][1]+.11*k,e),.0078*k,cs);mistura(m,pesos_saia(m['p'],np.ones(len(m['p']))));m['mat']=P.get('saiamat',nomat);M['saia']=m
    # sobreveste sem mangas
    if P.get('sobre'):
        cs0=hx(P['sobre']);hs_=J['hip'][1]-(J['hip'][1]-.02)*P.get('sobrel',.5)
        def sb(p):
            y=p[...,1];t=np.clip((J['hip'][1]+.05*k-y)/(J['hip'][1]-hs_),0,1.2);an=np.arctan2(p[...,0],p[...,2]);R=.096*k*b*1.25+(P.get('roda',.10)+.02)*k*t**.85+.010*k*t*np.sin(an*9+1.);return (np.hypot(p[...,0]/1.16,p[...,2]/.92)-R)*.72
        g=U(.03,lambda p:tr(p)-.012*k,inter(sb,lambda p:p[...,1]-(J['hip'][1]+.08*k),.01));g=inter(g,lambda p:hs_-p[...,1],.008);g=sub(g,ell(J['neck']+V(0,.045*k,.02*k),(.062*k,.075*k,.070*k)),.008);g=sub(g,sym(cap(J['sh']+V(.004,.05,0)*k,J['sh']+V(.012,-.10,0)*k,.052*k,.058*k)),.010)
        m=malha(g,V(-.34*k,hs_-.03,-.34*k),V(.34*k,J['neck'][1]+.06*k,.34*k),.0074*k,lambda v,n:np.tile(cs0,(len(v),1))*(1+.05*ruido(v,120))[:,None]);v=m['p'];z=v[:,1]<J['hip'][1];u=z*1.;mistura(m,pesos_tronco(v,1-u)+pesos_saia(v,u));m['mat']='sobre';M['sobre']=m
    # calças ou meias
    lg=P.get('perna',1.);kn=J['kn'];pe=J['th']+(kn-J['th'])*min(1,lg*2);pe2=kn+(J['an']+V(0,.02,0)-kn)*max(0,(lg-.5)*2);cp=hx(P.get('calcas','#6a5a48'));jus=P.get('justas',0)
    cal=U(.03,capz(J['hip']+V(-.035*k,.02,0),J['hip']+V(.035*k,.02,0),.088*k*b*sk,.088*k*b*sk,.9),sym(U(.02,cap(J['th']+V(.002,0,0),pe,.072*k,(.058-.010*jus)*k),cap(kn if lg>.5 else pe,pe2 if lg>.5 else pe+V(0,-.004,0),(.052-.010*jus if lg>.5 else .060)*k,(.048-.016*jus if lg>.5 else .060)*k))))
    if P.get('saia',0)>.3: q0=cal;cal=lambda p:q0(p)+.012*k
    if P.get('bombacha'): cal=U(.03,cal,sym(ell(J['th']+V(.012,-.17,.0),(.092,.17,.095))))
    if lg<=.5: cal=inter(cal,lambda p:pe[1]+.004-p[...,1],.008)
    cal=inter(disp(cal,prega(.0018*k,70/k)),lambda p:p[...,1]-(J['hip'][1]+.085*k),.01)
    segP={0:(J['hip']+V(-.03,.03,0),J['hip']+V(.03,.03,0)),7:(J['th'],J['kn']),8:(J['kn'],J['an']),9:(J['th']*[-1,1,1],J['kn']*[-1,1,1]),10:(J['kn']*[-1,1,1],J['an']*[-1,1,1])}
    if not(P.get('saia',0)>.93):
        m=malha(cal,V(-.27*k,0,-.22*k),V(.27*k,J['hip'][1]+.13*k,.25*k),.0076*k,lambda v,n:np.tile(cp,(len(v),1))*(1+.09*ruido(v,200))[:,None]);m['w'],m['j']=pesos(m['p'],segP);m['mat']=P.get('calcasmat','roupa');M['calcas']=m
        if lg<=.66:
            an=J['an'];pn=sym(U(.02,cap(J['th'],kn,.056*k,.042*k),cap(kn,kn+(an-kn)*.45+V(0,0,-.008),.041*k,.041*k),cap(kn+(an-kn)*.45+V(0,0,-.008),an,.041*k,.028*k),ell(kn+V(0,.004,.014*k),(.028*k,.034*k,.026*k))));me=P.get('meias')
            m=malha(pn,V(-.2*k,.05,-.12*k),V(.2*k,kn[1]+.2*k,.14*k),.0062*k,lambda v,n:np.tile(hx(me) if me else pele,(len(v),1)));m['w'],m['j']=pesos(m['p'],segP);m['mat']='roupa' if me else 'pele';M['pernas']=m
    # mãos
    w0=J['wr'];dr=(J['wr']-J['el'])/np.linalg.norm(J['wr']-J['el']);q=w0+dr*.018*k
    mao=U(.012,cap(J['el'],w0,.030*k,.0215*k),ell(q+dr*.028*k,(.018*k,.036*k,.028*k),(8,0,22)));d2=dr*.052*k;fe=P.get('punho',0)
    for i,(zz,l) in enumerate([(-.021,.030),(-.007,.037),(.008,.038),(.021,.034)]):
        a0=q+d2+V(0,0,zz*k)
        if fe: a1=a0+dr*l*k*.40+V(-.010,0,.0)*k;mao=U(.006,mao,cap(a0,a1,.0086*k),cap(a1,a1+V(-.030,.012,0)*k,.0084*k,.0078*k))
        else: mao=U(.006,mao,cap(a0,a0+dr*l*k*.55+V(-.004,-.0,.002)*k,.0082*k),cap(a0+dr*l*k*.55+V(-.004,0,.002)*k,a0+dr*l*k+V(-.012,-.002,.004)*k,.0078*k,.0066*k))
    mao=U(.009,mao,cap(q+dr*.012*k+V(-.004,0,.020*k),q+dr*.045*k+V(-.012,0,.045 if not fe else .030)*k,.0098*k,.0076*k))
    if man<.5: mao=U(.02,mao,cap(J['sh'],J['el'],.040*k if not fem else .036*k,.031*k))
    cl=P.get('luvas');m=malha(sym(mao),V(-.45*k,J['wr'][1]-.16*k,-.12*k),V(.45*k,J['sh'][1]+.05,.14*k),.0050*k,lambda v,n:np.tile(hx(cl) if cl else pele,(len(v),1)));mistura(m,pesos_braco(m['p'],np.ones(len(m['p']))));m['mat']=P.get('luvasmat','roupa') if cl else 'pele';M['maos']=m
    # calçado
    an=J['an'];alt=P.get('cano',.028 if P.get('sandalia') else .075);cb=hx(P.get('botas','#6a4429'));sand=P.get('sandalia',0)
    bo=U(.022,cap(an+V(0,alt*k,0),an+V(0,-.01,0),(.044 if alt<.12 else .050)*k,.041*k),ell(an+V(.004,-.040*k,.050*k),(.044*k,.040*k,.096*k)),ell(an+V(.004,-.045*k,.096*k),(.041*k,.034*k,.050*k)));bo=inter(bo,lambda p:np.maximum(.012-p[...,1],p[...,1]-(an[1]+alt*k)),.006)
    so=inter(lambda p:np.maximum(bo(p*[1,0,1]+V(0,.045*k,0))-.004,np.abs(p[...,1]-.012)-.012),lambda p:p[...,2]*0-1)
    def cbo(v,n):
        c=np.tile(cb,(len(v),1))*(1+.10*ruido(v,120))[:,None]
        return mixc(c,cb*.45,(v[:,1]<.022)*1.)
    m=malha(sym(U(.003,bo,so)),V(-.21*k,-.01,-.13*k),V(.21*k,an[1]+(alt+.04)*k,.2*k),.0062*k,cbo);v=m['p'];e=v[:,0]>0;t=smoo(an[1]+.05*k,an[1]+.01*k,v[:,1]);mistura(m,[(11,t*e),(8,(1-t)*e),(12,t*(1-e)),(10,(1-t)*(1-e))]);m['mat']=P.get('botasmat','couro');M['botas']=m
    # cinto
    if P.get('cinto'):
        y=J['hip'][1]+.055*k;ref=lambda p:np.minimum(cam(p),M_s(p))
        M_s=(lambda p:saia(p)) if P.get('saia') else (lambda p:cam(p))
        if P.get('sobre'): ref=g
        c=inter(lambda p:ref(p)-.007*k,lambda p:np.abs(p[...,1]-y-.06*p[...,2])-.017*k*P.get('cintol',1.),.005);c=inter(c,lambda p:np.abs(p[...,0])-.158*k*b,.004)
        m=malha(c,V(-.25*k,y-.07*k,-.25*k),V(.25*k,y+.07*k,.25*k),.0056*k,hx(P['cinto']));mistura(m,pesos_tronco(m['p'],np.ones(len(m['p']))));m['mat']='couro';M['cinto']=m
    # manto pelas costas
    if P.get('manto'):
        cm=hx(P['manto']);cm2=hx(P.get('mantof',P['manto']));fundo=.12*k+(1-P.get('mantol',1.))*.7*k;top=J['neck'][1]+.012*k
        def casca(p):
            y=p[...,1];t=np.clip((top-y)/(top-fundo),0,1.1);an=np.arctan2(p[...,0],-p[...,2]);Rx=(.075+.185*np.clip(t/.10,0,1)**.5+.03*np.clip(t/.10,0,1)+.075*t)*k*(b*.5+.5);Rz=(.070+.055*np.clip(t/.12,0,1)**.7+.095*t)*k;w=.018*k*t*np.sin(an*10+np.sin(an*4)+t*2.)
            q=np.hypot(p[...,0]/Rx,(p[...,2]+.012*k)/Rz);return (np.abs((q-1)*np.minimum(Rx,Rz)-w)-.0055*k)*.62
        ab=P.get('mantoab',1.45)
        cap_=inter(casca,lambda p:np.maximum(np.maximum(fundo-p[...,1]+.01*np.sin(np.arctan2(p[...,0],-p[...,2])*8),p[...,1]-top),(np.abs(np.arctan2(p[...,0],-p[...,2]))-ab-.45*smoo(top-.16*k,top-.02*k,p[...,1]))*.12*k),.006)
        def cmn(v,n):
            a=np.arctan2(v[:,0],-v[:,2]);dentro=(n[:,0]*v[:,0]+n[:,2]*(v[:,2]+.012))<0;c=np.tile(cm,(len(v),1))*(1+.06*ruido(v,90))[:,None];c=mixc(c,cm2,dentro*1.)
            return c
        m=malha(cap_,V(-.42*k,fundo-.03,-.30*k),V(.42*k,top+.03*k,.22*k),.0080*k,cmn);v=m['p'];h=smoo(J['spine'][1]+.05*k,J['hip'][1]-.2*k,v[:,1]);mistura(m,[(1,1-h*.75),(0,h*.75)]);m['mat']=P.get('mantomat','manto');M['manto']=m
    if P.get('toga') and 0: pass
    if P.get('toga'): # pregas em diagonal, do ombro esquerdo à anca direita
        cT=hx(P['toga']);cP=hx(P.get('togab','#6b1f4a'));L=[]
        for i in range(8):
            t=i/7;a=V(.150-.035*t,1.425-.02*t,.0);z=V(-.165,.98-.17*t,.02);c=(a+z)/2;R=np.linalg.norm(a-z)/2*1.0;an=np.degrees(np.arctan2((a-z)[1],(a-z)[0]));L.append(tor(c+V(0,0,.004),R,.0165+.003*np.sin(i*2.),(0,0,an),(1,1,.150/R*(.90+.05*t))))
        f=U(.006,*L);f=U(.012,f,capz(V(.165,1.42,-.02),V(.285,1.14,.0),.050,.060,.9),capz(V(.285,1.14,.0),V(.30,.55,.045),.062,.085,.55));f=disp(f,lambda p:.0035*np.sin(p[...,0]*90+p[...,2]*70)*(p[...,0]>.16))
        def ct(v,n):
            c=np.tile(cT,(len(v),1))*(1+.03*ruido(v,60))[:,None];c=mixc(c,cP,(L[0](v)<.004)*1.);return mixc(c,cP,((v[:,0]>.19)&(v[:,1]<.50))*1.)
        m=malha(f,V(-.30,.42,-.24),V(.42,1.52,.26),.0085,ct);v=m['p'];t=smoo(.20,.28,v[:,0])*(v[:,1]>1.0);h=1-smoo(J['hip'][1],J['spine'][1]+.1,v[:,1]);mistura(m,[(1,(1-t)*(1-h)),(0,(1-t)*h),(3,t*.6),(1,t*.4)]);m['mat']='roupa';M['toga']=m
    if P.get('armadura'): # peito, espaldeiras e joelheiras de aço
        A=[U(.012,inter(lambda p:tr(p)-.014*k,lambda p:np.maximum((J['spine'][1]-.03*k)-p[...,1],p[...,1]-(J['neck'][1]-.030*k)),.008),ell(J['spine']+V(0,.12,.055),(.120,.13,.075)))]
        A[0]=sub(A[0],sym(cap(J['sh']+V(.02,.06,0),J['sh']+V(.02,-.09,0),.060,.060)),.008);A[0]=sub(A[0],ell(J['neck']+V(0,.05,.02),(.075,.085,.085)),.006)
        esp=sym(U(.004,*[inter(ell(J['sh']+V(.012+.016*i,.012-.042*i,0),(.082-.006*i,.060,.082-.006*i),(0,0,-28)),lambda p,i=i:(J['sh'][1]-.045-.040*i)-p[...,1],.004) for i in range(3)]));bz=sym(U(.006,cap(J['sh']+(J['el']-J['sh'])*.45,J['el'],.056,.050),ell(J['el'],(.060,.056,.062)),cap(J['el'],J['wr'],.049,.041)))
        pr=sym(U(.008,cap(J['th']+V(.004,-.10,.006),J['kn'],.082,.062),ell(J['kn']+V(0,0,.02),(.062,.060,.062)),cap(J['kn'],J['an']+V(0,.05,0),.060,.050)))
        aco=hx(P['armadura']);cA=lambda v,n:np.tile(aco,(len(v),1))*(1+.04*ruido(v,50))[:,None]
        m=malha(U(.002,A[0],esp) if P.get('peito',1) else esp,V(-.36,.98,-.24),V(.36,1.5,.26),.0082,cA);v=m['p'];t=(np.abs(v[:,0])>.150)*(v[:,1]>1.2)*.7;mistura(m,pesos_tronco(v,1-t)+pesos_braco(v,t));m['mat']='metal';M['peito']=m
        m=malha(bz,V(-.44,.83,-.12),V(.44,1.4,.13),.0082,cA);mistura(m,pesos_braco(m['p'],np.ones(len(m['p']))));m['mat']='metal';M['bracais']=m
        m=malha(pr,V(-.2,.12,-.13),V(.2,.86,.15),.0082,cA);m['w'],m['j']=pesos(m['p'],segP);m['mat']='metal';M['grevas']=m
    gl=P.get('gola')
    if gl:
        N=J['neck'];cg=hx(P.get('golac','#f4f1ea'))
        if gl=='renda': # cabeção de renda do séc. XVII
            f=lambda p:(lambda r,a:np.maximum(np.abs(p[...,1]-(N[1]+.034*k-.42*np.maximum(r-.055*k,0)-1.4*np.maximum(r-.105*k,0)**1.35*1.6))-.0050,np.maximum(.047*k-r,r-(.148+.006*np.abs(np.sin(a*13)))*k)))(np.hypot(p[...,0]*.90,(p[...,2]+.004)*1.10),np.arctan2(p[...,0],p[...,2]))*.6
            cc_=lambda v,n:(lambda r,a:np.tile(cg,(len(v),1))*(1-.22*((r>.118*k)&(np.sin(a*26)*np.sin(r*230/k)>.35)))[:,None])(np.hypot(v[:,0]*.9,v[:,2]*1.1),np.arctan2(v[:,0],v[:,2]))
        elif gl=='folhos': # gola franzida
            f=lambda p:(lambda r,a:np.maximum(np.abs(p[...,1]-(N[1]+.040*k)-.012*k*np.sin(a*26))-.013*k,np.maximum(.044*k-r,r-.100*k)))(np.hypot(p[...,0],p[...,2]+.004),np.arctan2(p[...,0],p[...,2]))*.5
            cc_=lambda v,n:np.tile(cg,(len(v),1))
        elif gl=='pele': # estola de arminho/pelo
            f=disp(tor(N+V(0,-.006*k,-.004),.078*k,.030*k,(8,0,0),(1.25,1,1)),lambda p:.003*ruido(p,160));cc_=lambda v,n:mixc(np.tile(cg,(len(v),1))*(1+.12*ruido(v,120))[:,None],hx(P.get('golap','#1d1916')),((ruido(v,52)>.62)*1.) if P.get('golap') else 0*v[:,0])
        else:
            f=tor(N+V(0,.012*k,.002),.052*k,.013*k,(10,0,0),(1,1.4,1.05));cc_=lambda v,n:np.tile(cg,(len(v),1))
        m=malha(f,N-V(.18*k,.10*k,.18*k),N+V(.18*k,.10*k,.18*k),(.0036 if gl=='renda' else .0050)*k,cc_);mistura(m,[(1,np.ones(len(m['p'])))]);m['mat']='roupa';M['gola']=m
AL=dict(cabeca=12000,cabelo=6000,barba=3600,tranca=1500,chapeu=3400,camisola=4800,saia=4600,sobre=4600,calcas=2600,pernas=1300,maos=3800,botas=2300,cinto=900,manto=4600,toga=5200,peito=3600,bracais=2400,grevas=2400,gola=3800)
def adulto(a):
    n,P=a;M={};J=juntas(1,P.get('omb',1.))
    H,f=cabeca(P,J,M);chapeu(P,H,M);corpo(P,J,M,1);k=.45 if P.get('fig') else .85
    M={q:dizima(m,int(AL[q]*k)) for q,m in M.items()}
    ax=dict(J={q:v.tolist() for q,v in J.items()},H=H.tolist(),hs=1.,olho=EYE,olhos=P.get('olhos','#5a4028'),pele=P['pele'],fem=P.get('fem',0),cara=P.get('cara',{}),ac=P.get('ac',[]),emb=P.get('emb'),band=P.get('band'),pad=P.get('pad'),sob=P.get('sob',P.get('corbarba',P.get('cabelo'))))
    pack(OUT+f'p_{n}.bin',M,ax);return n,sum(len(m['i'])//3 for m in M.values())
def roupa(a):
    n,P=a;M={};J=juntas(0);P=dict(pele='#f0c3a4',**P);corpo(P,J,M,0);M={q:dizima(m,int(AL[q]*.8)) for q,m in M.items()};pack(OUT+f'v_{n}.bin',M,dict(ac=P.get('ac',[]),emb=P.get('emb'),band=P.get('band'),pad=P.get('pad'),sob=P.get('sob',P.get('corbarba',P.get('cabelo')))));return 'menina '+n,sum(len(m['i'])//3 for m in M.values())
P1='#c98f63';P2='#e0ad86';P3='#ecc4a2';P4='#a8714a';P5='#7a4c30'
G={
 'estrabao':dict(pele=P2,cabelo='#cfcabf',penteado='curto',barba='media',saia=.97,roda=.09,cor='#efe6d0',faixa='#2f6f9a',manga=.45,toga='#4d86ad',togab='#e8d9a8',sandalia=1,cara=dict(rugas=1),olhos='#54708a',nariz=1.15),
 'gravadora':dict(fem=1,pele=P4,cabelo='#1e1410',penteado='comprido',saia=.55,roda=.07,cor='#8a5a35',cor2='#4d2f1c',pelo=1,manga=.3,sandalia=0,botas='#6b4a2e',cinto='#3d2616',perna=.4,cara=dict(pintura='#a83a22'),olhos='#3a2414',ac=['ossos']),
 'pastor':dict(pele=P1,cabelo='#3a2617',penteado='medio',barba='curta',saia=.60,roda=.08,cor='#c9b58e',cor2='#9a7a50',riscas=60,manga=.4,cinto='#6b4426',manto='#7a5a3a',mantol=.62,perna=.4,sandalia=1,olhos='#4a3320',ac=['colar','cajado']),
 'viriato':dict(pele=P1,cabelo='#35221a',penteado='comprido',barba='media',omb=1.08,largo=1.05,saia=.50,roda=.075,cor='#2c2a2b',manga=.45,cinto='#8a5a2c',cintol=1.7,manto='#241f22',mantol=.8,mantob='#7a2a22',perna=.4,cano=.16,botas='#5b3a22',queixo=.9,nariz=1.15,cara=dict(fita='#c9a24a'),olhos='#4b3a22',ac=['torques','falcata','caetra'],punho=1),
 'fenicio':dict(pele=P4,cabelo='#17110f',penteado='medio',barba='longa',saia=.95,roda=.08,cor='#6a2350',cor2='#d9b45a',faixa='#d9a93a',faixal=.07,manga=.5,cinto='#d9a93a',chapeu='barrete',corch='#a83244',sandalia=1,nariz=1.25,olhos='#2e1c10',ac=['colarouro']),
 'augusto':dict(pele=P2,cabelo='#a87f4e',penteado='romano',saia=.95,roda=.09,cor='#f3efe4',manga=.45,toga='#f6f1e6',togab='#6b1f4a',sandalia=1,botas='#8a3a2c',queixo=.35,nariz=1.1,olhos='#7f97a5',cara=dict(serio=1),ac=['louros']),
 'mutamid':dict(pele=P1,cabelo='#1a1210',penteado='curto',barba='curta',saia=.96,roda=.10,cor='#1f6f63',faixa='#d8b04a',mangalarga=.9,cinto='#b98a2e',manto='#7c1f35',mantob='#d8b04a',chapeu='turbante',corch='#f4efe2',olhos='#33200f',nariz=1.12,ac=['joiaturbante']),
 'afonso':dict(pele=P2,cabelo='#5a3a20',penteado='medio',barba='media',omb=1.12,largo=1.08,queixo=1,nariz=1.1,saia=.52,roda=.06,cor='#a9adb0',mat='malha',sobre='#f3f0e6',sobrel=.62,emb='afonso',cinto='#6b3f22',manto='#27457f',mantob='#d8b24a',calcas='#9a9ea2',calcasmat='malha',justas=1,botas='#5b3a22',chapeu='cogula',corch='#a9adb0',olhos='#5a6a78',ac=['espadalonga','escudoafonso','coroafina'],punho=1),
 'teresa':dict(fem=1,pele=P3,cabelo='#7a4a28',penteado='tranca',saia=.98,roda=.13,cor='#7a2036',faixa='#d8b24a',faixal=.06,mangalarga=1.,cinto='#d8b24a',manto='#2c3f6e',mantob='#d8b24a',chapeu='veu',corch='#f3ede0',olhos='#5a7a62',ac=['coroa']),
 'dinis':dict(pele=P3,cabelo='#a5532a',penteado='medio',barba='media',saia=.96,roda=.10,cor='#1f4f8a',faixa='#d8b24a',cinto='#7a4a26',manto='#a32638',mantof='#f1e9d8',mantob='#d8b24a',olhos='#5d86a0',nariz=1.05,gola='pele',golac='#f4f0e6',golap='#1d1916',ac=['coroa','pergaminho']),
 'isabel':dict(fem=1,pele=P3,cabelo='#6b4426',penteado='tranca',saia=.98,roda=.13,cor='#7d5a3c',manto='#5d7f9e',mantob='#d8b24a',mangalarga=.5,cinto='#d8c08a',chapeu='veu',corch='#fbf8f0',olhos='#4a6a4a',ac=['coroa','rosas']),
 'nuno':dict(pele=P3,cabelo='#4a2f1c',penteado='franja',barba='curta',saia=.34,roda=.05,cor='#8f959b',mat='malha',armadura='#c3cad1',peito=0,sobre='#f4f1e8',sobrel=.44,emb='nuno',cinto='#6b3f22',calcas='#8f959b',calcasmat='malha',luvas='#b9c0c7',luvasmat='metal',botas='#b9c0c7',botasmat='metal',olhos='#4a6a88',queixo=.5,omb=1.06,ac=['espadalonga'],punho=1),
 'joao1':dict(pele=P3,cabelo='#4d3422',penteado='franja',saia=.60,roda=.10,cor='#8a1f2a',faixa='#c9a24a',mangalarga=.55,cinto='#d8b24a',calcas='#2a2422',justas=1,manto='#26272c',mantob='#c9a24a',gola='pele',golac='#8a5f38',olhos='#6a5233',queixo=.4,cheio=.7,nariz=1.15,cara=dict(serio=1),ac=['coroa','colaravis'],sombra=.25),
 'infante':dict(pele=P2,cabelo='#33231a',penteado='curto',barba='bigode',saia=.88,roda=.10,cor='#1e1b1d',faixa='#5a3a22',cinto='#7a4a26',mangalarga=.6,calcas='#2a2422',justas=1,chapeu='chaperon',corch='#17151a',gola='alta',golac='#6e3b2a',olhos='#4a3a2a',nariz=1.2,cara=dict(rugas=.7,serio=1),ac=['cruzcristo']),
 'gama':dict(pele=P1,cabelo='#3a2a20',penteado='medio',barba='longa',corbarba='#6a5546',omb=1.06,largo=1.06,saia=.66,roda=.11,cor='#6d1c26',faixa='#b98a3a',cinto='#3d2616',calcas='#2a2422',justas=1,manto='#1d2a3f',mantof='#6a4a30',chapeu='gorro',corch='#17161a',gola='pele',golac='#6a4a30',olhos='#3a2a1a',nariz=1.2,queixo=.8,cara=dict(rugas=.8),ac=['cruzcristo','espadafina']),
 'joao4':dict(pele=P3,cabelo='#2b1c14',penteado='medio',barba='pera',saia=.30,roda=.05,cor='#2a2226',faixa='#b98a3a',abotoa='#c9a24a',cinto='#7a4a26',bombacha=1,perna=.62,calcas='#2a2226',meias='#d9d2c2',cano=.06,botas='#1b1512',manto='#17151a',mantol=.55,gola='renda',cheio=.6,olhos='#4a3320',nariz=1.12,ac=['colarordem','espadafina']),
 'luisa':dict(fem=1,pele=P3,cabelo='#24170f',penteado='coque',saia=.985,roda=.20,cor='#1f4a44',saiacor='#1f4a44',frente='#d9c49a',faixa='#d8b24a',mangalarga=.5,cinto='#d8b24a',gola='renda',olhos='#33210f',ac=['perolas']),
 # figurantes
 'f_cacador':dict(fig=1,pele=P4,cabelo='#1d1410',penteado='medio',barba='curta',saia=.50,roda=.06,cor='#6e4a2c',cor2='#3a2415',pelo=1,manga=.3,perna=.4,botas='#5b3d26',olhos='#33200f',ac=['lanca'],punho=1),
 'f_aldea':dict(fig=1,fem=1,pele=P1,cabelo='#3a2416',penteado='tranca',saia=.80,roda=.09,cor='#b99a6a',cor2='#7a5a38',riscas=52,manga=.45,cinto='#6b4426',perna=.4,sandalia=1,olhos='#3a2414'),
 'f_lusitano':dict(fig=1,pele=P1,cabelo='#3a261a',penteado='comprido',barba='curta',saia=.48,roda=.07,cor='#5b4a3a',manga=.45,cinto='#8a5a2c',manto='#2a2426',mantol=.62,perna=.4,botas='#5b3a22',cano=.14,olhos='#3f3018',ac=['lanca','caetra'],punho=1),
 'f_legiao':dict(fig=1,pele=P1,cabelo='#2b1c14',penteado='curto',saia=.46,roda=.07,cor='#a02c28',manga=.4,armadura0=1,cinto='#8a5a2c',cintol=1.6,perna=.4,sandalia=1,botas='#6b4426',sombra=.3,olhos='#3f3018',ac=['galea','lorica','scutum','lanca'],punho=1),
 'f_romana':dict(fig=1,fem=1,pele=P2,cabelo='#5a3820',penteado='coque',saia=.97,roda=.10,cor='#d9c49a',faixa='#b0562e',manga=.45,toga='#c9704a',togab='#f0dcae',sandalia=1,olhos='#4a3320'),
 'f_mouro':dict(fig=1,pele=P4,cabelo='#17110f',penteado='curto',barba='media',saia=.90,roda=.09,cor='#d9cba6',faixa='#3f6f8a',mangalarga=.6,cinto='#a83a2c',chapeu='turbante',corch='#c9573a',olhos='#2a1a0f',sandalia=1),
 'f_moura':dict(fig=1,fem=1,pele=P1,cabelo='#17110f',penteado='tranca',saia=.97,roda=.11,cor='#3f7f8a',faixa='#e0b04a',mangalarga=.7,cinto='#d9a93a',chapeu='veu',corch='#e9c9a0',olhos='#2a1a0f'),
 'f_soldado':dict(fig=1,pele=P2,cabelo='#3a261a',penteado='curto',barba='curta',saia=.50,roda=.06,cor='#9a9fa3',mat='malha',cinto='#6b3f22',calcas='#6a4f38',justas=1,botas='#4a3020',chapeu='cogula',corch='#9a9fa3',olhos='#4a3a22',ac=['nasal','lanca','escudoamen'],punho=1),
 'f_povo':dict(fig=1,pele=P2,cabelo='#5a3a22',penteado='curto',saia=.48,roda=.08,cor='#7f6a3a',cinto='#5b3a22',calcas='#6a4a34',justas=1,chapeu='palha',corch='#cdb27a',olhos='#4a3a22',sombra=.3),
 'f_mulher':dict(fig=1,fem=1,pele=P2,cabelo='#6a4426',penteado='tranca',saia=.96,roda=.12,cor='#4f6f4a',faixa='#c9b27a',cinto='#6b4426',chapeu='veu',corch='#efe6d2',olhos='#4a5a3a'),
 'f_frade':dict(fig=1,pele=P2,cabelo='#4a3424',penteado='calvo',saia=.97,roda=.10,cor='#e9e4d6',mangalarga=.8,cinto='#2a2422',sobre='#26231f',sobrel=.90,olhos='#4a3a2a',cheio=.6,sandalia=1),
 'f_marinheiro':dict(fig=1,pele=P1,cabelo='#33221a',penteado='curto',barba='curta',saia=.22,roda=.06,cor='#e3d8bd',cor2='#3f5f7a',riscas=95,manga=.8,cinto='#7a3a2a',calcas='#5b4a3a',perna=.62,chapeu='barrete',corch='#a3372e',olhos='#4a3a22',botas='#4a3020'),
 'f_africano':dict(fig=1,pele=P5,cabelo='#120d0b',penteado='curto',barba='curta',saia=.94,roda=.09,cor='#e8dcc0',faixa='#2f5f8a',mangalarga=.5,cinto='#a8622c',chapeu='barrete',corch='#f1ead8',olhos='#20130b',nariz=1.15,sandalia=1),
 'f_fidalgo':dict(fig=1,pele=P3,cabelo='#5a3c24',penteado='medio',barba='pera',saia=.28,roda=.05,cor='#4a3a2a',abotoa='#c9a24a',cinto='#2a1c14',bombacha=1,perna=.62,calcas='#4a3a2a',meias='#cfc6b2',manto='#2a2426',mantol=.5,gola='renda',chapeu='feltro',corch='#2a2220',olhos='#5a6a78',ac=['espadafina'],botas='#1f1814'),
}
R={
 'coa':dict(cor='#a8713f',cor2='#6b4426',pelo=1,saia=.52,roda=.075,manga=.35,perna=.4,cinto='#4a2e1a',botas='#7a5230',cano=.12,ac=['ossos']),
 'antas':dict(cor='#d9c39a',cor2='#a3713f',riscas=70,saia=.62,roda=.09,manga=.45,perna=.4,cinto='#7a4a26',sandalia=1,ac=['colar']),
 'castro':dict(cor='#8f3f34',cor2='#d9b46a',quadros=1,saia=.62,roda=.09,manga=1.,perna=.4,cinto='#6b4426',manto='#3a4a3a',mantol=.62,botas='#6b4426',cano=.13,ac=['fibula']),
 'roma':dict(cor='#f6efdf',faixa='#b0362e',faixal=.05,saia=.84,roda=.10,manga=.45,perna=.4,cinto='#d8a93a',sandalia=1,botas='#9a6236'),
 'andalus':dict(cor='#2f8f8a',faixa='#e6b84a',saia=.70,roda=.10,mangalarga=.7,cinto='#c94f3a',perna=1.,calcas='#f1e4c4',sandalia=0,botas='#b0562e',saiacor='#2f8f8a'),
 'condado':dict(cor='#3f6f9a',faixa='#e3c27a',saia=.86,roda=.12,mangalarga=.45,cinto='#8a5a2c',perna=.4,botas='#6b4426'),
 'dinis':dict(cor='#f0e6cf',saia=.86,roda=.12,sobre='#7a9a4a',sobrel=.72,cinto='#8a5a2c',perna=.4,botas='#6b4426'),
 'avis':dict(cor='#8a6a3f',saia=.50,roda=.07,sobre='#f4f1e8',sobrel=.42,emb='avis',cinto='#5b3a22',perna=1.,calcas='#6a3f34',justas=1,botas='#5b3a22',cano=.14),
 'lagos':dict(cor='#f1ead8',cor2='#3f6f9a',riscas=105,saia=.18,roda=.05,manga=.85,cinto='#b8362e',perna=.62,calcas='#4f6a86',botas='#6b4426',cano=.06),
 'belem':dict(cor='#b8433a',faixa='#e8c46a',saia=.86,roda=.14,frente='#f2e6cc',mangalarga=.35,cinto='#e0b04a',perna=.4,botas='#5b3a22',ac=['perolas']),
 'restauro':dict(cor='#3f5f8a',faixa='#e3d3a4',frente='#e9dcc0',saia=.88,roda=.17,cinto='#c9a24a',gola='renda',perna=.4,botas='#2a1f1a'),
}
if __name__=='__main__':
    q=sys.argv[1:]
    import base
    with Pool(4) as p:
        J_=[p.apply_async(adulto,((n,G[n]),)) for n in G if not q or n in q or ('G' in q)]+[p.apply_async(roupa,((n,R[n]),)) for n in R if not q or 'v_'+n in q or 'R' in q]
        for r in J_:
            try: print(*r.get(),flush=True)
            except Exception as e: import traceback;traceback.print_exc()
