/* Terceira leva de problemas: um segundo cofre por local e mais pistas para os locais 5 a 8.
   Só acrescenta no fim das listas, para as estatísticas já guardadas continuarem certas. */
(() => {
const X = typeof module !== 'undefined' ? require('./desafios2.js') : window.X;
const { I, N, E, F, T, L, R, P, S, sum, gcd, rng, lista, until, nice, num, svg, pol, prime, divs, ANG, nomeAng, COR, conta } = X;
const r6 = x => Math.round(x * 1e6) / 1e6, opt = (l, o, a) => ({ k: 'opt', l, o, a }), pw = (b, e) => `${b}<sup>${e}</sup>`;
const grelha = (w, h, u) => { let s = ''; for (let i = 0; i <= w; i++) s += L(i * u, 0, i * u, h * u, 'gl'); for (let i = 0; i <= h; i++) s += L(0, i * u, w * u, i * u, 'gl'); return s; };
const NP = { 3: 'triangular', 4: 'quadrangular', 5: 'pentagonal', 6: 'hexagonal' }, POLS = { 3: 'triângulos', 4: 'quadrados', 5: 'pentágonos', 6: 'hexágonos', 8: 'octógonos', 10: 'decágonos' };

/* ───────── Segundo cofre de cada local ───────── */
I[1].c.push(d => {
  const n = P([[24, 30, 36, 40, 42, 48], [54, 60, 66, 72, 84, 90], [75, 91, 96, 105, 108, 119]][d - 1]), [b, e] = P([[[2, 4], [3, 3], [5, 2], [2, 5], [10, 2]], [[4, 3], [2, 6], [3, 4], [5, 3]], [[2, 8], [6, 3], [3, 5], [7, 3]]][d - 1]), [lo, hi] = P([[[1, 20], [10, 30], [20, 40]], [[30, 60], [40, 70], [50, 80]], [[40, 90], [60, 100], [30, 80]]][d - 1]);
  const dv = divs(n), A = dv[dv.length - 2], pr = rng(lo, hi).filter(prime), B = pr.length, C = b ** e, cod = d === 3 ? A * B + C : A + B + C;
  return { t: 'O código do estúdio', cofre: 1, x: `O estúdio de gravação tem um código feito de três números:<ul class="cl"><li><b>A</b> é o maior divisor de ${n}, sem contar o próprio ${n}</li><li><b>B</b> é a quantidade de números primos de ${lo} a ${hi}</li><li><b>C</b> é o valor de ${pw(b, e)}</li></ul>O código é <b class="seq">${d === 3 ? 'A × B + C' : 'A + B + C'}</b>.`,
    w: { k: 'num', f: [num('A', A), num('B', B, '', { err: v => v === B + 1 && lo === 1 ? 'Contaste o 1? O 1 não é primo.' : '' }), num('C', C, '', { err: v => v === b * e ? `${pw(b, e)} não é ${b} × ${e}.` : '' }), num('Código', cod)] },
    h: [`Para achar A, divide ${n} pelo seu menor divisor maior do que 1.`, `${pw(b, e)} = ${Array(e).fill(b).join(' × ')}. Para B, escreve os números ímpares de ${lo} a ${hi} e risca os que não são primos${lo <= 2 ? ' (e não te esqueças do 2)' : ''}.`],
    s: `A = ${A}. Primos de ${lo} a ${hi}: ${lista(pr)}, logo B = ${B}. C = ${N(C)}. Código: ${N(cod)}.` };
});
I[2].c.push(d => {
  const v = until(() => { const [n, q] = P(d === 1 ? [[1, 6], [1, 4], [1, 12], [1, 3], [1, 8]] : [[1, 6], [1, 3], [1, 8], [3, 8], [5, 12], [2, 5]]), a = 360 * n / q, m = d === 1 ? [R(12, 60)] : d === 2 ? [-R(15, 70), R(20, 90)] : [-R(15, 80), R(25, 95), -R(11, 60)], ps = [a]; m.forEach(x => ps.push(ps[ps.length - 1] + x)); return { n, q, a, m, ps, z: ps[ps.length - 1] }; }, v => v.ps.every(p => p > 5 && p < 176) && v.z !== 90);
  const { n, q, a, m, ps, z } = v;
  return { t: 'O jogo de luzes', cofre: 1, x: `O holofote começa deitado no chão do palco (0°). Sobe <b>${F(n, q)} de volta</b>${m.map(x => `, depois <b>${x < 0 ? 'recua' : 'avança'} ${Math.abs(x)}°</b>`).join('')}. Em que posição fica?`,
    w: { k: 'num', f: [num(`Posição depois de ${n}/${q} de volta`, a, '°'), num('Posição final', z, '°'), opt('Tipo do ângulo final', ANG, nomeAng(z)), num('Quanto falta para um ângulo raso', 180 - z, '°')] },
    h: ['A volta completa tem 360°. Calcula primeiro a fração de volta.', `360 : ${q}${n > 1 ? ` × ${n}` : ''} = ${N(a)}. Avançar soma, recuar subtrai.`],
    s: `${ps.map(p => N(p) + '°').join(' → ')}. É um ângulo ${ANG[nomeAng(z)]} e faltam 180° − ${N(z)}° = ${N(180 - z)}°.` };
});
I[3].c.push(d => {
  const v = until(() => { const b = P([2, 3, 4, 5, 6]), q = P([3, 4, 5, 6, 8]), a = d === 1 ? 1 : R(1, b - 1), p = d === 1 ? 1 : R(1, q - 1), n = P([[24, 36, 40, 48, 60], [48, 60, 72, 80, 96, 120], [72, 96, 120, 144, 160]][d - 1]), m = n * a / b, c = (d === 3 ? n - m : n) * p / q; return { a, b, p, q, n, m, c, l: n - m - c }; }, v => Number.isInteger(v.m) && Number.isInteger(v.c) && v.l > 3 && v.l % 2 === 0 && gcd(v.a, v.b) === 1 && gcd(v.p, v.q) === 1 && v.b !== v.q);
  const { a, b, p, q, n, m, c, l } = v;
  return { t: 'O tabuleiro de cupcakes', cofre: 1, x: `O café fez <b>${n} cupcakes</b> para a festa: ${F(a, b)} são de morango, ${F(p, q)} ${d === 3 ? '<b>dos restantes</b>' : 'do total'} são de chocolate e os outros são de limão. O grupo comeu <b>metade dos de limão</b>.`,
    w: { k: 'num', f: [num('De morango', m), num('De chocolate', c, '', { err: x => d === 3 && x === n * p / q ? `É ${p}/${q} dos que não são de morango.` : '' }), num('De limão', l), num('Cupcakes que ainda há, ao todo', n - l / 2, '', { err: x => x === l / 2 ? 'Esses são só os de limão. Junta os outros.' : '' })] },
    h: [`${F(a, b)} de ${n}: divide por ${b} e multiplica por ${a}.`, d === 3 ? `Sem os de morango ficam ${n - m}. Calcula ${F(p, q)} desse número.` : `Os de limão são o que falta a ${m} + ${c} para chegar a ${n}.`],
    s: `Morango ${m}, chocolate ${c}, limão ${n} − ${m} − ${c} = ${l}. Comeram ${l / 2}, por isso ainda há ${n} − ${l / 2} = ${n - l / 2}.` };
});
I[4].c.push(d => {
  const it = S([['pulseiras', 150, 450], ['cartazes', 250, 700], ['porta-chaves', 200, 550], ['bonés', 700, 1400]]).slice(0, 2), am = P([4, 5]), pt = P([250, 350, 450]);
  const v = until(() => { const q = [R(2, 4), R(2, 5)], p = it.map(([, a, b]) => (d === 1 ? R(a / 10, b / 10) * 10 : R(a / 50, b / 50) * 50)), s = q[0] * p[0] + q[1] * p[1], pc = d === 1 ? 0 : P(d === 2 ? [10, 20, 50] : [15, 20, 25, 30]), ds = s * pc / 100; return { q, p, s, pc, ds, t: s - ds + pt }; }, v => Number.isInteger(v.ds) && v.t < 5000 && v.s > 900 && (d < 3 || v.t % am === 0)), { q, p, s, pc, ds, t } = v, e = x => E(x / 100);
  return { t: 'A encomenda', cofre: 1, x: `O clube de fãs fez esta encomenda:<ul class="cl"><li>${q[0]} ${it[0][0]} a ${e(p[0])} cada</li><li>${q[1]} ${it[1][0]} a ${e(p[1])} cada</li></ul>${d > 1 ? `Há <b>${pc}% de desconto</b> nos produtos. ` : ''}Os portes custam <b>${e(pt)}</b>${d > 1 ? ' e não têm desconto' : ''}.${d === 3 ? ` As ${am} amigas dividem tudo em partes iguais.` : ''}`,
    w: { k: 'num', f: [num('Preço dos produtos', s / 100, '€'), ...(d > 1 ? [num('Desconto', ds / 100, '€')] : []), num('Total com portes', t / 100, '€'), d === 1 ? num('Troco de uma nota de 50 €', (5000 - t) / 100, '€') : null, d === 3 ? num('Cada amiga paga', t / am / 100, '€') : null].filter(Boolean) },
    h: ['Calcula cada linha da encomenda e soma. Alinha as vírgulas.', d > 1 ? `${pc}% de ${e(s)}: começa por 10%, que são ${N(s / 1000)} €. No fim soma os portes.` : 'Só depois juntas os portes.'],
    s: `Produtos: ${e(q[0] * p[0])} + ${e(q[1] * p[1])} = ${e(s)}. ${d > 1 ? `Desconto: ${e(ds)}. ` : ''}Total: ${e(t)}.${d === 1 ? ` Troco: ${e(5000 - t)}.` : ''}${d === 3 ? ` Cada uma: ${e(t)} : ${am} = ${e(t / am)}.` : ''}` };
});
I[5].c.push(d => {
  const W = R(8, 14), H = 2 * R(2, 4), b = d === 1 ? W : 2 * R(2, Math.floor((W - 2) / 2)), k = P([2, 3, 4]), k2 = k + R(1, 3), A = W * H, B = b * H / 2, vx = 2 * R(15, 40), sx = 270 / W, x0 = 30, bx = b * sx, l = d === 1 ? x0 : x0 + (270 - bx) / 2;
  const fig = svg(350, 196, 'Bandeira retangular com um triângulo dentro', pol([[30, 14], [300, 14], [300, 154], [30, 154]], 'sh b') + pol([[l, 154], [l + bx, 154], [l + bx / 2, 14]], 'sh') + L(l + bx / 2, 14, l + bx / 2, 154, 'hd') + T(l + bx / 2 + 8, 116, H + ' m', '', 'start') + (d === 1 ? T(165, 180, W + ' m') : T(l + bx / 2, 180, b + ' m') + T(165, 10 + 24, '', '')) + (d === 1 ? '' : T(325, 88, H + ' m')));
  return { t: 'A bandeira do clube de fãs', cofre: 1, x: `A bandeira é um retângulo com <b>${W} m</b> de comprimento e <b>${H} m</b> de altura. Tem um triângulo cor-de-rosa ${d === 1 ? 'com a mesma base e a mesma altura' : `com <b>${b} m</b> de base e a altura da bandeira`}. O resto é amarelo.${d > 1 ? ` O tecido cor-de-rosa custa <b>${k2} €</b> por m² e o amarelo <b>${k} €</b> por m².` : ''}${d === 3 ? ` Ao lado há uma bandeirola em triângulo <b>isósceles</b>: os dois lados iguais fazem um ângulo de <b>${vx}°</b>.` : ''}`, fig,
    w: { k: 'num', f: [num('Área da bandeira inteira', A, 'm²'), num('Área cor-de-rosa', B, 'm²', { err: v => v === b * H ? 'Falta dividir por 2: é um triângulo.' : '' }), num('Área amarela', A - B, 'm²'), ...(d > 1 ? [num('Custo de todo o tecido', B * k2 + (A - B) * k, '€')] : []), ...(d === 3 ? [num('Cada um dos outros dois ângulos da bandeirola', (180 - vx) / 2, '°')] : [])] },
    h: ['Começa pelo retângulo inteiro. Depois calcula o triângulo e tira-o.', d === 3 ? `Triângulo: (${b} × ${H}) : 2. Na bandeirola, os três ângulos somam 180° e os dois que faltam são iguais.` : `Triângulo: (${b} × ${H}) : 2.`],
    s: `Bandeira: ${W} × ${H} = ${A} m². Rosa: ${B} m². Amarelo: ${A} − ${B} = ${A - B} m².${d > 1 ? ` Custo: ${B} × ${k2} + ${A - B} × ${k} = ${N(B * k2 + (A - B) * k)} €.` : ''}${d === 3 ? ` Bandeirola: (180° − ${vx}°) : 2 = ${(180 - vx) / 2}°.` : ''}` };
});
I[6].c.push(d => {
  const s = [4, 3, 6][d - 1], a = s - 1, nm = { 4: ['quadrados', 'quadrado'], 3: ['triângulos', 'triângulo'], 6: ['hexágonos', 'hexágono'] }[s], k = R(8, 20), m = R(15, 40), M = a * R(12, 30) + 1 + R(1, a - 1), q = Math.floor((M - 1) / a); let g = '';
  const ln = p => p.forEach((v, i) => { const w = p[(i + 1) % p.length]; g += L(v[0], v[1], w[0], w[1], 'tb'); });
  if (s === 4) for (let i = 0; i < 4; i++) ln([[20 + i * 60, 20], [80 + i * 60, 20], [80 + i * 60, 80], [20 + i * 60, 80]]); if (s === 3) for (let i = 0; i < 4; i++) { const x = 20 + i * 36; ln(i % 2 ? [[x, 20], [x + 72, 20], [x + 36, 82]] : [[x, 82], [x + 72, 82], [x + 36, 20]]); } if (s === 6) for (let i = 0; i < 3; i++) { const x = 20 + i * 62; ln([[x, 38], [x + 31, 20], [x + 62, 38], [x + 62, 74], [x + 31, 92], [x, 74]]); }
  return { t: 'A cadeia de luzes', cofre: 1, x: `O palco tem uma cadeia de ${nm[0]} feitos com tubos de luz. Os ${nm[0]} seguidos <b>partilham um tubo</b>, como na figura.`, fig: svg(s === 4 ? 280 : s === 3 ? 220 : 226, s === 6 ? 112 : 100, `Cadeia de ${nm[0]} com lados partilhados`, g),
    w: { k: 'num', f: [num(`Tubos para ${k} ${nm[0]}`, a * k + 1, 'tubos', { err: v => v === s * k ? 'Contaste duas vezes os tubos partilhados.' : v === a * k ? 'Falta o primeiro tubo da cadeia.' : '' }), num(`Com ${a * m + 1} tubos fazes`, m, nm[0]), num(`Com ${M} tubos, o máximo que fazes`, q, nm[0]), num('Tubos que sobram', M - 1 - a * q)] },
    h: [`Quantos tubos se juntam para acrescentar mais um ${nm[1]}?`, `O primeiro ${nm[1]} gasta ${s} tubos. Cada um dos outros gasta só ${a}.`],
    s: `Tubos = ${a} × n + 1. Para ${k}: ${a * k + 1}. Com ${a * m + 1}: (${a * m + 1} − 1) : ${a} = ${m}. Com ${M}: ${q} e sobram ${M - 1 - a * q}.` };
});
I[7].c.push(d => {
  const [a, b] = d === 1 ? [1, 1] : d === 2 ? [R(2, 3), R(2, 4)] : [R(3, 6), R(3, 7)], n = P(d < 3 ? [3, 4, 5, 6] : [5, 6, 8, 10]), m = P(d < 3 ? [3, 4, 5, 6] : [5, 6, 8, 10]), p = conta(n, false), q = conta(m, true), t = p.map((x, i) => a * x + b * q[i]);
  return { t: 'A encomenda de cristais', cofre: 1, x: `A encomenda para os lightsticks novos é <b>${a} ${a === 1 ? 'prisma' : 'prismas'}</b> com bases em forma de <b>${POLS[n].replace(/s$/, '')}</b> e <b>${b} ${b === 1 ? 'pirâmide' : 'pirâmides'}</b> com base em forma de <b>${POLS[m].replace(/s$/, '')}</b>. Quantas faces, vértices e arestas há para polir ao todo?`,
    w: { k: 'num', f: [num('Total de faces', t[0]), num('Total de vértices', t[1]), num('Total de arestas', t[2])] },
    h: ['Faz uma tabela no rascunho: faces, vértices e arestas de um prisma e de uma pirâmide.', `Um prisma destes tem ${p[0]} faces e ${p[1]} vértices. Uma pirâmide destas tem ${q[0]} faces e ${q[1]} vértices.`],
    s: `Prisma: ${p[0]} faces, ${p[1]} vértices, ${p[2]} arestas. Pirâmide: ${q[0]}, ${q[1]} e ${q[2]}. ${d === 1 ? 'Somando' : `${a} × prisma + ${b} × pirâmide`}: ${t[0]} faces, ${t[1]} vértices e ${t[2]} arestas.` };
});
I[8].c.push(d => {
  const C = ['Lisboa', 'Porto', 'Madrid', 'Paris', 'Seul'], T0 = P([50, 100, 200]), v = until(() => { const a = rng(1, 4).map(() => R(2, T0 / 2.5)); return [...a, T0 - sum(a)]; }, a => a[4] > 1 && a[4] < T0 / 2 && new Set(a).size === 5 && a.every(x => Number.isInteger(x * 100 / T0))), m = T0 / 5, i = R(0, 4), mx = Math.max(...v), up = R(1, 3), x = (m + up) * 6 - T0;
  return { t: 'O relatório da digressão', cofre: 1, x: `Bilhetes vendidos em cada cidade, em milhares:<br><b class="seq">${C.map((c, j) => `${c}\u00a0${v[j]}`).join(' ; ')}</b>`,
    w: { k: 'num', f: [num('Total', T0, 'mil'), num('Média por cidade', m, 'mil'), num(`Percentagem vendida em ${C[i]}`, v[i] * 100 / T0, '%', { err: z => z === v[i] ? 'Isso é o número de milhares. Compara com o total.' : '' }), ...(d > 1 ? [num('Diferença entre a cidade que vendeu mais e a média', mx - m, 'mil')] : []), ...(d > 2 ? [num(`Há uma 6.ª cidade. Para a média subir para ${m + up} mil, tem de vender`, x, 'mil')] : [])] },
    h: ['Soma tudo e divide pelo número de cidades.', d > 2 ? `Com 6 cidades e média ${m + up}, o total tem de ser 6 × ${m + up} = ${6 * (m + up)}.` : `${F(v[i], T0)}: procura a fração equivalente com denominador 100.`],
    s: `Total: ${T0}. Média: ${T0} : 5 = ${m}. ${C[i]}: ${F(v[i], T0)} = ${v[i] * 100 / T0}%.${d > 1 ? ` Diferença: ${mx} − ${m} = ${mx - m}.` : ''}${d > 2 ? ` 6.ª cidade: ${6 * (m + up)} − ${T0} = ${x}.` : ''}` };
});

/* ───────── 5. Triângulos e áreas ───────── */
I[5].p.push(
  d => {
    const u = 28, a = R(8, 10), h = 5, g = p => p.map(([x, y]) => [x * u, (7 - y) * u]), c = d === 3 ? 2 * R(1, 1) + 1 : R(2, 4), e = d === 1 ? R(1, 3) : d === 2 ? (c % 2 ? 2 : R(2, 3)) : 2, c2 = R(2, 3), fr = g([[1, 1], [1 + a, 1], [1 + a, 1 + h], [1, 1 + h]]);
    const hole = d === 1 ? [[[3, 2], [3 + c, 2], [3 + c, 2 + e], [3, 2 + e]]] : d === 2 ? [[[3, 2], [3 + c, 2], [2 + R(0, c), 2 + e].map((v, i) => i ? v : v + 1)]] : [[[2, 2], [2 + c, 2], [3, 4]], [[2 + c + 1, 2], [2 + c + 1 + c2, 2], [2 + c + 2, 4]]], bu = d === 1 ? c * e : d === 2 ? c * e / 2 : c * e / 2 + c2 * e / 2, A = a * h;
    return { t: 'O recorte', x: `Cada quadrado do projeto tem 1 m². A figurinista recortou ${d === 1 ? 'um retângulo' : d === 2 ? 'um triângulo' : 'dois triângulos'} no meio deste pano. Quanto pano <b>sobra</b>?`, fig: svg(12 * u, 7 * u, 'Pano retangular com um recorte', grelha(12, 7, u) + pol(fr, 'sh') + hole.map(p => pol(g(p), 'sh bur')).join('')),
      w: { k: 'num', f: [num('Área recortada', bu, 'm²', { err: v => d > 1 && v === 2 * bu ? 'São triângulos: falta dividir por 2.' : '' }), num('Área que sobra', A - bu, 'm²', { err: v => v === A ? 'Essa é a área do pano inteiro.' : '' })] },
      h: ['Conta os lados do pano inteiro e calcula a área como se não houvesse recorte.', d === 1 ? 'Depois tira a área do retângulo recortado.' : 'Um triângulo tem metade da área do retângulo com a mesma base e a mesma altura.'],
      s: `Pano inteiro: ${a} × ${h} = ${A} m². Recorte: ${N(bu)} m². Sobram ${N(A - bu)} m².` };
  },
  d => {
    const b = R(6, 14), h = until(() => R(3, 10), v => v !== b && (d < 3 || (b + v) % 2 === 0)), p = 2 * (b + h), A = b * h, c = until(() => P(divs(A)), v => v > 2 && v < 25 && v !== b), q = p / 4;
    return { t: 'A fita à volta', x: `Usaste exatamente <b>${p} m</b> de fita de luzes para contornar um painel retangular com <b>${b} m</b> de comprimento.${d === 2 ? ` Depois trocaste-o por um painel em <b>paralelogramo equivalente</b> (com a mesma área) e <b>${c} m</b> de base.` : ''}${d === 3 ? ' Com a mesma fita também podias contornar um painel <b>quadrado</b>.' : ''}`,
      w: { k: 'num', f: [num('Largura do painel', h, 'm', { err: v => v === p - b ? 'O comprimento aparece duas vezes no contorno.' : v === p - 2 * b ? 'Isso são as duas larguras juntas.' : '' }), num('Área do painel', A, 'm²'), ...(d === 2 ? [num('Altura do paralelogramo', A / c, 'm')] : []), ...(d === 3 ? [num('Lado do quadrado', q, 'm'), num('O quadrado tem mais', q * q - A, 'm² de área')] : [])] },
      h: ['O contorno do retângulo tem dois comprimentos e duas larguras.', `${p} : 2 = ${p / 2} é um comprimento mais uma largura.`],
      s: `${p} : 2 − ${b} = ${h} m. Área: ${b} × ${h} = ${A} m².${d === 2 ? ` Altura: ${A} : ${c} = ${A / c} m.` : ''}${d === 3 ? ` Quadrado: ${p} : 4 = ${q} m de lado e ${q * q} m² de área, mais ${q * q - A} m².` : ''}` };
  }
);

/* ───────── 6. Sequências e expressões ───────── */
const LUZ = [['Rosa', '#ff5fa2'], ['Azul', '#3a3df0'], ['Amarela', '#ffe14a'], ['Roxa', '#b48cff']];
I[6].p.push(
  d => {
    const a = R(2 + d, 5 + 2 * d), b = d === 1 ? R(0, 4) : R(-a + 1, 12), t = n => a * n + b, k = R(9, 15), m = until(() => R(12, 40), v => v !== k), ini = d === 3 ? [2, 5] : [1, 2], x = d === 3 ? 3 : 3;
    const lin = [[ini[0], t(ini[0])], [x, '{0}'], ...(d === 3 ? [[5, t(5)]] : []), [k, '{1}'], ['{2}', t(m)]]; if (d < 3) lin.splice(1, 0, [2, t(2)]);
    return { t: 'A tabela com buracos', x: `O DJ Baralha apagou números desta tabela. Os termos seguem sempre a mesma regra: aumentam <b>sempre o mesmo</b> de uma ordem para a seguinte.`, w: { k: 'num', tpl: `<table class="tabn"><tr><th>Ordem</th><th>Termo</th></tr>${lin.map(l => `<tr><td>${l[0]}</td><td>${l[1]}</td></tr>`).join('')}</table>`, f: [num('termo de ordem ' + x, t(x), '', { s: 1 }), num('termo de ordem ' + k, t(k), '', { s: 1 }), num('ordem do termo ' + t(m), m, '', { s: 1 })] },
      h: [d === 3 ? `Da ordem 2 para a ordem 5 há 3 passos iguais. O termo aumenta ${t(5) - t(2)}.` : 'Quanto aumenta o termo da ordem 1 para a ordem 2?', `Aumenta ${a} em cada passo. Regra: ${a} × n${b ? (b > 0 ? ' + ' : ' − ') + Math.abs(b) : ''}.`],
      s: `Regra: ${a} × n${b ? (b > 0 ? ' + ' : ' − ') + Math.abs(b) : ''}. Ordem ${x}: ${t(x)}. Ordem ${k}: ${t(k)}. O termo ${t(m)} tem ordem ${m}.` };
  },
  d => {
    const c = S([0, 1, 2, 3]), pt = d === 1 ? c.slice(0, 3) : d === 2 ? S([c[0], c[0], c[1], c[2]]) : S([c[0], c[0], c[1], c[1], c[2]]), n = pt.length, k = R(20 + 15 * d, 45 + 25 * d), M = d === 1 ? n * R(8, 15) : until(() => R(30, 40 + 30 * d), v => v % n), cr = c[0], cnt = rng(0, M - 1).filter(i => pt[i % n] === cr).length, us = [...new Set(pt)].sort(), sh = Math.min(12, n * 2 + 2); let g = '';
    for (let i = 0; i < sh; i++) g += `<circle cx="${18 + i * 27}" cy="22" r="11" fill="${LUZ[pt[i % n]][1]}" stroke="#2b0b3a" stroke-width="2.500"/>`; const inteiros = Math.floor(M / n), por = pt.filter(x => x === cr).length;
    return { t: 'As luzes da passarela', x: `As luzes acendem sempre pela mesma ordem, em grupos de ${n}: <b>${lista(pt.map(i => LUZ[i][0].toLowerCase()))}</b>. Depois recomeça tudo.`, fig: svg(18 * 2 + (sh - 1) * 27, 44, 'Fila de luzes: ' + rng(0, sh - 1).map(i => LUZ[pt[i % n]][0]).join(', '), g),
      w: { k: 'num', f: [opt(`Cor da ${k}.ª luz`, us.map(i => LUZ[i][0]), us.indexOf(pt[(k - 1) % n])), num(`Luzes da cor ${LUZ[cr][0].toLowerCase()} nas primeiras ${M}`, cnt, 'luzes')] },
      h: [`O padrão repete-se de ${n} em ${n}. De que cor é a ${n}.ª luz? E a ${2 * n}.ª?`, `${k} : ${n} dá resto ${k % n}. ${k % n ? `Por isso a ${k}.ª é igual à ${k % n}.ª.` : `Por isso a ${k}.ª é igual à ${n}.ª.`}`],
      s: `${k} = ${n} × ${Math.floor(k / n)} + ${k % n}: a ${k}.ª luz é ${LUZ[pt[(k - 1) % n]][0].toLowerCase()}. Em ${M} há ${inteiros} grupos completos (${inteiros} × ${por} = ${inteiros * por})${cnt - inteiros * por ? ` e mais ${cnt - inteiros * por} nas luzes que sobram` : ''}: ${cnt}.` };
  },
  d => {
    const [f, rg, dn] = P([[[n => [n, n + 1], 'n sobre n + 1', n => n + 1], [n => [n, n + 3], 'n sobre n + 3', n => n + 3], [n => [1, 2 * n], '1 sobre 2 × n', n => 2 * n]], [[n => [n, 2 * n + 1], 'n sobre 2 × n + 1', n => 2 * n + 1], [n => [n + 1, 3 * n], 'n + 1 sobre 3 × n', n => 3 * n], [n => [2 * n, 5 * n - 1], '2 × n sobre 5 × n − 1', n => 5 * n - 1]], [[n => [2 * n - 1, 3 * n], '2 × n − 1 sobre 3 × n', n => 3 * n], [n => [3 * n + 1, 4 * n], '3 × n + 1 sobre 4 × n', n => 4 * n], [n => [n, n * n + 1], 'n sobre n × n + 1', n => n * n + 1]]][d - 1]), k = P([10, 12, 20]), m = R(6, 9);
    return { t: 'A escala das notas', x: `As notas desta escala são frações que seguem uma regra (não foram simplificadas):<br><b class="seq">${[1, 2, 3, 4].map(n => F(...f(n))).join(' ; ')} ; …</b>`, w: { k: 'num', f: [{ k: 'frac', l: '5.ª nota', n: f(5)[0], d: f(5)[1] }, { k: 'frac', l: `${k}.ª nota`, n: f(k)[0], d: f(k)[1] }, num(`Ordem da nota que se escreve com denominador ${dn(m)}`, m, '.ª')] },
      h: ['Olha para os numeradores e para os denominadores em separado: são duas sequências.', `Compara cada número com a ordem n. O numerador da 10.ª nota é ${f(10)[0]}.`],
      s: `Regra: ${rg}. 5.ª: ${F(...f(5))}. ${k}.ª: ${F(...f(k))}. O denominador ${dn(m)} aparece na ${m}.ª.` };
  }
);

/* ───────── 7. Poliedros ───────── */
const reg = (p, q, n) => { const o = [p, q], a = -2 * Math.PI / n; for (let i = 2; i < n; i++) { const [u, v] = [o[i - 2], o[i - 1]], dx = v[0] - u[0], dy = v[1] - u[1]; o.push([v[0] + dx * Math.cos(a) - dy * Math.sin(a), v[1] + dx * Math.sin(a) + dy * Math.cos(a)]); } return o; };
const caixa = (ps, lab) => { const xs = ps.flatMap(p => p[0].map(v => v[0])), ys = ps.flatMap(p => p[0].map(v => v[1])), x = Math.min(...xs) - 5, y = Math.min(...ys) - 5; return svg(Math.ceil(Math.max(...xs) - x + 5), Math.ceil(Math.max(...ys) - y + 5), lab, ps.map(([p, c]) => pol(p.map(v => [v[0] - x, v[1] - y]), c)).join('')); };
const plano = (n, pyr) => { const u = 46, ps = []; if (pyr) { const b = reg([0, 0], [u, 0], n), c = [sum(b.map(p => p[0])) / n, sum(b.map(p => p[1])) / n]; ps.push([b, 'sh b']); b.forEach((p, i) => { const q = b[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], k = Math.hypot(m[0] - c[0], m[1] - c[1]); ps.push([[p, q, [m[0] + (m[0] - c[0]) / k * 58, m[1] + (m[1] - c[1]) / k * 58]], 'sh']); }); } else { const w = n > 5 ? 40 : u, h = 74, j = Math.floor((n - 1) / 2); for (let i = 0; i < n; i++) ps.push([[[i * w, 0], [i * w + w, 0], [i * w + w, h], [i * w, h]], 'sh']); ps.push([reg([j * w, 0], [j * w + w, 0], n), 'sh b'], [reg([j * w + w, h], [j * w, h], n), 'sh b']); } return caixa(ps, 'Planificação de um poliedro'); };
const SOL = [['Cubo', 4, 0], ['Prisma triangular', 3, 0], ['Prisma pentagonal', 5, 0], ['Prisma hexagonal', 6, 0], ['Pirâmide triangular', 3, 1], ['Pirâmide quadrangular', 4, 1], ['Pirâmide pentagonal', 5, 1], ['Pirâmide hexagonal', 6, 1]].map(([n, k, p]) => ({ n, k, p, c: conta(k, p) }));
const RAR = [['Um octaedro', 8, 6, 12], ['Um dodecaedro', 12, 20, 30], ['Um icosaedro', 20, 12, 30], ['Um diamante de base pentagonal', 10, 7, 15], ['O poliedro da bola de futebol clássica', 32, 60, 90]];
I[7].p.push(
  d => {
    if (d === 1) { const a = R(4, 12); return { t: 'O cartão das caixas', x: `A caixa de um álbum é um <b>cubo</b> com <b>${a} cm</b> de aresta. Quanto cartão gasta a planificação? (Não contes com as abas de colar.)`, w: { k: 'num', f: [num('Área de uma face', a * a, 'cm²'), num('Cartão para a caixa toda', 6 * a * a, 'cm²')] }, h: ['A planificação do cubo tem 6 quadrados iguais.', `Um quadrado tem ${a} × ${a} = ${a * a} cm².`], s: `${a} × ${a} = ${a * a} cm². 6 × ${a * a} = ${N(6 * a * a)} cm².` }; }
    if (d === 2) { const [a, b, c] = [R(4, 7), R(8, 11), R(12, 16)], t = 2 * (a * b + a * c + b * c); return { t: 'O cartão das caixas', x: `A caixa de um lightstick é um <b>paralelepípedo retângulo</b> com <b>${a} cm</b>, <b>${b} cm</b> e <b>${c} cm</b>. Quanto cartão gasta a planificação? (Não contes com as abas de colar.)`, w: { k: 'num', f: [num('Área da face mais pequena', a * b, 'cm²'), num('Área da face maior', b * c, 'cm²'), num('Cartão para a caixa toda', t, 'cm²', { err: v => v === t / 2 ? 'Cada face tem outra igual em frente.' : v === a * b * c ? 'Multiplicaste as três medidas. Aqui queres somar as áreas das 6 faces.' : '' })] }, h: ['São 6 retângulos, iguais dois a dois.', `Há três retângulos diferentes: ${a} × ${b}, ${a} × ${c} e ${b} × ${c}.`], s: `2 × (${a * b} + ${a * c} + ${b * c}) = ${N(t)} cm².` }; }
    const k = R(1, 2), [a, b, c] = [3 * k, 4 * k, 5 * k], h = R(8, 15), B = a * b / 2, La = (a + b + c) * h; return { t: 'O cartão das caixas', x: `Uma caixa especial é um <b>prisma reto</b>. As bases são triângulos retângulos com lados de <b>${a} cm, ${b} cm e ${c} cm</b> (o ângulo reto fica entre os dois lados mais curtos). A altura do prisma é <b>${h} cm</b>.`, w: { k: 'num', f: [num('Área de cada base', B, 'cm²', { err: v => v === a * b ? 'A base é um triângulo: falta dividir por 2.' : '' }), num('Área das três faces laterais juntas', La, 'cm²'), num('Cartão para a caixa toda', 2 * B + La, 'cm²', { err: v => v === B + La ? 'O prisma tem duas bases.' : '' })] }, h: ['Num triângulo retângulo, os dois lados do ângulo reto servem de base e de altura.', `As faces laterais são retângulos com ${h} cm de altura e larguras ${a}, ${b} e ${c} cm.`], s: `Base: (${a} × ${b}) : 2 = ${B}. Laterais: ${a * h} + ${b * h} + ${c * h} = ${La}. Total: 2 × ${B} + ${La} = ${2 * B + La} cm².` };
  },
  d => { const py = Math.random() < .5, n = d === 1 ? R(3, 4) : d === 2 ? R(4, 5) : R(5, 6), [f, v, a] = conta(n, py); return { t: 'O molde mistério', x: 'Este molde de cartão vai ser dobrado e colado. Que sólido aparece? Descobre tudo antes de o montar.', fig: plano(n, py), w: { k: 'num', f: [opt('Vai ser', ['um prisma', 'uma pirâmide'], py ? 1 : 0), num('Faces', f), num('Arestas do sólido montado', a, '', { err: x => x > a ? 'Quando se cola o cartão, dois lados do molde juntam-se numa só aresta.' : '' }), ...(d > 1 ? [num('Vértices do sólido montado', v)] : [])] }, h: ['Conta as peças do molde: cada uma vai ser uma face. São triângulos ou retângulos?', py ? `Os ${n} triângulos sobem e juntam-se num só ponto, no topo.` : `Os ${n} retângulos dão a volta e as duas peças iguais tapam em cima e em baixo.`], s: `É ${py ? 'uma pirâmide' : 'um prisma'} ${NP[n]}: ${f} faces, ${a} arestas e ${v} vértices.` }; },
  d => {
    const pr = [[['têm <b>exatamente 6 vértices</b>', s => s.c[1] === 6], ['têm <b>mais de 6 faces</b>', s => s.c[0] > 6], ['têm <b>menos de 10 arestas</b>', s => s.c[2] < 10], ['têm <b>exatamente 7 faces</b>', s => s.c[0] === 7]], [['têm <b>o mesmo número de faces e de vértices</b>', s => s.c[0] === s.c[1]], ['têm um <b>número ímpar de vértices</b>', s => s.c[1] % 2], ['têm um <b>número de arestas múltiplo de 6</b>', s => s.c[2] % 6 === 0], ['têm <b>pelo menos uma face triangular</b>', s => s.p || s.k === 3]], [['têm <b>faces e vértices que somam 14 ou mais</b>', s => s.c[0] + s.c[1] >= 14], ['têm um <b>número primo de faces</b>', s => prime(s.c[0])], ['têm um <b>número de arestas múltiplo de 3 mas não de 4</b>', s => s.c[2] % 3 === 0 && s.c[2] % 4], ['têm <b>mais do que o dobro de arestas do que de faces</b>', s => s.c[2] > 2 * s.c[0]]]][d - 1];
    const { q, it } = until(() => ({ q: P(pr), it: S(SOL).slice(0, 5 + (d > 1)) }), v => { const k = v.it.filter(v.q[1]).length; return k >= 1 + (d < 3) && k < v.it.length - 1; });
    return { t: 'O casting dos cristais', x: `Só passam à próxima fase os sólidos que ${q[0]}. Escolhe <b>todos</b>.`, w: { k: 'pick', items: it.map(s => ({ h: s.n, ok: !!q[1](s) })) }, h: ['Faz uma tabela no rascunho com as faces, os vértices e as arestas de cada sólido.', 'Prisma com base de n lados: n + 2 faces, 2 × n vértices, 3 × n arestas. Pirâmide: n + 1 faces, n + 1 vértices, 2 × n arestas.'], s: it.map(s => `${s.n}: ${s.c[0]} faces, ${s.c[1]} vértices, ${s.c[2]} arestas`).join('<br>') + `<br>Passam: <b>${lista(it.filter(q[1]).map(s => s.n.toLowerCase()))}</b>.` };
  },
  d => {
    const [a, b] = S(SOL).slice(0, 2), r = P(RAR), [nm, f, v, e] = r, de = s => (s.p ? 'da ' : 'do ') + s.n.toLowerCase();
    return { t: 'A fórmula secreta', x: `Os cristais guardam um segredo. Compara <b>faces + vértices</b> com o número de <b>arestas</b> e descobre a relação que nunca falha.${d > 1 ? ' Depois usa-a num sólido que nunca viste.' : ''}`,
      w: { k: 'num', f: [num(`Faces + vértices ${de(a)}`, a.c[0] + a.c[1]), num(`Arestas ${de(a)}`, a.c[2]), ...(d < 3 ? [num(`Faces + vértices ${de(b)}`, b.c[0] + b.c[1]), num(`Arestas ${de(b)}`, b.c[2])] : []), num('Faces + vértices é sempre igual a arestas mais', 2), ...(d === 2 ? [num(`${nm} tem ${f} faces e ${v} vértices. Arestas`, e)] : d === 3 ? [num(`${nm} tem ${e} arestas e ${v} vértices. Faces`, f), num(`Um poliedro tem ${f + 3} faces e ${v + 4} vértices. Arestas`, e + 7)] : [])] },
      h: ['Conta com calma e escreve os números lado a lado no rascunho.', 'A diferença entre faces + vértices e arestas é sempre a mesma.'],
      s: `${a.n}: ${a.c[0]} + ${a.c[1]} = ${a.c[0] + a.c[1]} e ${a.c[2]} arestas. A diferença é sempre 2. ${d === 2 ? `${f} + ${v} − 2 = ${e} arestas.` : d === 3 ? `Faces: ${e} + 2 − ${v} = ${f}. Arestas: ${f + 3} + ${v + 4} − 2 = ${e + 7}.` : ''} Quem descobriu isto foi o matemático Euler.` };
  }
);

/* ───────── 8. Dados e probabilidades ───────── */
const CL = [['Rosa', '#ff5fa2', 'cor-de-rosa'], ['Azul', '#3a3df0', 'azuis'], ['Amarelo', '#ffe14a', 'amarelos'], ['Roxo', '#b48cff', 'roxos']];
I[8].p.push(
  d => {
    const T0 = P([[20, 50], [40, 80], [40, 80, 120]][d - 1]), k = d === 1 ? 3 : 4, u = d === 1 ? 100 / T0 : 5, c = until(() => { const a = rng(1, k - 1).map(() => u * R(1, 60 / u)); return [...a, 100 - sum(a)]; }, a => a[k - 1] >= u && new Set(a).size === k), n = c.map(p => p * T0 / 100), nm = S(CL).slice(0, k).map(x => x[2]), z = R(0, k - 1);
    return { t: 'O mar de lightsticks', x: `No concerto contaram-se <b>${T0} lightsticks</b>: ${lista(n.map((x, i) => `<b>${x}</b> ${nm[i]}`))}. Vais fazer um gráfico circular com estes dados.`,
      w: { k: 'num', f: [...n.slice(0, d === 3 ? 2 : k).map((x, i) => num(`Percentagem de lightsticks ${nm[i]}`, c[i], '%')), ...(d > 1 ? [num(`Ângulo do setor dos lightsticks ${nm[z]} no gráfico`, c[z] * 3.6, '°')] : []), ...(d === 3 ? [num(`Num concerto com ${N(T0 * 25)} lightsticks, esperas ver ${nm[z]}`, n[z] * 25)] : [])] },
      h: [`Compara cada número com o total: ${F(n[0], T0)} em percentagem.`, d > 1 ? 'O círculo inteiro são 100% e 360°. 10% são 36°.' : 'Procura a fração equivalente com denominador 100. No fim, tudo soma 100%.'],
      s: `${n.map((x, i) => `${nm[i]}: ${F(x, T0)} = ${N(c[i])}%`).join('; ')}.${d > 1 ? ` Setor dos ${nm[z]}: ${c[z]}% de 360° = ${N(c[z] * 3.6)}°.` : ''}${d === 3 ? ` ${c[z]}% de ${N(T0 * 25)} = ${N(n[z] * 25)}.` : ''}` };
  },
  d => {
    const mk = () => until(() => Array.from({ length: 5 }, () => d === 1 ? R(4, 10) : R(50, 100) / 10), a => { const s = [...a].sort((x, y) => x - y), t = r6(s[1] + s[2] + s[3]); return s[0] < s[1] && s[4] > s[3] && s[1] < s[3] && Math.abs(t * 10 % 3) < 1e-6 && (d > 1 || t % 3 === 0); }), f = a => { const s = [...a].sort((x, y) => x - y); return { lo: s[0], hi: s[4], t: r6(s[1] + s[2] + s[3]), m: r6((s[1] + s[2] + s[3]) / 3), s }; }, { a, b, A, B } = until(() => { const a = mk(), b = mk(); return { a, b, A: f(a), B: f(b) }; }, v => v.A.m !== v.B.m), M = r6(sum(a) / 5);
    return { t: 'As notas do júri', x: `No concurso de dança, cinco jurados dão notas. Para ser justo, <b>a nota mais alta e a mais baixa não contam</b>. A nota final é a média das outras três.<br>${d === 3 ? `Grupo Lua: <b class="seq">${a.map(N).join(' ; ')}</b><br>Grupo Sol: <b class="seq">${b.map(N).join(' ; ')}</b>` : `As tuas notas: <b class="seq">${a.map(N).join(' ; ')}</b>`}`,
      w: { k: 'num', f: d === 3 ? [num('Nota final do grupo Lua', A.m), num('Nota final do grupo Sol', B.m), num('Diferença entre os dois', r6(Math.abs(A.m - B.m))), opt('Ganha o grupo', ['Lua', 'Sol'], A.m > B.m ? 0 : 1)] : [num('Soma das três notas que contam', A.t), num('Nota final', A.m, '', { err: v => Math.abs(v - M) < .01 ? 'Essa é a média das cinco. Tira a mais alta e a mais baixa.' : '' })] },
      h: ['Escreve as notas por ordem e risca a primeira e a última.', `Contam ${A.s.slice(1, 4).map(N).join(' ; ')}. Soma e divide por 3.`],
      s: `(${A.s.slice(1, 4).map(N).join(' + ')}) : 3 = ${N(A.m)}.${d === 3 ? ` Sol: (${B.s.slice(1, 4).map(N).join(' + ')}) : 3 = ${N(B.m)}. Diferença: ${N(r6(Math.abs(A.m - B.m)))}.` : ''}` };
  },
  d => {
    const m = d === 1 ? 10 : 20, c = until(() => { const a = rng(1, 3).map(() => R(1, m / 2)); return [...a, m - sum(a)]; }, a => a[3] > 0 && new Set(a).size === 4), ks = S([0, 1, 2, 3]), sec = S(c.flatMap((n, i) => Array(n).fill(ks[i]))), z = ks[0], n0 = c[0], M = P([200, 300, 400]), low = ks[c.indexOf(Math.min(...c))], alvo = until(() => 100 / m * R(n0 + 1, m - 1), v => v % 10 === 0 || m === 20), st = 360 / m; let g = '';
    sec.forEach((k, i) => { const q = a => [110 + 100 * Math.cos((a - 90) * Math.PI / 180), 110 + 100 * Math.sin((a - 90) * Math.PI / 180)].map(x => x.toFixed(1)); g += `<path d="M110 110L${q(i * st)}A100 100 0 0 1 ${q((i + 1) * st)}Z" fill="${CL[k][1]}" stroke="#2b0b3a" stroke-width="2"/>`; }); g += '<circle cx="110" cy="110" r="14" fill="#fff" stroke="#2b0b3a" stroke-width="3"/><path d="M98 0h24l-12 22z" fill="#2b0b3a"/>';
    const nz = CL[z][0].toLowerCase();
    return { t: 'A roda da sorte', x: `A roda da sorte dos fãs tem <b>${m} setores iguais</b>. Qual é a probabilidade de parar no <b>${nz}</b>?`, fig: svg(220, 214, `Roda com ${m} setores: ${c.map((x, i) => `${x} de cor ${CL[ks[i]][0].toLowerCase()}`).join(', ')}`, g),
      w: { k: 'num', f: [num(`Probabilidade de sair ${nz}`, n0 * 100 / m, '%', { err: v => v === n0 ? `Contaste ${n0} setores. Que parte são de ${m}?` : '' }), opt('Cor menos provável', CL.map(x => x[0]), low), ...(d > 1 ? [num(`Em ${M} rotações, esperas ${nz} cerca de`, n0 * M / m, 'vezes')] : []), ...(d > 2 ? [num(`Setores ${CL[z][2]} que a roda devia ter para a probabilidade passar a ${alvo}%`, alvo * m / 100, 'setores')] : [])] },
      h: [`Conta os setores ${CL[z][2]} e compara com ${m}.`, `Cada setor vale 100% : ${m} = ${100 / m}%.`],
      s: `${F(n0, m)} = ${n0 * 100 / m}%. A cor menos provável é ${CL[low][0].toLowerCase()} (${Math.min(...c)} ${Math.min(...c) === 1 ? 'setor' : 'setores'}).${d > 1 ? ` ${n0 * 100 / m}% de ${M} = ${n0 * M / m}.` : ''}${d > 2 ? ` ${alvo}% : ${100 / m}% = ${alvo * m / 100} setores.` : ''}` };
  }
);
if (typeof module !== 'undefined') module.exports = X;
})();
