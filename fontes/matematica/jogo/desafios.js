/* Problemas do jogo. Cada ilha G[1..8] tem 5 geradores; cada um recebe o nível (1, 2 ou 3)
   e devolve um problema novo: {t, x (texto), fig, w (mecanismo de resposta), h (2 pistas), s (resolução)}. */
(() => {
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const P = a => a[R(0, a.length - 1)];
const S = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sum = a => a.reduce((x, y) => x + y, 0);
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const rng = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const prime = n => n > 1 && rng(2, Math.floor(Math.sqrt(n))).every(k => n % k);
const divs = n => rng(1, n).filter(k => n % k === 0);
const fact = n => rng(2, n).find(k => n % k === 0);
const r6 = x => Math.round(x * 1e6) / 1e6;
const N = x => { let [i, d] = String(Math.abs(r6(x))).split('.'); if (i.length > 4) i = i.replace(/\B(?=(\d{3})+$)/g, '\u00a0'); return (x < 0 ? '−' : '') + i + (d ? ',' + d : ''); };
const E = x => (Number.isInteger(r6(x)) ? N(x) : x.toFixed(2).replace('.', ',')) + '\u00a0€';
const F = (n, d) => `<span class="fr" role="img" aria-label="${n} sobre ${d}"><i>${n}</i><i>${d}</i></span>`;
const nice = (n, d) => { const g = gcd(n, d); return d / g === 1 ? N(n / g) : F(n / g, d / g); };
const lista = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1];
const until = (make, ok) => { for (let i = 0; i < 5000; i++) { const v = make(); if (ok(v)) return v; } throw Error('gerador sem solução'); };
const svg = (w, h, label, s) => `<svg class="fig" viewBox="0 0 ${w} ${h}" style="max-width:${w}px" role="img" aria-label="${label}">${s}</svg>`;
const T = (x, y, s, c = '', a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${s}</text>`;
const L = (x1, y1, x2, y2, c) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${c}"/>`;
const pol = (pts, c, st = '') => `<polygon points="${pts.map(p => p.map(v => Math.round(v * 10) / 10).join()).join(' ')}" class="${c}" style="${st}"/>`;
const num = (l, a, u = '', o = {}) => ({ k: 'num', l, a, u, ...o });
const NOMES = ['triangular', 'quadrangular', 'pentagonal', 'hexagonal'];
const POLI = { 3: 'triângulo', 4: 'quadrado', 5: 'pentágono', 6: 'hexágono' };
const G = {};

/* ───────── 1. Múltiplos, divisores, primos e potências ───────── */
G[1] = [
  d => {
    const rows = 5, cols = 4;
    let ok, pool, x, why, h, regra;
    if (d === 1) {
      const k = P([3, 4, 6, 7, 8]);
      ok = n => n % k === 0; pool = rng(k, k * 12); regra = `múltiplos de ${k}`;
      why = n => `${n} não é múltiplo de ${k}: na divisão ${n} : ${k} sobra ${n % k}.`;
      h = [`Um múltiplo de ${k} está na tabuada do ${k}.`, `Começa assim: ${k}, ${2 * k}, ${3 * k}, ${4 * k}…`];
    } else if (d === 2) {
      const n0 = P([36, 48, 60, 72]);
      ok = n => n0 % n === 0; pool = rng(1, n0); regra = `divisores de ${n0}`;
      why = n => `${n} não é divisor de ${n0}: na divisão ${n0} : ${n} sobra ${n0 % n}.`;
      h = [`Um número é divisor de ${n0} quando a divisão de ${n0} por esse número dá resto zero.`, `Pensa em pares que multiplicados dão ${n0}: 1 × ${n0}, 2 × ${n0 / 2}, 3 × ${n0 / 3}…`];
    } else {
      ok = prime; pool = [...rng(2, 97).filter(prime), 1, 9, 15, 21, 27, 33, 35, 39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93, 99, 4, 26, 58, 74]; regra = 'números primos';
      why = n => n === 1 ? '1 não é primo: só tem um divisor, ele próprio.' : `${n} não é primo: ${n} = ${fact(n)} × ${n / fact(n)}.`;
      h = ['Um número primo tem exatamente dois divisores: o 1 e ele próprio.', 'Experimenta dividir por 2, 3, 5 e 7. Se alguma dá resto zero (e não é o próprio número), não é primo.'];
    }
    const good = S(pool.filter(ok)), bad = S(pool.filter(n => !ok(n)));
    let c = R(0, cols - 1), g = 0, b = 0; const cells = [];
    for (let r = 0; r < rows; r++) {
      for (let j = 0; j < cols; j++) cells.push(j === c || Math.random() < .18 ? good[g++ % good.length] : bad[b++ % bad.length]);
      c = Math.max(0, Math.min(cols - 1, c + P([-1, 0, 1])));
    }
    return { t: 'A pista de dança', x: `Só os mosaicos com <b>${regra}</b> acendem bem. Atravessa a pista: começa em baixo e salta de mosaico em mosaico até ao palco.`, w: { k: 'path', rows, cols, cells, ok, why }, h,
      s: `Os mosaicos certos eram os que tinham ${regra}: ${lista([...new Set(cells.filter(ok))].sort((a, b) => a - b))}.` };
  },
  d => {
    const n = P([[12, 18, 20, 28], [24, 30, 36, 40], [48, 60, 72, 84]][d - 1]), a = divs(n);
    return { t: 'As filas de bailarinos', x: `Tens <b>${n} bailarinos</b> e queres arrumá-los em filas iguais, sem sobrar nenhum. Quantas filas podes fazer? Descobre <b>todas</b> as possibilidades: são os divisores de ${n}.`,
      w: { k: 'num', f: [{ k: 'list', l: `Divisores de ${n}, separados por espaços`, a }] },
      h: ['Procura aos pares: se 2 filas funcionam, o resultado da divisão por 2 também é um divisor.', `Começa por 1 × ${n} e 2 × ${n / 2}. Continua a testar 3, 4, 5… até os pares se repetirem.`],
      s: `${a.filter(k => k * k <= n).map(k => `${k} × ${n / k}`).join(', ')} = ${n}. Os divisores são ${lista(a)}.` };
  },
  d => {
    if (d < 3) {
      const [b, e] = d === 1 ? [P([3, 5, 6, 10]), P([2, 3])] : P([[3, 4], [5, 3], [6, 3], [10, 4], [7, 3], [2, 5]]);
      const v = b ** e, nm = [['cidade', 'cidades'], ['loja', 'lojas'], ['caixa', 'caixas'], ['pacote', 'pacotes'], ['photocard', 'photocards']].slice(5 - e);
      return { t: 'Photocards em pacotes', x: `Há <b>${b} ${nm[0][1]}</b>. ${nm.slice(0, -1).map((m, i) => `Cada ${m[0]} tem ${b} ${nm[i + 1][1]}.`).join(' ')} Quantas photocards há ao todo? Escreve primeiro a potência e depois o valor.`,
        w: { k: 'num', tpl: '<span class="pow">{0}<sup>{1}</sup></span> <b>=</b> {2}', f: [num('base', b, '', { s: 1, err: v => v === b * b ? `O valor pode dar certo, mas procura a potência em que o fator repetido é ${b}.` : '' }), num('expoente', e, '', { s: 1 }), num('photocards', v, '', { err: v => v === b * e ? `${b} × ${e} não é o mesmo que multiplicar ${b} por si próprio ${e} vezes.` : '' })] },
        h: ['Uma potência é uma forma curta de escrever uma multiplicação de fatores iguais. A base é o fator que se repete.', `Aqui multiplicas ${Array(e).fill(b).join(' × ')}.`],
        s: `${Array(e).fill(b).join(' × ')} = ${b}<sup>${e}</sup> = ${N(v)} photocards.` };
    }
    const k = R(5, 7), k2 = k + R(2, 3);
    return { t: 'O vídeo viral', x: `As partilhas do vídeo novo duplicam todos os dias. No 1.º dia há 2 partilhas, no 2.º dia há 4, no 3.º dia há 8… Quantas há no <b>${k}.º dia</b>? E em que dia passa a haver exatamente <b>${N(2 ** k2)} partilhas</b>?`,
      w: { k: 'num', f: [num(`Partilhas no ${k}.º dia, como potência de base 2: expoente`, k), num(`Número de partilhas no ${k}.º dia`, 2 ** k, 'partilhas', { err: v => v === 2 * k ? `2 × ${k} não chega: as partilhas duplicam, não aumentam só 2.` : '' }), num(`Dia em que há ${N(2 ** k2)} partilhas`, k2, '.º dia')] },
      h: ['Escreve cada dia como potência de 2: 2 = 2<sup>1</sup>, 4 = 2<sup>2</sup>, 8 = 2<sup>3</sup>. O expoente acompanha o dia.', `Continua a duplicar a partir do 3.º dia: 8, 16, 32, 64…`],
      s: `No dia n há 2<sup>n</sup> partilhas. No ${k}.º dia: 2<sup>${k}</sup> = ${2 ** k}. Como ${N(2 ** k2)} = 2<sup>${k2}</sup>, isso acontece no ${k2}.º dia.` };
  },
  d => {
    if (d < 3) {
      const [a, m] = d === 1 ? P([[[4, 6], 12], [[6, 8], 24], [[4, 10], 20], [[6, 9], 18], [[8, 12], 24]]) : P([[[4, 6, 8], 24], [[3, 4, 6], 12], [[5, 6, 10], 30], [[6, 8, 12], 24], [[4, 5, 10], 20]]);
      const min = R(3, 5) * m;
      return { t: 'Holofotes a piscar', x: `${a.length === 2 ? 'Dois holofotes piscam' : 'Três holofotes piscam'} ao mesmo tempo neste instante. ${a.map((v, i) => `O ${i + 1}.º pisca de ${v} em ${v} segundos`).join('. ')}. Daqui a quantos segundos voltam a piscar juntos pela primeira vez? E quantas vezes piscam juntos nos próximos ${min} segundos (sem contar agora)?`,
        w: { k: 'num', f: [num('Voltam a piscar juntos daqui a', m, 'segundos', { err: v => a.every(k => v % k === 0) && v > 0 ? 'Nesse instante piscam juntos, mas há um momento antes desse.' : '' }), num(`Vezes em ${min} segundos`, min / m, 'vezes')] },
        h: ['Faz a lista dos instantes em que cada holofote pisca. São múltiplos!', a.map(v => `Múltiplos de ${v}: ${[1, 2, 3, 4].map(i => i * v).join(', ')}…`).join('<br>')],
        s: `O primeiro múltiplo comum de ${lista(a)} é ${m}. Piscam juntos de ${m} em ${m} segundos, por isso em ${min} segundos acontece ${min} : ${m} = ${min / m} vezes.` };
    }
    const [a, b, g] = P([[36, 48, 12], [24, 60, 12], [45, 60, 15], [28, 42, 14], [54, 72, 18], [40, 56, 8]]);
    return { t: 'Cortar as fitas', x: `Tens uma fita de luzes de <b>${a} m</b> e outra de <b>${b} m</b>. Queres cortá-las em pedaços todos do mesmo comprimento, o maior possível, sem desperdiçar nada. Quanto mede cada pedaço? Com quantos pedaços ficas ao todo?`,
      w: { k: 'num', f: [num('Cada pedaço mede', g, 'm', { err: v => v > 0 && a % v === 0 && b % v === 0 ? 'Esse comprimento serve, mas ainda há um maior.' : '' }), num('Número total de pedaços', a / g + b / g, 'pedaços')] },
      h: [`O comprimento do pedaço tem de ser divisor de ${a} e também de ${b}.`, `Divisores de ${a}: ${divs(a).join(', ')}. Quais deles também dividem ${b}?`],
      s: `O maior divisor comum de ${a} e ${b} é ${g}. Pedaços: ${a} : ${g} = ${a / g} e ${b} : ${g} = ${b / g}, ao todo ${a / g + b / g}.` };
  },
  d => {
    const [lo, hi] = [[10, 40], [10, 70], [10, 99]][d - 1];
    const { t, cl } = until(() => {
      const t = d === 3 && Math.random() < .5 ? P(rng(lo, hi).filter(prime)) : R(lo, hi), q = [], s = sum([...String(t)].map(Number));
      for (const k of [3, 4, 5, 6, 7, 8, 9]) if (t % k === 0) q.push([`Sou múltiplo de ${k}.`, n => n % k === 0]);
      for (const k of [3, 4, 5]) if (t % k) q.push([`Não sou múltiplo de ${k}.`, n => n % k !== 0]);
      if (prime(t)) q.push(['Sou um número primo.', prime]);
      for (const m of [2, 3, 4]) if (t * m <= 120) q.push([`Sou divisor de ${t * m}.`, n => (t * m) % n === 0]);
      q.push([t % 2 ? 'Sou ímpar.' : 'Sou par.', n => n % 2 === t % 2], [`A soma dos meus algarismos é ${s}.`, n => sum([...String(n)].map(Number)) === s]);
      const a = Math.floor(t / 10) * 10; if (a > lo) q.push([`Sou maior do que ${a - 1}.`, n => n > a - 1]); if (a + 10 < hi) q.push([`Sou menor do que ${a + 10}.`, n => n < a + 10]);
      let set = rng(lo, hi); const cl = [];
      for (const c of S(q)) { const nx = set.filter(c[1]); if (nx.length < set.length) { set = nx; cl.push(c[0]); } if (set.length === 1) break; }
      return { t, cl, n: set.length };
    }, v => v.n === 1 && v.cl.length >= 3 && v.cl.length <= 4 + (d > 1));
    return { t: 'O cadeado dos enigmas', cofre: 1, x: `O cadeado abre com um número entre ${lo} e ${hi}. A Luma deixou estas pistas:<ul class="cl">${cl.map(c => `<li>${c}</li>`).join('')}</ul>`,
      w: { k: 'num', f: [num('Número do cadeado', t)] },
      h: ['Usa uma pista de cada vez. Escreve no rascunho os números que servem e risca os que falham na pista seguinte.', 'Começa pela pista que deixa menos números possíveis, por exemplo a dos múltiplos, a dos divisores ou a da soma dos algarismos.'],
      s: `Só o número ${t} obedece a todas as pistas ao mesmo tempo.` };
  }
];

/* ───────── 2. Frações ───────── */
G[2] = [
  d => {
    if (d < 3) {
      const den = P([3, 4, 5, 6, 8]), nu = until(() => R(1, den - 1), n => gcd(n, den) === 1), k = d === 1 ? 2 : R(3, 4), n = Math.min(den * k, 24) - (Math.min(den * k, 24) % den);
      return { t: 'Acender o painel', x: `Acende <b>${F(nu, den)}</b> do painel de luzes. Toca nos quadrados.`, w: { k: 'paint', n, need: n * nu / den },
        h: [`O painel tem ${n} luzes. Divide-o em ${den} partes iguais.`, `Cada parte tem ${n} : ${den} = ${n / den} luzes. Precisas de ${nu} ${nu === 1 ? 'parte' : 'partes'}.`],
        s: `${n} : ${den} = ${n / den} e ${nu} × ${n / den} = ${n * nu / den} luzes. Por isso ${F(n * nu / den, n)} = ${F(nu, den)}.` };
    }
    const n = 20, p = 5 * until(() => R(3, 17), v => v % 5 !== 0), need = n * p / 100;
    return { t: 'Acender o painel', x: `Agora em percentagem: acende <b>${p}%</b> do painel.`, w: { k: 'paint', n, need },
      h: ['O painel inteiro é 100% e tem 20 luzes. Quanto vale cada luz?', `Cada luz vale 5%. Quantos cincos cabem em ${p}?`],
      s: `Cada luz vale 100% : 20 = 5%. ${p} : 5 = ${need} luzes, ou seja ${F(need, n)} = ${F(p, 100)} = ${p}%.` };
  },
  d => {
    const b = P([[2, 3, 4, 5], [4, 5, 6, 7], [7, 8, 9, 12]][d - 1]), a = until(() => R(1, b - 1), n => gcd(n, b) === 1), k = R(2, 5 + d), m = until(() => R(2, 6 + d), v => v !== k);
    const start = d === 3 ? [a * k, b * k] : [a, b];
    const two = d === 3 ? [[a, b, 1], [a * m, b * m, 0]] : [[a * k, b * k, 0], [a * m, b * m, 1]];
    const box = (q, i) => q[2] ? `<span class="fr"><i>${q[0]}</i><i>{${i}}</i></span>` : `<span class="fr"><i>{${i}}</i><i>${q[1]}</i></span>`;
    const ans = q => q[2] ? q[1] : q[0];
    return { t: 'Frações disfarçadas', x: `Estas três frações são equivalentes: a mesma quantidade com disfarces diferentes. Descobre os números que faltam.`,
      w: { k: 'num', tpl: `${F(...start)} <b>=</b> ${box(two[0], 0)} <b>=</b> ${box(two[1], 1)}`, f: [num('número em falta 1', ans(two[0]), '', { s: 1 }), num('número em falta 2', ans(two[1]), '', { s: 1 })] },
      h: ['Para obter uma fração equivalente, multiplica (ou divide) o numerador e o denominador pelo mesmo número.', d === 3 ? `Começa por simplificar: ${start[0]} e ${start[1]} dividem-se ambos por ${k}.` : `De ${b} para ${b * k} multiplicou-se por ${k}. Faz o mesmo em cima.`],
      s: `${F(a, b)} = ${F(a * k, b * k)} (vezes ${k}) = ${F(a * m, b * m)} (vezes ${m}).` };
  },
  d => {
    const f = (n, q) => ({ h: F(n, q), v: n / q }), c = v => ({ h: N(v), v }), p = v => ({ h: N(v) + '%', v: v / 100 });
    const pool = d === 1 ? [f(1, 2), f(1, 4), f(3, 4), f(1, 8), f(3, 8), f(5, 8), f(7, 8), f(9, 8)] : d === 2 ? [f(1, 2), c(.25), f(3, 4), c(.6), f(1, 5), c(.9), f(7, 10), c(.35), f(2, 5), c(.08), c(.125), c(1.1)] : [f(5, 4), c(.5), p(65), f(3, 5), c(.07), p(7.5), f(3, 4), p(8), c(.8), f(9, 10), p(120), f(1, 4), c(.3), p(33), f(1, 8)];
    const items = until(() => S(pool).slice(0, d + 3 > 5 ? 5 : d + 3), a => new Set(a.map(i => i.v)).size === a.length);
    return { t: 'A escada do palco', x: 'Sobe ao palco pela ordem certa. Coloca os números <b>do menor para o maior</b>: toca num número para o pôr no degrau seguinte.', w: { k: 'order', items },
      h: [d === 1 ? 'Transforma todas em oitavos: fica fácil comparar.' : 'Escreve todos da mesma maneira, por exemplo como números decimais ou como percentagens.', 'Usa ½ e 1 como referência: quais são menores do que ½? Quais passam de 1?'],
      s: `Em decimais: ${[...items].sort((a, b) => a.v - b.v).map(i => `${i.h} = ${N(i.v)}`).join('; ')}.`.replace(/(\d+,\d+) = \1/g, '$1') };
  },
  d => {
    const b = P([2, 3, 4, 5, 6]), k = P([2, 3]), D = b * k;
    if (d === 1) {
      const [a, c] = until(() => [R(1, b - 1), R(1, D - 1)], ([a, c]) => a * k + c < D && gcd(a, b) === 1 && gcd(c, D) === 1);
      return { t: 'O jarro de bubble tea', x: `A Nabi encheu <b>${F(a, b)}</b> do jarro. Depois a Kori despejou lá mais <b>${F(c, D)}</b> de jarro. Que fração do jarro está cheia?`,
        w: { k: 'num', f: [{ k: 'frac', l: 'Fração cheia', n: a * k + c, d: D, err: (n, q) => n === a + c && q === b + D ? 'Não se somam os denominadores. Primeiro escreve as duas frações com o mesmo denominador.' : '' }] },
        h: [`Só se podem somar partes do mesmo tamanho. Transforma ${F(a, b)} numa fração com denominador ${D}.`, `${F(a, b)} = ${F(a * k, D)}. Agora soma os numeradores.`],
        s: `${F(a, b)} + ${F(c, D)} = ${F(a * k, D)} + ${F(c, D)} = ${F(a * k + c, D)}${gcd(a * k + c, D) > 1 ? ` = ${nice(a * k + c, D)}` : ''}.` };
    }
    if (d === 2) {
      const [a, c] = until(() => [R(1, b - 1), R(1, D - 1)], ([a, c]) => c > a * k && gcd(a, b) === 1 && gcd(c, D) === 1);
      return { t: 'O jarro de bubble tea', x: `O jarro tinha <b>${F(c, D)}</b> de bubble tea. Durante o ensaio o grupo bebeu <b>${F(a, b)}</b> de jarro. Que fração do jarro ficou cheia?`,
        w: { k: 'num', f: [{ k: 'frac', l: 'Fração que sobrou', n: c - a * k, d: D, err: (n, q) => n === Math.abs(c - a) && q === Math.abs(D - b) ? 'Não se subtraem os denominadores. Escreve as duas frações com o mesmo denominador.' : '' }] },
        h: [`Escreve ${F(a, b)} com denominador ${D}.`, `${F(a, b)} = ${F(a * k, D)}. Agora subtrai os numeradores.`],
        s: `${F(c, D)} − ${F(a, b)} = ${F(c, D)} − ${F(a * k, D)} = ${F(c - a * k, D)}${gcd(c - a * k, D) > 1 ? ` = ${nice(c - a * k, D)}` : ''}.` };
    }
    const [a, c] = until(() => [R(1, b - 1), R(1, D - 1)], ([a, c]) => a * k + c < D && gcd(a, b) === 1 && gcd(c, D) === 1), r = D - a * k - c;
    return { t: 'O jarro de bubble tea', x: `O jarro estava cheio. No 1.º ensaio bebeu-se <b>${F(a, b)}</b> do jarro e no 2.º ensaio <b>${F(c, D)}</b> do jarro. Que fração se bebeu ao todo? E que fração sobrou?`,
      w: { k: 'num', f: [{ k: 'frac', l: 'Bebeu-se ao todo', n: a * k + c, d: D }, { k: 'frac', l: 'Sobrou', n: r, d: D }] },
      h: ['Soma primeiro as duas partes bebidas, com o mesmo denominador.', `O jarro cheio é ${F(D, D)}. Tira-lhe o que se bebeu.`],
      s: `Bebeu-se ${F(a * k, D)} + ${F(c, D)} = ${F(a * k + c, D)}. Sobrou ${F(D, D)} − ${F(a * k + c, D)} = ${F(r, D)}.` };
  },
  d => {
    const v = until(() => { const b = P([3, 4, 5, 6, 8]), a = d === 1 ? 1 : R(1, b - 1), q = P([2, 3, 4, 5, 10]), p = d === 1 ? 1 : R(1, q - 1), n = P(d === 1 ? [40, 60, 80, 120] : [120, 180, 240, 200, 360]); const x1 = n * a / b, x2 = (d === 3 ? n - x1 : n) * p / q; return { a, b, p, q, n, x1, x2, r: n - x1 - x2 }; },
      v => Number.isInteger(v.x1) && Number.isInteger(v.x2) && v.r > 0 && gcd(v.a, v.b) === 1 && gcd(v.p, v.q) === 1);
    const { a, b, p, q, n, x1, x2, r } = v;
    return { t: 'Passos até ao palco', cofre: 1, x: `Do camarim ao palco são <b>${n} passos</b>. Andas ${F(a, b)} do caminho e chegas ao espelho. Depois andas mais ${F(p, q)} ${d === 3 ? '<b>do que falta</b>' : 'do caminho total'} e chegas à cortina. Quantos passos faltam até ao palco?`,
      w: { k: 'num', f: [num('Do camarim ao espelho', x1, 'passos'), num('Do espelho à cortina', x2, 'passos', { err: v => d === 3 && v === n * p / q ? `Atenção: é ${p}/${q} do que falta, não do caminho todo.` : '' }), num('Da cortina ao palco', r, 'passos')] },
      h: [`Para calcular ${F(a, b)} de ${n}, divide ${n} em ${b} partes iguais e conta ${a}.`, d === 3 ? `Depois do espelho faltam ${n - x1} passos. Calcula ${F(p, q)} desse número.` : 'No fim, tira ao caminho total os dois pedaços que já andaste.'],
      s: `${F(a, b)} × ${n} = ${x1}. ${F(p, q)} × ${d === 3 ? n - x1 : n} = ${x2}. Faltam ${n} − ${x1} − ${x2} = ${r} passos.` };
  }
];

/* ───────── 3. Decimais e percentagens ───────── */
const CARGA = ['Coluna', 'Microfones', 'Figurinos', 'Cabos', 'Câmara', 'Lightsticks', 'Cartazes', 'Holofote'];
G[3] = [
  d => {
    const m = [5, 6, 7][d - 1], vs = until(() => Array.from({ length: m }, () => d === 1 ? R(6, 58) * 10 : R(45, 620)), a => new Set(a).size === m && (d === 1 || a.some(x => x % 10 === 0)));
    const pickN = d === 1 ? 2 : 3, t = sum(S(vs).slice(0, pickN)), nm = S(CARGA);
    return { t: 'O elevador do palco', x: `O elevador do palco só sobe com <b>exatamente ${N(t / 100)} kg</b>. Escolhe o material que vais levar.`,
      w: { k: 'sum', t, items: vs.map((v, i) => ({ h: `${nm[i]}<b>${N(v / 100)} kg</b>`, v })) },
      h: ['Olha primeiro para o último algarismo do peso pretendido: que números, somados, terminam assim?', `São ${pickN} objetos numa das soluções. Alinha as vírgulas quando somares.`],
      s: () => { const n = vs.length; let best = []; for (let b = 1; b < 1 << n; b++) { const k = rng(0, n - 1).filter(i => b >> i & 1); if (sum(k.map(i => vs[i])) === t && (!best.length || k.length < best.length)) best = k; } return `Uma solução: ${best.map(i => `${nm[i]} (${N(vs[i] / 100)})`).join(' + ')} = ${N(t / 100)} kg.`; } };
  },
  d => {
    let w, x, a, h;
    if (d === 1) { a = until(() => R(1, 19), v => v !== 10) / 10; w = { min: 0, max: 2, step: .05, lab: [0, 1, 2], a, tol: .001 }; x = N(a); h = ['Entre 0 e 1 há 10 espaços iguais. Quanto vale cada um?', `Cada espaço vale 0,1. Conta ${N(a * 10)} espaços desde o zero.`]; }
    else if (d === 2) { const b = R(2, 8); a = r6(b + until(() => R(11, 89), v => v % 10) / 100); w = { min: b, max: b + 1, step: .01, lab: [b, b + 1], a, tol: .0101 }; x = N(a); h = [`Entre ${b} e ${b + 1} há 10 espaços de uma décima (0,1).`, `${N(a)} fica entre ${N(Math.floor(a * 10) / 10)} e ${N(Math.floor(a * 10) / 10 + .1)}.`]; }
    else { const [n, q] = P([[7, 4], [5, 2], [11, 5], [9, 4], [8, 5], [13, 5], [3, 4], [5, 4], [12, 5]]); a = n / q; w = { min: 0, max: 3, step: .05, lab: [0, 1, 2, 3], a, tol: .001 }; x = F(n, q); h = [`Quantas unidades inteiras cabem em ${F(n, q)}?`, `Divide ${n} por ${q}: dá ${N(a)}.`]; }
    return { t: 'A mesa de mistura', x: `Leva o botão da mesa de mistura até à marca <b>${x}</b>.`, w: { k: 'line', ...w }, h, s: `${x}${d === 3 ? ` = ${N(a)}` : ''} fica ${d === 1 ? `${N(a * 10)} décimas depois do zero` : d === 2 ? `entre ${N(Math.floor(a * 10) / 10)} e ${N(Math.floor(a * 10) / 10 + .1)}` : `entre ${Math.floor(a)} e ${Math.floor(a) + 1}`}.` };
  },
  d => {
    if (d === 3) {
      const [c, q] = P([[18, .75], [12, .5], [15, .75], [9, .25], [21, .75], [30, 1.5], [24, 1.5], [7.5, .25], [4.5, .75]]), n = c / q, p = P([1.2, 1.5, 2.25, .8]);
      return { t: 'Encher garrafas', x: `Um bidão tem <b>${N(c)} L</b> de batido de morango. Enches garrafas de <b>${N(q)} L</b> até o bidão ficar vazio. Quantas garrafas enches? Se venderes cada uma a ${E(p)}, quanto recebes?`,
        w: { k: 'num', f: [num('Garrafas cheias', n, 'garrafas', { err: v => Math.abs(v - c * q) < 1e-6 ? 'Multiplicaste. Aqui queres saber quantas vezes 1 garrafa cabe no bidão.' : '' }), num('Dinheiro recebido', r6(n * p), '€')] },
        h: [`Quantas vezes cabe ${N(q)} em ${N(c)}? É uma divisão.`, `Para tirar a vírgula ao divisor, multiplica os dois números por ${q * 10 % 1 ? 100 : 10}: ${N(c * (q * 10 % 1 ? 100 : 10))} : ${N(q * (q * 10 % 1 ? 100 : 10))}.`],
        s: `${N(c)} : ${N(q)} = ${N(n)} garrafas. ${N(n)} × ${E(p)} = ${E(n * p)}.` };
    }
    const [q, p, un, it] = d === 1 ? [R(3, 6), R(105, 295) / 100, '', P(['cadernos do grupo', 'cartazes', 'porta-chaves', 'bonés'])] : [P([1.5, 2.5, 3.5, 4.5, 2.4, 3.2]), R(11, 39) / 10, ' m', 'fita'];
    const t = r6(q * p), n = t < 10 ? 10 : 20;
    return { t: 'Compras na loja', x: d === 1 ? `Compras <b>${q} ${it}</b> a <b>${E(p)}</b> cada e pagas com uma nota de ${n} €. Quanto custa tudo? Quanto recebes de troco?` : `Compras <b>${N(q)} m</b> de fita brilhante a <b>${E(p)}</b> cada metro e pagas com uma nota de ${n} €. Quanto custa a fita? Quanto recebes de troco?`,
      w: { k: 'num', f: [num('Custo', t, '€', { err: v => Math.abs(v * 10 - t) < 1e-6 || Math.abs(v / 10 - t) < 1e-6 ? 'Os algarismos estão certos, mas vê onde fica a vírgula.' : '' }), num('Troco', r6(n - t), '€')] },
      h: [`Faz uma estimativa antes: ${d === 1 ? q : N(q)} × ${Math.round(p)} é cerca de ${N(q * Math.round(p))} €.`, d === 1 ? 'Separa os euros dos cêntimos e multiplica cada parte.' : `Calcula ${q * 10} × ${Math.round(p * 10)} sem vírgulas e depois divide por 100.`],
      s: `${N(q)} × ${E(p)} = ${E(t)}. Troco: ${n} − ${N(t)} = ${E(n - t)}.` };
  },
  d => {
    if (d === 3) {
      const T0 = P([20, 25, 40, 50]), k = until(() => R(3, T0 - 3), v => Number.isInteger(v * 100 / T0) && v !== T0 / 2), p = k * 100 / T0;
      return { t: 'As photocards douradas', x: `Num álbum há <b>${T0} photocards</b> e <b>${k}</b> são douradas. Escreve a parte dourada de três maneiras: fração, número decimal e percentagem.`,
        w: { k: 'num', f: [{ k: 'frac', l: 'Fração', n: k, d: T0 }, num('Número decimal', p / 100), num('Percentagem', p, '%')] },
        h: [`A fração é a parte sobre o total. Depois procura a fração equivalente com denominador 100.`, `${T0} × ${N(100 / T0)} = 100. Multiplica também o numerador por ${N(100 / T0)}.`],
        s: `${F(k, T0)} = ${F(p, 100)} = ${N(p / 100)} = ${N(p)}%.` };
    }
    const p = P(d === 1 ? [10, 25, 50] : [20, 30, 75, 5, 15]), v = P(d === 1 ? [20, 40, 60, 80] : [40, 60, 80, 120, 200]), k = r6(v * p / 100), o = P(['Um lightstick', 'Um álbum especial', 'Um casaco do grupo', 'Um bilhete para o concerto']);
    return { t: 'Dia de saldos', x: `${o} custa <b>${v} €</b>. Hoje tem <b>${p}% de desconto</b>. De quanto é o desconto? Quanto pagas?`,
      w: { k: 'num', f: [num('Desconto', k, '€'), num('Preço a pagar', r6(v - k), '€', { err: x => x === k ? 'Esse é o valor do desconto. Falta tirá-lo ao preço.' : x === v - p ? `${p}% não são ${p} €. Calcula ${p}% de ${v}.` : '' })] },
      h: [{ 50: '50% é metade.', 25: '25% é um quarto: divide por 4.', 10: '10% é a décima parte: divide por 10.', 20: '20% é o dobro de 10%.', 30: '30% é o triplo de 10%.', 75: '75% são três quartos.', 5: '5% é metade de 10%.', 15: '15% é 10% mais 5%.' }[p], `10% de ${v} € são ${N(v / 10)} €. Usa isso para chegar a ${p}%.`],
      s: `${p}% de ${v} = ${F(p, 100)} × ${v} = ${N(k)} €. Pagas ${v} − ${N(k)} = ${E(v - k)}.` };
  },
  d => {
    if (d === 3) {
      const g = P([4, 5]), v = until(() => [R(12, 29) / 10, R(21, 58) / 10, R(105, 395) / 100], ([a, b, c]) => { const t = Math.round((a * 2.5 + b * 1.5 + c * 3) * 100); return Math.abs((a * 2.5 + b * 1.5 + c * 3) * 100 - t) < 1e-6 && t % g === 0 && (t / g) % 10 !== 5 && (t / g) % 10 !== 0; }), t = r6(v[0] * 2.5 + v[1] * 1.5 + v[2] * 3), c = r6(t / g), ar = Math.round(c * 10) / 10;
      return { t: 'A conta do jantar', cofre: 1, x: `${g} bailarinas jantam depois do ensaio e dividem a conta em partes iguais:<ul class="cl"><li>2,5 kg de arroz a ${E(v[0])} o quilo</li><li>1,5 kg de frango a ${E(v[1])} o quilo</li><li>3 taças de kimchi a ${E(v[2])} cada</li></ul>`,
        w: { k: 'num', f: [num('Custo total', t, '€'), num('Cada uma paga', c, '€'), num('Esse valor arredondado às décimas', ar, '€')] },
        h: ['Calcula o custo de cada linha e só depois soma.', `As três linhas custam ${N(v[0] * 2.5)} €, ${N(v[1] * 1.5)} € e ${N(v[2] * 3)} €.`],
        s: `${N(v[0] * 2.5)} + ${N(v[1] * 1.5)} + ${N(v[2] * 3)} = ${E(t)}. ${N(t)} : ${g} = ${E(c)}. Às décimas: ${N(ar)}.` };
    }
    const v = until(() => [R(2, 4), R(105, 395), R(2, 3), R(65, 295), R(450, 990)], ([a, b, c, e, f]) => { const t = a * b + c * e + f; return t % 10 !== 5 && t % 10 !== 0 && t % 100 !== 50; }), t = v[0] * v[1] + v[2] * v[3] + v[4];
    const it = S(['pulseiras', 'cartazes', 'porta-chaves', 'folhas de autocolantes']);
    return { t: 'A conta da loja', cofre: 1, x: `O código do cofre é a conta da loja:<ul class="cl"><li>${v[0]} ${it[0]} a ${E(v[1] / 100)} cada</li><li>${v[2]} ${it[1]} a ${E(v[3] / 100)} cada</li><li>1 álbum a ${E(v[4] / 100)}</li></ul>`,
      w: { k: 'num', f: [num('Total exato', t / 100, '€'), d === 1 ? num('Arredondado às unidades', Math.round(t / 100), '€') : num('Arredondado às décimas', Math.round(t / 10) / 10, '€'), ...(d === 2 ? [num('Troco de uma nota de 50 €', r6(50 - t / 100), '€')] : [])] },
      h: ['Calcula cada linha antes de somar. Alinha as vírgulas.', d === 1 ? 'Para arredondar às unidades, olha para o algarismo das décimas: 5 ou mais sobe, menos de 5 mantém.' : 'Para arredondar às décimas, olha para o algarismo das centésimas: 5 ou mais sobe, menos de 5 mantém.'],
      s: `${N(v[0] * v[1] / 100)} + ${N(v[2] * v[3] / 100)} + ${N(v[4] / 100)} = ${E(t / 100)}. Arredondado ${d === 1 ? `às unidades: ${Math.round(t / 100)} €` : `às décimas: ${N(Math.round(t / 10) / 10)} €. Troco: ${E(50 - t / 100)}`}.` };
  }
];

/* ───────── 4. Sequências e expressões ───────── */
const lei = (a, b) => `${a} × n${b ? (b > 0 ? ' + ' : ' − ') + Math.abs(b) : ''}`;
const pedras = (a, b) => { let s = '', x = 14; for (let n = 1; n <= 3; n++) { const x0 = x; for (let i = 0; i < b; i++) s += `<circle cx="${x + 9}" cy="${128 - i * 20}" r="8.5" class="pd b"/>`; if (b) x += 22; for (let c = 0; c < n; c++) { for (let i = 0; i < a; i++) s += `<circle cx="${x + 9}" cy="${128 - i * 20}" r="8.5" class="pd"/>`; x += 20; } s += T((x0 + x) / 2, 156, n + '.ª'); x += 26; } return svg(Math.max(x, 220), 166, 'As três primeiras formações da sequência', s); };
G[4] = [
  d => {
    const a = R(2, 5), b = d === 1 ? R(1, 2) : R(1, 4), q = [[4, 10], [5, 20], [10, 0]][d - 1], inv = R(14, 30), t = n => a * n + b;
    return { t: 'As formações de dança', x: `Os bailarinos fazem formações que seguem sempre a mesma regra. ${d < 3 ? 'Quantos bailarinos têm as formações seguintes? Tenta não desenhar todas.' : 'Na final há uma formação enorme. Qual é a sua ordem?'}`, fig: pedras(a, b),
      w: { k: 'num', f: d < 3 ? q.map(n => num(`Bailarinos na ${n}.ª formação`, t(n), 'bailarinos', { err: v => v === a * n ? 'Quase! Esqueceste-te dos bailarinos que estão sempre lá.' : '' })) : [num('Bailarinos na 10.ª formação', t(10), 'bailarinos'), num(`Formação que tem ${t(inv)} bailarinos`, inv, '.ª')] },
      h: [`Há uma parte que cresce e uma parte que fica igual. Quantos bailarinos se juntam de uma formação para a seguinte?`, `Cada formação tem ${b} ${b === 1 ? 'bailarino' : 'bailarinos'} de outra cor e tantas colunas de ${a} como o número da formação.`],
      s: `A formação n tem ${lei(a, b)} bailarinos. ${d < 3 ? q.map(n => `${n}.ª: ${a} × ${n} + ${b} = ${t(n)}`).join('. ') : `10.ª: ${t(10)}. Para ${t(inv)}: (${t(inv)} − ${b}) : ${a} = ${inv}`}.` };
  },
  d => {
    const a = d === 1 ? R(2, 5) : R(3, 9), b = d === 1 ? R(0, 3) : d === 2 ? R(1, 9) : -R(1, a - 1), t = [1, 2, 3, 4].map(n => a * n + b);
    return { t: 'A máquina de regras', x: `Metes na máquina a ordem <b>n</b> e sai o termo da sequência. Acerta a regra da máquina.`, w: { k: 'rule', a, b, t },
      h: ['Quanto aumenta de um termo para o seguinte? É esse o número que multiplica n.', `De termo em termo aumenta ${a}. Então ${a} × 1 = ${a}, mas o 1.º termo é ${t[0]}. O que falta fazer?`],
      s: `Aumenta sempre ${a}, por isso começa por ${a} × n. ${b ? `Para n = 1 daria ${a}, mas o termo é ${t[0]}: ${b > 0 ? `soma-se ${b}` : `subtrai-se ${-b}`}.` : ''} Regra: ${lei(a, b)}.` };
  },
  d => {
    if (d === 3) {
      const [i, r] = P([[.5, 3], [.5, 2], [1.5, 2], [2, 3], [3, 2], [.2, 5]]), t = [0, 1, 2, 3, 4].map(k => r6(i * r ** k));
      return { t: 'O eco do microfone', x: `Cada eco é mais forte do que o anterior, sempre pela mesma regra. Completa a sequência: <b class="seq">${N(t[0])} ; ${N(t[1])} ; ${N(t[2])} ; ? ; ?</b>`,
        w: { k: 'num', f: [num('Cada termo é o anterior vezes', r, '', {}), num('4.º termo', t[3]), num('5.º termo', t[4])] },
        h: [`A diferença entre termos não é sempre igual, por isso não é uma soma. Experimenta multiplicar.`, `Quantas vezes ${N(t[1])} é maior do que ${N(t[0])}?`],
        s: `Multiplica-se sempre por ${r}: ${t.map(N).join(' ; ')}.` };
    }
    const a = R(3, 7), b = d === 1 ? R(1, 6) : P([-2, -1, 2, 3, 4, 5]), n = R(12, 25), m = R(6, 9);
    return { t: 'A regra no espelho', x: `A coreógrafa escreveu no espelho a regra <b>${lei(a, b)}</b>, em que n é a ordem do termo. Descobre o que falta.`,
      w: { k: 'num', f: d === 1 ? [num('1.º termo', a + b), num(`${m}.º termo`, a * m + b), num(`Ordem do termo ${a * n + b}`, n, '.º')] : [num(`${m}.º termo`, a * m + b), num(`Ordem do termo ${a * n + b}`, n, '.º'), num(`Maior termo menor do que 100`, until(() => R(1, 50), k => a * k + b < 100 && a * (k + 1) + b >= 100) * a + b)] },
      h: ['Para achar um termo, troca o n pela ordem e faz as contas.', `Para achar a ordem de ${a * n + b}, anda para trás: ${b > 0 ? `tira ${b}` : `soma ${-b}`} e depois divide por ${a}.`],
      s: `${m}.º termo: ${lei(a, b).replace('n', m)} = ${a * m + b}. Ordem de ${a * n + b}: (${a * n + b} ${b > 0 ? '− ' + b : '+ ' + -b}) : ${a} = ${n}.` };
  },
  d => {
    if (d === 3) {
      const V = P([['3 × n', n => 3 * n, ['n + n + n', '2 × n + n', '4 × n − n'], ['3 + n', 'n × n × n', '3 × n + n']], ['2 × n + 2', n => 2 * n + 2, ['2 × (n + 1)', 'n + n + 2', 'n + 2 + n'], ['2 × n + 1', '4 × n', '2 × (n + 2)']], ['4 × n', n => 4 * n, ['2 × n + 2 × n', 'n + 3 × n', '5 × n − n'], ['4 + n', '2 × n + 2', 'n × n × n × n']], ['3 × (n + 2)', n => 3 * n + 6, ['3 × n + 6', '2 × n + 6 + n', 'n + 2 + n + 2 + n + 2'], ['3 × n + 2', 'n + 6', '5 × n']]]);
      return { t: 'Expressões gémeas', x: `A porta do camarim só se abre com expressões <b>equivalentes</b> a <b class="seq">${V[0]}</b>, ou seja, que dão sempre o mesmo resultado, seja qual for o n. Escolhe todas.`,
        w: { k: 'pick', items: S([...V[2].map(h => ({ h, ok: true })), ...V[3].map(h => ({ h, ok: false }))]) },
        h: ['Escolhe um valor para n, por exemplo 5, e calcula cada expressão. Se der diferente, não é equivalente.', `Com n = 5, ${V[0]} vale ${V[1](5)}. Confirma também com n = 10, que dá ${V[1](10)}.`],
        s: `São equivalentes a ${V[0]}: ${lista(V[2])}. As outras falham, por exemplo, para n = 5.` };
    }
    const a = R(3, 8), b = R(4, 15), h1 = R(3, 6), h2 = R(7, 12), e = `${a} × h + ${b}`;
    return { t: 'Alugar o estúdio', x: `Alugar um estúdio de gravação custa <b>${b} €</b> fixos mais <b>${a} €</b> por hora. Para <b>h</b> horas, o preço em euros é <b class="seq">${e}</b>.`,
      w: { k: 'num', f: [num(`Preço de ${h1} horas`, a * h1 + b, '€', { err: v => v === (a + b) * h1 ? `O valor fixo de ${b} € só se paga uma vez.` : '' }), num(`Com ${a * h2 + b} € alugas durante`, h2, 'horas'), ...(d === 2 ? [num(`Diferença de preço entre ${h2} e ${h1} horas`, a * (h2 - h1), '€')] : [])] },
      h: [`Troca o h por ${h1}: primeiro a multiplicação, depois a soma.`, `Para saber as horas, tira os ${b} € fixos e vê quantas vezes cabem ${a} € no que sobra.`],
      s: `${a} × ${h1} + ${b} = ${a * h1 + b} €. (${a * h2 + b} − ${b}) : ${a} = ${h2} horas.${d === 2 ? ` Diferença: ${a} × ${h2 - h1} = ${a * (h2 - h1)} €.` : ''}` };
  },
  d => {
    const v = until(() => { const c = R(5, 12), a = R(2, c - 1), t = R(4, 12), p0 = d === 3 ? R(2, 9) : 0, m0 = p0 + (c - a) * t; return { a, c, t, p0, m0, n: R(2, 5) }; }, v => v.t !== v.n && v.n < v.t && v.m0 <= [30, 45, 60][d - 1]);
    const { a, c, t, p0, m0, n } = v;
    return { t: 'A corrida dos fãs', cofre: 1, x: `A <b>Luma</b> começa com ${m0} fãs e ganha ${a} por dia. O <b>DJ Baralha</b> começa com ${p0 || 'zero'} e ganha ${c} por dia. O código do cofre são estes três números:`,
      w: { k: 'num', f: [num(`Fãs da Luma ao fim de ${n} dias`, m0 + a * n), num(`Fãs do DJ Baralha ao fim de ${n} dias`, p0 + c * n), num('Dia em que ficam com o mesmo número', t, '.º dia')] },
      h: [`Faz uma tabela no rascunho com três colunas: dia, Luma, DJ Baralha.`, `Ao início a diferença é de ${m0 - p0} fãs. Em cada dia o DJ Baralha recupera ${c - a}.`],
      s: `Luma: ${m0} + ${a} × n. DJ Baralha: ${p0 ? p0 + ' + ' : ''}${c} × n. A diferença de ${m0 - p0} diminui ${c - a} por dia: ${m0 - p0} : ${c - a} = ${t}. No ${t}.º dia ambos têm ${p0 + c * t}.` };
  }
];

/* ───────── 5. Retas, ângulos e triângulos ───────── */
const PX = 190, PY = 196;
const pt = (r, a) => [PX + r * Math.cos(a * Math.PI / 180), PY - r * Math.sin(a * Math.PI / 180)].map(v => Math.round(v * 10) / 10);
const prot = () => { let s = `<path d="M10 ${PY}A180 180 0 0 1 370 ${PY}Z" class="pr"/><path d="M130 ${PY}A60 60 0 0 1 250 ${PY}" class="pl"/>`; for (let a = 0; a <= 180; a++) { const l = a % 10 ? a % 5 ? 6 : 10 : 15; s += L(...pt(180, a), ...pt(180 - l, a), 'pl'); if (a % 10 === 0) { const [x, y] = pt(153, a), [u, v] = pt(127, a); const dy = a % 180 ? 4 : -4; s += T(x, y + dy, a, 'pn'); if (a % 20 === 0) s += T(u, v + dy, 180 - a, 'pn i'); } } return s; };
const nomeAng = a => a < 90 ? 0 : a === 90 ? 1 : a < 180 ? 2 : 3, ANG = ['agudo', 'reto', 'obtuso', 'raso'];
G[5] = [
  d => {
    const a = d === 1 ? 10 * until(() => R(2, 16), v => v !== 9) : d === 2 ? until(() => R(18, 165), v => v % 10) : P([30, 45, 60, 120, 135, 150]);
    return { t: 'Apontar o holofote', x: `A Haru está a cantar às escuras! Roda o holofote até fazer um ângulo de <b>${a}°</b> com a linha do palco.${d === 3 ? ' Desta vez não tens transferidor: usa os olhos.' : ''}`, w: { k: 'angle', a, tol: d === 3 ? 7 : 1, prot: d < 3 },
      h: [`${a}° é ${a < 90 ? 'menor' : 'maior'} do que um ângulo reto (90°). É um ângulo ${ANG[nomeAng(a)]}.`, d === 3 ? 'Imagina primeiro os 90° (a direito para cima) e depois 45° (a meio caminho).' : 'Usa a escala de fora do transferidor, que começa em 0° do lado direito, onde está a linha fixa.'],
      s: `Um ângulo de ${a}° é ${ANG[nomeAng(a)]}${d === 3 ? `: fica ${a < 90 ? `${90 - a}° abaixo` : `${a - 90}° para lá`} da vertical` : ''}.` };
  },
  d => {
    const a = d === 1 ? 5 * until(() => R(3, 33), v => v !== 18) : until(() => R(20, 160), v => v % 5), st = d === 3 ? 10 * R(1, 2) : 0, A = d === 3 ? Math.min(a, 150) : a, flip = d === 2;
    const u = flip ? 180 : st, w = flip ? 180 - A : st + A;
    const fig = svg(380, 214, 'Transferidor com um ângulo marcado', prot() + `<path d="M${pt(40, Math.min(u, w))}A40 40 0 0 0 ${pt(40, Math.max(u, w))}" class="ra"/>` + L(PX, PY, ...pt(178, u), 'ry') + L(PX, PY, ...pt(178, w), 'ry') + `<circle cx="${PX}" cy="${PY}" r="5" class="rp"/>`);
    return { t: 'Medir a pose', x: `As duas linhas mostram a abertura dos braços numa pose da coreografia. Lê a amplitude do ângulo no transferidor e classifica-o.`, fig,
      w: { k: 'num', f: [num('Amplitude', A, '°', { tol: 1.01, err: v => Math.abs(v - (180 - A)) <= 1 ? 'Leste a outra escala do transferidor. Pensa: o ângulo é maior ou menor do que 90°?' : d === 3 && Math.abs(v - (st + A)) <= 1 ? `A primeira linha não está no zero, está nos ${st}°.` : '' }), { k: 'opt', l: 'Tipo de ângulo', o: ANG, a: nomeAng(A) }] },
      h: ['Antes de ler, decide: é menor ou maior do que um ângulo reto? Assim sabes que escala usar.', d === 3 ? `A primeira linha está nos ${st}°. Conta os graus desde aí até à outra linha.` : flip ? 'A linha fixa está do lado esquerdo. Usa a escala que começa em 0 desse lado.' : 'A linha fixa está do lado direito. Usa a escala de fora, que começa em 0 desse lado.'],
      s: `${d === 3 ? `Da marca ${st}° à marca ${st + A}° vão ${A}°` : `Mede ${A}°`}: é um ângulo ${ANG[nomeAng(A)]}.` };
  },
  d => {
    const v = P([[[4, 0], [0, 4], [3, 3], [3, -3]], [[4, 2], [2, 4], [4, -2]], [[3, 1], [3, 2], [1, 3], [2, -3]]][d - 1]), perp = d === 1 ? false : d === 2 ? true : Math.random() < .5, q = [-v[1], v[0]];
    const cr = (a, b) => a[0] * b[1] - a[1] * b[0], dt = (a, b) => a[0] * b[0] + a[1] * b[1];
    const ob = S([[4, 1], [3, 1], [3, 2], [4, 2], [4, 3], [2, 4], [1, 4], [1, 3], [2, 3], [3, 3], [4, 0], [0, 4]].flatMap(([a, b]) => [[a, b], [a, -b]])).filter(u => cr(u, v) && dt(u, v));
    const tgt = perp ? q : v, ang = u => Math.abs(cr(u, tgt)) / Math.hypot(...u) / Math.hypot(...tgt), near = ob.sort((a, b) => ang(a) - ang(b)).slice(0, 7);
    const items = S([[tgt, 1], [tgt.map(x => -x), 1], [perp ? v : q, 0], ...S(near).slice(0, 2).map(u => [u, 0])]).map(([u, ok], i) => ({ h: 'abcde'[i], ok: !!ok, u }));
    let s = ''; for (let i = 0; i <= 18; i++) s += L(i * 20, 0, i * 20, 240, 'gl'); for (let i = 0; i <= 12; i++) s += L(0, i * 20, 360, i * 20, 'gl');
    [{ h: 'r', u: v, r: 1 }, ...items].forEach((it, i) => { const [dx, dy] = it.u, bx = i % 3 * 6, by = Math.floor(i / 3) * 6, x0 = bx + Math.floor((6 - Math.abs(dx)) / 2) + (dx < 0 ? -dx : 0), y0 = by + Math.floor((6 - Math.abs(dy)) / 2) + (dy < 0 ? 0 : dy); const c = it.r ? 'ln r' : 'ln', X = x0 * 20, Y = y0 * 20, X2 = X + dx * 20, Y2 = Y - dy * 20, k = Math.hypot(dx, dy); s += L(X, Y, X2, Y2, c) + `<circle cx="${X}" cy="${Y}" r="3.5" class="dt"/><circle cx="${X2}" cy="${Y2}" r="3.5" class="dt"/>` + T((X + X2) / 2 + Math.abs(dy) / k * 15 * (dx * dy >= 0 ? -1 : 1), (Y + Y2) / 2 - Math.abs(dx) / k * 11 + (dx ? 0 : 5), it.h, it.r ? 'll r' : 'll'); });
    return { t: 'As fitas do chão', x: `No plano quadriculado do palco, a fita <b>r</b> está a vermelho. Que fitas são <b>${perp ? 'perpendiculares' : 'paralelas'}</b> à fita r? Escolhe todas.`, fig: svg(360, 240, 'Seis segmentos de reta num quadriculado', s), w: { k: 'pick', items, small: 1 },
      h: [perp ? 'Retas perpendiculares fazem um ângulo reto (90°).' : 'Retas paralelas têm a mesma direção e nunca se cruzam.', `Conta quadrados. ${v[1] === 0 ? 'A fita r é horizontal.' : v[0] === 0 ? 'A fita r é vertical.' : `Da esquerda para a direita, a fita r anda ${Math.abs(v[0])} para o lado e ${Math.abs(v[1])} para ${v[1] * v[0] < 0 ? 'baixo' : 'cima'}.`} ${perp ? 'Uma perpendicular troca estes dois números e muda de sentido.' : 'Uma paralela faz exatamente o mesmo.'}`],
      s: `São ${perp ? 'perpendiculares' : 'paralelas'} a r as fitas ${lista(items.filter(i => i.ok).map(i => i.h))}.` };
  },
  d => {
    if (d === 3) {
      const [a, b] = until(() => [R(4, 9), R(5, 13)], ([a, b]) => b > a + 1);
      return { t: 'A terceira vara', x: `Tens uma vara de <b>${a} cm</b> e outra de <b>${b} cm</b>. Queres uma terceira vara, com um número inteiro de centímetros, para montar um triângulo do cenário. Qual é o comprimento mais pequeno possível? E o maior?`,
        w: { k: 'num', f: [num('Mais pequeno', b - a + 1, 'cm', { err: v => v === b - a ? `Com ${b - a} cm as varas ficam deitadas umas sobre as outras: não há triângulo.` : '' }), num('Maior', a + b - 1, 'cm', { err: v => v === a + b ? `Com ${a + b} cm as outras duas só chegam lá esticadas em linha reta.` : '' })] },
        h: ['Num triângulo, cada lado é sempre menor do que a soma dos outros dois.', `O terceiro lado tem de ser menor do que ${a} + ${b}. E ${b} tem de ser menor do que ${a} + o terceiro lado.`],
        s: `Tem de ser menor do que ${a} + ${b} = ${a + b} e maior do que ${b} − ${a} = ${b - a}. Vai de ${b - a + 1} cm até ${a + b - 1} cm.` };
    }
    const ok = (x, y, z) => { const [a, b, c] = [x, y, z].sort((p, q) => p - q); return a + b > c; };
    if (d === 1) {
      const sticks = until(() => { const p = R(3, 6), q = R(2, 9); return { a: S([p, p, q, 2 * p + R(0, 3), R(2, 12), R(2, 12)]) }; }, v => { const c = {}; v.a.forEach(x => c[x] = (c[x] || 0) + 1); return Object.values(c).filter(k => k > 1).length === 1 && Object.values(c).every(k => k < 3) && new Set(v.a).size === 5 && v.a.some(x => { const e = v.a.find((y, i) => v.a.indexOf(y) !== i); return x !== e && x < 2 * e; }); }).a;
      return { t: 'Triângulos do cenário', x: `Escolhe três varas para montar um triângulo <b>isósceles</b>. Atenção: nem todos os trios fecham!`, w: { k: 'tri', sticks, goal: 'iso' },
        h: ['Um triângulo isósceles tem pelo menos dois lados iguais.', 'A vara mais comprida tem de ser menor do que a soma das outras duas. Senão o triângulo não fecha.'],
        s: () => { const e = sticks.find((x, i) => sticks.indexOf(x) !== i), t = sticks.filter(x => x !== e && x < 2 * e); return `Precisas das duas varas de ${e} cm e de uma terceira menor do que ${2 * e} cm: por exemplo ${t[0]} cm.`; } };
    }
    const v = until(() => { const t = [R(3, 9), R(4, 11), R(5, 13)]; return { t, a: S([...t, R(2, 6), R(8, 18), R(3, 14)]) }; }, v => ok(...v.t) && new Set(v.a).size === 6);
    const p = sum(v.t);
    return { t: 'Triângulos do cenário', x: `Agora monta um triângulo <b>escaleno</b> com exatamente <b>${p} cm de perímetro</b>.`, w: { k: 'tri', sticks: v.a, goal: 'esc', p },
      h: ['Escaleno quer dizer três lados diferentes. O perímetro é a soma dos três lados.', `Procura trios que somem ${p}. Depois confirma que o maior é menor do que a soma dos outros dois.`],
      s: `Uma solução: ${lista(v.t)} cm. Somam ${p} cm e o lado maior é menor do que a soma dos outros dois.` };
  },
  d => {
    const v = [5, 6, 9, 10, 15, 30], s = P(v), al = [90, 180][d > 1 ? 1 : R(0, 1)], x = R(12, 78), l = R(6, 15);
    const q1 = num(`O holofote roda ${s}° por segundo. Segundos até completar um ângulo ${al === 90 ? 'reto' : 'raso'}`, al / s, 's');
    const q = d === 1 ? [q1, num(`Um ângulo reto foi dividido em dois. Um mede ${x}°. O outro mede`, 90 - x, '°'), num(`Um triângulo equilátero tem ${3 * l} cm de perímetro. Cada lado mede`, l, 'cm')]
      : d === 2 ? [q1, num(`Um ângulo raso foi dividido em dois. Um mede ${x + 40}°. O outro mede`, 140 - x, '°'), num(`Um triângulo isósceles tem ${2 * l + 7} cm de perímetro e o lado diferente mede 7 cm. Cada lado igual mede`, l, 'cm')]
      : (() => { const k = P([2, 3, 4, 5, 8]), hr = P([1, 2, 4, 5]); return [num(`Dois ângulos juntos formam um ângulo raso. Um ${{ 2: 'é o dobro do', 3: 'é o triplo do', 4: 'é o quádruplo do', 5: 'mede cinco vezes o', 8: 'mede oito vezes o' }[k]} outro. O menor mede`, 180 / (k + 1), '°'), num(`Num relógio, às ${hr} em ponto, os ponteiros fazem um ângulo de`, hr * 30, '°'), num(`Num triângulo isósceles, cada lado igual mede ${l} cm e o perímetro é ${2 * l + 5} cm. O lado diferente mede`, 5, 'cm')]; })();
    return { t: 'Os segredos do técnico de luzes', cofre: 1, x: 'O técnico de luzes fechou o cofre com três segredos. Resolve-os todos.', w: { k: 'num', f: q, long: 1 },
      h: ['Lembra-te: ângulo reto = 90°, ângulo raso = 180°, volta inteira = 360°.', d === 3 ? 'No relógio, a volta inteira (360°) está dividida em 12 horas. Quanto vale cada hora?' : 'Num triângulo equilátero os três lados são iguais. Num isósceles há dois lados iguais.'],
      s: q.map(f => `${f.l}: <b>${N(f.a)}${f.u === '°' ? '' : ' '}${f.u}</b>`).join('<br>') };
  }
];

/* ───────── 6. Áreas ───────── */
const grid = (w, h, u) => { let s = ''; for (let i = 0; i <= w; i++) s += L(i * u, 0, i * u, h * u, 'gl'); for (let i = 0; i <= h; i++) s += L(0, i * u, w * u, i * u, 'gl'); return s; };
G[6] = [
  d => {
    const u = 28, W = 12, H = 7, g = p => p.map(([x, y]) => [x * u, (H - y) * u]);
    if (d === 1) { const b = R(3, 6), h = R(2, 5), k = R(1, 3); return { t: 'O painel inclinado', x: 'Cada quadrado do projeto tem 1 m². Qual é a área deste painel do cenário em forma de <b>paralelogramo</b>?', fig: svg(W * u, H * u, `Paralelogramo com base ${b} e altura ${h}`, grid(W, H, u) + pol(g([[1, 1], [1 + b, 1], [1 + b + k, 1 + h], [1 + k, 1 + h]]), 'sh')), w: { k: 'num', f: [num('Área', b * h, 'm²')] }, h: ['Corta o triângulo de um lado e cola-o no outro. Que figura obténs?', `Fica um retângulo com a mesma base e a mesma altura. A base tem ${b} quadrados.`], s: `Área do paralelogramo = base × altura = ${b} × ${h} = ${b * h} m².` }; }
    if (d === 2) { const [b, h] = until(() => [R(3, 9), R(2, 5)], ([b, h]) => b * h % 2 === 0), k = R(0, b); return { t: 'A bandeira triangular', x: 'Cada quadrado do projeto tem 1 m². Qual é a área desta <b>bandeira triangular</b>?', fig: svg(W * u, H * u, `Triângulo com base ${b} e altura ${h}`, grid(W, H, u) + pol(g([[1, 1], [1 + b, 1], [1 + k, 1 + h]]), 'sh')), w: { k: 'num', f: [num('Área', b * h / 2, 'm²', { err: v => v === b * h ? 'Essa é a área do paralelogramo feito com dois destes triângulos. Quanto é só um?' : '' })] }, h: ['Dois triângulos iguais a este formam um paralelogramo.', `Calcula ${b} × ${h} e divide por 2.`], s: `Área do triângulo = (base × altura) : 2 = (${b} × ${h}) : 2 = ${N(b * h / 2)} m².` }; }
    const a = R(3, 5), h = R(3, 5), b = 2 * R(1, 2), c = R(1, 2) * 2, A1 = a * h, A2 = b * h / 2, A3 = a * 2 / 2;
    return { t: 'O cenário misterioso', x: 'Cada quadrado do projeto tem 1 m². Descobre a área total desta peça do cenário. Dica de profissional: parte-a em figuras que já conheces.', fig: svg(W * u, H * u, 'Figura composta por um retângulo e dois triângulos', grid(W, H - 0, u) + pol(g([[1, 0], [1 + a, 0], [1 + a + b, 0], [1 + a, h], [1 + a / 2, h + 2], [1, h]]), 'sh')), w: { k: 'num', f: [num('Área total', A1 + A2 + A3, 'm²')] },
      h: ['Encontras um retângulo, um triângulo em cima e outro triângulo ao lado.', `O retângulo tem ${a} × ${h}. O triângulo de cima tem base ${a} e altura 2. O do lado tem base ${b} e altura ${h}.`], s: `Retângulo ${A1} + triângulo de cima ${A3} + triângulo do lado ${A2} = ${A1 + A2 + A3} m².` };
  },
  d => {
    const area = d === 1 ? P([6, 8, 9, 10, 12]) : d === 2 ? P([4, 5, 6, 7.5, 9]) : P([4, 6, 8]), tp = d === 3 ? R(0, 2) : -1, nm = ['acutângulo', 'retângulo', 'obtusângulo'][tp];
    return { t: 'Esticar a lona', x: d === 1 ? `Marca <b>3 pontos</b> e o 4.º aparece sozinho, para esticar uma lona em paralelogramo. Consegues uma com <b>${area} m²</b> de área?` : `Marca <b>3 pontos</b> para esticar uma lona em triângulo ${nm ? `<b>${nm}</b> ` : ''}com <b>${N(area)} m²</b> de área.`, w: { k: 'dots', par: d === 1, area, tp },
      h: [d === 1 ? 'Põe os dois primeiros pontos na mesma linha horizontal: essa é a base. O terceiro decide a altura.' : `Pensa num triângulo como metade de um paralelogramo. Que base e altura multiplicadas dão ${N(area * 2)}?`, d === 1 ? `Procura dois números que multiplicados dão ${area}.` : tp === 1 ? 'Um triângulo retângulo tem um ângulo de 90°. Usa as linhas do quadriculado para o fazer.' : tp === 0 ? 'Num triângulo acutângulo os três ângulos são menores do que 90°. Evita vértices exatamente por cima das pontas da base.' : tp === 2 ? 'Num triângulo obtusângulo há um ângulo maior do que 90°. Põe o terceiro ponto para fora da base.' : `Por exemplo, ${N(area * 2)} = ${P(divs(area * 2).filter(k => k <= 7 && area * 2 / k <= 5))} × …`],
      s: d === 1 ? `Serve qualquer paralelogramo em que base × altura = ${area}, por muito inclinado que seja.` : `Serve qualquer triângulo ${nm || ''} em que base × altura = ${N(area * 2)}, porque a área é metade.` };
  },
  d => {
    const W = 340, H = 190;
    if (d === 1) { const b = R(7, 15), h = R(4, 9), s = h + R(1, 2), k = P([2, 3, 4, 5]); return { t: 'O painel de lâmpadas', x: `Este painel é um paralelogramo. Qual é a sua área? Se puseres <b>${k} lâmpadas em cada m²</b>, quantas lâmpadas são ao todo?`, fig: svg(W, H, 'Paralelogramo com base, altura e lado inclinado', pol([[30, 150], [230, 150], [300, 40], [100, 40]], 'sh') + L(100, 40, 100, 150, 'hd') + `<path d="M100 138h12v12" class="hd s"/>` + T(130, 174, b + ' m') + T(109, 100, h + ' m', '', 'start') + T(284, 108, s + ' m', '', 'start')), w: { k: 'num', f: [num('Área do painel', b * h, 'm²', { err: v => v === b * s ? 'Usaste o lado inclinado. A altura é a linha perpendicular à base.' : '' }), num('Lâmpadas', b * h * k, 'lâmpadas')] }, h: ['A altura faz um ângulo reto com a base. Há um número na figura que não precisas de usar.', `Área = base × altura. A base é ${b} m e a altura (a tracejado) é ${h} m.`], s: `Área: ${b} × ${h} = ${b * h} m². Lâmpadas: ${b * h} × ${k} = ${b * h * k}.` }; }
    if (d === 2) { const b = 2 * R(4, 9), h = R(5, 11), k = P([2, 3, 4]); return { t: 'O painel triangular', x: `Este painel é um triângulo. Qual é a sua área? O tecido brilhante custa <b>${k} € por m²</b>. Quanto gastas?`, fig: svg(W, H, 'Triângulo com os três lados e a altura', pol([[30, 150], [300, 150], [130, 26]], 'sh') + L(130, 26, 130, 150, 'hd') + `<path d="M130 138h12v12" class="hd s"/>` + T(165, 176, b + ' m') + T(138, 104, h + ' m', '', 'start') + T(66, 80, N(Math.round(Math.hypot(h, b * 100 / 270) * 10) / 10) + ' m', '', 'end') + T(228, 80, N(Math.round(Math.hypot(h, b * 170 / 270) * 10) / 10) + ' m', '', 'start')), w: { k: 'num', f: [num('Área do painel', b * h / 2, 'm²', { err: v => v === b * h ? 'Falta dividir por 2: o triângulo é metade do paralelogramo.' : '' }), num('Custo do tecido', b * h / 2 * k, '€')] }, h: ['Escolhe a base e a altura que lhe é perpendicular (a tracejado).', `(${b} × ${h}) : 2`], s: `Área: (${b} × ${h}) : 2 = ${b * h / 2} m². Custo: ${b * h / 2} × ${k} = ${b * h / 2 * k} €.` }; }
    const b = 2 * R(3, 8), h = r6(R(4, 9) + .5), a = r6(b * h / 2); return { t: 'A altura escondida', x: `Num triângulo obtusângulo, a altura pode cair <b>fora</b> do triângulo. Qual é a área deste painel? E se um painel igual for colado a este, para fazer um paralelogramo, que área têm os dois juntos?`, fig: svg(W, H, 'Triângulo obtusângulo com a altura fora do triângulo', pol([[20, 150], [190, 150], [270, 34]], 'sh') + L(190, 150, 300, 150, 'hd') + L(270, 34, 270, 150, 'hd') + `<path d="M258 150v-12h12" class="hd s"/>` + T(105, 175, b + ' m') + T(278, 100, N(h) + ' m', '', 'start')), w: { k: 'num', f: [num('Área do triângulo', a, 'm²', { err: v => v === b * h ? 'Falta dividir por 2.' : '' }), num('Área do paralelogramo', b * h, 'm²')] }, h: ['A fórmula é a mesma, mesmo quando a altura está fora do triângulo.', `(${b} × ${N(h)}) : 2`], s: `Triângulo: (${b} × ${N(h)}) : 2 = ${N(a)} m². Paralelogramo: ${N(b * h)} m².` };
  },
  d => {
    if (d === 1) { const b = R(4, 12), h = R(3, 9), p = 2 * R(2, 5), q = R(4, 9); return { t: 'Medidas apagadas', x: `O DJ Baralha apagou medidas do projeto. Um painel em paralelogramo tem <b>${b * h} m²</b> de área e <b>${b} m</b> de base. Outro tem <b>${p * q} m²</b> de área e <b>${q} m</b> de altura.`, w: { k: 'num', f: [num('Altura do 1.º painel', h, 'm'), num('Base do 2.º painel', p, 'm')] }, h: ['Área = base × altura. Se já sabes a área e a base, que operação dá a altura?', `${b} × ? = ${b * h}`], s: `${b * h} : ${b} = ${h} m. ${p * q} : ${q} = ${p} m.` }; }
    if (d === 2) { const b = 2 * R(2, 7), h = R(3, 10), b2 = R(4, 11), h2 = 2 * R(2, 5); return { t: 'Medidas apagadas', x: `Uma bandeira triangular tem <b>${b * h / 2} m²</b> de área e <b>${b} m</b> de base. Outra bandeira triangular tem <b>${b2 * h2 / 2} m²</b> de área e <b>${h2} m</b> de altura.`, w: { k: 'num', f: [num('Altura da 1.ª bandeira', h, 'm', { err: v => v === h / 2 ? 'Lembra-te de que a área do triângulo é metade de base × altura.' : '' }), num('Base da 2.ª bandeira', b2, 'm')] }, h: ['Pensa no paralelogramo com a mesma base e altura: tem o dobro da área.', `O dobro de ${b * h / 2} é ${b * h}. Então ${b} × ? = ${b * h}.`], s: `(2 × ${b * h / 2}) : ${b} = ${h} m. (2 × ${b2 * h2 / 2}) : ${h2} = ${b2} m.` }; }
    const [a, b, c] = until(() => [R(4, 9), R(3, 8), R(4, 12)], ([a, b, c]) => a * b * 2 % c === 0 && a !== c && b !== c && a * b % 2 === 0 && a !== b); return { t: 'Painéis equivalentes', x: `A cenógrafa trocou um painel <b>retangular de ${a} m por ${b} m</b> por um painel <b>triangular equivalente</b>, ou seja, com a mesma área. O triângulo tem <b>${c} m de base</b>.`, w: { k: 'num', f: [num('Área dos painéis', a * b, 'm²'), num('Altura do triângulo', 2 * a * b / c, 'm', { err: v => v === a * b / c ? `Com essa altura o triângulo teria só metade da área.` : '' })] }, h: ['Figuras equivalentes têm a mesma área, mesmo com formas diferentes.', `A área é ${a * b} m². Para o triângulo, base × altura tem de dar o dobro.`], s: `Área: ${a} × ${b} = ${a * b} m². Altura: (2 × ${a * b}) : ${c} = ${2 * a * b / c} m.` };
  },
  d => {
    const W = 340, H = 236, b = 2 * R(2, 5), h = R(5, 10), c = 2 * R(1, 3), k = R(8, 14), g = R(2, 4), a1 = b * h / 2, a2 = c * h / 2, a3 = k * g, t = a1 + a2 + a3;
    const eu = P([2, 3, 5]), f = d === 3 ? P([25, 50, 10]) : 0; let price = t * eu;
    const fig = svg(W, H, 'Barco com duas velas triangulares e um casco em paralelogramo', pol([[160, 20], [160, 150], [50, 150]], 'sh') + pol([[172, 20], [172, 150], [250, 150]], 'sh b') + pol([[50, 170], [262, 170], [300, 214], [88, 214]], 'sh c') + L(166, 12, 166, 170, 'ms') + L(88, 170, 88, 214, 'hd') + T(105, 142, b + ' m') + T(206, 142, c + ' m') + T(129, 114, h + ' m') + L(152, 26, 152, 150, 'hd') + T(200, 205, k + ' m') + T(96, 197, g + ' m', '', 'start'));
    return { t: 'O navio de cartão', cofre: 1, x: `O cenário da última canção é um navio de cartão e tens de o pintar. As duas velas são triângulos com a mesma altura (${h} m) e o casco é um paralelogramo.${d > 1 ? ` A tinta custa <b>${eu} € por m²</b>${f ? `, com <b>${f}% de desconto</b>` : ''}.` : ''}`, fig,
      w: { k: 'num', f: [num('Área da vela grande', a1, 'm²', { err: v => v === b * h ? 'Falta dividir por 2.' : '' }), num('Área da vela pequena', a2, 'm²', { err: v => v === c * h ? 'Falta dividir por 2.' : '' }), num('Área do casco', a3, 'm²'), d === 1 ? num('Área total', t, 'm²') : num('Custo da tinta', r6(price * (1 - f / 100)), '€')] },
      h: ['Trata cada parte em separado: triângulo, triângulo, paralelogramo.', `Velas: (${b} × ${h}) : 2 e (${c} × ${h}) : 2. Casco: ${k} × ${g}.`],
      s: `Velas: ${a1} m² e ${a2} m². Casco: ${a3} m². Total: ${t} m².${d > 1 ? ` Tinta: ${t} × ${eu} = ${price} €${f ? `, menos ${f}% = ${E(price * (1 - f / 100))}` : ''}.` : ''}` };
  }
];

/* ───────── 7. Poliedros ───────── */
const solid = (n, pyr) => {
  const cx = 130, rx = 86, ry = 28, y1 = 62, y2 = 190, rot = n === 4 ? .35 : n === 3 ? .5 : .3, q = rng(0, n - 1).map(i => 2 * Math.PI * i / n + rot), bt = q.map(a => [cx + rx * Math.cos(a), y2 + ry * Math.sin(a)]), tp = q.map(a => pyr ? [cx, 26] : [cx + rx * Math.cos(a), y1 + ry * Math.sin(a)]);
  const vis = rng(0, n - 1).map(i => Math.sin(q[i] + Math.PI / n) > 0), nx = i => (i + 1) % n, pv = i => (i + n - 1) % n; let hid = '', fc = '', ed = '';
  for (let i = 0; i < n; i++) { const j = nx(i); if (vis[i]) fc += pol(pyr ? [bt[i], bt[j], tp[0]] : [bt[i], bt[j], tp[j], tp[i]], 'cr', `opacity:${.55 + .4 * (bt[i][0] + bt[j][0] < 2 * cx ? 0 : 1)}`); if (vis[i]) ed += L(...bt[i], ...bt[j], 'ce'); else hid += L(...bt[i], ...bt[j], 'ch'); if (vis[i] || vis[pv(i)]) ed += L(...bt[i], ...tp[i], 'ce'); else hid += L(...bt[i], ...tp[i], 'ch'); if (!pyr) ed += L(...tp[i], ...tp[j], 'ce'); }
  return svg(260, 230, (pyr ? 'Pirâmide' : 'Prisma') + ' com arestas escondidas a tracejado', (pyr ? '' : pol(tp, 'cr t')) + fc + hid + ed);
};
const REDES = ['X...|XXXX|X...', 'X...|XXXX|.X..', 'X...|XXXX|..X.', 'X...|XXXX|...X', '.X..|XXXX|.X..', '.X..|XXXX|..X.', 'XX..|.XXX|.X..', 'XX..|.XXX|..X.', 'XX..|.XXX|...X', 'XX..|.XX.|..XX', 'XXX..|..XXX'];
const FR = [['Um cubo é um paralelepípedo retângulo.', 1], ['Um paralelepípedo retângulo é um prisma reto.', 1], ['Um cubo é um prisma reto.', 1], ['As faces laterais de um prisma reto são retângulos.', 1], ['As faces laterais de uma pirâmide são triângulos.', 1], ['Num cubo há 3 pares de faces paralelas.', 1], ['Uma pirâmide com base de 5 lados tem 6 vértices.', 1],
  ['Todos os paralelepípedos retângulos são cubos.', 0, 'uma caixa de sapatos não é um cubo'], ['Todos os prismas retos são cubos.', 0, 'há prismas retos com bases triangulares, por exemplo'], ['Uma pirâmide tem duas bases.', 0, 'tem só uma base e um vértice em frente'], ['Um prisma triangular tem 3 faces.', 0, 'tem 3 faces laterais mais 2 bases, ou seja 5'], ['Um cubo tem 8 arestas.', 0, 'tem 12 arestas e 8 vértices'], ['Um prisma hexagonal tem 6 vértices.', 0, 'tem 6 em cada base, ou seja 12'], ['Num prisma reto, as faces laterais são paralelas às bases.', 0, 'são perpendiculares às bases']];
const conta = (n, pyr) => pyr ? [n + 1, n + 1, 2 * n] : [n + 2, 2 * n, 3 * n];
G[7] = [
  d => {
    const pyr = d === 2 || d === 3 && Math.random() < .5, n = d < 3 ? R(3, 6) : P([8, 9, 10, 12, 20]), [f, v, a] = conta(n, pyr), nm = pyr ? 'pirâmide' : 'prisma';
    return { t: 'Contar o cristal', x: d < 3 ? `Este cristal ${pyr ? 'é uma' : 'é um'} <b>${nm} ${NOMES[n - 3]}</b>. Conta tudo, também o que está escondido (a tracejado).` : `Na encomenda está escrito: “faz ${pyr ? 'a pirâmide' : 'o prisma'} cuja base tem <b>${n} lados</b>”. Não tens o desenho, mas consegues saber como é.`, fig: d < 3 ? solid(n, pyr) : '',
      w: { k: 'num', f: [num('Faces', f, '', { err: x => !pyr && x === n + 1 || x === n ? 'Não te esqueças das bases.' : '' }), num('Vértices', v), num('Arestas', a)] },
      h: [pyr ? `A pirâmide tem 1 base com ${n} lados e um vértice no topo.` : `O prisma tem 2 bases iguais, cada uma com ${n} lados.`, pyr ? `Arestas: ${n} na base e ${n} que sobem até ao topo.` : `Arestas: ${n} em cima, ${n} em baixo e ${n} a ligá-las.`],
      s: pyr ? `Faces: ${n} + 1 = ${f}. Vértices: ${n} + 1 = ${v}. Arestas: 2 × ${n} = ${a}.` : `Faces: ${n} + 2 = ${f}. Vértices: 2 × ${n} = ${v}. Arestas: 3 × ${n} = ${a}.` };
  },
  d => {
    let c = P(REDES).split('|').flatMap((l, r) => [...l].flatMap((x, i) => x === 'X' ? [[r, i]] : []));
    if (Math.random() < .5) c = c.map(([r, i]) => [i, r]); if (Math.random() < .5) c = c.map(([r, i]) => [r, 4 - i]); if (Math.random() < .5) c = c.map(([r, i]) => [4 - r, i]);
    const mr = Math.min(...c.map(p => p[0])), mc = Math.min(...c.map(p => p[1])), hr = Math.max(...c.map(p => p[0])) - mr, hc = Math.max(...c.map(p => p[1])) - mc, or = Math.floor((4 - hr) / 2), oc = Math.floor((4 - hc) / 2);
    c = c.map(([r, i]) => [r - mr + or, i - mc + oc]);
    const pre = [P(c)], need = [4, 3, 2][d - 1]; while (pre.length < need) pre.push(P(c.filter(p => !pre.includes(p) && pre.some(q => Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) === 1))));
    return { t: 'A caixa do álbum', x: `A caixa do álbum é um <b>cubo</b>. Esta planificação tem de fechar, mas faltam ${6 - need} faces. Toca no quadriculado para as acrescentar. As faces escuras não se mexem.`, w: { k: 'net', pre: pre.map(p => p[0] * 5 + p[1]), sol: c.map(p => p[0] * 5 + p[1]) },
      h: ['Um cubo tem 6 faces. Imagina que uma delas fica pousada na mesa e dobra as outras para cima.', 'Quatro quadrados num bloco 2 × 2 nunca fecham. E numa fila com mais de quatro, duas faces ficam sobrepostas.'],
      s: 'Vê uma solução no quadriculado. Há 11 planificações diferentes do cubo.' };
  },
  d => {
    const n = d === 1 ? R(3, 8) : R(5, 12), [f, v, a] = conta(n, d === 2);
    if (d === 1) return { t: 'O cristal misterioso', x: `Um cristal é um <b>prisma</b> e tem <b>${v} vértices</b>. Descobre o resto.`, w: { k: 'num', f: [num('Lados do polígono da base', n), num('Faces', f), num('Arestas', a)] }, h: ['Metade dos vértices está na base de cima e a outra metade na base de baixo.', `Cada base tem ${v} : 2 = ${n} vértices.`], s: `Base: ${v} : 2 = ${n} lados. Faces: ${n} + 2 = ${f}. Arestas: 3 × ${n} = ${a}.` };
    if (d === 2) return { t: 'O cristal misterioso', x: `Um cristal é uma <b>pirâmide</b> e tem <b>${a} arestas</b>. Descobre o resto.`, w: { k: 'num', f: [num('Lados do polígono da base', n), num('Faces', f), num('Vértices', v)] }, h: ['Metade das arestas está na base e a outra metade sobe até ao topo.', `A base tem ${a} : 2 = ${n} lados.`], s: `Base: ${a} : 2 = ${n} lados. Faces: ${n} + 1 = ${f}. Vértices: ${n} + 1 = ${v}.` };
    return { t: 'A regra dos cristais', x: `A engenheira dos lightsticks escreveu regras que servem para <b>todos os prismas</b> cuja base tem <b>n</b> lados. Completa-as e usa-as.`, w: { k: 'num', f: [num('Vértices = ? × n', 2), num('Arestas = ? × n', 3), num('Faces = n + ?', 2), num(`Arestas de um prisma com base de ${n * 5} lados`, 15 * n)] }, h: ['Conta num prisma triangular (n = 3) e num cubo (n = 4) e procura a regularidade.', 'Um cubo tem 8 vértices, 12 arestas e 6 faces, com n = 4.'], s: `Vértices = 2 × n, arestas = 3 × n, faces = n + 2. Com n = ${n * 5}: 3 × ${n * 5} = ${15 * n} arestas.` };
  },
  d => {
    if (d === 1) { const [nm, p, q] = P([['cubo', 3, 4], ['paralelepípedo retângulo', 3, 4], ['prisma reto com bases triangulares', 1, 3], ['prisma reto cujas bases são hexágonos regulares', 4, 6], ['prisma reto cujas bases são pentágonos regulares', 1, 5]]); return { t: 'A vitrina das photocards', x: `A vitrina tem a forma de um <b>${nm}</b>. Imagina-a pousada numa das bases.`, fig: solid({ 3: 3, 4: 4, 5: 5, 6: 6 }[q], false), w: { k: 'num', f: [num('Pares de faces paralelas', p, 'pares'), num('Faces perpendiculares à base', q, 'faces')] }, h: ['As duas bases são sempre paralelas uma à outra. Procura depois paredes que estejam frente a frente.', 'Num prisma reto, todas as paredes (faces laterais) são perpendiculares ao chão.'], s: `Pares paralelos: ${p}${p === 1 ? ' (só as bases)' : ` (as bases e ${p - 1} pares de paredes opostas)`}. Faces perpendiculares à base: as ${q} paredes.` }; }
    const k = d + 2, items = until(() => S(FR).slice(0, k + 1), a => { const t = a.filter(x => x[1]).length; return t >= 2 && t <= k - 1; });
    return { t: 'Verdades e mentiras', x: 'As paredes da fábrica estão cheias de frases, mas algumas mentem. Escolhe <b>todas as verdadeiras</b>.', w: { k: 'pick', items: items.map(i => ({ h: i[0], ok: !!i[1] })), wide: 1 },
      h: ['“Todos” é uma palavra perigosa: basta um exemplo contrário para a frase ser falsa.', 'Um cubo é um paralelepípedo retângulo especial, e um paralelepípedo retângulo é um prisma reto especial. Ao contrário já não é sempre verdade.'],
      s: 'As falsas eram: ' + items.filter(i => !i[1]).map(i => `<br>“${i[0]}” Falso: ${i[2]}.`).join('') };
  },
  d => {
    if (d === 1) { const a = R(4, 12), k = R(2, 5); return { t: 'Cubos de palhinhas', cofre: 1, x: `Para abrir o cofre tens de construir <b>${k} cubos</b> iguais com palhinhas (arestas) e bolinhas de plasticina (vértices). Cada palhinha mede <b>${a} cm</b>.`, w: { k: 'num', f: [num('Palhinhas', 12 * k), num('Bolinhas', 8 * k), num('Comprimento total de palhinha', 12 * k * a, 'cm')] }, h: ['Quantas arestas tem um cubo? E quantos vértices?', `Um cubo tem 12 arestas e 8 vértices. Aqui são ${k} cubos.`], s: `Palhinhas: 12 × ${k} = ${12 * k}. Bolinhas: 8 × ${k} = ${8 * k}. Comprimento: ${12 * k} × ${a} = ${N(12 * k * a)} cm.` }; }
    if (d === 2) { const [a, b, c] = [R(3, 6), R(7, 10), R(11, 15)], n = P([3, 5, 6]), e = R(4, 9); return { t: 'Esqueletos de arame', cofre: 1, x: `O cofre pede o arame necessário para fazer o esqueleto (só as arestas) de dois cristais: um <b>paralelepípedo retângulo</b> com ${a} cm, ${b} cm e ${c} cm, e uma <b>pirâmide</b> cuja base é um ${POLI[n]} e em que todas as arestas medem ${e} cm.`.replace('é um', n === 3 ? 'é um' : 'é um'), w: { k: 'num', f: [num('Arame do paralelepípedo', 4 * (a + b + c), 'cm', { err: v => v === a + b + c ? 'Cada medida repete-se em 4 arestas.' : v === a * b * c ? 'Isso é o produto das medidas. Procura a soma das 12 arestas.' : '' }), num('Arestas da pirâmide', 2 * n), num('Arame da pirâmide', 2 * n * e, 'cm')] }, h: ['Um paralelepípedo retângulo tem 12 arestas: 4 de cada medida.', `Uma pirâmide com base de ${n} lados tem ${n} arestas em baixo e ${n} a subir.`], s: `4 × (${a} + ${b} + ${c}) = ${4 * (a + b + c)} cm. Pirâmide: 2 × ${n} = ${2 * n} arestas, ${2 * n} × ${e} = ${2 * n * e} cm.` }; }
    const s0 = R(40, 90), b0 = R(26, 60), k = Math.min(Math.floor(s0 / 12), Math.floor(b0 / 8)); return { t: 'A última prateleira', cofre: 1, x: `Tens <b>${s0} palhinhas</b> e <b>${b0} bolinhas</b> de plasticina. Quantos cubos completos consegues construir? O que sobra?`, w: { k: 'num', f: [num('Cubos completos', k, 'cubos'), num('Palhinhas que sobram', s0 - 12 * k), num('Bolinhas que sobram', b0 - 8 * k)] }, h: ['Um cubo gasta 12 palhinhas e 8 bolinhas.', `As palhinhas dão para ${Math.floor(s0 / 12)} cubos e as bolinhas para ${Math.floor(b0 / 8)}. Qual deles manda?`], s: `Palhinhas: dão para ${Math.floor(s0 / 12)}. Bolinhas: dão para ${Math.floor(b0 / 8)}. Fazes ${k} cubos e sobram ${s0 - 12 * k} palhinhas e ${b0 - 8 * k} bolinhas.` };
  }
];

/* ───────── 8. Dados e probabilidades ───────── */
const PEIXE = ['Pop', 'Balada', 'Dança', 'Rap'];
const COR = ['#0f7f95', '#e0401e', '#f2b705', '#8a4bbf'];
const barras = (labs, sets, leg) => { const mx = Math.max(...sets.flat()), st = mx > 20 ? 5 : 2, top = Math.ceil(mx / st) * st, H = 170, y = v => 14 + H - v / top * H; let s = ''; for (let v = 0; v <= top; v += st) s += L(34, y(v), 350, y(v), 'gl') + T(28, y(v) + 5, v, 'sm', 'end'); const gw = 316 / labs.length; labs.forEach((l, i) => { sets.forEach((q, k) => { const bw = sets.length > 1 ? 22 : 38, x = 34 + gw * i + gw / 2 - bw * sets.length / 2 + k * bw; s += `<rect x="${x}" y="${y(q[i])}" width="${bw - 2}" height="${14 + H - y(q[i])}" fill="${COR[k]}" rx="3"/>`; }); s += T(34 + gw * i + gw / 2, 204, l, 'sm'); }); if (leg) leg.forEach((l, k) => s += `<rect x="${80 + k * 130}" y="216" width="14" height="14" rx="3" fill="${COR[k]}"/>` + T(100 + k * 130, 228, l, 'sm', 'start')); return svg(360, leg ? 236 : 212, 'Gráfico de barras: ' + labs.map((l, i) => l + ' ' + sets.map(q => q[i]).join(' e ')).join(', '), s); };
const parte = (T0, k, min) => until(() => { const a = Array.from({ length: k - 1 }, () => R(min, T0 - min)); return [...a, T0 - sum(a)]; }, a => a.every(v => v >= min) && a.filter(v => v === Math.max(...a)).length === 1 && new Set(a).size === k);
G[8] = [
  d => {
    if (d === 3) {
      const [r1, r2] = S(['Rádio Lua', 'Rádio Sol']), [A, B] = P([[20, 50], [25, 50], [20, 25]]), { a, b } = until(() => ({ a: parte(A, 3, 2), b: parte(B, 3, 3) }), ({ a, b }) => a[0] * 100 / A > b[0] * 100 / B && a[0] < b[0] && Math.max(...b) <= 30);
      return { t: 'Duas rádios, dois gráficos', x: `O gráfico mostra as músicas que passaram hoje em duas rádios. Em que rádio é que o pop teve maior <b>peso</b>? Calcula as frequências relativas.`, fig: barras(PEIXE.slice(0, 3), [a, b], [r1, r2]),
        w: { k: 'num', f: [num('Total na ' + r1, A, 'músicas'), num('Total na ' + r2, B, 'músicas'), num('Pop na ' + r1, a[0] * 100 / A, '%'), num('Pop na ' + r2, b[0] * 100 / B, '%'), { k: 'opt', l: 'Maior frequência relativa', o: ['Rádio Lua', 'Rádio Sol'], a: r1 === 'Rádio Lua' ? 0 : 1 }] },
        h: ['Soma as três barras de cada rádio para saber o total.', `Frequência relativa = número de músicas pop a dividir pelo total dessa rádio. ${F(a[0], A)} em percentagem é…`],
        s: `${r1}: ${F(a[0], A)} = ${a[0] * 100 / A}%. ${r2}: ${F(b[0], B)} = ${b[0] * 100 / B}%. A ${r2} passou mais músicas pop, mas na ${r1} elas pesam mais.` };
    }
    const T0 = d === 1 ? 20 : P([25, 50]), a = parte(T0, 4, 2), m = a.indexOf(Math.max(...a)), i = until(() => R(0, 3), v => v !== m);
    return { t: 'O top da semana', x: 'O gráfico mostra os géneros das músicas mais ouvidas da semana. Lê-o com atenção.', fig: barras(PEIXE, [a]),
      w: { k: 'num', f: [num('Total de músicas', T0, 'músicas'), { k: 'opt', l: 'Moda', o: PEIXE, a: m }, num(`Frequência relativa de músicas de ${PEIXE[i].toLowerCase()}`, a[i] * 100 / T0, '%', { err: v => v === a[i] ? 'Essa é a frequência absoluta. Falta comparar com o total.' : '' })] },
      h: ['A moda é a categoria que aparece mais vezes. O total é a soma de todas as barras.', `Frequência relativa: ${F(a[i], T0)}. Procura a fração equivalente com denominador 100.`],
      s: `Total: ${a.join(' + ')} = ${T0}. Moda: ${PEIXE[m].toLowerCase()}. ${F(a[i], T0)} = ${F(a[i] * 100 / T0, 100)} = ${a[i] * 100 / T0}%.` };
  },
  d => {
    const n = d === 1 ? 4 : 5, v = until(() => Array.from({ length: n }, () => R(1, 10)), a => { const c = {}; a.forEach(x => c[x] = (c[x] || 0) + 1); const t = Object.values(c).sort((x, y) => y - x); return sum(a) % n === 0 && (d === 1 ? new Set(a).size === 4 : t[0] >= 2 && t[0] < 4 && t[0] > (t[1] || 0)); });
    const c = {}; v.forEach(x => c[x] = (c[x] || 0) + 1); const moda = +Object.keys(c).sort((x, y) => c[y] - c[x])[0], med = sum(v) / n, free = d === 1 ? [R(0, 3)] : d === 2 ? S([0, 1, 2, 3, 4]).slice(0, 2) : [0, 1, 2, 3, 4];
    const g = [`a média seja <b>${med}</b>`]; if (d > 1) g.push(`a moda seja <b>${moda}</b>`); if (d > 2) g.push(`o máximo seja <b>${Math.max(...v)}</b>`);
    return { t: 'As barras do equalizador', x: `Muda a altura das barras ${d < 3 ? 'mais claras ' : ''}do equalizador para que ${lista(g)}.${d === 3 ? ' Há muitas soluções!' : ''}`, w: { k: 'bars', v: v.map((x, i) => free.includes(i) ? 0 : x), free, med, moda: d > 1 ? moda : null, max: d > 2 ? Math.max(...v) : null, sol: v },
      h: ['A média é o que calhava a cada barra se os quadradinhos fossem distribuídos por igual.', `${n} barras com média ${med} têm ao todo ${n} × ${med} = ${n * med} quadradinhos.${d > 1 ? ` O ${moda} tem de aparecer mais vezes do que qualquer outro.` : ''}`],
      s: `O total tem de ser ${n} × ${med} = ${n * med}. Uma solução: ${lista(v)}.` };
  },
  d => {
    if (d === 1) { const n = P([4, 5]), v = until(() => Array.from({ length: n }, () => R(2, 15)), a => sum(a) % n === 0 && new Set(a).size > 2); return { t: 'O diário da Kori', x: `A Kori anotou quantas músicas ensaiou em ${n} dias: <b class="seq">${v.join(' ; ')}</b>. Quantas ensaiou ao todo? Qual foi a média por dia?`, w: { k: 'num', f: [num('Total', sum(v), 'músicas'), num('Média', sum(v) / n, 'músicas por dia')] }, h: ['A média é o total dividido pelo número de dias.', `Soma tudo e divide por ${n}.`], s: `${v.join(' + ')} = ${sum(v)}. ${sum(v)} : ${n} = ${sum(v) / n}.` }; }
    if (d === 2) { const { v, m } = until(() => { const v = Array.from({ length: 5 }, () => R(3, 18)); return { v, m: sum(v) / 5 }; }, q => Number.isInteger(q.m) && q.v[4] !== q.m); return { t: 'A página rasgada', x: `O DJ Baralha rasgou o último número do diário de ensaios: <b class="seq">${v.slice(0, 4).join(' ; ')} ; ?</b>. Sabes que a média dos 5 dias foi <b>${m} músicas</b>.`, w: { k: 'num', f: [num('Total dos 5 dias', 5 * m, 'músicas'), num('Músicas no 5.º dia', v[4], 'músicas')] }, h: ['Se a média de 5 dias é conhecida, consegues saber o total desses 5 dias.', `O total é 5 × ${m} = ${5 * m}. Quanto falta aos quatro dias que conheces?`], s: `Total: 5 × ${m} = ${5 * m}. Os quatro dias somam ${sum(v.slice(0, 4))}. Falta ${v[4]}.` }; }
    const { v, o } = until(() => ({ v: Array.from({ length: 4 }, () => R(8, 13)), o: R(60, 100) }), q => sum(q.v) % 4 === 0 && (sum(q.v) + q.o) % 5 === 0); const m = sum(v) / 4, m2 = (sum(v) + o) / 5; return { t: 'A avó no ensaio', x: `Quatro bailarinas têm <b class="seq">${v.join(' ; ')}</b> anos. Depois junta-se à dança a avó Rosa, com <b>${o} anos</b>. O que acontece à média?`, w: { k: 'num', f: [num('Média das quatro', m, 'anos'), num('Média das cinco', m2, 'anos'), { k: 'opt', l: 'A nova média descreve bem a idade da maioria do grupo?', o: ['Sim', 'Não'], a: 1 }] }, h: ['Calcula a soma das idades e divide pelo número de pessoas.', `Com a avó Rosa a soma passa a ${sum(v) + o} e são 5 pessoas.`], s: `${sum(v)} : 4 = ${m}. (${sum(v)} + ${o}) : 5 = ${m2}. Um só valor muito diferente puxa a média: nenhuma das pessoas tem perto de ${m2} anos.` };
  },
  d => {
    if (d === 3) {
      const [s1, s2] = S(['A', 'B']), { a, A, b, B } = until(() => ({ A: P([20, 25]), B: P([40, 50]), a: R(5, 20), b: R(8, 40) }), q => q.a < q.A && q.b < q.B && q.b > q.a && Number.isInteger(q.a * 100 / q.A) && Number.isInteger(q.b * 100 / q.B) && q.a / q.A > q.b / q.B + .04), n = P([200, 300, 400]);
      return { t: 'Que saco escolhes?', x: `Tirou-se muitas vezes uma photocard de dois sacos, voltando sempre a pô-la. No <b>saco ${s1}</b> saiu uma dourada ${a} vezes em ${A}. No <b>saco ${s2}</b> saiu uma dourada ${b} vezes em ${B}. Queres uma dourada: que saco escolhes?`,
        w: { k: 'num', f: [num(`Douradas no saco ${s1}`, a * 100 / A, '%'), num(`Douradas no saco ${s2}`, b * 100 / B, '%'), { k: 'opt', l: 'Escolho o saco', o: ['A', 'B'], a: s1 === 'A' ? 0 : 1 }, num(`Vezes que esperas tirar uma dourada do saco ${s1} em ${n} tentativas`, a / A * n, 'vezes')] },
        h: ['Não compares só o número de vezes: os totais são diferentes. Compara as frequências relativas.', `${F(a, A)} em percentagem é ${a * 100 / A}%.`],
        s: `${s1}: ${F(a, A)} = ${a * 100 / A}%. ${s2}: ${F(b, B)} = ${b * 100 / B}%. No saco ${s1} é mais provável sair uma dourada. Em ${n} tentativas espera-se cerca de ${a * 100 / A}% de ${n} = ${N(a / A * n)}.` };
    }
    const n = P([20, 25, 50]), k = until(() => R(3, n - 3), v => v * 100 / n % 1 === 0), p = k * 100 / n, M = P([200, 300]);
    return { t: 'A roleta dos fãs', x: `A roleta da festa dos fãs rodou <b>${n} vezes</b> e parou no coração <b>${k} vezes</b>. Usa a frequência relativa para estimar a probabilidade de sair coração.`,
      w: { k: 'num', f: d === 1 ? [num('Probabilidade estimada', p, '%', { err: v => v === k ? `Isso é o número de vezes. Compara com as ${n} tentativas.` : '' }), num('Probabilidade estimada de não sair coração', 100 - p, '%'), num('Probabilidade de um acontecimento impossível', 0, '%')] : [num('Probabilidade estimada', p, '%'), num(`Corações que esperas em ${M} rotações`, k * M / n, 'vezes'), num('Probabilidade estimada de não sair coração', 100 - p, '%')] },
      h: [`Escreve ${F(k, n)} com denominador 100.`, 'As probabilidades vão de 0% (impossível) a 100% (certo). Sair ou não sair coração soma 100%.'],
      s: `${F(k, n)} = ${F(p, 100)} = ${p}%. Não sair coração: 100% − ${p}% = ${100 - p}%.${d === 2 ? ` Em ${M} rotações: ${p}% de ${M} = ${k * M / n}.` : ' Impossível: 0%.'}` };
  },
  d => {
    const T0 = P(d === 1 ? [100, 200] : d === 2 ? [40, 60, 80] : [120, 160, 240]), p = until(() => { const a = parte(20, 4, 2).map(v => v * 5); return a; }, a => a.every(v => Number.isInteger(v * T0 / 100)) && a[3] >= 10), [i, j] = [0, 1];
    let s = '', a0 = -90; p.forEach((v, k) => { const a1 = a0 + v * 3.6, q = (a, r) => [110 + r * Math.cos(a * Math.PI / 180), 110 + r * Math.sin(a * Math.PI / 180)].map(x => x.toFixed(1)); s += `<path d="M110 110L${q(a0, 100)}A100 100 0 ${v > 50 ? 1 : 0} 1 ${q(a1, 100)}Z" fill="${COR[k]}" class="pz"/>`; const [x, y] = q((a0 + a1) / 2, 66); s += T(x, +y + 6, k === 3 ? '?' : v + '%', k === 2 ? 'pt k' : 'pt'); s += `<rect x="232" y="${46 + k * 34}" width="16" height="16" rx="4" fill="${COR[k]}"/>` + T(256, 59 + k * 34, PEIXE[k], 'sm', 'start'); a0 = a1; });
    return { t: 'O cofre redondo', cofre: 1, x: `O gráfico circular mostra os géneros de <b>${T0} músicas</b>, mas o DJ Baralha apagou uma das percentagens.`, fig: svg(340, 220, `Gráfico circular: ${p.slice(0, 3).map((v, k) => PEIXE[k] + ' ' + v + '%').join(', ')}, rap desconhecido`, s),
      w: { k: 'num', f: [num('Percentagem de rap', p[3], '%'), num('Músicas de rap', p[3] * T0 / 100, 'músicas'), d === 1 ? num('Músicas pop', p[0] * T0 / 100, 'músicas') : num(`Diferença entre músicas pop e baladas`, Math.abs(p[0] - p[1]) * T0 / 100, 'músicas'), ...(d === 3 ? [{ k: 'frac', l: 'Fração de músicas de dança', n: p[2], d: 100 }] : [])] },
      h: ['O círculo inteiro representa 100%.', `Soma as três percentagens conhecidas: ${p[0] + p[1] + p[2]}%. Depois calcula a parte de ${T0}.`],
      s: `100 − ${p[0] + p[1] + p[2]} = ${p[3]}%. ${p[3]}% de ${T0} = ${N(p[3] * T0 / 100)} músicas de rap. ${d === 1 ? `${p[0]}% de ${T0} = ${N(p[0] * T0 / 100)} músicas pop.` : `Pop ${N(p[0] * T0 / 100)}, baladas ${N(p[1] * T0 / 100)}: diferença ${N(Math.abs(p[0] - p[1]) * T0 / 100)}.`}${d === 3 ? ` Dança: ${nice(p[2], 100)}.` : ''}` };
  }
];

const dobra = cells => { // dobra uma planificação 5×5 e diz se fecha num cubo
  if (cells.length !== 6) return false; const set = new Set(cells), seen = new Map(), st = [[cells[0], [0, 1, 2, 3, 4, 5]]]; // [baixo, cima, norte, sul, este, oeste]
  while (st.length) { const [c, o] = st.pop(); if (seen.has(c)) continue; seen.set(c, o[0]); const [b, t, n, s, e, w] = o, r = Math.floor(c / 5), k = c % 5;
    if (r > 0 && set.has(c - 5)) st.push([c - 5, [n, s, t, b, e, w]]); if (r < 4 && set.has(c + 5)) st.push([c + 5, [s, n, b, t, e, w]]);
    if (k < 4 && set.has(c + 1)) st.push([c + 1, [e, w, n, s, t, b]]); if (k > 0 && set.has(c - 1)) st.push([c - 1, [w, e, n, s, b, t]]); }
  return seen.size === 6 && new Set(seen.values()).size === 6;
};
const X = { G, N, E, F, T, L, R, P, S, sum, gcd, rng, lista, until, nice, num, svg, pol, lei, dobra, prot, pt, PX, PY, prime, divs, fact, solid, REDES, ANG, nomeAng, PEIXE, COR, conta };
if (typeof module !== 'undefined') module.exports = X; else window.X = X;
})();
