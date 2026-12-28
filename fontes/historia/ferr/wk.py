# Abre o jogo no motor WebKit. wk.py url segundos foto.png [largura altura]
import json,sys,time,base64,subprocess,os,urllib.request as U
url,seg,foto=sys.argv[1],int(sys.argv[2]),sys.argv[3];W,H=(int(sys.argv[4]),int(sys.argv[5])) if len(sys.argv)>5 else (1024,768)
porto=str(4500+os.getpid()%400)
env=dict(os.environ,WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS='1',LIBGL_ALWAYS_SOFTWARE='1',WEBKIT_DISABLE_DMABUF_RENDERER='1',NO_PROXY='*',no_proxy='*')
for k in list(env):
    if k.lower() in('http_proxy','https_proxy','all_proxy'):env.pop(k)
drv=subprocess.Popen(['xvfb-run','-a','-s','-screen 0 1400x1100x24','dbus-run-session','--','WebKitWebDriver','--port='+porto],env=env,stdout=subprocess.DEVNULL,stderr=open('/tmp/wk.err','w'),start_new_session=True)
op=U.build_opener(U.ProxyHandler({}))
def c(m,p,d=None):
    r=U.Request('http://127.0.0.1:'+porto+p,method=m,data=None if d is None else json.dumps(d).encode(),headers={'Content-Type':'application/json'})
    return json.load(op.open(r,timeout=150))['value']
s=None
try:
    for _ in range(40):
        try:c('GET','/status');break
        except Exception:time.sleep(.3)
    s='/session/'+c('POST','/session',{'capabilities':{'alwaysMatch':{'webkitgtk:browserOptions':{'binary':'/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser','args':['--automation']}}}})['sessionId']
    c('POST',s+'/timeouts',{'script':120000,'pageLoad':120000})
    try:c('POST',s+'/window/rect',{'width':W,'height':H})
    except Exception as e:print('janela',e)
    js=lambda x:c('POST',s+'/execute/sync',{'script':x,'args':[]})
    t=time.time();c('POST',s+'/url',{'url':url});print('ua',js('return navigator.userAgent'))
    while time.time()-t<seg:
        e=js("return [window.__pronto||0,(document.querySelector('#barra i')||{style:{}}).style.width,(document.querySelector('#carga')||{}).innerText||'',window.__erros||[]]")
        if e[0] or 'Não foi' in e[2]:break
        time.sleep(1)
    print('%.0fs'%(time.time()-t),e);time.sleep(1)
    if len(sys.argv)>6:print(js(sys.argv[6]))
    open(foto,'wb').write(base64.b64decode(c('GET',s+'/screenshot')))
finally:
    try:
        if s:c('DELETE',s)
    except Exception:pass
    os.killpg(drv.pid,15)
