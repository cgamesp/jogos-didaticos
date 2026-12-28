export WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS=1 LIBGL_ALWAYS_SOFTWARE=1 WEBKIT_DISABLE_DMABUF_RENDERER=1
timeout 170 xvfb-run -a /usr/bin/python3.12 /root/ferr/wk.py "$@" 2>&1 | cut -c1-600 | head -40
