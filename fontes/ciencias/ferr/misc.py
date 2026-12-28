import json,sys,base64,io;sys.path.insert(0,'/root/ferr')
import numpy as np;from pack import pack;from PIL import Image
o=json.load(open('/tmp/misc.json'));O='/root/game/assets/'
im=lambda u:Image.open(io.BytesIO(base64.b64decode(u.split(',')[1])))
M={}
for i,r in enumerate(o['r']):
    for j,m in enumerate(r):
        P=np.array(m['p']).reshape(-1,3);n=['pedra1','pedra2','pedra3','tufo'][i];print(n,j,P.min(0),P.max(0),[k for k in m if len(k)>1],m['col'])
        M[n]={k:m[k] for k in 'pnui'}
        if 'map' in m:
            a=im(m['map']);print(a.size,a.mode);a.save(f'/tmp/{n}.png');(a if n=='tufo' else a.convert('RGB').resize((512,512))).save(O+n+'.webp',quality=82,exact=True)
        if 'normalMap' in m: im(m['normalMap']).convert('RGB').resize((512,512)).save(O+n+'_n.webp',quality=82)
def simpl(m,k):
    P=np.array(m['p']).reshape(-1,3);q=np.floor((P-P.min(0))/((P.max(0)-P.min(0)).max()/k)).astype(int);key=q[:,0]*10000+q[:,1]*100+q[:,2];_,f,inv=np.unique(key,return_index=True,return_inverse=True)
    I=inv[np.array(m['i'])].reshape(-1,3);I=I[(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2])];I=np.unique(np.sort(I,1),axis=0,return_index=True)[1] if 0 else I
    return{'p':P[f],'n':np.array(m['n']).reshape(-1,3)[f],'u':np.array(m['u']).reshape(-1,2)[f],'i':I.ravel()}
for i in(1,2,3): M[f'pedra{i}l']=simpl(M[f'pedra{i}'],7);print(len(M[f'pedra{i}l']['i'])//3)
pack(O+'pedras.bin',M)
def bleed(a):
    # espalha a cor para os pixels transparentes, para as bordas não ficarem escuras
    from scipy import ndimage as nd
    A=np.array(a.convert('RGBA'));m=A[...,3]>90;_,ix=nd.distance_transform_edt(~m,return_indices=True);A[...,:3]=A[...,:3][ix[0],ix[1]];return Image.fromarray(A)
F=Image.new('RGBA',(576,256));
for i,(k,v) in enumerate(o['f'].items()): print(k,v[0]);F.paste(bleed(im(v[1])),(192*i,0))
F.save(O+'flores.webp',quality=85,exact=True)
at=Image.new('RGBA',(2048,2048));meta={}
for i,(k,v) in enumerate(o['imp'].items()):
    meta[k]=[v[0],v[1],i];print(k,v[0],v[1])
    for j in(0,1): at.paste(bleed(im(v[2+j])),(512*((i*2+j)%4),512*((i*2+j)//4)))
at.save(O+'longe.webp',quality=82,exact=True);json.dump(meta,open('/tmp/imp.json','w'));print(meta)
b=Image.new('RGB',(2624,1024),(120,150,190));b.paste(at.resize((1024,1024)),(0,0),at.resize((1024,1024)));b.paste(F,(1030,0),F)
for i,n in enumerate(['pedra1','pedra2','pedra3','tufo']):
    t=Image.open(f'/tmp/{n}.png').convert('RGBA').resize((390,390));b.paste(t,(1030+395*i,300),t)
b.save('/tmp/a.jpg')
