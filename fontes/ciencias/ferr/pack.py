# formato: u32 tam json | json | dados. malhas {nome:{v,n,i,...}}
import json,struct,numpy as np
def pack(path,meshes,meta=None):
    head={"m":{}, "meta":meta or {}};blob=b""
    def add(a):
        nonlocal blob
        while len(blob)%4: blob+=b"\0"
        o=len(blob);blob+=a.tobytes();return o
    for k,m in meshes.items():
        P=np.asarray(m["p"],np.float32).reshape(-1,3);lo=P.min(0);s=float((P.max(0)-lo).max()) or 1
        q=np.round((P-lo)/s*65535).astype(np.uint16);q=np.c_[q,np.zeros(len(q),np.uint16)]
        N=np.asarray(m["n"],np.float32).reshape(-1,3);N=np.c_[np.round(np.clip(N,-1,1)*127).astype(np.int8),np.zeros(len(N),np.int8)]
        I=np.asarray(m["i"]);I=I.astype(np.uint16 if len(P)<65536 else np.uint32)
        h={"lo":lo.tolist(),"s":s,"nv":len(P),"ni":len(I),"p":add(q),"n":add(N.astype(np.int8)),"i":add(I),"i32":int(len(P)>=65536)}
        if "u" in m: h["u"]=add(np.asarray(m["u"],np.float32).reshape(-1,2))
        if "c" in m: C=np.asarray(m["c"]).reshape(-1,3);h["c"]=add(np.c_[np.clip(C*255,0,255).astype(np.uint8),np.full(len(C),255,np.uint8)])
        if "w" in m: h["w"]=add(np.asarray(m["w"]).astype(np.uint8));h["j"]=add(np.asarray(m["j"]).astype(np.uint8))
        for x in ("mat","ex"):
            if x in m: h[x]=m[x]
        head["m"][k]=h
    j=json.dumps(head).encode();j+=b" "*(-len(j)%4)
    open(path,"wb").write(struct.pack("<I",len(j))+j+blob)
