import gi,sys,time
gi.require_version('Gtk','3.0');gi.require_version('WebKit2','4.1')
from gi.repository import Gtk,WebKit2,GLib
url,out,T=sys.argv[1],sys.argv[2],float(sys.argv[3]);js=sys.argv[4] if len(sys.argv)>4 else 'document.title'
w=Gtk.OffscreenWindow();w.set_default_size(1024,700);v=WebKit2.WebView();s=v.get_settings()
s.set_enable_write_console_messages_to_stdout(True);s.set_enable_webgl(True);s.set_hardware_acceleration_policy(WebKit2.HardwareAccelerationPolicy.ALWAYS)
v.connect('web-process-terminated',lambda v,r:print('PROCESSO MORREU',r))
v.connect('load-failed',lambda v,e,u,er:print('FALHOU',u,er.message))
w.add(v);w.show_all();v.load_uri(url);t0=time.time()
def fim():
    def r(o,a):
        try:print('JS',o.evaluate_javascript_finish(a).to_string())
        except Exception as e:print('JS erro',e)
        v.get_snapshot(WebKit2.SnapshotRegion.VISIBLE,0,None,lambda o,a:(o.get_snapshot_finish(a).write_to_png(out),Gtk.main_quit()))
    v.evaluate_javascript(js,-1,None,None,None,r)
GLib.timeout_add(int(T*1000),fim);GLib.timeout_add(int((T+40)*1000),Gtk.main_quit);Gtk.main()
