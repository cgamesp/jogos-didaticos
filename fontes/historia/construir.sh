#!/bin/sh
# Constrói o jogo pronto a publicar em ./publicar, a partir de game/ e ferr/. Uso: sh construir.sh
# esbuild 0.25.12: vai em ./esbuild-linux-x64. Noutro sistema: npm i esbuild@0.25.12 e ESBUILD=node_modules/.bin/esbuild sh construir.sh
set -e
cd "$(dirname "$0")"; D=$(pwd); ES=${ESBUILD:-$D/esbuild-linux-x64}; case $ES in /*);; *) ES=$D/$ES;; esac
[ -n "$ESBUILD" ] || chmod +x "$ES"
rm -rf publicar; mkdir -p publicar
VZ="$D/ferr/vozes" python3 ferr/vozes/junta.py "$D/game/vozes" >/dev/null
cd game
"$ES" js/jogo.js --bundle --format=iife --alias:three=./lib/three.module.js --target=safari14 --minify-whitespace --minify-syntax --charset=utf8 --log-level=warning --outfile=jogo.pac.js
sed -e '/type="importmap"/d' -e 's#<script type="module" src="js/jogo.js"></script>#<script defer src="jogo.pac.js"></script>#' fonte.html > index.html
cd ..
mkdir -p publicar/js; cp -r game/assets game/css game/vozes game/LICENCAS.txt game/index.html game/jogo.pac.js publicar/; cp game/js/arranque.js publicar/js/
echo "Pronto: $D/publicar"; du -sh publicar
