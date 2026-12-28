# grava todas as falas: env/bin/python grava.py [filtro]  ->  clips/<chave>.mp3 e relatorio.json
import sys,json,os,subprocess;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from base import *;from norma import norma;from elenco import V
from multiprocessing import Pool
AQ=os.environ.get('VZ','/tmp/vz')
OUVIR=0;N=1
def ouve(k):
    x=subprocess.run(['ffmpeg','-v','error','-i',f'{AQ}/clips/{k}.mp3','-f','f32le','-ar','16000','-'],stdout=subprocess.PIPE).stdout;return k,asr(np.frombuffer(x,dtype=np.float32).copy(),16000,1)
def chave(v,t):
    h=0x811c9dc5
    for b in np.frombuffer((v+'|'+t).encode('utf-16-le'),dtype=np.uint16):h=((h^int(b))*0x01000193)&0xffffffff
    return format(h,'08x')
def apara(x,sr):
    e=np.abs(x);k=int(sr*.01);n=len(x)//k;r=np.sqrt((x[:n*k].reshape(n,k)**2).mean(1));q=np.where(r>.012)[0]
    if len(q)==0:return x
    a=max(0,(q[0]-5)*k);b=min(len(x),(q[-1]+12)*k);y=x[a:b].copy();f=int(sr*.02);y[:f]*=np.linspace(0,1,f);y[-f:]*=np.linspace(1,0,f);return y
def nivel(x):
    g=np.abs(x)>.02;r=np.sqrt((x[g]**2).mean()) if g.any() else .1;y=x*(.135/r);return np.tanh(y*1.05)/1.05 if np.abs(y).max()>.9 else y
def um(a):
    v,t,alt=a;k=chave(v,t+('|*' if alt else ''));f=f'{AQ}/clips/{k}.mp3'
    n=norma(t,'menina','cãozinho') if alt else norma(t);b,tom,fo,g,r=V[v];best=None
    if not OUVIR:x,sr=fala(b,n,r);best=(None,x,'')
    for i in range(N if OUVIR else 0):
        x,sr=fala(b,n,r*[.93,.88,.88,.84,.9][i%5],[.5,.4,.3,.35,.55][i%5],[.6,.5,.35,.4,.6][i%5]);h=asr(x,sr,1);c=cer(n,h)
        if best is None or c<best[0]:best=(c,x,h)
        if c<.13:break
    c,x,h=best;y=nivel(apara(muda(x,sr,b,tom,fo,g),sr))
    p=subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','40k','-write_xing','0','-id3v2_version','0',f],input=y.astype(np.float32).tobytes(),stderr=subprocess.PIPE)
    if p.returncode:raise RuntimeError(p.stderr)
    return dict(k=k,v=v,t=t,alt=alt,n=n,h=h,c=c if c is None else round(c,3),s=round(len(y)/sr,2))
if __name__=='__main__':
    os.makedirs(AQ+'/clips',exist_ok=True);L=json.load(open(AQ+'/falas.json'));S={}
    for x in L:
        S[(x['v'],x['t'],0)]=1
        if '{' in x['t']:S[(x['v'],x['t'],1)]=1
    J=[a for a in S if len(sys.argv)<2 or sys.argv[1] in a[1]];ks=[chave(a[0],a[1]+('|*' if a[2] else '')) for a in S];assert len(set(ks))==len(ks)
    R={}
    if os.path.exists(AQ+'/relatorio.json'):R={r['k']:r for r in json.load(open(AQ+'/relatorio.json')) if r['k'] in set(ks)}
    if len(sys.argv)<2:J=[a for a in J if chave(a[0],a[1]+('|*' if a[2] else '')) not in R]
    print(len(J),flush=True)
    with Pool(4) as P:
        for i,r in enumerate(P.imap_unordered(um,J)):
            R[r['k']]=r
            if i%50==49:json.dump(list(R.values()),open(AQ+'/relatorio.json','w'),ensure_ascii=False);print(i+1,flush=True)
    json.dump(list(R.values()),open(AQ+'/relatorio.json','w'),ensure_ascii=False);print('fim',len(R),sum(r['s'] for r in R.values()))
