/* Quinta leva: problemas para mexer, respostas abertas, construções, associações e leitura crítica.
   Só acrescenta no fim das listas, para as estatísticas já guardadas continuarem certas. */
(() => {
const X = typeof module !== 'undefined' ? require('./desafios4.js') : window.X;
const { I, N, E, F, R, P, S, sum, gcd, rng, lista, until, nice, num, svg, prime, L, T } = X;
const r6 = x => Math.round(x * 1e6) / 1e6, opt = (l, o, a) => ({ k: 'opt', l, o, a });
const MV = { palma: 'palma', giro: 'giro', salto: 'salto', pose: 'pose', passo: 'passo' };

/* ───────── 1. Números naturais ───────── */
I[1].p.push(
  d => {
    const n = 2 * (d === 1 ? R(4, 15) : d === 2 ? R(16, 30) : R(31, 60)), sol = P(rng(2, n / 2).filter(a => prime(a) && prime(n - a)).map(a => [a, n - a]));
    return { t: 'Dois primos, uma soma', x: `As colunas do estúdio só ligam com <b>dois números primos</b> que somem <b>${n}</b>. Encontra um par que funcione.`,
      w: { k: 'livre', n, l: ['Primeiro primo', 'Segundo primo'], ok: v => { const m = v.find(x => !prime(x)); return m !== undefined ? `O ${N(m)} não é primo${m === 1 ? ': só tem um divisor' : Number.isInteger(m) && m > 1 ? `: também se divide por ${rng(2, m).find(k => m % k === 0)}` : ''}.` : sum(v) === n ? '' : `${v[0]} + ${v[1]} = ${sum(v)}, e a soma tem de ser ${n}.`; }, sol },
      h: ['Um número primo tem exatamente dois divisores: o 1 e ele próprio.', `Experimenta primos pequenos e vê o que falta para ${n}: por exemplo, com o 3 faltam ${n - 3}. Será primo?`], s: `Por exemplo, ${sol[0]} + ${sol[1]} = ${n}, e tanto ${sol[0]} como ${sol[1]} são primos.` };
  },
  d => {
    const [a, b] = d === 1 ? P([[2, 5], [3, 5], [2, 7], [2, 3], [4, 5]]) : d === 2 ? P([[2, 3], [3, 4], [4, 6], [2, 9], [4, 10]]) : P([[3, 4], [4, 6], [3, 5]]), n = d === 1 ? 10 : d === 2 ? 12 : 16, m = a * b / gcd(a, b), [pa, pb, pd] = S(['palma', 'salto', 'giro', 'pose']), sol = rng(1, n).map(t => t % m === 0 ? pd : t % a === 0 ? pa : t % b === 0 ? pb : 'passo'), t2 = d === 3 ? m * R(3, 6) + P([0, 0, a]) : 0, o = [pa, pb, pd, 'passo'];
    const mv = t2 ? t2 % m === 0 ? pd : t2 % a === 0 ? pa : pb : 0;
    return { t: 'A coreografia dos múltiplos', x: `Monta a coreografia tempo a tempo:<ul class="cl"><li>nos múltiplos de <b>${a}</b>, ${pa}</li><li>nos múltiplos de <b>${b}</b>, ${pb}</li><li>nos múltiplos <b>dos dois</b>, ${pd}</li><li>em todos os outros tempos, passo</li></ul>`,
      w: { k: 'coreo', a, b, n, mv: o, sol, perg: t2 ? { l: `Se a dança continuar, o que se faz no tempo ${t2}?`, o, a: o.indexOf(mv) } : null }, h: [`Começa pelos múltiplos de ${a}: ${rng(1, 3).map(k => k * a).join(', ')}…`, `O primeiro número que é múltiplo de ${a} e de ${b} é o ${m}.`],
      s: `Múltiplos de ${a}: ${lista(rng(1, n).filter(t => t % a === 0))}. Múltiplos de ${b}: ${lista(rng(1, n).filter(t => t % b === 0))}. Múltiplos dos dois: ${lista(rng(1, n).filter(t => t % m === 0)) || 'nenhum até ao fim'}.${t2 ? ` O ${t2} é múltiplo de ${mv === pd ? `${a} e de ${b}` : mv === pa ? a + ' e não de ' + b : b + ' e não de ' + a}.` : ''}` };
  }
);

/* ───────── 2. Retas e ângulos ───────── */
const fg = s => svg(120, 80, 'figura', `<g transform="rotate(${P([-35, -20, -8, 0, 12, 25, 40])} 60 40) translate(0 10)">${s}</g>`);
const RT = { // pequenas figuras para associar
  reta: () => fg(L(4, 48, 116, 12, 'ln') + '<circle cx="36" cy="38" r="5" class="rp"/><circle cx="84" cy="22" r="5" class="rp"/>'),
  semirreta: () => fg(L(24, 42, 116, 12, 'ln') + '<circle cx="24" cy="42" r="5" class="rp"/><circle cx="74" cy="26" r="5" class="rp"/>'),
  segmento: () => fg(L(24, 42, 96, 18, 'ln') + '<circle cx="24" cy="42" r="5" class="rp"/><circle cx="96" cy="18" r="5" class="rp"/>'),
  paralelas: () => fg(L(6, 36, 100, 4, 'ln') + L(20, 56, 114, 24, 'ln r')),
  perpendiculares: () => fg(L(6, 46, 114, 46, 'ln') + L(60, 2, 60, 58, 'ln r') + '<path d="M60 36h10v10" class="hd s"/>'),
  obliquas: () => fg(L(6, 46, 114, 20, 'ln') + L(30, 4, 84, 58, 'ln r'))
};
const RN = { reta: 'Reta', semirreta: 'Semirreta', segmento: 'Segmento de reta', paralelas: 'Retas paralelas', perpendiculares: 'Retas perpendiculares', obliquas: 'Retas concorrentes oblíquas' };
const RD = { reta: 'Não tem princípio nem fim', semirreta: 'Tem um ponto de origem e continua só para um lado', segmento: 'Está entre dois pontos e pode medir-se', paralelas: 'Nunca se cruzam, por mais que se prolonguem', perpendiculares: 'Cruzam-se e formam quatro ângulos retos', obliquas: 'Cruzam-se e não formam ângulos retos' };
I[2].p.push(
  d => {
    const f = d === 1 ? 10 * R(2, 9) : R(21, 88), m = d === 1 ? 10 * R(2, 8) : R(18, 80), sup = d === 3 && R(0, 1), c = (sup ? 180 : 90) - m, t = f + m;
    return { t: 'O segundo holofote', x: `O holofote azul está preso e faz <b>${f}°</b> com a linha do palco. Roda o vermelho, para lá do azul, até o ângulo <b>entre os dois holofotes</b> ${d < 3 ? `medir <b>${m}°</b>` : `ser o <b>${sup ? 'suplementar' : 'complementar'} de ${c}°</b>`}.`,
      w: { k: 'angle', fixo: f, a: t, tol: 1, prot: 1 }, h: [d < 3 ? 'O zero do transferidor está na linha do palco, mas este ângulo começa no holofote azul.' : `Dois ângulos ${sup ? 'suplementares somam 180°' : 'complementares somam 90°'}: ${sup ? 180 : 90} − ${c} = ?`, `O vermelho fica ${m}° depois do azul: ${f} + ${m}.`], s: `${d === 3 ? `O ${sup ? 'suplementar' : 'complementar'} de ${c}° mede ${m}°. ` : ''}${f}° + ${m}° = ${t}°, que é onde fica o holofote vermelho no transferidor.` };
  },
  d => {
    const ks = d === 1 ? S(['reta', 'semirreta', 'segmento']) : d === 2 ? S(['paralelas', 'perpendiculares', 'obliquas']) : S([...S(['reta', 'semirreta', 'segmento']).slice(0, 2), ...S(['paralelas', 'perpendiculares', 'obliquas']).slice(0, 2)]), ds = d === 3 ? RD : RN;
    return { t: 'Fitas com nome', x: `O cenógrafo esticou fitas no chão do palco. Liga cada desenho ${d === 3 ? 'à sua descrição' : 'ao seu nome'}.`, w: { k: 'pares', fig: 1, e: ks.map(k => RT[k]()), d: ks.map(k => ds[k]), ord: S(rng(0, ks.length - 1)), par: rng(0, ks.length - 1) },
      h: [d === 2 ? 'Primeiro pergunta: cruzam-se ou não?' : 'Repara nos pontos: a linha para neles ou passa para lá?', d === 2 ? 'Se se cruzam, procura o quadradinho que marca o ângulo reto.' : 'O segmento para dos dois lados, a semirreta só de um, a reta em nenhum.'], s: ks.map(k => `${RN[k]}: ${RD[k][0].toLowerCase() + RD[k].slice(1)}`).join('. ') + '.' };
  }
);

/* ───────── 3. Frações ───────── */
I[3].p.push(
  d => {
    const D = d === 1 ? R(3, 9) : R(4, 12), n = d < 3 ? until(() => R(d === 1 ? 1 : 2, D - 1), v => gcd(v, D) === 1) : until(() => R(D + 1, 2 * D - 1), v => gcd(v, D) === 1);
    return { t: 'Fatias justas', x: `A Nabi pediu <b>${F(n, D)}</b> ${d === 3 ? 'de bolo: <b>mais do que um bolo inteiro</b>! Tens dois bolos iguais.' : 'do bolo de morango.'} Escolhe em quantas partes iguais cortas ${d === 3 ? 'cada bolo' : 'o bolo'} e serve as fatias.`,
      w: { k: 'fatias', n, d: D, bolos: d === 3 ? 2 : 1 }, h: ['O denominador diz em quantas partes iguais se corta cada bolo.', `O numerador diz quantas dessas partes se servem: ${n}.`], s: `Cortas ${d === 3 ? 'cada bolo' : 'o bolo'} em ${D} partes iguais e serves ${n}.${n > D ? ` É um bolo inteiro e mais ${nice(n - D, D)}.` : ''}` };
  },
  d => {
    const [b, e] = d === 1 ? P([[2, 4], [3, 6], [2, 6], [5, 10], [4, 8], [3, 9], [4, 12], [6, 12], [2, 8], [2, 10]]) : P([[2, 3], [3, 4], [2, 5], [4, 6], [3, 12]]), m = b * e / gcd(b, e), men = d > 1 && R(0, 1), [a, c] = until(() => [R(1, b - 1), R(1, e - 1)], ([a, c]) => { const v = a * m / b + (men ? -1 : 1) * c * m / e; return gcd(a, b) === 1 && gcd(c, e) === 1 && v > 0 && v <= (d === 3 ? 2 : 1) * m; }), v = a * m / b + (men ? -1 : 1) * c * m / e, g = gcd(v, m);
    return { t: 'Um corte que sirva às duas', x: men ? `Havia <b>${F(a, b)}</b> de um bolo na mesa. O Boba comeu <b>${F(c, e)}</b> do bolo inteiro. Serve no prato o que <b>sobrou</b>.` : `A Luma quer <b>${F(a, b)}</b> de um bolo e a Kori quer <b>${F(c, e)}</b> de um bolo igual. Serve no mesmo corte as fatias <b>das duas juntas</b>.`,
      w: { k: 'fatias', n: v, d: m, bolos: v > m ? 2 : d === 3 ? 2 : 1 }, h: [`Precisas de um número de partes que dê para fazer ${b === 2 ? 'metades' : `partes de ${b}`} e também partes de ${e}.`, `Com ${m} partes: ${nice(a, b)} são ${a * m / b} fatias e ${nice(c, e)} são ${c * m / e}.`],
      s: `${F(a, b)} ${men ? '−' : '+'} ${F(c, e)} = ${F(a * m / b, m)} ${men ? '−' : '+'} ${F(c * m / e, m)} = ${F(v, m)}${g > 1 ? ` = ${nice(v, m)}` : ''}.` };
  },
  d => {
    const b = d === 1 ? P([3, 4, 5]) : d === 2 ? P([4, 6, 8]) : P([6, 8, 10]), mx = d === 1 ? 1 : 2, op = [];
    for (let q = 2; q <= b; q++) if (b % q === 0) for (let n = 1; n < mx * q; n++) if (gcd(n, q) === 1) op.push([n, q]);
    const k = d === 1 ? 2 : d === 2 ? 3 : 4, its = S(op).slice(0, k); return { t: 'Bandeiras na passadeira', x: `A passadeira vermelha mede <b>${mx === 1 ? '1 unidade' : '2 unidades'}</b> e tem marcas. Põe cada bandeira no seu lugar: ${its.map(q => `<b>${F(...q)}</b>`).join(' ')}`,
      w: { k: 'marcos', min: 0, max: mx, div: b, lab: rng(0, mx), its: its.map(([n, q]) => ({ h: F(n, q), v: n / q })) }, h: [`Conta os espaços entre 0 e 1: são ${b}. Cada espaço vale ${nice(1, b)}.`, its.some(q => q[1] !== b) ? `Passa as frações para denominador ${b}: ${its.map(([n, q]) => `${F(n, q)} = ${F(n * b / q, b)}`).join(', ')}.` : 'O numerador diz quantos espaços andas desde o 0.'],
      s: its.map(([n, q]) => `${F(n, q)} fica ${n * b / q} ${n * b / q === 1 ? 'espaço' : 'espaços'} depois do 0`).join('; ') + '.' };
  },
  d => {
    if (d === 1) { const q = R(3, 9), n = until(() => R(1, q - 1), v => gcd(v, q) === 1); return { t: 'Frações à escolha', x: `O código da cozinha aceita qualquer fração <b>equivalente a ${F(n, q)}</b>. Escreve duas, diferentes uma da outra e com denominador maior do que ${q}.`, w: { k: 'livre', frac: 1, a: n, b: q, l: ['Primeira', 'Segunda'], ok: v => { for (const [a, b] of v) { if (a * q !== b * n) return `${a}/${b} não é equivalente a ${n}/${q}.`; if (b <= q) return `O denominador tem de ser maior do que ${q}.`; } return v[0][1] === v[1][1] ? 'Escreveste a mesma fração duas vezes.' : ''; }, sol: [[2 * n, 2 * q], [3 * n, 3 * q]] }, h: ['Multiplica o numerador e o denominador pelo mesmo número.', `Por exemplo, multiplica os dois por 2: ${F(2 * n, 2 * q)}.`], s: `${F(n, q)} = ${F(2 * n, 2 * q)} = ${F(3 * n, 3 * q)}, e há muitas mais.` }; }
    const [[a, b], [c, e]] = until(() => { const q = () => { const b = R(2, d === 2 ? 6 : 8); return [R(1, b - 1), b]; }; return [q(), q()]; }, ([[a, b], [c, e]]) => { const z = c / e - a / b; return gcd(a, b) === 1 && gcd(c, e) === 1 && (d === 2 ? z > .24 : z > .04 && z < .2); }), m = b * e * (d === 3 ? 3 : 2), lo = a * m / b, hi = c * m / e, s1 = [Math.floor((lo + hi) / 2), m], s2 = [Math.floor((lo + hi) / 2) + 1, m];
    return { t: 'Frações à escolha', x: `Há sempre lugar para mais uma! Escreve <b>duas frações diferentes</b> entre <b>${nice(a, b)}</b> e <b>${nice(c, e)}</b>.`, w: { k: 'livre', frac: 1, a: a / b, b: c / e, l: ['Primeira', 'Segunda'], ok: v => { for (const [n, q] of v) { if (n * b <= a * q) return `${n}/${q} não é maior do que ${a}/${b}.`; if (n * e >= c * q) return `${n}/${q} não é menor do que ${c === e ? 1 : c + '/' + e}.`; } return v[0][0] * v[1][1] === v[1][0] * v[0][1] ? 'As tuas duas frações valem o mesmo.' : ''; }, sol: [s1, s2] },
      h: ['Escreve as duas frações com o mesmo denominador. Se não houver lugar no meio, usa um denominador maior.', `Com denominador ${m}: ${F(lo, m)} e ${F(hi, m)}. O que cabe no meio?`], s: `${nice(a, b)} = ${F(lo, m)} e ${nice(c, e)} = ${F(hi, m)}. Por exemplo, ${F(...s1)} e ${F(...s2)}.` };
  },
  d => {
    const [n, q, m, k] = P([[3, 4, 1, 8], [5, 6, 1, 3], [7, 8, 1, 4], [4, 5, 3, 10], [2, 3, 1, 6], [3, 4, 1, 2]]), g = P([['uma fita de', 'm', 'a fita'], ['um jarro com', 'L de sumo', 'o jarro'], ['uma fita de', 'm de purpurina', 'a fita']]), mais = d > 1 && R(0, 1), A = F(n, q), B = F(m, k), un = g[1].split(' ')[0];
    const certa = mais ? `Havia ${g[0]} ${A} ${g[1]}. Juntaram-lhe ${B} ${un}. Quanto há agora?` : `Havia ${g[0]} ${A} ${g[1]}. Gastou-se ${B} ${un}. Quanto sobrou?`;
    const er = S([mais ? `Havia ${g[0]} ${A} ${g[1]}. Gastou-se ${B} ${un}. Quanto sobrou?` : `Havia ${g[0]} ${A} ${g[1]}. Juntaram-lhe ${B} ${un}. Quanto há agora?`, `Havia ${g[0]} ${A} ${g[1]}. Gastou-se ${B} <b>do que lá estava</b>. Quanto se gastou?`, `Há ${k} jarros iguais, cada um com ${A} L. Quanto há ao todo?`]).slice(0, d === 1 ? 2 : 3);
    return { t: 'Que história serve?', x: `A Kori inventou uma história que se resolve com <b>${A} ${mais ? '+' : '−'} ${B}</b>. Qual é a dela? Escolhe só uma.`, w: { k: 'pick', wide: 1, items: S([{ h: certa, ok: 1 }, ...er.map(h => ({ h, ok: 0 }))]) }, h: [mais ? 'Uma adição junta duas quantidades.' : 'Uma subtração tira uma quantidade a outra, ou compara as duas.', 'Cuidado: gastar uma parte "do que lá estava" não é o mesmo que gastar uma parte de um metro ou de um litro.'],
      s: `${certa} Faz-se ${A} ${mais ? '+' : '−'} ${B} = ${F((n * k + (mais ? 1 : -1) * m * q) / gcd(q, k), q * k / gcd(q, k))}.` };
  }
);

/* ───────── 4. Decimais, percentagens e dinheiro ───────── */
const DEC = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10], [1, 20], [7, 20], [1, 25], [8, 25], [3, 50], [1, 100], [7, 100]];
I[4].p.push(
  d => {
    const k = d === 1 ? 3 : 4, a = S(DEC.slice(0, d === 1 ? 8 : d === 2 ? 13 : 18)).slice(0, k + (d === 3)), pc = ([n, q]) => N(r6(n / q * 100)) + '%', dc = ([n, q]) => N(r6(n / q)), us = d === 1 ? ['f', 'p'] : P([['f', 'd'], ['d', 'p'], ['f', 'p']]), m = { f: q => F(...q), p: pc, d: dc };
    return { t: 'O mesmo número, outra roupa', x: `Cada valor aparece vestido de duas maneiras. Liga ${us[0] === 'f' ? 'cada fração' : 'cada decimal'} ${us[1] === 'p' ? 'à percentagem' : 'ao decimal'} com o mesmo valor.${d === 3 ? ' Há um cartão que sobra.' : ''}`,
      w: { k: 'pares', e: a.slice(0, k).map(m[us[0]]), d: a.map(m[us[1]]), ord: S(rng(0, a.length - 1)), par: rng(0, k - 1) }, h: ['Percentagem quer dizer "em cada 100". Passa tudo para centésimas.', `Por exemplo, ${m[us[0]](a[0])} são ${N(r6(a[0][0] / a[0][1] * 100))} centésimas.`], s: a.slice(0, k).map(q => `${F(...q)} = ${dc(q)} = ${pc(q)}`).join('; ') + '.' };
  },
  d => {
    const q = d === 1 ? 10 * R(1, 9) : d === 2 ? 5 * R(1, 19) : P([12, 24, 36, 48, 64, 72, 8, 16]), frx = d === 2 && R(0, 1), g = gcd(q, 100), n = d === 3 ? P([50, 25]) : 100, [p, qq] = n === 100 ? [q, q] : n === 50 ? [q, q / 2] : [q, q / 4];
    return { t: 'O painel de luzes', x: `O painel do palco tem <b>${n} lâmpadas</b>. Acende <b>${d === 3 ? p + '%' : frx ? F(q / g, 100 / g) : N(q / 100) === String(q / 100) ? q + '%' : P([q + '%', N(q / 100)])}</b> do painel.`, w: { k: 'grelha', n, c: n === 25 ? 5 : 10, q: qq }, h: [n === 100 ? 'Cada lâmpada é 1 centésima do painel, ou seja, 1%.' : `São só ${n} lâmpadas: cada uma vale ${100 / n}%.`, n === 100 ? `Uma fila inteira são 10 lâmpadas. Precisas de ${q}.` : `Divide ${p} por ${100 / n}.`], s: `${n === 100 ? `${q} centésimas do painel são ${q} lâmpadas` : `${p} : ${100 / n} = ${qq} lâmpadas`}. Ficam ${n - qq} apagadas.` };
  },
  d => {
    const k = P([20, 40, 60, 80]), p1 = P(d === 1 ? [[50, 'metade do preço']] : [[25, '25% do preço'], [50, 'metade do preço'], [75, 'três quartos do preço']]), cas = k, cam = k * p1[0] / 100, gor = d === 1 ? cam - R(2, 6) : r6(cam / 2), cin = d === 1 ? 0 : r6(gor + (d === 3 ? 2.5 : 3)), it = [['Casaco', cas], ['Camisola', cam], ['Gorro', gor], ...(cin ? [['Cinto', cin]] : [])];
    const dist = until(() => d === 3 ? [r6(cas - R(1, 5) * 2.5), r6(gor + R(1, 4) * 1.5)] : [cas / 2 + P([-5, 5, 8, 12])], v => v.every(x => x > 0 && !it.some(y => y[1] === x)) && new Set(v).size === v.length);
    const pr = [...it.map(x => x[1]), ...dist];
    if (new Set(pr).size < pr.length) return I[4].p[I[4].p.length - 4](d);
    return { t: 'Etiquetas caídas', x: `Caíram as etiquetas da montra! Põe cada preço no seu produto:<ul class="cl"><li>o casaco custa <b>${E(cas)}</b></li><li>a camisola custa <b>${p1[1]}</b> do casaco</li><li>o gorro custa <b>${d === 1 ? `menos ${E(cam - gor)} do que a camisola` : 'metade da camisola'}</b></li>${cin ? `<li>o cinto custa <b>mais ${E(r6(cin - gor))}</b> do que o gorro</li>` : ''}</ul>${dist.length > 1 ? 'Há duas etiquetas' : 'Há uma etiqueta'} de outra loja.`,
      w: { k: 'pares', a: cas, e: it.map(x => x[0]), d: pr.map(E), ord: S(rng(0, pr.length - 1)), par: rng(0, it.length - 1) }, h: ['Segue a lista de cima para baixo: cada preço ajuda a descobrir o seguinte.', `Camisola: ${p1[0]}% de ${cas} € são ${E(cam)}.`], s: it.map(x => `${x[0]}: ${E(x[1])}`).join('; ') + '.' };
  },
  d => {
    const c = d === 1 ? 1 : d === 2 ? 2 : P([1, 2]), u = c === 1 ? .1 : .01, n = c === 1 ? 'décimas' : 'centésimas', x = until(() => R(1001, 9989), v => v % 10 > 0 && (c === 1 ? v % 100 > 9 : true)) / (c === 1 ? 100 : 1000), lo = Math.floor(r6(x / u)) * u, hi = lo + u, ar = r6(x - lo) >= u / 2 - 1e-9 ? hi : lo;
    return { t: 'Por defeito e por excesso', x: `O cronómetro marcou <b>${N(x)} segundos</b>. O cartaz só mostra <b>${n}</b>. Entre que dois valores seguidos fica? E para qual se arredonda?`, w: { k: 'num', f: [num('Por defeito (o de baixo)', r6(lo), 's'), num('Por excesso (o de cima)', r6(hi), 's'), num('Arredondado às ' + n, r6(ar), 's', { err: v => Math.abs(v - (ar === lo ? hi : lo)) < 1e-9 ? 'Vê de qual dos dois está mais perto.' : '' })] },
      h: [`Para o valor por defeito, corta tudo o que vem depois das ${n}.`, `O valor por excesso tem mais ${c === 1 ? 'uma décima' : 'uma centésima'}. Para arredondar, olha para o algarismo a seguir: 5 ou mais, sobe.`], s: `${N(r6(lo))} &lt; ${N(x)} &lt; ${N(r6(hi))}. Está mais perto de ${N(r6(ar))}.` };
  },
  d => {
    const k = d === 1 ? 2 : 3, pr = Array.from({ length: k }, () => R(2, d === 1 ? 15 : 24) + P([.95, .9, .85, .1, .15, .99])), ar = pr.map(v => Math.round(v)), t = r6(sum(pr)), e = sum(ar), nota = until(() => 5 * R(2, 16), v => v > t && v - t < 12);
    return { t: 'Calcular de olho, depois ao certo', x: `Na caixa: ${lista(pr.map(v => `<b>${E(r6(v))}</b>`))}. Antes de fazeres a conta, arredonda cada preço aos euros e faz uma estimativa. Depois calcula o valor certo.${d > 1 ? ` Pagas com ${nota} €.` : ''}`,
      w: { k: 'num', f: [num('Estimativa', e, '€'), num('Total certo', t, '€', { err: v => Math.abs(v - e) > k ? `Repara na tua estimativa: o total tem de andar perto de ${e} €.` : '' }), ...(d > 1 ? [num('Troco', r6(nota - t), '€')] : [])] }, h: [`${E(r6(pr[0]))} fica perto de ${ar[0]} €.`, 'Alinha as vírgulas antes de somar.'], s: `Estimativa: ${ar.join(' + ')} = ${e} €. Certo: ${E(t)}.${d > 1 ? ` Troco: ${E(r6(nota - t))}.` : ''}` };
  },
  d => {
    const u = d === 1 ? 1 : d === 2 ? .1 : .01, a = d === 1 ? R(2, 30) : d === 2 ? R(12, 98) / 10 : R(102, 998) / 100, b = r6(a + u), k = d === 1 ? 2 : 3;
    return { t: 'Cabe sempre mais um', x: `O DJ Baralha jura que não há nenhum número entre <b>${N(a)}</b> e <b>${N(b)}</b>. Mostra-lhe <b>${k === 2 ? 'dois' : 'três'}</b>, todos diferentes.`, w: { k: 'livre', a, b, l: ['Um', 'Outro', 'Mais um'].slice(0, k), ok: v => { const m = v.find(x => x <= a || x >= b); return m !== undefined ? `O ${N(m)} não está entre ${N(a)} e ${N(b)}.` : new Set(v).size < k ? 'Tens números repetidos. Lembra-te: um zero no fim não muda o valor.' : ''; }, sol: [3, 5, 8].slice(0, k).map(z => r6(a + z * u / 10)) },
      h: [`Escreve ${N(a)} com mais uma casa decimal.`, `${d === 1 ? N(a) + ',0' : N(a) + '0'} e a seguir ${N(r6(a + u / 10))}…`], s: `Por exemplo, ${[3, 5, 8].slice(0, k).map(z => N(r6(a + z * u / 10))).join('; ')}. Há uma infinidade deles.` };
  }
);

/* ───────── 5. Triângulos e áreas ───────── */
I[5].p.push(
  d => {
    const A = d === 1 ? 10 * R(3, 8) : R(28, 80), B = until(() => d === 1 ? 10 * R(3, 9) : R(28, 88), v => A + v > 75 && A + v < 145), C = 180 - A - B;
    return { t: 'A bandeirola pela base', x: d < 3 ? `Dois holofotes desenham uma bandeirola no chão. Roda-os para que o ângulo em A meça <b>${A}°</b> e o ângulo em B meça <b>${B}°</b>.` : `Roda os holofotes para desenhares um triângulo com <b>${A}°</b> em A e <b>${C}°</b> em <b>C</b>, lá no cimo. O ângulo em B tens tu de descobrir.`, w: { k: 'duplo', A, B, a: A, b: B, esc: d === 3 }, h: [d === 3 ? 'Os três ângulos de um triângulo somam 180°.' : 'Põe primeiro o holofote A e depois o B. Os botões + e − afinam grau a grau.', d === 3 ? `180 − ${A} − ${C} = ?` : 'Com um lado e os dois ângulos das pontas, só há um triângulo possível.'],
      s: `Um lado e os dois ângulos nas pontas chegam para fixar o triângulo: é o critério ALA. ${d === 3 ? `Ângulo em B: 180 − ${A} − ${C} = ${B}°.` : `O ângulo em C mede 180 − ${A} − ${B} = ${C}°.`}` };
  },
  d => {
    const a = R(4, 9), b = R(4, 9), c = until(() => R(4, 9), v => v < a + b && Math.abs(a - b) < v), g = R(4, 9) * 10, g2 = R(3, 8) * 10, C = ['LLL', 'LAL', 'ALA', 'Não chega para ter a certeza'];
    const ca = S([[`Os três lados: ${a} cm, ${b} cm e ${c} cm`, 0], [`Dois lados, ${a} cm e ${b} cm, e o ângulo de ${g}° entre eles`, 1], [`Um lado de ${c} cm e os ângulos de ${g}° e ${g2}° nas suas pontas`, 2], [`Só os três ângulos: ${g}°, ${g2}° e ${180 - g - g2}°`, 3], ...(d === 3 ? [[`Só dois lados: ${a} cm e ${b} cm`, 3]] : [])]).slice(0, d === 1 ? 3 : d === 2 ? 4 : 5);
    return { t: 'Chega para ter a certeza?', x: 'Duas bandeirolas têm estas medidas <b>iguais</b>. Podemos garantir que são congruentes, isto é, que assentam uma na outra? Liga cada caso ao critério certo.', w: { k: 'pares', rep: 1, a, b, p: c, e: ca.map(x => x[0]), d: C, par: ca.map(x => x[1]) }, h: ['L quer dizer lado e A quer dizer ângulo. A ordem conta: LAL é lado, ângulo entre eles, lado.', 'Triângulos com os mesmos ângulos podem ter tamanhos diferentes. E com dois lados só, pode-se abrir ou fechar o ângulo.'],
      s: ca.map(x => `${x[0]}: ${x[1] < 3 ? C[x[1]] : 'não chega'}`).join('. ') + '.' };
  }
);

/* ───────── 6. Regularidades ───────── */
const PD = [['palma', 'giro'], ['palma', 'palma', 'salto'], ['giro', 'salto', 'palma'], ['salto', 'palma', 'palma', 'pose'], ['giro', 'giro', 'palma', 'salto'], ['palma', 'salto', 'giro', 'pose', 'palma'], ['palma', 'giro', 'giro', 'salto', 'pose']];
I[6].p.push(
  d => {
    const p = d === 1 ? P(PD.slice(0, 3)) : d === 2 ? P(PD.slice(1, 5)) : P(PD.slice(3)), k = p.length, n = d === 1 ? Math.max(8, k * 3) : k * 3, sol = rng(0, n - 1).map(i => p[i % k]), o = [...new Set(p)], t = d === 1 ? R(n + 1, 20) : d === 2 ? R(25, 60) : R(70, 200), r = t % k;
    return { t: 'A coreografia que se repete', x: `Os primeiros <b>${k} tempos</b> são o padrão da dança. Continua-o até ao fim. Depois descobre o que se faz no <b>tempo ${t}</b>, sem o desenhares.`, w: { k: 'coreo', a: p.join(), t, mv: o, sol, pre: rng(0, k - 1), perg: { l: `Tempo ${t}`, o, a: o.indexOf(p[(t - 1) % k]) } },
      h: [`O padrão tem ${k} tempos e volta sempre ao princípio.`, `Divide ${t} por ${k} e olha para o resto. Se o resto for 0, é o último passo do padrão.`], s: `${t} : ${k} dá ${Math.floor(t / k)} e resto ${r}. ${r ? `O passo é o ${r}.º do padrão` : 'Resto 0 é o último passo do padrão'}: ${MV[p[(t - 1) % k]]}.` };
  },
  d => {
    const a = R(2, d === 1 ? 4 : 7), b = d === 1 ? 0 : R(1, 6), c = d === 3 ? R(6, 12) : R(4, 8), f = n => a * n + b, tab = `<table class="tabn"><tr><th>Ensaios</th>${[1, 2, 3].map(x => `<td>${x}</td>`).join('')}<td>${c}</td></tr><tr><th>Photocards</th>${[1, 2, 3].map(x => `<td>${f(x)}</td>`).join('')}<td>?</td></tr></table>`;
    const al = [[`O número de photocards é sempre ${b ? `${a} vezes o de ensaios, mais ${b}` : `${a} vezes o de ensaios`}`, 1], [`Por cada ensaio a mais, há mais ${a} photocards`, 1], [`Com ${c} ensaios, há ${f(c)} photocards`, 1], [`O número de photocards é sempre o de ensaios mais ${f(1) - 1}`, 0], [`Com o dobro dos ensaios, há ${b ? 'sempre o dobro das' : 'sempre mais duas'} photocards`, 0], [`Com ${c} ensaios, há ${f(c) + a} photocards`, 0]];
    return { t: 'O que se pode garantir?', x: `A tabela mostra as photocards que a Suri recebe. Escolhe <b>todas</b> as frases que a tabela permite garantir, se a regra continuar.${tab}`, w: { k: 'pick', wide: 1, items: S(d === 1 ? S(al.slice(0, 3)).slice(0, 2).concat(S(al.slice(3)).slice(0, 2)) : al).map(([h, ok]) => ({ h, ok })) }, h: ['Testa cada frase em todas as colunas da tabela, não só na primeira.', `De uma coluna para a seguinte, o número sobe ${a}.`], s: `A regra é ${a} × ensaios${b ? ` + ${b}` : ''}. Com ${c} ensaios: ${a} × ${c}${b ? ` + ${b}` : ''} = ${f(c)}. Uma frase só está certa se servir para todas as colunas.` };
  }
);

/* ───────── 7. Sólidos ───────── */
I[7].p.push(
  d => {
    const m = 3, mk = () => Array.from({ length: 9 }, () => R(0, 99) < (d === 1 ? 35 : 50) ? 0 : R(1, d === 1 ? 2 : 3)), q = until(() => { const v = mk(), fr = [0, 1, 2].map(x => Math.max(v[x], v[3 + x], v[6 + x])), la = [0, 1, 2].map(k => Math.max(...v.slice((2 - k) * 3, (2 - k) * 3 + 3))); return { v, fr, la, t: sum(v) }; }, q => Math.min(...q.fr) > 0 && Math.min(...q.la) > 0 && Math.max(...q.fr) > 1 && q.t < (d === 1 ? 10 : 16)), cer = d > 1;
    return { t: 'A torre vista de dois lados', x: `O técnico deixou duas vistas da torre de colunas do palco: de frente, <b>${q.fr.join(', ')}</b>, e do lado direito, <b>${q.la.join(', ')}</b> (da frente para trás). Constrói-a com cubos${cer ? `, usando <b>exatamente ${q.t} cubos</b>` : '. Há várias torres que servem'}.`, w: { k: 'vistas', fr: q.fr, la: q.la, sol: q.v, a: q.fr.join(), b: q.la.join(), t: cer ? q.t : 0 }, h: ['De cada lado só se vê a pilha mais alta de cada coluna.', 'Começa pela pilha mais alta: tem de ficar no cruzamento de uma coluna alta da frente com uma coluna alta do lado.'], s: `Uma solução possível usa ${q.t} cubos: ${[0, 1, 2].map(r => `${['fila de trás', 'fila do meio', 'fila da frente'][r]}, ${q.v.slice(r * 3, r * 3 + 3).join('-')}`).join('; ')}.` };
  }
);

/* ───────── 8. Dados ───────── */
const gbar = (c, v, t, p) => { const mx = Math.ceil(Math.max(...v) / p) + 1, H = 130, w = 300 / c.length; let s = ''; for (let i = 0; i <= mx; i++) { const y = 20 + H - i * H / mx; s += L(44, y, 350, y, 'gl') + T(38, y + 5, i * p, 'sm', 'end'); } v.forEach((x, i) => s += `<rect x="${52 + i * w}" y="${20 + H - x / p * H / mx}" width="${w - 16}" height="${x / p * H / mx}" class="sh ${['', 'b', 'c'][i % 3]}"/>` + T(44 + i * w + w / 2, 172, c[i], 'sm')); return svg(360, 184, t + ': ' + c.map((z, i) => `${z} ${v[i]}`).join(', '), s); };
I[8].p.push(
  d => {
    const c = S(['Luma', 'Haru', 'Nabi', 'Kori', 'Nuri', 'Tami']).slice(0, d === 1 ? 3 : 4), passo = d === 1 ? 1 : d === 2 ? 2 : 5, v = c.map(() => d === 1 ? R(1, 6) : d === 2 ? R(1, 8) : 5 * R(1, 6)), dados = d < 3 ? `<p class="seq" style="margin-top:8px">${S(c.flatMap((z, i) => Array(v[i]).fill(z))).join(', ')}</p>` : `<table class="tabn"><tr>${c.map(z => `<th>${z}</th>`).join('')}</tr><tr>${v.map(z => `<td>${z}</td>`).join('')}</tr></table>`;
    return { t: 'Monta o gráfico', x: `Os fãs disseram quem é a sua preferida. Organiza as respostas e levanta as colunas do gráfico.${d > 1 ? ` Atenção à escala: cada linha vale ${passo}.` : ''}${dados}`, w: { k: 'colunas', cats: c, v, passo, meio: d === 2 }, h: [d < 3 ? 'Vai riscando cada resposta à medida que a contas, para não contares duas vezes.' : 'Vê entre que linhas do gráfico fica cada valor.', d < 3 ? `Ao todo são ${sum(v)} respostas: confirma que a soma das colunas dá isso.` : `A coluna da ${c[0]} tem de chegar a ${v[0]}: são ${v[0] / 5} linhas.`], s: c.map((z, i) => `${z}: ${v[i]}`).join('; ') + `. Total: ${sum(v)}.` };
  },
  d => {
    const c = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex'].slice(0, d === 1 ? 4 : 5), p = d === 1 ? 2 : 10, v = until(() => c.map(() => p * R(1, 7)), a => new Set(a).size === a.length), M = Math.max(...v), m = Math.min(...v), iM = v.indexOf(M), im = v.indexOf(m), D = { Seg: 'segunda', Ter: 'terça', Qua: 'quarta', Qui: 'quinta', Sex: 'sexta' }, t = sum(v);
    const ve = [`O dia com mais visitas foi ${D[c[iM]]}`, `Entre o dia melhor e o pior há ${M - m} visitas de diferença`, `Nestes dias houve ${t} visitas ao todo`], fa = [`Na ${D[c[iM]]} houve mais visitas porque estava a chover`, `Na semana seguinte, ${D[c[im]]} vai voltar a ser o dia pior`, 'As visitas subiram todos os dias', `Quase todos os visitantes eram raparigas`].filter(z => z !== 'As visitas subiram todos os dias' || !v.every((x, i) => !i || x > v[i - 1]));
    return { t: 'Conclusões a mais', x: `O gráfico mostra as visitas ao canal do grupo. Escolhe <b>só</b> as frases que o gráfico permite mesmo concluir.`, fig: gbar(c, v, 'Visitas por dia', p), w: { k: 'pick', wide: 1, items: S([...S(ve).slice(0, d === 1 ? 2 : 3).map(h => ({ h, ok: 1 })), ...S(fa).slice(0, d === 1 ? 2 : 3).map(h => ({ h, ok: 0 }))]) }, h: ['Um gráfico mostra quantos, não mostra porquê nem o que vai acontecer.', 'Para cada frase, pergunta: em que parte do gráfico é que isso se vê?'], s: `Veem-se no gráfico: ${ve.join('; ')}. As razões, as previsões e quem eram as pessoas não estão lá.` };
  }
);
X.conta = [...Object.values(I)].reduce((s, o) => s + o.p.length + o.c.length + o.l.length, 0);
if (typeof module !== 'undefined') module.exports = X;
})();
