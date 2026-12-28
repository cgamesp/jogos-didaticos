# junta os mp3 num ficheiro por época: python3 junta.py <pasta game/vozes>
import json,os,sys,base64;AQ=os.environ.get('VZ','/tmp/vz');out=sys.argv[1];os.makedirs(out,exist_ok=True)
K={(r['v'],r['t'],r['alt']):r['k'] for r in json.load(open(AQ+'/relatorio.json'))};P={}
for x in json.load(open(AQ+'/falas.json')):
    for alt in ([0,1] if '{' in x['t'] else [0]):P.setdefault(x['p'],{})[K[(x['v'],x['t'],alt)]]=1
for p,ks in P.items():
    I={};B=b''
    for k in ks:
        d=open(f'{AQ}/clips/{k}.mp3','rb').read();I[k]=[len(B),len(d)];B+=d
    open(f'{out}/{p}.txt','w').write(json.dumps(I,separators=(',',':'))+'\n'+base64.b64encode(B).decode());print(p,len(I),round(len(B)*4/3/1e6,2),'MB')
