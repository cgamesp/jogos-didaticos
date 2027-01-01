# Instruções para quem altera este repositório

Quatro jogos web do 5.º ano, em uso. Partir sempre deste código; nunca recriar um jogo de raiz.

- `docs/` é o que o GitHub Pages publica, a partir de `main`. **Um envio para `main` chega logo à aluna**: testar antes.
- `fontes/` é o código de cada jogo. Em Matemática, copiar `fontes/matematica/jogo/` para `docs/matematica/`. Nos outros, construir (ver abaixo).
- Nunca mudar os nomes das pastas em `docs/` nem as chaves de localStorage: o progresso depende deles.
- Repositório público: não pôr aqui nomes, fotografias, passwords nem dados da família.

## Regras gerais
- Todo o texto em português europeu. Responder em português europeu.
- Seguir as Aprendizagens Essenciais do 5.º ano. Os cadernos usados como guia estão nas fontes do projeto do ChatGPT, não neste repositório.
- Muitos problemas variados, não só escolha múltipla: tem de praticar o suficiente e não andar só a jogar. Problemas parecidos com os da escola.
- Inspiração, sem copiar: https://fichasparaestudar.net/2o-ciclo/fichas-testes-5o-ano/ (matematica-5, ciencias-da-natureza-5, hgp-5).
- Nunca estragar o progresso guardado. As chaves são por índice: **nunca reordenar, apagar nem inserir desafios a meio; só acrescentar no fim das listas**.
- Música e personagens originais, sem gravações nem semelhanças com artistas reais de K-pop.
- Testar antes de publicar e dizer o que não foi testado.
- Os três jogos são separados, cada um com o seu link.

## Matemática: A Canção Perdida
JavaScript simples, sem passo de construção: abrir `jogo/index.html` num servidor local. `jogo.js` (jogo, loja, Pais, progresso), `mecanismos.js` (interações), `arte.js`, `desafios.js` a `desafios4.js` (problemas com números sorteados). Progresso em `cancao-perdida-v1`; dados antigos passam pela função `migra`.
- Bónus: os primeiros 20 corações ganhos valem outros 20; o seguinte abre 6 horas depois de receber o último, com contagem visível. Não acumula.
- Exercícios já feitos não voltam a dar corações. Verificar qualquer mudança a corações, bónus ou preços contra o tempo que cada prémio leva a ganhar.
- Preços base da loja: Diário do Banana 200, Jumpers 500, Coreia do Sul 10 000.
- Menu Pais protegido por password. Só a marca cifrada está no código; a password não se escreve em lado nenhum do repositório.
- Os pais podem dar corações no menu Pais; não contam para o bónus e a aluna vê o presente no mapa.
- Sem painel de pais num link à parte.
- Ficou de fora o que não está nas Aprendizagens Essenciais (técnica do m.d.c./m.m.c., fatores primos, minutos e segundos de grau, ângulos alternos internos, divisão de frações, perímetro do círculo). Juntar se a professora der.

## Matemática: Ilha do Farol
RPG 3D em `fontes/ilha-do-farol/jogo/`, sem passo de construção: copiar tudo para `docs/ilha-do-farol/`. `historias.js` tem os problemas com história (`HIST`), `vida.js` e `vida.css` o início guiado, habitantes, pedidos, som e fotografia. Progresso em `ilha-farol-rpg-2`; fotografias só no aparelho.
- Cada tema mistura contas com problemas de outro tipo: erro do colega, mapa, gráfico, várias soluções.
- Vozes em `vozes/`; passos em `vozes-ferr/LEIA.md`.

## Ciências: O Vale da Nascente Velha
Conteúdo em `game/js/conteudo/r0.js` a `r4.js`; cenário em `cenario.js`, fichas em `natureza.js`, experiências em `experiencias.js`. Progresso em `valeNascente.v1`, chaves `regiao.missao.desafio`.
- Ordem da professora: primeiro Diversidade dos animais (quinta, bosque, charco), só depois Terra, rochas e solo, água, ar e célula.
- Imagens realistas, vontade de explorar. Cada zona muda com a matéria e tem animais, plantas e uma pequena experiência.
- Menina: cabelo castanho-escuro em rabo de cavalo ao lado, fita vermelha, sobrancelhas escuras, sorriso, camisola creme com corações. Cão: lulu da Pomerânia, cachorro creme quase branco, orelhas alperce, chamado Floco. A avó chama-se Rosa.
- Numa procura, o cão fareja só as coisas certas. Nas festas, a menina ajoelha-se e toca mesmo no cão.
- As bolotas só compram cores. Não há prémios reais.

## História: O Fio do Tempo
Conteúdo em `game/js/conteudo/` (`n1.js` a `n4.js`, `todos.js`, `momentos.js`, `oficios.js`), cenas em `guioes.js`, aspeto das épocas em `vida.js`, figurantes em `gente.js`. Progresso em `fioDoTempo.v1`, chaves `nivel.missao.desafio`.
- Épocas: mapa, coa, antas, castro, roma, andalus, condado, dinis, avis, lagos, belem, restauro. Cada uma tem 3 missões de 5, 3 vestígios, perguntas dos figurantes, Eco do tempo, Prova do Tempo e um momento histórico em cena.
- Menina e cão iguais aos de Ciências; o cão é branco em todas as épocas. O cão nunca fareja respostas erradas.
- Paisagens, roupa e música bem diferentes entre épocas, nunca "sempre campos verdes". Música do primeiro nível suave (harpa grave e lenta).
- Poucas pessoas, cada uma a fazer algo da época. O cenário também ensina.
- Épocas todas abertas por defeito; fecham-se em Definições > Pais. O final só aparece com as 12 Provas.
- **Exercícios de ordenação nunca mostram datas**, porque dão a resposta. Aparecem só na explicação. Exceção: o exercício de `coa` que ensina a ordenar anos a.C. e d.C.
- Não há prémios reais.

## Vozes (Ciências e História)
Cada personagem tem uma voz própria, há uma narradora e o texto fica como legenda. As perguntas dos desafios não são lidas. São gravações feitas com Piper pt-PT, vozes `dii` e `miro`, licença CC BY-NC-SA 4.0: só uso não comercial, com crédito nas Definições.
**Mudar o texto de uma fala obriga a regravá-la**; sem gravação, a fala fica só escrita. Passos em `ferr/vozes/LEIA.md`.

## Construir e testar (Ciências e História)
1. Editar `game/js/` (em História também `game/fonte.html`). Não editar os ficheiros gerados: `jogo.junto.js`, `jogo.pac.js`, o `index.html` de História e `game/vozes/`.
2. `sh construir.sh` cria `publicar/`. Precisa de python3. O esbuild instala-se com `npm i esbuild@0.25.12`; correr `ESBUILD=<caminho absoluto> sh construir.sh`.
3. Servir por HTTP (`python3 -m http.server`); abrir o ficheiro diretamente não funciona.
4. Substituir `docs/ciencias/` ou `docs/historia/` por todo o conteúdo de `publicar/`, incluindo os `.txt`: são modelos 3D e vozes em base64, não texto para ler.
5. O script único construído é obrigatório para iPads antigos (iPadOS 15 ou mais, com WebGL2). Não voltar a importmap nem a módulos soltos.

Os testes em `ferr/*.cjs` usam Playwright com Chromium e têm caminhos fixos. Criar atalhos: `/root/game` e `/root/ferr` para Ciências; `/home/user/hist` para a pasta de História; ajustar o caminho do Playwright no topo. Ciências usa a porta 8099, a servir a pasta que contém `game/`; História a 8098, a servir `game/`. Se um teste falhar por caminho, isso não é defeito do jogo. Os geradores `.py` escrevem `.bin`; o jogo lê a versão `.txt` (base64 do `.bin`).


## Portal comum
- O portal em `docs/index.html` liga os quatro jogos; não mudar subpastas ou chaves de progresso.
- O modo autenticado usa a API Supabase em `supabase/functions/jogos/index.ts`, com corações comuns, loja, conta parental e sincronização. A integração dos jogos passa por `docs/game-bridge.js`; os links antigos continuam em modo local.
- Não pôr passwords, códigos de ativação, tokens de sessão ou chaves privadas no GitHub. Não sincronizar nem retribuir desafios antigos. Consultar `PORTAL.md` para migração e testes.
