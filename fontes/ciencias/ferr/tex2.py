exec(open('/root/ferr/tex.py').read().split('# rocha granitica')[0].split("for b in ['birch'")[0]);src=open('/root/ferr/tex.py').read();exec(src[src.index('rng=np.random'):src.index('# rocha granitica')])
N=512
def cel(k,ax=(1,1)):
    d,i=vor(N,k,ax);return d,i,rng.random(k)[i]
# granito
d,i,r=cel(5200);c=np.where((r<.42)[...,None],C(222,216,206),np.where((r<.66)[...,None],C(168,162,158),np.where((r<.84)[...,None],C(214,170,146),C(38,36,38))));c=c*(1+.05*fbm(N,4,6))[...,None];e=np.clip((d[...,1]-d[...,0])/1.6,.75,1);sv(c*e[...,None],'r_granito.webp')
c=mix(C(44,44,48),C(74,74,78),np.clip(.5+.2*fbm(N,6,8,.8),0,1));d,i,r=cel(9000);c+=np.where(r>.965,46,0)[...,None];h=vor(N,240)[0][...,0];c*=np.clip(h/3.2,.35,1)[...,None]**.6;sv(c,'r_basalto.webp')
d,i,r=cel(8000);b=np.sin(np.mgrid[0:N,0:N][0]/N*2*np.pi*5+fbm(N,3,2)*.6)*.5+.5;c=mix(C(196,150,96),C(226,190,134),np.clip(b*.7+.3*r,0,1));c*=(.68+.32*np.clip((d[...,1]-d[...,0])/3,0,1))[...,None];c*=(.86+.28*r)[...,None];sv(c,'r_arenito.webp')
c=mix(C(206,198,178),C(236,230,214),np.clip(.5+.25*fbm(N,6,3,.65),0,1))
for _ in range(34):
    x,y=rng.integers(0,N,2);R=rng.uniform(8,22);a=rng.uniform(0,6.28);Y,X=np.mgrid[0:N,0:N];dx=(X-x+N/2)%N-N/2;dy=(Y-y+N/2)%N-N/2;u=dx*np.cos(a)+dy*np.sin(a);v=-dx*np.sin(a)+dy*np.cos(a);q=np.hypot(u,v*1.25);an=np.arctan2(v,u+R*.5);m=(q<R)*(u>-R*.75);c=np.where((m>0)[...,None],c*(.80+.16*np.sin(an*18))[...,None]+6,c);c=np.where((np.abs(q-R)<1.3)[...,None],c*.72,c)
sv(c,'r_calcario.webp')
f=fbm(N,6,2,.55);v=np.exp(-(np.abs(f)/.10)**1.1)+.5*np.exp(-(np.abs(fbm(N,6,3,.5))/.07));c=mix(C(243,241,237),C(128,132,140),np.clip(v*.75,0,1))*(1+.02*fbm(N,5,3))[...,None];sv(c,'r_marmore.webp')
f=fbm(N,5,3,.6,(1,7));l=np.sin(np.mgrid[0:N,0:N][0]/N*2*np.pi*34+f*2.4);c=mix(C(62,66,74),C(128,130,134),np.clip(.5+.35*l+.15*f,0,1));c=mix(c,C(150,108,70),np.clip(fbm(N,4,2)-.8,0,1)*.7);sv(c,'r_xisto.webp')
w=Image.new('RGB',(1536,256))
for k,n in enumerate(['granito','basalto','arenito','calcario','marmore','xisto']):w.paste(Image.open(O+'r_'+n+'.webp').resize((256,256)),(256*k,0))
w.save('/tmp/a.jpg')
