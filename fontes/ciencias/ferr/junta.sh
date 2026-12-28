#!/bin/sh
# junta o jogo e o three num só script clássico que corre em Safari antigo (precisa de: npm i esbuild em /root/es)
cd /root/game && /root/es/node_modules/.bin/esbuild js/jogo.js --bundle --format=iife --alias:three=./lib/three.module.js --target=es2019 --charset=utf8 --outfile=js/jogo.junto.js
