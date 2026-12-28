# Vozes do Vale da Nascente Velha
1. `falas.mjs` (uso no próprio ficheiro) cria `falas.json` com todas as falas; copiar para a pasta de trabalho `VZ`.
2. Vozes Piper pt_PT `dii` e `miro` (OpenVoiceOS, CC BY-NC-SA 4.0: uso não comercial, com crédito nas Definições) em
   `https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-pt_PT-{dii,miro}-high.tar.bz2`, extraídas em `/tmp/vz/mod`.
   Transcrição: `asr-models/sherpa-onnx-whisper-small.tar.bz2`. Python: `piper-tts sherpa-onnx praat-parselmouth soundfile`.
3. `VZ=pasta python grava.py` grava só o que falta (usa relatorio.json e clips/); `ouve.py` transcreve e regrava o que se percebe mal.
4. `VZ=pasta python junta.py /root/game/vozes` cria os pacotes e o `indice.json`. `game/vozes` não vai na cópia de trabalho: recria-se assim, com VZ=ferr/vozes.
5. Mudar um texto obriga a repetir 1, 3 e 4 (sem gravação, a fala fica só escrita). Testes: `t21.cjs` e `t22.cjs`.
