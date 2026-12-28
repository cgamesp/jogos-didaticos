import json,sys;sys.path.insert(0,'/root/ferr')
import numpy as np;from pack import pack
T=json.load(open('/tmp/trees.json'));M={}
for k,t in T.items():
    for part in 'bl':
        m=t[part];P=np.array(m['p']).reshape(-1,3)*t['sc'];
        ex={}
        M[k+'_'+part]={'p':P,'n':m['n'],'u':m['u'],'i':m['i'],'mat':(t['bt']['type'] if part=='b' else t['ts']['type']),'ex':t['bt']['textureScale'] if part=='b' else t['ts']['tint']}
pack('/root/game/assets/arvores.bin',M)
