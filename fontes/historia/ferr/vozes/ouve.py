# transcreve cada gravação e regrava as que se percebem mal
import json;from grava import *;import grava
def rev(r):
    k,h=ouve(r['k']);return k,h,cer(r['n'],h)
def refaz(a):grava.OUVIR=1;grava.N=5;return um(a)
if __name__=='__main__':
    R={r['k']:r for r in json.load(open(AQ+'/relatorio.json'))};lim_=.22
    with Pool(4) as P:
        for i,(k,h,c) in enumerate(P.imap_unordered(rev,[r for r in R.values() if r['c'] is None])):
            R[k]['h']=h;R[k]['c']=round(c,3)
            if i%50==49:json.dump(list(R.values()),open(AQ+'/relatorio.json','w'),ensure_ascii=False);print(i+1,flush=True)
        json.dump(list(R.values()),open(AQ+'/relatorio.json','w'),ensure_ascii=False)
        M=[r for r in R.values() if r['c']>lim_];print('mal',len(M),flush=True)
        for r in P.imap_unordered(refaz,[(r['v'],r['t'],r['alt']) for r in M]):R[r['k']]=r
    json.dump(list(R.values()),open(AQ+'/relatorio.json','w'),ensure_ascii=False);print('fim')
