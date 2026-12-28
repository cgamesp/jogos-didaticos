#!/bin/bash
# passa os .bin para .txt em base64
cd /home/user/hist/game/assets; for f in *.bin; do t=${f%.bin}.txt; if [ "$f" -nt "$t" ]; then base64 -w0 $f > $t; fi; done
