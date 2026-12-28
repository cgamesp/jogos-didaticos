#!/bin/sh
# Junta js/ e three num só ficheiro que o Safari 14+ aceita: gera jogo.pac.js e index.html a partir de fonte.html.
# Precisa de esbuild: mkdir -p /tmp/es && cd /tmp/es && npm i esbuild@0.25
cd "$(dirname "$0")/../game" || exit 1
/tmp/es/node_modules/.bin/esbuild js/jogo.js --bundle --format=iife --alias:three=./lib/three.module.js --target=safari14 --minify-whitespace --minify-syntax --charset=utf8 --log-level=warning --outfile=jogo.pac.js || exit 1
sed -e '/type="importmap"/d' -e 's#<script type="module" src="js/jogo.js"></script>#<script defer src="jogo.pac.js"></script>#' fonte.html > index.html
grep -c 'static{' jogo.pac.js; ls -la jogo.pac.js
