import sherpa_onnx as so,numpy as np,parselmouth as pm,re,unicodedata
from parselmouth.praat import call
M='/tmp/vz/mod/'
_T={}
def tts(b,th=2):
    if b not in _T:
        from piper import PiperVoice
        d={'dii':'pt_PT-dii-high','miro':'pt_PT-miro-high','tugao':'pt_PT-tugao-medium'}[b];_T[b]=PiperVoice.load(M+'vits-piper-'+d+'/'+d+'.onnx')
        import onnxruntime as ort;o=ort.SessionOptions();o.intra_op_num_threads=1;o.inter_op_num_threads=1;o.add_session_config_entry('session.intra_op.allow_spinning','0');_T[b].session=ort.InferenceSession(M+'vits-piper-'+d+'/'+d+'.onnx',o,providers=['CPUExecutionProvider'])
    return _T[b]
def fones(b,t):return [''.join(q) for q in tts(b).phonemize(t)]
def fala(b,t,vel=1.,ns=.6,nw=.75):
    from piper import SynthesisConfig
    L=list(tts(b).synthesize(t,SynthesisConfig(length_scale=1/vel,noise_scale=ns,noise_w_scale=nw)));sr=L[0].sample_rate;z=np.zeros(int(sr*.22),np.float32);o=[]
    for i,c in enumerate(L):o+=([z] if i else [])+[c.audio_float_array.astype(np.float32)]
    return np.concatenate(o),sr
def muda(x,sr,b,f0=None,form=1.,gama=1.):
    s=pm.Sound(x.astype(float),sr);lo,hi=(110,420) if b=='dii' else (60,300)
    if f0 is None and form==1 and gama==1:return x
    med=f0 or 0
    return call(s,'Change gender',lo,hi,form,med,gama,1.).values[0].astype(np.float32)
def f0(x,sr):
    p=pm.Sound(x.astype(float),sr).to_pitch(pitch_floor=60,pitch_ceiling=450).selected_array['frequency'];p=p[p>0];return np.median(p),np.std(np.log2(p))*12
_W=[]
def asr(x,sr,th=4):
    if not _W:_W.append(so.OfflineRecognizer.from_whisper(encoder=M+'sherpa-onnx-whisper-small/small-encoder.int8.onnx',decoder=M+'sherpa-onnx-whisper-small/small-decoder.int8.onnx',tokens=M+'sherpa-onnx-whisper-small/small-tokens.txt',language='pt',task='transcribe',num_threads=th))
    s=_W[0].create_stream();s.set_option('max_tokens_per_second','16');s.accept_waveform(sr,x);_W[0].decode_stream(s);return s.result.text
def lim(t):return re.sub(r'[^a-z0-9 ]+',' ',unicodedata.normalize('NFD',t.lower()).encode('ascii','ignore').decode()).split()
def dist(a,b):
    p=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        q=[i]
        for j,y in enumerate(b,1):q.append(min(p[j]+1,q[-1]+1,p[j-1]+(x!=y)))
        p=q
    return p[-1]
def cer(a,b):a=''.join(lim(a));b=''.join(lim(b));return dist(a,b)/max(1,len(a))
_E=[]
def emb(x,sr):
    if not _E:_E.append(so.SpeakerEmbeddingExtractor(so.SpeakerEmbeddingExtractorConfig(model=M+'wespeaker_en_voxceleb_resnet34_LM.onnx',num_threads=2)))
    s=_E[0].create_stream();s.accept_waveform(sr,x);s.input_finished();e=np.array(_E[0].compute(s));return e/np.linalg.norm(e)
