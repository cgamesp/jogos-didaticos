/* Palco ao vivo (por cima do problema) e duelo com o DJ Baralha (à porta do cofre de cada nível). */
(() => {
const X = window.X, A = window.Arte, { N, F, E, R, P, S, lista, until, gcd, prime, rng, nice } = X;

/* ───────── Palco ao vivo ─────────
   nota(c, tot): quantas respostas certas já houve. A música toca uns segundos depois de cada acerto e cala-se para ela pensar. */
let tm = 0;
const quem = (faixas, i) => [...new Set([...faixas, ...(i > 0 && i < 9 ? [i] : [])])].sort((a, b) => a - b);
const quantos = (l, c, tot) => c <= 0 ? 0 : Math.max(1, Math.round(l.length * Math.min(1, c / Math.max(1, tot))));
const Palco = {
  html(o) { // o = { faixas, i, c, tot, av, mus }
    const l = quem(o.faixas, o.i), n = quantos(l, o.c, o.tot), luz = Math.min(7, o.c), pub = Math.min(26, 4 + o.c * 4), cor = ['#ffe14a', '#7fd8ff', '#ff8fc0', '#c9a6ff'];
    return `<div class="pv" id="pv" style="--br:${Math.min(1, .25 + o.c * .13)}"><div class="pvl" aria-hidden="true">${Array.from({ length: 7 }, (_, k) => `<i class="${k < luz ? 'on' : ''}" style="--c:${cor[k % 4]};left:${8 + k * 14}%;--g:${(3 - k) * 7}deg"></i>`).join('')}</div>
    <div class="pvb" aria-hidden="true">${l.map((k, j) => `<span class="${j < n ? 'on' : ''}">${A.gente({ ...A.IDOLS[k - 1].o, feliz: 1 })}</span>`).join('')}<span class="on eu">${A.gente({ ...o.av, feliz: o.c > 0 })}</span></div>
    <div class="pvp" aria-hidden="true">${Array.from({ length: pub }, (_, k) => `<b style="--c:${cor[k * 7 % 4]};left:${(k * 37 + 5) % 98}%;--d:${k % 5 / 10}s"></b>`).join('')}</div>
    <p class="pvt" aria-live="polite">${o.c ? n ? `No palco: ${l.slice(0, n).map(k => A.IDOLS[k - 1].faixa).join(', ')}` : '' : 'Palco às escuras: cada resposta certa acende-o.'}</p>
    <button type="button" class="pvm" aria-label="Música do palco">${['Música: não', 'Música: ao acertar', 'Música: sempre'][o.mus]}</button></div>`;
  },
  toca(o, ms) { const l = quem(o.faixas, o.i), n = quantos(l, o.c, o.tot); clearTimeout(tm); if (!n || !o.mus) return Palco.cala(); A.canta.vol(o.mus === 2 ? .22 : .4); const el = () => document.getElementById('pv'); if (A.canta.a) A.canta.muda(l.slice(0, n)); else if (!A.canta.toca(l.slice(0, n), s => { if (s % 4 === 0) el()?.classList.toggle('bt'); })) return; Palco.a = 1; if (o.mus === 1) tm = setTimeout(Palco.cala, ms || 8000); },
  cala() { clearTimeout(tm); if (Palco.a) { A.canta.para(); A.canta.vol(.5); } Palco.a = 0; }, a: 0
};
window.Palco = Palco;

/* ───────── As frases do DJ: umas certas, outras com um erro comum da matéria ─────────
   Cada uma devolve { x frase, ok, o justificações, a índice da certa, s explicação }. */
const fr = (x, ok, certa, erradas, s) => { const o = S([certa, ...erradas]); return { x, ok, o, a: o.indexOf(certa), s }; };
const D = {
  1: [
    () => { const n = P([21, 27, 33, 39, 51, 57, 63, 87, 91]), k = rng(2, n).find(z => n % z === 0); return fr(`O ${n} é primo, porque é ímpar.`, 0, `${n} = ${k} × ${n / k}, por isso tem mais de dois divisores`, ['Nenhum número ímpar é primo', `${n} é primo, mas não é por ser ímpar`], `Há ímpares que não são primos. ${n} = ${k} × ${n / k}.`); },
    () => { const a = R(3, 9); return fr(`${a}² é o mesmo que ${a} × 2, logo dá ${2 * a}.`, 0, `${a}² = ${a} × ${a} = ${a * a}`, [`${a}² = ${a} + 2 = ${a + 2}`, 'O expoente multiplica-se pela base'], `O expoente diz quantas vezes a base entra na multiplicação: ${a} × ${a} = ${a * a}.`); },
    () => { const a = R(3, 9), b = R(2, 9), c = R(2, 6); return fr(`${a} + ${b} × ${c} = ${(a + b) * c}.`, 0, `A multiplicação faz-se primeiro: ${a} + ${b * c} = ${a + b * c}`, ['As contas fazem-se sempre da esquerda para a direita', `Devia dar ${a * b + c}`], `Primeiro ${b} × ${c} = ${b * c}, depois mais ${a}: ${a + b * c}.`); },
    () => { const a = P([4, 6, 8, 9, 10]), k = R(3, 9); return fr(`Se ${a * k} é múltiplo de ${a}, então ${a} é divisor de ${a * k}.`, 1, `É verdade: ${a} × ${k} = ${a * k} e a divisão dá resto zero`, ['Múltiplo e divisor são a mesma coisa', `Os divisores são sempre maiores do que o número`], `São duas maneiras de dizer o mesmo: ${a * k} : ${a} = ${k}, resto 0.`); },
    () => { const n = P([114, 132, 213, 315, 426, 504, 711]); return fr(`O ${n} é múltiplo de 3, porque ${[...String(n)].join(' + ')} = ${X.sum([...String(n)].map(Number))}, que é múltiplo de 3.`, 1, 'Está certo: no 3, olha-se para a soma dos algarismos', ['Só interessa o último algarismo', 'A regra da soma só serve para o 2'], `${n} : 3 = ${n / 3}, resto 0.`); }
  ],
  2: [
    () => { const a = R(2, 7) * 10 + 5; return fr(`Prolonguei os lados de um ângulo de ${a}° e agora ele é maior.`, 0, 'A amplitude depende da abertura, não do comprimento dos lados', ['Ao prolongar os lados, o ângulo fica menor', 'Só cresce se for um ângulo agudo'], `Os lados são semirretas: podem desenhar-se mais compridos e o ângulo continua com ${a}°.`); },
    () => { const a = R(10, 14) * 10 + 5; return fr(`Medi este ângulo obtuso e li ${180 - a}° no transferidor.`, 0, `Leu a escala errada: um obtuso tem mais de 90°, seria ${a}°`, ['Um ângulo obtuso pode medir 45°', 'O transferidor não mede ângulos obtusos'], `Antes de medir, olha: é maior ou menor do que um ângulo reto? Assim escolhes a escala certa.`); },
    () => fr('Duas retas que não se cruzam no desenho são sempre paralelas.', 0, 'Podem cruzar-se mais adiante, quando as prolongamos', ['São sempre perpendiculares', 'No desenho vê-se sempre tudo'], 'As retas não têm fim. Só são paralelas se nunca se cruzarem, por mais que se prolonguem.'),
    () => { const a = R(3, 16) * 10; return fr(`Um ângulo de ${a}° e outro de ${180 - a}°, lado a lado, fazem uma linha reta.`, 1, `Sim: ${a} + ${180 - a} = 180, que é um ângulo raso`, ['Precisavam de somar 90°', 'Precisavam de somar 360°'], `Um ângulo raso mede 180°.`); },
    () => fr('Duas retas perpendiculares também são concorrentes.', 1, 'Sim: cruzam-se num ponto e formam ângulos retos', ['Não: ou são uma coisa ou a outra', 'Só se o ângulo for de 180°'], 'Concorrentes são as que se cruzam. As perpendiculares são concorrentes de um tipo especial.')
  ],
  3: [
    () => { const [a, b] = until(() => [R(3, 5), R(6, 10)], ([a, b]) => a !== b); return fr(`${F(1, b)} é maior do que ${F(1, a)}, porque ${b} é maior do que ${a}.`, 0, 'Com mais partes iguais, cada parte é mais pequena', ['As frações com 1 em cima são todas iguais', `${b} partes valem sempre mais do que ${a}`], `Se dividires um bolo por ${b} pessoas, cada uma come menos do que se fossem ${a}.`); },
    () => { const [a, b] = P([[3, 6], [2, 4], [4, 8], [5, 10]]); const g = b / a; return fr(`${F(1, a)} + ${F(1, b)} = ${F(2, a + b)}.`, 0, 'Os denominadores não se somam: primeiro o mesmo denominador', ['Devia multiplicar os numeradores', 'Está certo, soma-se tudo'], `${F(1, a)} = ${F(g, b)}, por isso dá ${F(g + 1, b)}. Repara que ${F(2, a + b)} é menor do que ${F(1, a)} sozinho!`); },
    () => { const [n, d] = P([[2, 3], [3, 5], [1, 4], [4, 7]]); return fr(`${F(n, d)} = ${F(n + 2, d + 2)}, porque somei 2 em cima e em baixo.`, 0, 'Tem de multiplicar ou dividir os dois pelo mesmo número', ['Devia somar só em cima', 'Devia somar 3 em vez de 2'], `Uma fração equivalente seria ${F(n * 2, d * 2)}.`); },
    () => { const d = P([3, 4, 5]), k = R(3, 8); return fr(`${F(1, d)} de ${d * k} são ${k}.`, 1, `Sim: reparti ${d * k} em ${d} partes iguais`, [`Devia multiplicar ${d * k} por ${d}`, `Devia tirar ${d} a ${d * k}`], `${d * k} : ${d} = ${k}.`); },
    () => { const d = P([4, 5, 6, 8]); return fr(`${F(d + 1, d)} é mais do que uma unidade.`, 1, `Sim: ${F(d, d)} já faz 1 e ainda sobra ${F(1, d)}`, ['Uma fração é sempre menor do que 1', 'Só se o denominador fosse maior'], `Quando o numerador é maior do que o denominador, a fração passa de 1.`); }
  ],
  4: [
    () => { const a = R(3, 9), b = R(11, 29); return fr(`0,${b} é maior do que 0,${a}, porque ${b} é maior do que ${a}.`, 0, `0,${a} = 0,${a}0, e ${a}0 centésimas são mais do que ${b}`, ['Ganha sempre o que tem mais algarismos', 'São iguais'], `Com as mesmas casas decimais vê-se logo: 0,${a}0 e 0,${b}.`); },
    () => { const a = R(3, 9); return fr(`${a} × 0,5 tem de dar mais do que ${a}, porque multiplicar aumenta.`, 0, `Multiplicar por 0,5 é achar metade: dá ${N(a / 2)}`, ['Multiplicar por decimais não se pode', `Dá ${N(a * 5)}`], `Quando se multiplica por um número menor do que 1, o resultado fica menor.`); },
    () => { const a = R(2, 9); return fr(`${a} : 0,1 = ${a * 10}.`, 1, `Sim: cabem ${a * 10} décimas em ${a}`, [`Devia dar ${N(a / 10)}`, 'A divisão dá sempre menos'], `Dividir por 0,1 é ver quantas décimas cabem. Em cada unidade cabem 10.`); },
    () => { const p = P([20, 40, 60, 80]); return fr(`Uma camisola de ${p} € com 50% de desconto fica a ${p / 2} €.`, 1, `Sim: 50% é metade, e metade de ${p} é ${p / 2}`, [`Fica a ${p - 50 > 0 ? p - 50 : 50} €, porque se tiram 50 €`, '50% é o mesmo que 0,05'], `50% = ${F(50, 100)} = ${F(1, 2)}.`); },
    () => { const a = R(2, 9); return fr(`0,${a} é o mesmo que ${a}%.`, 0, `0,${a} são ${a}0 centésimas, ou seja, ${a}0%`, [`0,${a} são ${a} centésimas`, 'Os decimais não se escrevem em percentagem'], `${a}% escreve-se 0,0${a}.`); }
  ],
  5: [
    () => { const b = R(4, 9), h = R(2, 6) * 2; return fr(`Um triângulo de base ${b} cm e altura ${h} cm tem ${b * h} cm² de área.`, 0, 'Falta dividir por 2: é metade do paralelogramo', ['Devia somar a base e a altura', 'A área mede-se em cm, não em cm²'], `${b} × ${h} : 2 = ${b * h / 2} cm².`); },
    () => { const a = R(2, 4), b = R(3, 5); return fr(`Com varas de ${a}, ${b} e ${a + b} cm faço um triângulo.`, 0, `Não fecha: ${a} + ${b} é só igual a ${a + b}`, ['Com três varas faz-se sempre um triângulo', 'Só não dava se fossem iguais'], `O lado maior tem de ser menor do que a soma dos outros dois.`); },
    () => fr('Dois triângulos com os mesmos três ângulos são sempre congruentes.', 0, 'Podem ter tamanhos diferentes, como uma fotografia ampliada', ['São, porque os ângulos somam 180°', 'Não há dois triângulos com os mesmos ângulos'], 'Para garantir a congruência é preciso saber pelo menos um lado.'),
    () => { const a = R(3, 8) * 10, b = R(3, 8) * 10; return fr(`Se um triângulo tem ${a}° e ${b}°, o terceiro ângulo mede ${180 - a - b}°.`, 1, `Sim: os três somam 180°`, ['Os três somam 360°', 'Não se pode saber sem medir'], `180 − ${a} − ${b} = ${180 - a - b}.`); },
    () => { const b = R(5, 9), h = R(3, 4), l = h + 1; return fr(`Paralelogramo com base ${b} cm, lado inclinado ${l} cm e altura ${h} cm: a área é ${b} × ${l}.`, 0, `A altura é ${h} cm, não o lado inclinado: ${b} × ${h}`, ['Falta dividir por 2', `Devia fazer ${l} × ${h}`], `Cortando uma ponta e mudando-a de sítio, fica um retângulo de ${b} por ${h}: ${b * h} cm².`); }
  ],
  6: [
    () => { const a = R(2, 5), b = R(1, 4); return fr(`Sequência ${[1, 2, 3, 4].map(n => a * n + b).join(', ')}… O 10.º termo é o dobro do 5.º.`, 0, `O 5.º é ${5 * a + b} e o 10.º é ${10 * a + b}: não é o dobro`, ['É sempre o dobro', 'Não se pode saber o 10.º termo'], `A regra é ${a} × n + ${b}. A parte fixa não dobra.`); },
    () => { const a = R(3, 8); return fr(`${[1, 2, 3].map(n => a * n).join(', ')}… O termo de ordem 20 é ${20 * a}.`, 1, `Sim: a regra é ${a} × ordem`, [`Devia ser ${3 * a + 20}`, 'É preciso escrever os 20 termos'], `${a} × 20 = ${20 * a}.`); },
    () => { const k = P([3, 4]), t = k * R(6, 12); return fr(`Uma dança repete ${k} passos. No tempo ${t} volta ao 1.º passo.`, 0, `${t} : ${k} dá resto 0, por isso é o último passo`, ['Nos números pares é sempre o 1.º', 'Nunca se sabe sem desenhar'], `O 1.º passo aparece quando o resto é 1, no tempo ${t + 1}.`); },
    () => { const p = R(2, 6), n = R(3, 6), m = n * 2; return fr(`Se ${n} bilhetes custam ${n * p} €, então ${m} bilhetes custam ${m * p} €.`, 1, 'Sim: o dobro dos bilhetes, o dobro do preço', [`Custam ${n * p + n} €, porque são mais ${n}`, 'Custam o mesmo'], `Cada bilhete custa ${p} €.`); },
    () => { const a = R(5, 15), c = R(20, 40); return fr(`? + ${a} = ${c}, logo ? = ${c + a}.`, 0, `Para desfazer a soma, subtrai-se: ${c} − ${a} = ${c - a}`, ['Devia multiplicar', 'O ? pode ser qualquer número'], `Confirma: ${c - a} + ${a} = ${c}.`); }
  ],
  7: [
    () => { const n = R(3, 8); return fr(`Um prisma com base de ${n} lados tem ${n} faces.`, 0, `Faltam as duas bases: são ${n + 2} faces`, [`São ${2 * n} faces`, 'Um prisma tem sempre 6 faces'], `${n} faces laterais e 2 bases.`); },
    () => fr('O cilindro é um poliedro, porque tem duas bases.', 0, 'Tem uma superfície curva, e um poliedro só tem faces planas', ['É, porque rola', 'Só não é por não ter altura'], 'O cilindro, o cone e a esfera não são poliedros.'),
    () => { const n = R(3, 7); return fr(`Uma pirâmide com base de ${n} lados tem ${n + 1} vértices.`, 1, `Sim: ${n} na base e mais 1 no cimo`, [`Tem ${2 * n} vértices`, `Tem ${n} vértices`], `O vértice de cima junta-se aos ${n} da base.`); },
    () => fr('Com 6 quadrados ligados de qualquer maneira faz-se sempre um cubo.', 0, 'Há maneiras em que duas faces caem no mesmo sítio', ['Precisamos de 8 quadrados', 'Só dá se estiverem todos em fila'], 'Das muitas maneiras de ligar 6 quadrados, só 11 são planificações do cubo.'),
    () => fr('Um cubo é também um prisma.', 1, 'Sim: tem duas bases iguais e paralelas e faces laterais retangulares', ['Não: o cubo é uma pirâmide', 'Não: um prisma nunca tem quadrados'], 'É um prisma quadrangular muito especial, com todas as faces quadradas.')
  ],
  8: [
    () => { const a = [R(2, 5), R(6, 9)], b = R(10, 14), v = [a[0], a[1], b], t = X.sum(v), w = [...v.slice(0, 2), b + (3 - t % 3) % 3], m = X.sum(w) / 3; return fr(`A média de ${lista(w)} é ${w[1] === m ? w[0] : w[1]}, porque é o do meio.`, 0, `Soma-se tudo e divide-se por 3: dá ${m}`, ['A média é o valor que mais se repete', 'A média é o maior'], `${w.join(' + ')} = ${X.sum(w)}; ${X.sum(w)} : 3 = ${m}.`); },
    () => { const m = R(5, 12); return fr(`A média de golos foi ${m},5. Isso é impossível, porque não há meios golos.`, 0, 'A média pode não ser um dos valores: é uma repartição por igual', ['É impossível, a média é sempre um número inteiro', 'A média devia ser a moda'], `Por exemplo, a média de ${m} e ${m + 1} é ${m},5.`); },
    () => { const a = R(3, 6), b = R(7, 12); return fr(`Num saco com ${a} bolas azuis e ${b} rosa, é mais provável sair rosa.`, 1, `Sim: há mais bolas rosa do que azuis`, ['É igual, porque só há duas cores', 'Só depende da sorte, não se pode comparar'], `Em ${a + b} bolas, ${b} são rosa.`); },
    () => fr('Num gráfico, uma barra com o dobro da altura vale sempre o dobro.', 0, 'Só se a escala começar no zero', ['Vale sempre o triplo', 'A altura das barras não quer dizer nada'], 'Se o eixo começar, por exemplo, em 50, a altura engana. Lê sempre a escala.'),
    () => { const n = R(3, 5); return fr(`Lancei uma moeda ${n} vezes e saiu sempre cara. A seguir é quase certo sair coroa.`, 0, 'A moeda não se lembra: continua a haver a mesma hipótese para cada lado', ['É impossível sair cara outra vez', 'Agora sai sempre cara'], `Em cada lançamento, cara e coroa são igualmente prováveis.`); }
  ]
};
window.DuelosDados = D;

const FALAS = { ini: ['Este cofre é meu! Só passas se descobrires quando te engano.', 'Outra vez tu? Vamos lá ver se me apanhas.', 'Aposto as minhas colunas em como não me apanhas.'], ela: ['Ora bolas, apanhaste-me!', 'Hmpf. Sabes mesmo disto.', 'Está bem, está bem, tens razão.'], ele: ['Ah! Enganei-te. Vê lá porquê.', 'Ponto para mim! Mas olha que até eu aprendi agora.'] };
/* duelo(el, i, acaba): três frases; quem chega primeiro a 2 pontos ganha. Não há relógio nem nada a perder. */
window.Duelo = (el, i, nome, av, pronto, som) => {
  const q = S(D[i]).slice(0, 3).map(f => f()); if (!q.some(z => !z.ok)) q[0] = until(() => P(D[i])(), z => !z.ok); let k = 0, a = 0, b = 0;
  const bt = (t, f, c = 'bt1') => { const x = document.createElement('button'); x.type = 'button'; x.className = c; x.textContent = t; x.onclick = f; return x; };
  const base = (fala, meio) => { el.innerHTML = `<div class="duelo"><div class="dv"><div class="dl">${A.gente({ ...av, feliz: a > b })}<b></b><span class="pt" aria-label="${a} pontos">${'★'.repeat(a) || '☆'}</span></div><em>VS</em><div class="dl dj">${A.gente(A.DJ)}<b>DJ Baralha</b><span class="pt" aria-label="${b} pontos">${'★'.repeat(b) || '☆'}</span></div></div><p class="dfala">${fala}</p><div class="dm">${meio}</div><div class="acoes"></div></div>`; el.querySelector('.dl b').textContent = nome; return el.querySelector('.acoes'); };
  const ronda = () => {
    const z = q[k], ac = base(k ? P(['E esta, hã?', 'Não me apanhas duas vezes!', 'Ouve bem esta.']) : P(FALAS.ini), `<blockquote>${z.x}</blockquote><p>O DJ Baralha tem razão?</p>`); let disse = null;
    const porque = v => { disse = v; ac.innerHTML = ''; el.querySelector('.dm p').textContent = v ? 'Tem razão? Porquê?' : 'Apanhaste-o? Onde está o erro?'; const l = document.createElement('div'); l.className = 'escolha frases'; z.o.forEach((t, j) => { const x = bt('', () => fim(j), ''); x.innerHTML = t; l.append(x); }); el.querySelector('.dm').append(l); ac.append(bt('Mudar de ideias', ronda, 'bt2')); };
    ac.append(bt('Tem razão', () => porque(1)), bt('Apanhei-te!', () => porque(0)));
    const fim = j => { const ok = disse === z.ok && j === z.a; ok ? a++ : b++; k++; som(ok ? 'ok' : 'no'); const n = base(P(ok ? FALAS.ela : FALAS.ele), `<blockquote>${z.x}</blockquote><div class="res ${ok ? 'sim' : 'nao'}"><h3>${ok ? 'Ponto para ti!' : z.ok ? 'Afinal ele tinha razão' : 'Ele estava enganado'}</h3><p>${z.o[z.a]}. ${z.s}</p></div>`); n.append(bt(k < q.length ? 'Próxima frase' : 'Ver quem ganhou', k < q.length ? ronda : final)); };
  };
  const final = () => { const g = a > b, n = base(g ? 'Pronto, ganhaste. O cofre é todo teu!' : 'Desta vez ganhei eu. Mas abre lá o cofre, mereces tentar.', `<h2>${g ? 'Ganhaste o duelo!' : 'O DJ Baralha ganhou o duelo'}</h2><p>${a} a ${b}. ${g ? 'Encontrar um erro e explicá-lo é das coisas mais difíceis da Matemática.' : 'Não perdeste nada, e agora já conheces os truques dele.'}</p>`); som(g ? 'uau' : 'tic'); n.append(bt('Abrir o cofre', () => pronto(g, a))); };
  ronda(); el.querySelector('.acoes').append(bt('Passar à frente', () => pronto(null, 0), 'bt2'));
};
})();
