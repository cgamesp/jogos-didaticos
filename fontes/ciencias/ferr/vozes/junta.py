# junta os mp3 num ficheiro por pacote e escreve o índice: python3 junta.py /root/game/vozes   (VZ = pasta com falas.json, relatorio.json e clips)
import json,os,sys,base64;AQ=os.environ.get('VZ','/tmp/vz');out=sys.argv[1];os.makedirs(out,exist_ok=True)
K={(r['v'],r['t'],r['alt']):r['k'] for r in json.load(open(AQ+'/relatorio.json'))};P={}
for x in json.load(open(AQ+'/falas.json')):
    for alt in ([0,1] if '{' in x['t'] else [0]):P.setdefault(x['p'],{})[K[(x['v'],x['t'],alt)]]=1
T=0
for p,ks in P.items():
    I={};B=b''
    for k in ks:
        d=open(f'{AQ}/clips/{k}.mp3','rb').read();I[k]=[len(B),len(d)];B+=d
    s=json.dumps(I,separators=(',',':'))+'\n'+base64.b64encode(B).decode();T+=len(s);open(f'{out}/{p}.txt','w').write(s);print(p,len(I),round(len(s)/1e6,2),'MB')
json.dump({p:list(ks) for p,ks in P.items()},open(out+'/indice.json','w'),separators=(',',':'));print('total',round(T/1e6,1),'MB')
