# Vozes do Fio do Tempo
1. `esbuild ../falas.mjs …` (linha de uso no próprio ficheiro) cria `/tmp/vz/falas.json` com todas as falas.
2. Vozes Piper pt_PT `dii` e `miro` (OpenVoiceOS, CC BY-NC-SA 4.0: só uso não comercial, com crédito), em
   `https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-pt_PT-{dii,miro}-high.tar.bz2`, extraídas em `/tmp/vz/mod`.
   Transcrição de controlo: `asr-models/sherpa-onnx-whisper-small.tar.bz2`. Python: `piper-tts sherpa-onnx praat-parselmouth soundfile`.
3. `elenco.py` dá a cada personagem base, tom, timbre, melodia e ritmo. `norma.py` diz como se leem números, reis e nomes.
4. `python grava.py` grava só o que falta (guarda `relatorio.json`); `python ouve.py` transcreve e regrava o que se percebe mal.
5. `python junta.py ../../game/vozes` cria um ficheiro por época. Mudar um texto no jogo obriga a repetir 1, 4 e 5 (sem gravação, a fala fica só escrita).
