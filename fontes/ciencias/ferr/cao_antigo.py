def cao():
    M={}
    lar=hx('#e39a4e');esc=hx('#c4702c');cre=hx('#fbe6c4');bra=hx('#fff4e0')
    def parte(nm,f,lo,hi,s,cor,comp,alvo):
        m=malha(f,lo,hi,s,cor);m=dizima(m,alvo);L=np.clip(comp(m['p'],m['n']),.0,1);m['u']=np.c_[L,np.zeros(len(L))];M[nm]=m
    # corpo: centro do pelo; medidas em metros (cernelha ~0.30)
    corpo=U(.05,ell((0,.215,-.045),(.070,.068,.105)),ell((0,.235,.055),(.076,.082,.070)),ell((0,.285,.070),(.052,.050,.048)))
    def cc(v,n):
        c=np.tile(lar,(len(v),1));c=mixc(c,esc,.75*np.clip((v[:,1]-.25)/.05,0,1)*np.clip((.09-v[:,2])/.05,0,1));c=mixc(c,cre,np.clip((v[:,2]-.055)/.05,0,1)*np.clip((.30-v[:,1])/.06,0,1));return mixc(c,cre,np.clip((.185-v[:,1])/.03,0,1)*.8)
    parte('corpo',corpo,(-.13,.10,-.19),(.13,.36,.17),.009,cc,lambda v,n:.62+.38*np.clip((v[:,2]-.0)/.08,0,1)+.12*np.clip((-.09-v[:,2])/.05,0,1),2600)
    # cabeça (origem no pescoço)
    cab=U(.028,ell((0,.052,.012),(.060,.056,.058)),ell((0,.030,.060),(.026,.021,.034)),sym(ell((.034,.030,.030),(.032,.030,.030))))
    cab=sub(cab,lambda p:np.maximum(np.abs(p[...,1]-(.0205-.10*np.abs(p[...,0])))-.0012,-(p[...,2]-.062)),.003)
    ore=sym(U(.008,inter(ell((.036,.112,.004),(.021,.034,.013),(0,18,-14)),lambda p:-(ell((.037,.112,.013),(.013,.026,.009),(0,18,-14))(p)),.003)))
    cab=U(.010,cab,ore)
    def ch(v,n):
        c=np.tile(lar,(len(v),1));foc=np.exp(-((v[:,0]/.032)**2+((v[:,1]-.026)/.022)**2)*.9)*(v[:,2]>.045);c=mixc(c,bra,foc*1.0);c=mixc(c,cre,np.clip((.030-v[:,1])/.02,0,1)*.9);c=mixc(c,esc,.55*(v[:,1]>.085));c=mixc(c,hx('#b9796a'),(ell((0,0,0),(1,1,1))(v)>9)*1.)
        s=np.exp(-(((np.abs(v[:,0])-.022)/.007)**2+((v[:,1]-.082)/.005)**2))*(v[:,2]>.04);c=mixc(c,cre,s);b=(np.abs(v[:,1]-(.0205-.10*np.abs(v[:,0])))<.0022)*(v[:,2]>.063)*(np.abs(v[:,0])<.022);return mixc(c,hx('#4a2a20'),b*.9)
    def cl(v,n):
        r=np.sqrt((v[:,0]/.036)**2+((v[:,1]-.045)/.036)**2);L=.05+.60*np.clip((r-.85)/.9,0,1)*np.clip((.075-v[:,2])/.04,0,1);L=L*np.clip(1-(v[:,1]-.095)/.02,.22,1);return np.where(v[:,2]>.058,.04,L)
    parte('cabeca',cab,(-.09,-.03,-.07),(.09,.16,.11),.0048,ch,cl,4600)
    parte('cauda',U(.03,cap((0,0,0),(0,.075,-.030),.020,.030),cap((0,.075,-.030),(0,.120,.045),.030,.026)),(-.07,-.05,-.10),(.07,.18,.11),.009,lambda v,n:mixc(np.tile(cre,(len(v),1)),lar,np.clip((.03-v[:,1])/.05,0,1)),lambda v,n:np.full(len(v),1.),1100)
    parte('pernaF',U(.012,cap((0,.02,0),(0,-.085,.0),.026,.0165),ell((0,-.112,.010),(.019,.015,.026)),cap((0,-.085,0),(0,-.108,.003),.0165,.016)),(-.05,-.14,-.05),(.05,.07,.06),.0055,lambda v,n:mixc(np.tile(lar,(len(v),1)),cre,np.clip((-.02-v[:,1])/.05,0,1)),lambda v,n:np.clip(.10+.42*(v[:,1]+.07)/.08,.05,.5),900)
    parte('pernaT',U(.014,ell((0,-.005,.0),(.034,.050,.048)),cap((0,-.03,.012),(0,-.075,-.022),.022,.0165),cap((0,-.075,-.022),(0,-.108,-.008),.0155,.0155),ell((0,-.112,.004),(.019,.015,.026))),(-.06,-.14,-.07),(.06,.07,.07),.0055,lambda v,n:mixc(np.tile(lar,(len(v),1)),cre,np.clip((-.04-v[:,1])/.05,0,1)),lambda v,n:np.clip(.10+.55*(v[:,1]+.06)/.06,.05,.62),1000)
    pack('/root/game/assets/cao.bin',M);return 'cao',{k:len(m['i'])//3 for k,m in M.items()}
