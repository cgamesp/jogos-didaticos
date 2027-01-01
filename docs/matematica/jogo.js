/* O jogo: mapa, partidas, corações, photocards, camarim, canção e página para os pais. */
{
const X = window.X, A = window.Arte, $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LOC = [
  { n: 'Estúdio dos Ritmos', t: 'Múltiplos, divisores, números primos e potências', h: 'As batidas da bateria estão presas numa parede de números.', c: '#7fd8ff' },
  { n: 'Palco das Luzes', t: 'Retas e ângulos: estimar, medir, construir e classificar', h: 'Sem os holofotes no ângulo certo, o baixo não volta.', c: '#ffe14a' },
  { n: 'Café das Fatias', t: 'Frações: equivalentes, comparar, somar, subtrair e multiplicar', h: 'O DJ Baralha escondeu as palmas dentro de um bolo às fatias.', c: '#ff9ccb' },
  { n: 'Loja de Merch', t: 'Números decimais, aproximações e percentagens', h: 'Os acordes estão à venda, mas os preços foram todos baralhados.', c: '#ffb06b' },
  { n: 'Oficina do Cenário', t: 'Triângulos, paralelogramos e áreas', h: 'O arpejo só toca quando o cenário estiver montado.', c: '#b9c4ff' },
  { n: 'Sala de Dança', t: 'Sequências, regularidades e expressões com letras', h: 'A melodia está escondida nos padrões da coreografia.', c: '#d7b8ff' },
  { n: 'Fábrica de Lightsticks', t: 'Prismas, pirâmides e planificações', h: 'Os sinos ficaram dentro dos cristais dos lightsticks.', c: '#9be8f5' },
  { n: 'Rádio dos Êxitos', t: 'Gráficos, média, moda e probabilidades', h: 'O coro perdeu-se no meio dos gráficos da rádio.', c: '#ffd23f' },
  { n: 'Arena', t: 'Problemas de todos os locais', h: 'É aqui que a canção se ouve ao vivo. São três concertos, cada um maior do que o anterior.', c: '#ff8fc0' }
];
const NIV = ['Trainee', 'Estreia', 'Rookie', 'Idol', 'Estrela', 'Lenda'], NN = NIV.length, NTXT = ['Aprende os passos. 5 desafios e um cofre.', 'Já com alguns mais difíceis. 5 desafios e um cofre.', 'Tudo a subir de dificuldade. 5 desafios e um cofre.', 'Problemas a sério. 5 desafios e um cofre.', 'O mais difícil da matéria. 5 desafios e um cofre.', 'Só para as melhores: 6 desafios sem pistas.'];
const DIF = [[1, 1, 1, 1, 1], [1, 1, 2, 2, 2], [2, 2, 2, 2, 2], [2, 2, 3, 3, 3], [3, 3, 3, 3, 3]], COF = [[0, 1], [1, 1], [0, 2], [1, 2], [-1, 3]], MOLD = ['', 'branca', 'prateada', 'dourada', 'azul', 'holográfica'], GRAU = ['', 'fácil', 'médio', 'difícil'];
const SHOW = [{ n: 'Showcase', t: '4 cadeados. O primeiro concerto, com as faixas que já recuperaste.', q: 'Abre com 4 faixas.' }, { n: 'Concerto esgotado', t: '8 cadeados, um de cada local. A canção toca inteira pela primeira vez.', q: 'Abre com as 8 faixas.' }, { n: 'Grande Concerto', t: '8 cofres, um de cada local. É aqui que está o tesouro!', q: 'Abre quando tiveres o nível Rookie nos 8 locais.' }];
const POR_HORA = 60, PREM = [{ n: 'Livro de Um Diário do Banana', c: 200 }, { n: 'Ida ao Jumpers', c: 500 }, { n: 'Viagem à Coreia do Sul', c: 10000 }];
const KOR = [['대박', 'daebak', 'incrível'], ['완벽해', 'wanbyeokhae', 'perfeito'], ['최고', 'choego', 'a melhor'], ['천재', 'cheonjae', 'génio'], ['잘했어', 'jalhaesseo', 'muito bem'], ['멋져', 'meotjyeo', 'que estilo'], ['화이팅', 'hwaiting', 'força']];
const RANK = [[0, 'Trainee'], [3, 'Trainee em destaque'], [8, 'Rookie'], [16, 'Idol'], [26, 'Estrela'], [38, 'Estrela mundial'], [48, 'Lenda do K-pop']];
const POS = [[13, 27], [34, 17], [56, 26], [79, 17], [88, 49], [66, 58], [42, 51], [16, 68], [48, 85]], POSM = [[27, 7], [73, 14.5], [27, 23.5], [73, 31.5], [27, 41], [73, 49], [27, 58], [73, 66.5], [42, 84]];
const CAB = { liso: 'Liso', totos: 'Totós', bob: 'Curto pelo queixo', rabo: 'Rabo de cavalo', coques: 'Coques', curto: 'Curtinho' }, CORC = { '#2b0b3a': 0, '#7a3b14': 0, '#ffb52e': 0, '#ff5fa2': 10, '#3a3df0': 10, '#7a4be0': 12, '#e4002b': 12, '#7fd8ff': 15 },
  ROUP = { uniforme: ['Uniforme', 0], morango: ['Morango', 15], punk: ['Punk', 20], sol: ['Raio de sol', 20], lilas: ['Lilás', 25], galaxia: ['Galáxia', 35], festa: ['Festa', 40], noite: ['Noite', 50], dourado: ['Dourado', 60], diamante: ['Diamante', 90] }, ACES = { nada: ['Nenhum', 0], laco: ['Laço', 10], estrela: ['Estrela', 12], micro: ['Microfone', 15], oculos: ['Óculos', 20], fones: ['Auscultadores', 25], gato: ['Orelhas de gato', 30], borboleta: ['Borboleta', 35], coroa: ['Coroa', 50], aureola: ['Auréola', 70] }, LUZ = { '#7fd8ff': 0, '#ffe14a': 8, '#ff8fc0': 8, '#c9a6ff': 12, '#ff8a3c': 12 };
const novo = () => ({ v: 1, revisoes: {}, sessoes: {}, casa: null, roupaBoba: false, nome: '', grupo: '', av: { hair: 'liso', hc: '#2b0b3a', fit: 'uniforme', acc: 'nada', skin: 0, ls: '#7fd8ff' }, h: 0, own: [], lv: {}, st: {}, fin: 0, dia: '', dias: 0, tot: 0, prize: '', som: 1, run: null, at: 1, nv: NN, sh: [0, 0, 0], prem: PREM.map(x => ({ ...x })), vales: [], seg: 0, pin: '', ja: {}, bu: 0, bc: 0, pres: null });
// Progresso guardado quando havia 4 níveis: passa para os 6 sem perder nada.
const cifra = (t, sal) => { let a = 0xdeadbeef, b = 0x41c6ce57; for (const c of sal + t.trim().normalize('NFC')) { const k = c.codePointAt(0); a = Math.imul(a ^ k, 2654435761); b = Math.imul(b ^ k, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
const fecho = t => { const sal = Math.random().toString(36).slice(2, 10); return `#${sal}#${cifra(t, sal)}`; }, PASS = '', abreCom = t => { const [, sal, m] = (S.pin || PASS).split('#'); return !!m && cifra(t, sal) === m; }; // PASS = marca da password dos pais; S.pin, se a mudarem neste aparelho
const deBloco = b => { const d = new Date(b * 216e5); return +new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), d.getUTCHours()); }; // versão anterior: bónus em períodos fixos (0h, 6h, 12h, 18h); devolve o início do período
const migra = g => { if (g.pin && g.pin[0] !== '#') g.pin = ''; if (g.bj && !g.bu) g.bu = deBloco(g.bj); delete g.bj; delete g.bt; if (!g.nv) { for (const k in g.lv) { const [a, b, c, d] = g.lv[k]; g.lv[k] = [a, b, b, c, c, d].map(x => x || 0); } if (g.run?.k === 'nivel') g.run.l = [0, 1, 3, 5, 6][g.run.l] || 1; if (g.run?.k === 'fim') g.run.sh = 1; g.sh = g.fin ? [1, 1, 1] : [0, 0, 0]; g.nv = NN; } if (g.prem) g.prem = g.prem.map(p => p.c ? p : { n: p.n, c: PREM.find((x, k) => x.n === p.n && p.h === [2, 5, 100][k])?.c || Math.max(1, Math.round(p.h * POR_HORA)) }); return { ...novo(), ...g }; };
const KEY = 'cancao-perdida-v1'; let S = novo(), falha = 0;
const grava = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { falha = 1; } };
const lv = (i, n) => (S.lv[i] || [])[n] || 0, feitos = i => (S.lv[i] || []).filter(Boolean).length, faixas = () => LOC.slice(0, 8).map((_, i) => i + 1).filter(i => lv(i, 0)), rank = () => { const t = LOC.reduce((s, _, i) => s + (i < 8 ? feitos(i + 1) : 0), 0); return RANK.filter(r => t >= r[0]).pop()[1]; };
const horas = c => X.N(Math.max(.1, Math.round(c / POR_HORA * 10) / 10)), nivelDif = i => feitos(i) <= 1 ? 1 : feitos(i) <= 3 ? 2 : 3, aberto = k => k === 0 ? faixas().length >= 4 : k === 1 ? faixas().length === 8 : LOC.slice(0, 8).every((_, i) => lv(i + 1, 2));
const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }, som = k => S.som && (!A.canta.a || Palco.a) && A.canta.som(k), mov = !matchMedia('(prefers-reduced-motion:reduce)').matches;
const ESTR = f => `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l5.200 11 12 1.500-9 8.300 2.400 12L20 30l-10.600 5.800 2.400-12-9-8.300 12-1.500z" fill="${f ? '#ffe14a' : '#fff'}" stroke="#2b0b3a" stroke-width="3" stroke-linejoin="round"/></svg>`;
const confete = n => { if (!mov) return; const c = document.createElement('div'); c.className = 'conf'; c.innerHTML = Array.from({ length: n }, () => `<i style="left:${X.R(0, 100)}%;background:${X.P(['#ff5fa2', '#ffe14a', '#3a3df0', '#7fd8ff', '#c9a6ff'])};animation-duration:${X.R(16, 32) / 10}s;animation-delay:${X.R(0, 7) / 10}s"></i>`).join(''); document.body.append(c); setTimeout(() => c.remove(), 4500); };
const photocard = (i, n) => { const o = A.IDOLS[i - 1]; return n ? `<div class="photocard n${n}" style="--c:${o.bg}">${A.gente(o.o)}<div class="leg"><b>${o.n}</b><span class="ko">${o.k}</span> <span>${o.papel}</span></div></div>` : `<div class="photocard vazio" aria-label="Photocard por descobrir">?</div>`; };

/* ───────── Mapa ───────── */
const PLANO = (() => { const a = [1, 2, 3, 4], b = [5, 6, 7, 8], t = [...a, ...b], l = (x, n) => x.map(i => [i, n]); return [...l(a, 0), [9, 0], ...l(a, 1), ...l(a, 2), ...l(b, 0), [9, 1], ...l(b, 1), ...l(b, 2), [9, 2], ...l(t, 3), ...l(t, 4), ...l(t, 5)]; })();
const proxima = () => PLANO.find(([i, n]) => i === 9 ? !S.sh[n] && aberto(n) : !lv(i, n)) || [9, 2];
const cidade = (W, H) => {
  let s = `<rect width="${W}" height="${H}" fill="#ff6fae"/>`; const r = (() => { let a = 7; return () => (a = a * 16807 % 2147483647) / 2147483647; })();
  for (let y = -40; y < H + 60; y += 118) for (let x = -60; x < W + 60; x += 168) s += `<rect x="${x + r() * 22}" y="${y + r() * 18}" width="${112 + r() * 34}" height="${74 + r() * 22}" rx="22" fill="${r() < .5 ? '#ff82ba' : '#ff94c4'}"/>`;
  const m = W < 640, rio = m ? `M-40 ${H * .37}Q${W * .5} ${H * .33} ${W * .52} ${H * .46}T${W + 40} ${H * .55}` : `M-40 ${H * .47}Q${W * .22} ${H * .32} ${W * .45} ${H * .37}T${W * .78} ${H * .37}T${W + 40} ${H * .22}`;
  s += `<path d="${rio}" fill="none" stroke="#ffd0e6" stroke-width="66"/><path d="${rio}" fill="none" stroke="#7fd8ff" stroke-width="50"/><path d="${rio}" fill="none" stroke="#c4eeff" stroke-width="5" stroke-dasharray="26 40"/>`;
  for (let k = 0; k < (m ? 18 : 34); k++) { const x = r() * W, y = r() * H, c = ['#ffe14a', '#fff', '#3a3df0', '#ffd0e6'][k % 4]; s += k % 3 ? `<circle cx="${x}" cy="${y}" r="${3 + r() * 4}" fill="${c}"/>` : `<path transform="translate(${x} ${y}) scale(${.6 + r() * .5})" d="M0 9L-9 0A6 6 0 0 1 0-7 6 6 0 0 1 9 0z" fill="${c}"/>`; }
  return s;
};
let ultimoW = 0;
const mapa = () => {
  const M = $('mapa'), W = M.clientWidth || 360, H = M.clientHeight || 800, P0 = W < 640 ? POSM : POS, p = P0.map(([x, y]) => [x / 100 * W, y / 100 * H]), nx = proxima()[0], nf = faixas().length; ultimoW = W;
  const d = p.reduce((s, [x, y], i) => { if (!i) return `M${x} ${y}`; const [a, b] = p[i - 1], mx = (a + x) / 2; return s + (W < 640 ? `C${a} ${(b + y) / 2} ${x} ${(b + y) / 2} ${x} ${y}` : `C${mx} ${b} ${mx} ${y} ${x} ${y}`); }, '');
  M.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${cidade(W, H)}<path d="${d}" fill="none" stroke="#2b0b3a" stroke-width="22" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#3a3df0" stroke-width="4" stroke-dasharray="2 13" stroke-linecap="round"/></svg>` +
    LOC.map((l, k) => { const i = k + 1, f = i === 9; return `<button type="button" class="loc ${i === nx ? 'prox' : ''} ${f ? 'fim' : ''} ${f && nf < 4 ? 'fechado' : ''}" data-i="${i}" style="left:${P0[k][0]}%;top:${P0[k][1]}%">${A.local(i)}<b>${l.n}</b><span class="es" aria-label="${f ? `${S.sh.filter(Boolean).length} de 3 concertos dados` : `${feitos(i)} de ${NN} níveis concluídos`}">${(f ? S.sh : NIV.map((_, n) => lv(i, n))).map(x => `<i class="${x ? 's' : ''}"></i>`).join('')}</span></button>`; }).join('') + `<div id="eu">${A.gente(S.av)}</div>`;
  const eu = $('eu'), at = P0[(S.at || 1) - 1], dx = W < 640 ? (at[0] < 50 ? 20 : -20) : 8.5; eu.style.left = at[0] + (at[0] > 74 ? -9 : dx) + '%'; eu.style.top = at[1] + (W < 640 ? 0 : 1) + '%';
  M.querySelectorAll('.loc').forEach(b => b.onclick = () => local(+b.dataset.i));
};
const botao = (t, f, c = 'bt1') => { const b = document.createElement('button'); b.type = 'button'; b.className = c; b.textContent = t; b.onclick = () => f(); return b; };

/* Treino do Boba. O histórico é limitado e não guarda respostas nem enunciados. */
const intervalos = [1, 3, 7, 14];
const diaLocal = () => {
  const d = new Date();
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
};
const regista = (id, titulo, dif, erros, pistas) => {
  const a = S.revisoes[id] ||= { fase: 0, ult: [] };
  const limpa = !erros && !pistas, dia = diaLocal();
  a.nome = titulo; a.dif = dif;
  a.ult = [...a.ult.slice(-9), +limpa];
  if (!limpa || !a.dia || dia >= a.dia) {
    a.fase = limpa && a.dia ? Math.min(3, a.fase + 1) : 0;
    a.dia = dia + intervalos[a.fase];
  }
  const i = id[0], log = S.sessoes[i] ||= [];
  log.push({ id, limpa, erros, pistas, dia });
  if (log.length > 40) log.shift();
};
const taxa = l => Math.round(100 * l.filter(x => x.limpa).length / l.length);
const relatorio = () => {
  const dia = diaLocal();
  return `<details style="margin-top:20px"><summary style="cursor:pointer;font-weight:900">Treino do Boba · evolução e revisões</summary>
  <p>Acertos à primeira sem pistas nos últimos 10 exercícios de cada matéria. A evolução compara dois grupos de 10, em pontos percentuais. Contagem iniciada com esta atualização.</p>
  ${LOC.slice(0,8).map(({t}, k) => {
    const l = S.sessoes[k+1] || [], u = l.slice(-10);
    if (!u.length) return `<p><b>${t}</b> · Sem registos recentes.</p>`;
    const delta = l.length >= 20 ? taxa(u) - taxa(l.slice(-20,-10)) : null;
    const ids = [...new Set(l.map(x => x.id))];
    const erros = ids.map(id => [id, l.filter(x => x.id === id && x.erros).length])
      .filter(x => x[1] >= 2).sort((a,b) => b[1]-a[1]).slice(0,3);
    const prox = Math.min(...Object.keys(S.revisoes).filter(id => +id[0] === k+1).map(id => S.revisoes[id].dia));
    return `<div class="dica"><b>${t}</b><p>${taxa(u)}% de acertos autónomos (${u.length}/10 observações) · ${delta === null ? 'A recolher dados para comparar' : (delta>0?'+':'')+delta+' p.p.'}</p>
    <p>Com pistas: ${u.filter(x=>x.pistas).length} · Com erros: ${u.filter(x=>x.erros).length} · Revisão: ${prox<=dia?'hoje':new Date(prox*86400000).toLocaleDateString('pt-PT',{timeZone:'UTC'})}</p>
    ${erros.length ? `<p>Dificuldades repetidas nos últimos ${l.length} exercícios: ${erros.map(([id,n])=>esc(S.revisoes[id].nome)+' ('+n+'×)').join(', ')}.</p>` : ''}</div>`;
  }).join('')}</details>`;
};
const devidas = () => Object.values(S.revisoes).filter(a => a.dia <= diaLocal()).length;
const planoBoba = () => {
  const dia = diaLocal(), lista = [];
  for (let i=1;i<=8;i++) for (const g of ['p','c','l']) X.I[i][g].forEach((_,k)=>{
    const id = i+g+k, [n,b,nome] = visto(id), a = S.revisoes[id];
    if (!a && !n && (g !== 'p' || (!feitos(i) && i!==proxima()[0] && i!==1 && !Object.keys(S.st).some(x=>+x[0]===i)))) return;
    const p = a ? X.sum(a.ult)/a.ult.length : n ? b/n : .65;
    const atraso = a ? dia-a.dia : null;
    const prioridade = (atraso !== null && atraso>=0 ? 8+Math.min(15,atraso) : a ? -2 : 0)
      + (1-p)*5 + Math.random()*.4;
    const base = a?.dif || nivelDif(i);
    const dif = g==='l' ? 3 : Math.min(3,Math.max(1,base+(p<.6?-1:p>.85 && (a?.ult.length||n)>=2?1:0)));
    lista.push({q:[i,g,k,dif], prioridade, nome:a?.nome||nome||LOC[i-1].t, p, atraso});
  });
  return lista.sort((a,b)=>b.prioridade-a.prioridade).slice(0,5);
};
const treino = () => {
  if (S.run) return aviso('Termina ou larga primeiro a partida que tens a meio.');
  const plano = planoBoba(), a = plano[0];
  const d = janela(`<div class="cab"><div style="width:92px">${A.boba()}</div><h2>Treino do Boba</h2></div>
    <p>${a.atraso!==null && a.atraso>=0?'Está na hora de rever':a.p<.6?'Vamos praticar juntos':'Vamos começar por'} <b>${esc(a.nome)}</b>. Preparei cinco desafios para ti! ${S.roupaBoba?'':'Resolve os cinco para ganhares o conjunto Aurora.'}</p>
    <ol>${plano.map(x=>`<li>${esc(x.nome)} · ${GRAU[x.q[3]]}</li>`).join('')}</ol>
    <p>Se precisares de ajuda, pede uma pista. Voltamos a treinar amanhã. Quando acertares à primeira nas revisões, espaçamos os treinos para 3, 7 e 14 dias.</p><div class="acoes"></div>`);
  d.querySelector('.acoes').append(botao('Começar treino',()=>comeca({k:'boba',i:plano[0].q[0],q:plano.map(x=>x.q)})));
};


/* Casa da Estrela. Só os índices das peças viajam no convite. */
const decor = [
  ['Paredes',['Rosa',0],['Menta',0],['Lilás',0],['Noite',4]],
  ['Descanso',['Livre',0],['Cama',0],['Sofá',3],['Cama real',25]],
  ['Parede',['Livre',0],['Póster',1],['Néon',6],['Troféus',20]],
  ['Trabalho',['Livre',0],['Secretária',2],['Computador',8],['Consola',15],['Estúdio',45]],
  ['Companhia',['Livre',0],['Gato',5],['Lulu',12],['Coelho',30]],
  ['Música',['Livre',0],['Guitarra',10],['Teclado',18]],
  ['Vista',['Cidade',0],['Piscina',35],['Mansão',60]]
];
const conquistas = () => Object.values(S.st).filter(v=>v[1]>0).length;
const pecas = decor.flatMap(l=>l.slice(1).filter(x=>x[1])).sort((a,b)=>a[1]-b[1]);
const quarto = ([cor,cama,arte,mesa,pet,mus,vista]) => {
  const [parede,chao,tinta] = [['#ffd3e8','#ffa9ae','#fa6ca8'],['#cdfbee','#94d7da','#22bfae'],['#e3dbff','#c6a9f6','#9974ee'],['#525497','#7676bd','#ea6fc0']][cor];
  const r = (x,y,w,h,c,b=5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${b}" fill="${c}"/>`;
  const o = (x,y,a,b,c)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`;
  const repete = (n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const ouro='#ffdc59', noite='#432859', gelo='#fff9ff';
  return `<svg role="img" aria-label="Casa da Estrela" viewBox="0 0 600 348" style="display:block;width:100%;border:var(--b);border-radius:18px;margin:12px 0">
  <defs><linearGradient id="ceu" x2="0" y2="1"><stop stop-color="#6853c9"/><stop offset="1" stop-color="#ffafba"/></linearGradient></defs>
  <g stroke="#391c50" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
  ${r(-3,-3,606,238,parede)}${r(-3,232,606,120,chao)}
  <path stroke-opacity=".15" d="M0 266H600M0 305H600${repete(9,i=>`M${i*70} 232l${(i-4)*14} 120`)}"/>
  ${r(-4,219,610,15,gelo)}
  ${r(191,35,218,156,gelo,17)}${r(201,45,198,136,'url(#ceu)',10)}
  <g stroke="none">${o(342,79,20,20,'#fff5b4')+o(334,72,17,17,'#8962c9')}
  ${repete(17,i=>o(213+(i*43)%174,54+i*29%51,2,2,gelo))}
  ${repete(9,i=>{const y=104+i*23%37;return r(203+i*21,y,24,177-y,i%2?'#644893':'#473a80',0)+repete(3,j=>r(208+i*21,y+6+j*10,8,4,ouro,0))})}</g>
  ${vista===2?`<path fill="#fff3cf" d="M210 169V117l34-29 34 29v52z"/><path fill="${tinta}" d="M202 118l42-39 42 39z"/>${r(232,130,24,35,noite)}`:''}
  ${vista?`${r(202,148,196,32,'#59e3fb')}<path stroke="white" d="M218 165h34m16 6h52m12-11h42"/><path fill="none" d="M342 166v-22q0-12 9-9m9 31v-22q0-12 9-9"/>`:''}
  <path d="M300 45v136M201 109h198" stroke="white" stroke-width="7"/>
  <path fill="none" d="M0 5Q100 61 201 5Q300 61 399 5Q500 61 600 5"/>
  ${repete(15,i=>o(20+40*i,16+22*Math.sin(Math.PI*(i%5+.5)/5),6,8,i%2?ouro:gelo))}
  ${o(295,293,151,43,tinta)+o(295,290,137,35,'#fff0cf')}
  ${arte===1?`${r(58,55,78,97,gelo)}${r(65,62,64,83,tinta)}<svg x="68" y="65" width="58" height="77">${A.gente(A.IDOLS[0].o)}</svg>`:arte===2?`${r(32,66,128,65,noite,20)}<text x="96" y="111" text-anchor="middle" stroke="#ff80ca" fill="white" font-size="32" font-weight="900">★ POP</text>`:arte===3?`${r(26,133,138,10,gelo)}${repete(3,i=>`<g transform="translate(${39+i*42} 86)"><path fill="${[ouro,'#eee0ff','#ffa668'][i]}" d="M0 0h29q0 26-11 28v10h9v8H2v-8h9V28Q0 26 0 0Z"/></g>`)}`:''}
  ${cama?`${r(19,181,165,83,tinta,22)}${r(26,251,150,20,noite)}${r(33,192,64,35,gelo,14)}${r(104,192,64,35,ouro,14)}${r(12,219,180,40,cama===2?'#a698fa':tinta,13)}
  ${cama===2?r(8,203,26,54,gelo,12)+r(169,203,26,54,gelo,12):r(55,218,102,40,'#ffe9fa',7)}
  ${cama===3?'<path fill="#ffdb59" d="M71 181l-6-27 21 13 14-22 14 22 21-13-6 27z"/>':''}`:''}
  ${mesa?`${r(433,198,15,67,gelo)+r(559,198,15,67,gelo)+r(424,190,159,16,tinta)}
  ${mesa>1?`${r(496,167,13,22,noite)+r(459,121,88,58,noite)+r(465,127,76,45,'#9af6ff')}
  <path d="M476 149h9l5-12 8 25 8-20 6 7h18" stroke="${tinta}" fill="none"/>
  ${mesa===3?r(469,171,66,20,gelo,10)+o(484,181,4,4,tinta)+o(521,181,4,4,noite):mesa===4?[428,551].map(x=>r(x,140,26,49,noite)+o(x+13,172,9,9,ouro)+o(x+13,151,5,5,tinta)).join(''):''}`:r(450,175,59,15,ouro)+r(456,164,45,11,gelo)}`:''}
  ${mus===1?`<g transform="translate(397 247) rotate(16)">${r(-7,-88,14,86,ouro)+r(-11,-98,22,25,tinta)}<path fill="${tinta}" d="M-15-9Q-25-38 0-33Q25-38 15-9C52 29-52 29-15-9Z"/>${o(0,-6,9,9,noite)}</g>`:mus===2?`<path stroke-width="7" d="M435 279l88 51m-88 0 88-51"/>${r(414,263,133,30,gelo)}${repete(11,i=>r(420+i*11,264,5,15,noite,0))}`:''}
  ${pet?`<g transform="translate(212 287)" fill="${pet===1?'#ffc078':gelo}">
  ${o(0,8,24,18,gelo)}${pet===3?o(-13,-30,8,23,gelo)+o(13,-30,8,23,gelo):'<path d="M-25-8l3-32 19 17h6l19-17 3 32Z"/>'}
  <ellipse cy="-10" rx="28" ry="23"/>${o(-11,-12,2,3,noite)+o(11,-12,2,3,noite)+o(0,-5,3,2,tinta)}
  <path fill="none" d="M-7 0q4 6 7 0q4 6 7 0"/></g>`:''}
  <svg x="250" y="154" width="108" height="154" stroke="none">${A.gente(A.IDOLS[1].o)}</svg>
  </g></svg>`;
};


const validaCasa = v => Array.isArray(v) && v.length===decor.length && v.every((x,i)=>Number.isInteger(x)&&x>=0&&x<decor[i].length-1);
const casa = (visita=null) => {
  const n = conquistas(), prox = pecas.find(x=>x[1]>n);
  const v = visita || (validaCasa(S.casa)?S.casa.slice():[0,1,0,0,0,0,0]);
  const d = janela(`<h2>${visita?'Visita à Casa da Estrela':'Casa da Estrela'}</h2>
  ${visita?'<p>Estás a ver uma fotografia da decoração. A tua casa fica igual.</p>':`<p><b>${n} tipos de desafio</b> resolvidos à primeira e sem pistas. Decorar é grátis!</p>`}
  <div id="vistaCasa"></div><div id="moveis"></div>`);
  const mostra = () => {
    $('vistaCasa').innerHTML = quarto(v);
    if(visita) return;
    d.querySelectorAll('[data-peca]').forEach(b=>{
      const [i,j]=b.dataset.peca.split('-').map(Number), sim=v[i]===j;
      b.setAttribute('aria-pressed',String(sim));
      b.style.background=sim?'#ffe14a':b.disabled?'#f4eff9':'white';
    });
  };
  if(!visita){
    const zona = $('moveis');
    zona.innerHTML=`<p>${prox?`A seguir: <b>${prox[0]}</b> · ${n}/${prox[1]} tipos. Os números indicam quantos precisas de dominar.`:'Já tens todas as peças!'}</p>
      <div id="opcoes" style="display:grid;gap:8px;margin-top:12px"></div>
      <div class="acoes" id="convite"></div><p id="avisoCasa" role="status"></p>
      <input type="text" aria-label="Ligação de visita" readonly hidden id="linkCasa">`;
    decor.forEach(([grupo,...itens],i)=>{
      const linha=document.createElement('div');
      linha.style.cssText='display:flex;align-items:center;flex-wrap:wrap;gap:5px';
      linha.innerHTML=`<b style="min-width:106px">${grupo}</b>`;
      itens.forEach(([nome,min],j)=>{
        const b=botao(nome+(min>n?' · '+min:''),()=>{
          v[i]=j; S.casa=v.slice(); grava(); mostra(); $('linkCasa').hidden=true;
          $('avisoCasa').textContent=falha?'Não foi possível guardar neste aparelho.':'Decoração guardada.';
        },'bt2');
        b.disabled=min>n; b.dataset.peca=i+'-'+j;
        b.style.cssText='font-size:14px;padding:6px 10px;min-height:40px;color:#391c50';
        linha.append(b);
      });
      $('opcoes').append(linha);
    });
    $('convite').append(botao('Copiar convite para visitar',async()=>{
      const link=$('linkCasa'), aviso=$('avisoCasa');
      link.value=location.origin+location.pathname+'#casa='+v.join('');
      link.hidden=false; link.select();
      try { await navigator.clipboard.writeText(link.value); aviso.textContent='Convite copiado. Só inclui a decoração atual.'; }
      catch { aviso.textContent='Copia esta ligação. Só inclui a decoração atual.'; }
    },'bt2'));
  }
  mostra();
};
const visitaCasa = () => {
  if(!/^#casa=\d{7}$/.test(location.hash) || D.open || !$('jogo').hidden) return;
  const v=location.hash.slice(6).split('').map(Number);
  if(validaCasa(v)) casa(v);
};


A.FIT.boba = ['#52efd6','#452174','#ffcd46'];
const inicio = () => { Palco.cala();
  document.body.classList.remove('jogar'); document.body.style.background = ''; $('jogo').hidden = true; $('mapa').hidden = $('fala').hidden = $('topo').hidden = false; $('cor').textContent = S.h; $('fboba').innerHTML = A.boba();
  const n = faixas().length, [nx, nn] = proxima(), b = []; let t; const tudo = nx === 9 && S.sh[2] && nn === 2;
  if (!S.nome) { t = 'O DJ Baralha baralhou a canção nova e espalhou as 8 faixas pela cidade. O concerto é já a seguir! Só quem pensa bem as consegue recuperar.'; b.push(botao('Começar', boas)); }
  else if (S.pres) { t = `<b>Recebeste ${X.N(S.pres.n)} ${S.pres.n === 1 ? 'coração' : 'corações'} de presente!</b>${S.pres.m ? ` ${esc(S.pres.m)}` : ''}`; b.push(botao('Boa!', () => { S.pres = null; grava(); som('uau'); confete(40); inicio(); })); }
  else if (S.run) { t = S.run.k === 'boba' ? `Treino do Boba · desafio ${S.run.s+1} de 5.` : S.run.k === 'dia' ? `<b>${esc(S.nome)}</b>, ficaste a meio da missão do dia, no desafio ${S.run.s + 1} de ${S.run.q.length}.` : S.run.k === 'livre' ? `<b>${esc(S.nome)}</b>, tens um ensaio livre a meio: ${LOC[S.run.i - 1].n}.` : `<b>${esc(S.nome)}</b>, ficaste a meio: ${S.run.k === 'fim' ? SHOW[S.run.sh].n : `${LOC[S.run.i - 1].n}, nível ${NIV[S.run.l - 1]}`}, desafio ${S.run.s + 1} de ${S.run.q.length}.`; b.push(botao('Continuar', joga), botao('Largar', () => { S.run = null; grava(); inicio(); }, 'bt2')); }
  else { t = tudo ? `Fizeste tudo! És <b>${rank()}</b>. Continua a ganhar corações no ensaio livre de qualquer local.` : nx === 9 ? `<b>${SHOW[nn].n}!</b> ${['Já há faixas suficientes para o primeiro concerto.', 'As 8 faixas estão juntas. A sala está cheia!', 'Tens o nível Rookie em todo o lado. Chegou a grande noite!'][nn]}` : !n ? `<b>${esc(S.nome)}</b>, o grupo ${esc(S.grupo)} conta contigo! Vamos recuperar a primeira faixa? Podes seguir a linha ou escolher outro local.` : `${S.sh[2] ? 'A canção está salva!' : `Já temos <b>${n} de 8 faixas</b>.`} Próxima paragem: ${LOC[nx - 1].n}, nível ${NIV[nn]}.`; b.push(botao(tudo ? 'Ver a Arena' : nx === 9 ? 'Ir para a Arena' : `Ir: ${LOC[nx - 1].n}`, () => local(nx))); if (S.tot >= 6 && S.dia !== hoje()) b.push(botao('Missão do dia', missao, 'bt2')); }
  if (S.nome) {
    b.push(botao('Casa da Estrela', () => casa(), 'bt2'));
    if (!S.run) b.push(botao('Treino do Boba'+(devidas()?' · '+devidas()+' a rever':''), treino,'bt2'));
  }
  $('ftxt').innerHTML = t; $('fbts').replaceChildren(...b); mapa(); pintaBonus();
};

/* ───────── Bónus: os primeiros 20 corações ganhos valem outros 20; o seguinte fica disponível 6 horas depois de receber o último ─────────
   S.bu = momento em que recebeu o último (ms); S.bc = corações já ganhos para o próximo.
   Enquanto não o ganhar, o bónus fica à espera: não expira nem se acumula. */
const BON = { v: 20, h: 6 }; let contaB = false;
const falta = () => { const a = Date.now(); if (S.bu > a) S.bu = a; return Math.max(0, S.bu + BON.h * 36e5 - a); }; // se o relógio do aparelho recuar, conta a partir de agora
const recebeu = () => falta() > 0;
const tempo = ms => { const m = Math.ceil(ms / 6e4), h = Math.floor(m / 60); return h ? `${h} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`; };
const pintaBonus = () => {
  const ok = recebeu(), f = falta(), jogo = !$('jogo').hidden, t = ok ? 'Bónus ganho!' : jogo && !contaB ? 'Este já está feito, não conta para o bónus' : S.bc ? `Ganha mais ${BON.v - S.bc} ♥ e recebes ${BON.v} de bónus` : `Ganha ${BON.v} ♥ e recebes outros ${BON.v}`, u = ok ? `Próximo bónus em ${tempo(f)}` : 'Bónus disponível';
  ['bon1', 'bon2'].forEach(id => { const e = $(id); if (!e) return; e.hidden = !S.nome; e.classList.toggle('ja', !ok); const x = e.querySelector('b'), y = e.querySelector('small'); if (x.textContent !== t) x.textContent = t; if (y.textContent !== u) y.textContent = u; e.querySelector('i').style.width = (ok ? 1 - f / 36e5 / BON.h : S.bc / BON.v) * 100 + '%'; });
};
const aviso = t => { document.querySelector('.aviso')?.remove(); const e = document.createElement('div'); e.className = 'aviso'; e.setAttribute('role', 'status'); e.innerHTML = `${A.boba()}<p></p>`; e.querySelector('p').textContent = t; (D.open ? D : document.body).append(e); setTimeout(() => e.remove(), 6500); };
const ganha = (n, eventId) => {
  const antes = S.h; // todos os corações ganhos a jogar passam por aqui
  S.h += n; if (n > 0 && !recebeu()) { S.bc += n; if (S.bc >= BON.v) { S.h += BON.v; S.bu = Date.now(); S.bc = 0; setTimeout(() => { som('uau'); confete(40); aviso(`Bónus! Ganhaste ${BON.v} corações e recebeste outros ${BON.v}. O próximo é daqui a ${tempo(falta())}.`); }, 900); } }
  if (eventId) window.JDGame?.award(eventId, S.h - antes);
  grava(); $('cor').textContent = S.h; if ($('c2')) $('c2').textContent = S.h; pintaBonus();
};
setInterval(pintaBonus, 1000); document.addEventListener('visibilitychange', () => { if (!document.hidden) pintaBonus(); });
// Jogo aberto em dois separadores: o que está no mapa acompanha o progresso feito no outro, em vez de o apagar.
addEventListener('storage', e => { if (e.key !== KEY || !e.newValue || !$('jogo').hidden || D.open) return; try { S = migra(JSON.parse(e.newValue)); inicio(); } catch {} });

/* ───────── Janelas ───────── */
const D = $('dlg'); let aoFechar = null;
const janela = (html, f) => { D.innerHTML = `<button type="button" class="fecha" aria-label="Fechar">✕</button><div class="dlg">${html}</div>`; D.querySelector('.fecha').onclick = () => D.close(); if (!D.open) D.showModal(); D.scrollTop = 0; aoFechar = f || null; return D.querySelector('.dlg'); };
D.addEventListener('close', () => { A.canta.para(); const f = aoFechar; aoFechar = null; D.innerHTML = ''; f?.(); }); D.addEventListener('click', e => e.target === D && D.close());
const boas = () => {
  const d = janela(`<div class="cab"><div style="width:110px;flex:none">${A.boba()}</div><div><h2><span class="ko">안녕!</span> Eu sou o Boba.</h2><p>Sou o assistente do grupo. O DJ Baralha trocou tudo e a nossa canção ficou em pedaços. Quero-te na equipa!</p></div></div><label class="t" for="in-nome">O teu nome artístico</label><input type="text" id="in-nome" maxlength="16" autocomplete="off"><label class="t" for="in-grupo">O nome do nosso grupo</label><input type="text" id="in-grupo" maxlength="20" autocomplete="off"><div class="its" id="sug" style="margin-top:8px"></div><h3>Como funciona</h3><ul class="cl"><li>Cada local tem 6 níveis, do Trainee à Lenda.</li><li>O 1.º nível devolve-nos uma faixa da canção e dá-te uma photocard.</li><li>Ganhas corações em cada desafio novo e podes trocá-los na loja. Repetir o que já fizeste não dá corações.</li><li>Há um bónus à tua espera: ganha 20 corações e recebes outros 20. O seguinte chega 6 horas depois.</li><li>Errar não tira nada. Pensa, pede uma pista e tenta outra vez.</li><li>Tem papel ao pé, ou usa o rascunho do jogo.</li></ul><div class="acoes"></div>`);
  $('in-nome').value = S.nome; $('in-grupo').value = S.grupo; ['Estrelas de Néon', 'Prisma', 'Nuvem 8', 'Luz e Som'].forEach(s => { const b = document.createElement('button'); b.type = 'button'; b.textContent = s; b.onclick = () => $('in-grupo').value = s; $('sug').append(b); });
  d.querySelector('.acoes').append(botao('Entrar na equipa', () => { S.nome = $('in-nome').value.trim() || 'Estrela'; S.grupo = $('in-grupo').value.trim() || 'Prisma'; grava(); aoFechar = () => { inicio(); som('ok'); camarim(); }; D.close(); }));
};
const local = i => {
  const l = LOC[i - 1]; if (!S.nome) return boas(); S.at = i; grava(); mapa();
  if (i === 9) {
    const d = janela(`<div class="cab">${A.local(9)}<div><h2>${l.n}</h2><p>${l.h}</p></div></div><div class="niveis">${SHOW.map((x, k) => `<button type="button" data-k="${k}" class="${aberto(k) && !S.sh[k] ? 'go' : ''}" ${aberto(k) || S.sh[k] ? '' : 'disabled'}><b>${x.n}</b><small>${S.sh[k] ? 'Concluído. Repetir não dá corações.' : aberto(k) ? x.t : x.q}</small><span class="es">${S.sh[k] ? ESTR(1) : ''}</span></button>`).join('')}</div><div class="acoes"></div>`);
    d.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = +b.dataset.k, js = X.S(k === 0 ? X.S(faixas()).slice(0, 4) : [1, 2, 3, 4, 5, 6, 7, 8]); comeca({ k: 'fim', i: 9, l: 2, sh: k, q: js.map(j => k === 2 ? [j, 'c', X.R(0, X.I[j].c.length - 1), feitos(j) >= 5 ? 3 : 2] : [j, ...escolhe(j, 1, 0)[0], k === 0 ? Math.min(2, nivelDif(j)) : 2]) }); });
    const ul = S.sh.lastIndexOf(1); if (ul >= 0) d.querySelector('.acoes').append(botao('Rever o último concerto', () => { aoFechar = () => concerto(ul); D.close(); }, 'bt2')); return;
  }
  const d = janela(`<div class="cab">${A.local(i)}<div><h2>${l.n}</h2><p>${l.h}</p></div></div><p style="margin-top:12px"><b>Matéria:</b> ${l.t}.</p><div class="niveis">${NIV.map((n, k) => { const ab = k === 0 || lv(i, k - 1), s = lv(i, k); return `<button type="button" data-n="${k}" class="${ab && !s ? 'go' : ''}" ${ab ? '' : 'disabled'}><b>${n}</b><small>${s ? 'Concluído. Repetir melhora as estrelas, mas não dá corações.' : ab ? NTXT[k] : `Abre depois do nível ${NIV[k - 1]}.`}</small><span class="es" aria-label="${s} de 3 estrelas">${ab ? [1, 2, 3].map(e => ESTR(e <= s)).join('') : ''}</span></button>`; }).join('')}<button type="button" data-n="t"><b>Ensaio livre</b><small>Desafios novos sem fim, que ficam mais fáceis ou mais difíceis conforme jogas. Dão corações.</small></button></div>`);
  d.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { const n = b.dataset.n; if (n === 't') comeca({ k: 'livre', i, l: nivelDif(i), q: [], seg: 0 }); else comeca({ k: 'nivel', i, l: +n + 1, q: fila(i, +n + 1) }); });
};
const album = () => { const d = janela(`<h2>Álbum de photocards</h2><p>Ganhas uma photocard em cada local. A moldura muda a cada nível: branca, prateada, dourada, azul e, na Lenda, holográfica.</p><div class="cards">${A.IDOLS.map((o, k) => { const n = feitos(k + 1); return `<div>${photocard(k + 1, n)}<p style="text-align:center;font-size:15px;line-height:1.300;margin-top:6px">${n ? `<span class="ko" style="font-size:19px">${o.w[0]}</span><br>${o.w[1]}: ${o.w[2]}` : LOC[k].n}</p></div>`; }).join('')}</div>`); return d; };
const cancao = () => {
  const f = faixas(), on = new Set(f), d = janela(`<h2>A canção</h2><p>${f.length ? `Tens ${f.length} de 8 faixas. Liga e desliga cada uma para ouvires como a canção é feita.` : 'Ainda não há faixas. Recupera a primeira no Estúdio dos Ritmos e vem ouvi-la aqui.'}</p><div class="pads">${A.IDOLS.map((o, k) => `<button type="button" data-k="${k + 1}" class="${f.includes(k + 1) ? 't' : ''}" style="--c:${o.bg}" ${f.includes(k + 1) ? 'aria-pressed="true"' : 'disabled'}>${f.includes(k + 1) ? `${o.faixa}<br><small>${o.n}</small>` : '?'}</button>`).join('')}</div><div class="acoes"></div>`);
  const pads = [...d.querySelectorAll('.pads button')], pulso = s => { const b = s % 4 === 0; pads.forEach((p, k) => p.classList.toggle('bate', b && on.has(k + 1))); };
  pads.forEach((p, k) => p.onclick = () => { on.has(k + 1) ? on.delete(k + 1) : on.add(k + 1); p.setAttribute('aria-pressed', on.has(k + 1)); A.canta.muda(on); });
  const b = botao('Tocar', () => { if (A.canta.a) { A.canta.para(); b.textContent = 'Tocar'; pads.forEach(p => p.classList.remove('bate')); } else if (A.canta.toca(on, pulso)) b.textContent = 'Parar'; }); b.disabled = !f.length; const m = botao(S.som ? 'Desligar sons do jogo' : 'Ligar sons do jogo', () => { S.som = S.som ? 0 : 1; grava(); m.textContent = S.som ? 'Desligar sons do jogo' : 'Ligar sons do jogo'; }, 'bt2'); d.querySelector('.acoes').append(b, m);
};
const camarim = () => {
  const top = D.scrollTop, tem = k => S.own.includes(k), G = [['Cabelo', 'hair', Object.entries(CAB).map(([k, n]) => [k, n, 0])], ['Cor do cabelo', 'hc', Object.entries(CORC).map(([k, p]) => [k, '', p, k])], ['Roupa', 'fit', Object.entries(S.roupaBoba ? {...ROUP, boba:['Aurora',0]} : ROUP).map(([k, [n, p]]) => [k, n, p, A.FIT[k][0]])], ['Acessório', 'acc', Object.entries(ACES).map(([k, [n, p]]) => [k, n, p])], ['Lightstick', 'ls', Object.entries(LUZ).map(([k, p]) => [k, '', p, k])], ['Tom de pele', 'skin', A.PELE.map((c, k) => [k, '', 0, c])]];
  const d = janela(`<h2>Camarim</h2><p>Tens <b>${S.h} corações</b>. Ganhas mais a resolver desafios.</p><div class="cam" style="margin-top:14px"><div>${A.gente(S.av)}<p style="text-align:center;margin-top:8px"><b>${esc(S.nome || 'Estrela')}</b><br>${rank()}${S.grupo ? `, ${esc(S.grupo)}` : ''}</p></div><div>${G.map(([t, k, l]) => `<h3>${t}</h3><div class="its">${l.map(([v, n, p, c], j) => { const id = k + ':' + v, ok = !p || tem(id); return `<button type="button" data-k="${k}" data-j="${j}" aria-pressed="${S.av[k] === v}" ${!ok && S.h < p ? 'style="opacity:.6"' : ''} aria-label="${t} ${n || j + 1}${ok ? '' : `, custa ${p} corações`}">${c ? `<span class="cr0" style="background:${c}"></span>` : ''}${n}${ok ? '' : ` <em>${p} ♥</em>`}</button>`; }).join('')}</div>`).join('')}<p id="cmsg" role="status" style="margin-top:14px"></p></div></div>`, inicio); D.scrollTop = top;
  d.querySelectorAll('[data-k]').forEach(b => b.onclick = async () => { const g = G.find(x => x[1] === b.dataset.k), [v, , p] = g[2][+b.dataset.j], id = g[1] + ':' + v; if (p && !tem(id)) { if (S.h < p) { $('cmsg').textContent = `Faltam-te ${p - S.h} corações para isto.`; som('no'); return; } if(window.JDGame){try{const r=await JDGame.spend('matematica:'+id,p);if(!r.ok){$('cmsg').textContent='Não tens corações suficientes.';return} S.h=r.balance;}catch(e){$('cmsg').textContent=e.message;return}}else S.h -= p; S.own.push(id); som('ok'); } S.av[g[1]] = v; grava(); camarim(); });
};
const DES = { livro: '<path d="M14 12h38q6 0 6 6v44q0-6-6-6H14z" fill="#ffe14a"/><path d="M14 12v44h38q6 0 6 6H18q-8 0-8-8V18q0-6 4-6z" fill="#3a3df0"/><path d="M24 24h22M24 33h22M24 42h14"/>', salto: '<ellipse cx="36" cy="50" rx="30" ry="9" fill="#3a3df0"/><ellipse cx="36" cy="48" rx="21" ry="5" fill="#7fd8ff"/><path d="M10 54v10M62 54v10M36 59v8"/><circle cx="36" cy="10" r="6" fill="#ffd3a8"/><path d="M36 17v13M36 20L22 12M36 20l14-8M36 30l-10 9M36 30l10 9"/>', aviao: '<path d="M6 40l12-3 12 6 18-16q8-7 14-5 3 6-5 13L40 52l5 14-6 2-11-13-9 6 1 7-5 1-4-10-9-6 1-4 8 1 8-6z" fill="#fff"/><path d="M46 28l7 7" stroke-width="2.500"/><circle cx="58" cy="54" r="8" fill="#ff5fa2"/>', bilhete: '<path d="M6 22h60v10q-6 0-6 6t6 6v10H6V44q6 0 6-6t-6-6z" fill="#ffe14a"/><path d="M44 24v6M44 35v6M44 46v6M17 38h18"/>', prenda: '<rect x="12" y="32" width="48" height="32" rx="4" fill="#ff5fa2"/><rect x="8" y="22" width="56" height="13" rx="4" fill="#ffa3cd"/><path d="M36 22v42" stroke="#2b0b3a" stroke-width="12"/><path d="M36 22v42" stroke="#ffe14a" stroke-width="6"/><path d="M36 21Q20 20 22 11T36 21Q52 20 50 11T36 21z" fill="#ffe14a"/>' };
const icone = n => { const t = n.toLowerCase(); return `<svg viewBox="0 0 72 72" class="ic" aria-hidden="true" fill="none" stroke="#2b0b3a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${DES[/livro|di[aá]rio|manga|banda desenhada|revista/.test(t) ? 'livro' : /jump|tramp|salt|parque|piscina/.test(t) ? 'salto' : /viagem|coreia|avi[aã]o/.test(t) ? 'aviao' : /cinema|bilhete|concerto|teatro/.test(t) ? 'bilhete' : 'prenda']}</svg>`; };
let querer = -1;
const loja = () => { if(window.JDGame) return JDGame.go("#loja");
  const top = D.scrollTop, d = janela(`<h2>Loja de prémios</h2><p>Tens <b>${S.h} corações</b>. Aqui trocas corações por prémios a sério.</p><div class="lojas">${S.prem.length ? '' : '<p>A loja está vazia. Pede aos teus pais para porem prémios.</p>'}</div>${S.vales.length ? `<h3>Os teus vales</h3><div class="vales">${S.vales.map(v => `<div class="${v.ok ? 'ok' : ''}">${icone(v.n)}<p><b></b><br><small>${v.ok ? 'Entregue' : 'Mostra este vale aos teus pais'}, comprado a ${v.d}</small></p></div>`).join('')}</div>` : ''}`, inicio); D.scrollTop = top;
  d.querySelectorAll('.vales b').forEach((b, k) => b.textContent = S.vales[k].n);
  S.prem.forEach((p, k) => { const c = p.c, ok = S.h >= c, e = document.createElement('div'); e.innerHTML = `${icone(p.n)}<div class="pi"><b></b><span class="bb"><i style="width:${Math.min(100, S.h / c * 100)}%"></i></span><small>${ok ? 'Já tens corações suficientes!' : `Faltam ${X.N(c - S.h)} de ${X.N(c)} corações`}</small></div>`; e.querySelector('b').textContent = p.n;
    const b = botao(querer === k ? 'Confirmar a troca' : `Trocar por ${X.N(c)} ♥`, () => { if (querer !== k) { querer = k; loja(); return; } querer = -1; S.h -= c; const h = new Date(); S.vales.unshift({ n: p.n, c, d: `${h.getDate()}/${h.getMonth() + 1}/${h.getFullYear()}`, ok: 0 }); grava(); som('uau'); loja(); confete(60); }, querer === k ? 'bt1' : 'bt2'); b.disabled = !ok; e.append(b); d.querySelector('.lojas').append(e); });
};
const campo = (id, t) => `<label class="t" for="${id}">${t}</label><input type="text" id="${id}" class="pin" maxlength="40" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">`;
const criaPass = () => {
  const d = janela(`<h2>Mudar a password</h2><p>A password nova só vale neste aparelho. Aponte-a: o jogo não a consegue recuperar.</p>${campo('pn1', 'Password nova, 4 caracteres ou mais')}${campo('pn2', 'Repita a password')}<p id="pinm" role="status" style="margin-top:8px"></p><div class="acoes"></div>`), v = () => { const a = $('pn1').value.trim(), b = $('pn2').value.trim(); if (a.length < 4 || a !== b) { $('pinm').textContent = a.length < 4 ? 'A password precisa de 4 caracteres ou mais.' : 'As duas passwords não são iguais.'; (a.length < 4 ? $('pn1') : $('pn2')).focus(); return; } S.pin = fecho(a); grava(); pais(); $('pinr').textContent = 'Password guardada.'; };
  d.querySelector('.acoes').append(botao('Guardar password', v)); $('pn1').onkeydown = e => { if (e.key === 'Enter') $('pn2').focus(); }; $('pn2').onkeydown = e => { if (e.key === 'Enter') v(); }; $('pn1').focus();
};
const entraPais = () => { if(window.JDGame) return JDGame.go("#pais"); const d = janela(`<h2>Só para os pais</h2>${campo('pinv', 'Password')}<p id="pinm" role="status" style="margin-top:8px"></p><div class="acoes"></div>`), v = () => { if (abreCom($('pinv').value)) pais(); else { $('pinm').textContent = 'A password não está certa.'; $('pinv').value = ''; $('pinv').focus(); } }; d.querySelector('.acoes').append(botao('Entrar', v)); $('pinv').onkeydown = e => { if (e.key === 'Enter') v(); }; /* com chavetas: um onkeydown que devolve false bloqueia a tecla */ $('pinv').focus(); };
const pais = () => {
  const ag = i => Object.entries(S.st).filter(([k]) => k[0] === String(i)).reduce((a, [, v]) => [a[0] + v[0], a[1] + v[1]], [0, 0]), fr = Object.entries(S.st).filter(([, v]) => v[0] >= 2 && v[1] / v[0] < .6).sort((a, b) => a[1][1] / a[1][0] - b[1][1] / b[1][0]).slice(0, 4);
  const d = janela(`<h2>Para os pais</h2><p>${S.tot} problemas resolvidos${S.dias ? `, ${S.dias} ${S.dias === 1 ? 'missão do dia feita' : 'missões do dia feitas'}` : ''}. A barra mostra a percentagem acertada à primeira e sem pistas.</p><h3>Por matéria</h3><div class="tab">${LOC.slice(0, 8).map((l, k) => { const [n, f] = ag(k + 1), p = n ? Math.round(f / n * 100) : 0; return `<div><b>${l.n}</b><span class="bb"><i style="width:${p}%"></i></span><span>${n ? p + '%' : '–'}</span><small>${l.t}. ${feitos(k + 1)} de ${NN} níveis, ${n} ${n === 1 ? 'problema' : 'problemas'}.</small></div>`; }).join('')}</div>${fr.length ? `<h3>Onde vale a pena ajudar</h3><ul class="cl">${fr.map(([k, v]) => `<li>${esc(v[2])} (${LOC[k[0] - 1].n}): ${v[1]} de ${v[0]} à primeira</li>`).join('')}</ul>` : ''}
  ${relatorio()}<h3>Dar corações</h3><p>Ela tem agora <b id="dtem"></b>. Os que der somam-se logo e não contam para o bónus.</p><label class="t" for="dn">Quantos corações</label><input type="text" id="dn" inputmode="numeric" maxlength="6" autocomplete="off"><label class="t" for="dm">Mensagem para ela (opcional)</label><input type="text" id="dm" maxlength="100" autocomplete="off"><p id="dmsg" role="status"></p><div class="acoes" id="da"></div>
  <h3>Loja de prémios</h3><p>Os preços são em corações. Ela ganha cerca de ${POR_HORA} por hora de jogo, e tem um bónus: os primeiros ${BON.v} corações que ganhar valem outros ${BON.v}. O seguinte fica disponível ${BON.h} horas depois de receber o último.${S.seg > 1800 ? ` Até agora, ela jogou cerca de ${X.N(Math.round(S.seg / 360) / 10)} horas.` : ''}</p><div id="lj"></div><p id="lmsg" role="status"></p><div class="acoes" id="la"></div><div id="lv"></div>
  <h3>Tesouro secreto</h3><p>Só aparece no ecrã quando ela der o Grande Concerto, o último dos três.</p><div id="pz"></div>
  <h3>Password</h3><p>Esta página só abre com a sua password, sempre que alguém carrega em "Pais".</p><p id="pinr" role="status"></p><div class="acoes" id="pna"></div>
  <h3>Mudar de aparelho</h3><p>O progresso fica guardado neste navegador${falha ? ', mas aqui o navegador não deixou guardar' : ''}. Para continuar noutro, copie este código e cole-o lá.</p><textarea id="cod" rows="3" aria-label="Código do progresso" spellcheck="false"></textarea><p id="pmsg" role="status"></p><div class="acoes" id="pa"></div>`);
  const nc = n => `${X.N(n)} ${n === 1 ? 'coração' : 'corações'}`, codigo = () => { $('cod').value = btoa(unescape(encodeURIComponent(JSON.stringify({ ...S, run: null })))); }, mexe = () => { grava(); $('dtem').textContent = nc(S.h); codigo(); inicio(); };
  $('dtem').textContent = nc(S.h); let antes = null; // antes = [quantos, presente que estava por ver], para poder anular a última oferta
  const anula = botao('Anular', () => { const [n, q] = antes; antes = null; S.h = Math.max(0, S.h - n); S.pres = q; mexe(); anula.hidden = true; $('dmsg').textContent = `Oferta anulada. Ela tem ${nc(S.h)}.`; }, 'bt2'); anula.hidden = true;
  $('da').append(botao('Dar corações', () => { const q = $('dn').value.trim(), n = /^(\d+|\d{1,3}([.\s]\d{3})+)$/.test(q) ? +q.replace(/[\s.]/g, '') : 0, m = $('dm').value.trim(); if (!Number.isInteger(n) || n < 1 || n > 10000) { $('dmsg').textContent = 'Escreva um número inteiro de 1 a 10 000.'; $('dn').focus(); return; } antes = [n, S.pres]; S.h += n; S.pres = { n: n + (S.pres?.n || 0), m: m || S.pres?.m || '' }; mexe(); $('dn').value = $('dm').value = ''; anula.hidden = false; $('dmsg').textContent = `Deu ${nc(n)}. Ela tem agora ${nc(S.h)} e vê o presente no mapa.`; }), anula);
  const pz = $('pz'), form = () => { pz.innerHTML = '<label class="t" for="pzi">Prémio</label><input type="text" id="pzi" maxlength="120" autocomplete="off">'; const b = botao('Guardar prémio', () => { S.prize = $('pzi').value.trim(); grava(); guard(); }, 'bt2'); b.style.marginTop = '10px'; pz.append(b); }, guard = () => { if (!S.prize) return form(); pz.innerHTML = '<p><b>Há um prémio guardado no baú do concerto.</b></p>'; pz.append(botao('Trocar prémio', form, 'bt2')); }; guard();
  const lj = $('lj'), linha = (n, h) => { const e = document.createElement('div'), k = Math.random().toString(36).slice(2, 7); e.className = 'lj'; e.innerHTML = `<input type="text" id="ln${k}" aria-label="Nome do prémio" maxlength="60" autocomplete="off"><span><input type="text" id="lh${k}" aria-label="Preço em corações" inputmode="numeric" maxlength="7" autocomplete="off"> ♥</span><button type="button" aria-label="Tirar este prémio">✕</button>`; const [a, b] = e.querySelectorAll('input'); a.value = n; b.value = h; e.querySelector('button').onclick = () => e.remove(); lj.append(e); }; S.prem.forEach(p => linha(p.n, p.c));
  $('la').append(botao('Guardar loja', () => { const l = [...lj.children].map(e => { const [a, b] = e.querySelectorAll('input'); return { n: a.value.trim(), c: +b.value.replace(/[\s.]/g, '') }; }).filter(p => p.n || p.c); if (l.some(p => !p.n || !(p.c > 0) || !Number.isInteger(p.c))) { $('lmsg').textContent = 'Cada prémio precisa de um nome e de um preço inteiro, maior do que zero.'; return; } S.prem = l; grava(); $('lmsg').textContent = l.length ? 'Loja guardada: ' + l.map(p => `${p.n}, ${X.N(p.c)} corações (cerca de ${horas(p.c)} h sem bónus)`).join('; ') + '.' : 'A loja ficou vazia.'; }), botao('Juntar prémio', () => { linha('', ''); lj.lastChild.querySelector('input').focus(); }, 'bt2'));
  const por = () => { const l = S.vales.filter(v => !v.ok), b = $('lv'); b.innerHTML = l.length ? '<h3>Vales por entregar</h3>' : ''; l.forEach(v => { const e = document.createElement('div'); e.className = 'vp'; const t = document.createElement('p'); t.textContent = `${v.n}, comprado a ${v.d} por ${X.N(v.c)} corações`; e.append(t, botao('Já entreguei', () => { v.ok = 1; grava(); por(); }), botao('Devolver corações', () => { S.h += v.c; S.vales.splice(S.vales.indexOf(v), 1); mexe(); por(); }, 'bt2')); b.append(e); }); }; por();
  $('pna').append(botao('Mudar password', criaPass, 'bt2'));
  const c = $('cod'); codigo(); let lim = 0;
  const rz = botao('Recomeçar do zero', () => { if (!lim) { lim = 1; rz.textContent = 'Carregue outra vez para apagar tudo'; return; } S = { ...novo(), pin: S.pin }; grava(); D.close(); inicio(); }, 'bt2');
  $('pa').append(botao('Copiar código', async () => { try { await navigator.clipboard.writeText(c.value); $('pmsg').textContent = 'Código copiado.'; } catch { c.select(); $('pmsg').textContent = 'Selecionei o código: copie-o com o teclado.'; } }), botao('Usar o código colado', () => { try { const o = JSON.parse(decodeURIComponent(escape(atob(c.value.trim())))); if (o.v !== 1 || !o.av || typeof o.lv !== 'object') throw 0; S = migra({ ...o, pin: S.pin }); grava(); D.close(); inicio(); } catch { $('pmsg').textContent = 'Este código não está completo. Copie-o outra vez do outro aparelho.'; } }, 'bt2'), rz);
};

/* ───────── Exercícios já feitos: cada um só dá corações uma vez ─────────
   S.ja[tipo] guarda uma marca de 4 letras por exercício terminado (enunciado, números e figura). */
const marca = ch => {
  const w = ch.w, o = a => (a || []).map(String).sort().join(), t = [ch.x, ch.fig, w.k, w.tpl, (w.f || []).map(f => [f.l, f.a, f.n, f.d, f.A, f.B].join()).join(';'), o((w.items || []).map(x => x.h + '|' + (x.v ?? x.ok))), w.k === 'path' ? w.cells.join() : '', o(w.sticks), o(w.pre), (w.lines || []).join(), (w.v || []).join(), w.a, w.b, w.t, w.n, w.need, w.goal, w.p, w.area, w.tp, w.med, w.moda, w.max].join('~') + (w.e || w.its || w.cats ? '~' + JSON.stringify([[...(w.e || [])].sort(), [...(w.d || [])].sort(), w.cats, (w.its || []).map(z => z.v).sort(), w.v]) : ''); // a última parte só existe nos mecanismos novos, para as marcas antigas não mudarem
  let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return ((h >>> 0) % 1679616).toString(36).padStart(4, '0');
};
const jaFez = (id, m) => { const l = S.ja[id] || ''; for (let i = 0; i < l.length; i += 4) if (l.slice(i, i + 4) === m) return true; return false; };
const guardaFeito = (id, m) => { if (!jaFez(id, m)) S.ja[id] = (S.ja[id] || '') + m; };
const gera = ([i, g, k, d]) => { // tenta um exercício novo deste tipo; se o tipo estiver esgotado, passa a outro do mesmo local
  const tenta = (g, k, n) => { const id = i + g + k; for (let t = 0; t < n; t++) { const ch = X.I[i][g][k](d), m = marca(ch); if (!jaFez(id, m)) return { q: [i, g, k, d], id, ch, m, novo: 1 }; } };
  const a = tenta(g, k, 40); if (a) return a; const ot = [...X.I[i][g].map((_, j) => [g, j]), ...escolhe(i, 99, 0)].filter(([h, j]) => h !== g || j !== k);
  for (const [h, j] of ot) { const b = tenta(h, j, 12); if (b) return b; } const ch = X.I[i][g][k](d); return { q: [i, g, k, d], id: i + g + k, ch, m: marca(ch), novo: 0 };
};
const repetido = r => r.k === 'nivel' ? !!lv(r.i, r.l - 1) : r.k === 'fim' ? !!S.sh[r.sh] : false; // nível ou concerto já concluído

/* ───────── Partidas ───────── */
const visto = id => S.st[id] || [0, 0];
const escolhe = (i, n, lenda, fora = []) => { const L = X.I[i], g = lenda ? 'l' : 'p'; return L[g].map((_, k) => k).filter(k => !fora.includes(k)).map(k => { const [a, b] = visto(i + g + k); return [k, a - (a ? (1 - b / a) * 2 : 0) + Math.random() * 1.5]; }).sort((a, b) => a[1] - b[1]).slice(0, n).map(([k]) => [g, k]); };
const fila = (i, l) => { if (l === NN) return [...escolhe(i, 4, 0), ...escolhe(i, 2, 1)].map(([g, k]) => [i, g, k, 3]); const df = X.S(DIF[l - 1]).sort((a, b) => a - b), [c, dc] = COF[l - 1]; return [...escolhe(i, 5, 0).map(([g, k], j) => [i, g, k, df[j]]), [i, 'c', c < 0 ? X.R(0, X.I[i].c.length - 1) : c, dc]]; };
const missao = () => { const c = LOC.slice(0, 8).map((_, k) => k + 1).filter(i => S.st && Object.keys(S.st).some(k => k[0] === String(i))), js = Array.from({ length: 5 }, (_, k) => c[k % c.length]), u = {}; comeca({ k: 'dia', i: 0, l: 0, q: js.map(i => { u[i] ||= []; const [g, k] = escolhe(i, 1, 0, u[i])[0]; u[i].push(k); return [i, g, k, nivelDif(i)]; }) }); };
const comeca = r => { S.run = { s: 0, p: [], ...r }; if (r.k === 'livre') maisLivre(); grava(); if (D.open) { aoFechar = joga; D.close(); } else joga(); };
const maisLivre = () => { const r = S.run, ult = r.q.slice(-6).filter(q => q[1] === 'p').map(q => q[2]); r.q.push(r.s % 6 === 5 ? [r.i, 'c', X.R(0, X.I[r.i].c.length - 1), r.l] : [r.i, ...escolhe(r.i, 1, 0, ult)[0], r.l]); };
/* Palco ao vivo: S.mus = 0 calado, 1 toca uns segundos ao acertar, 2 toca sempre baixinho. */
const estadoPalco = r => ({ faixas: faixas(), i: r.i, c: r.p.filter(Boolean).length, tot: r.k === 'livre' ? 6 : r.q.length, av: S.av, mus: S.mus ?? 1 });
const ligaPalco = r => { const b = document.querySelector('#pv .pvm'); if (b) b.onclick = () => { S.mus = ((S.mus ?? 1) + 1) % 3; grava(); Palco.cala(); pintaPalco(r); }; };
const pintaPalco = r => { const e = $('pv'), o = estadoPalco(r); if (!e) return; e.outerHTML = Palco.html(o); ligaPalco(r); Palco.toca(o); };
/* Duelo com o DJ Baralha antes do cofre de cada nível. Não dá nem tira corações. */
const vaiDuelo = r => r.k === 'nivel' && r.l < NN && r.s === r.q.length - 1 && !r.du;
const duelo = r => {
  Palco.cala(); document.body.classList.add('jogar'); document.body.style.background = LOC[r.i - 1].c; ['mapa', 'fala', 'topo'].forEach(x => $(x).hidden = true); const J = $('jogo'); J.hidden = false;
  J.innerHTML = `<div class="barra"><button type="button" class="sair" aria-label="Sair para o mapa">✕</button><b style="flex:1">Duelo à porta do cofre</b></div><article class="cart" id="due"></article>`; J.querySelector('.sair').onclick = () => { grava(); inicio(); }; scrollTo(0, 0);
  window.Duelo($('due'), r.i, S.nome || 'Estrela', S.av, (g, n) => { r.du = 1; if (g !== null) { const d = S.duelos ||= { g: 0, n: 0 }; d.n++; if (g) d.g++; } grava(); joga(); if (g) confete(20); }, som);
};
const joga = (rep) => {
  const r = S.run; if (!r) return inicio(); document.querySelectorAll('.conf').forEach(c => c.remove()); if (vaiDuelo(r)) return duelo(r); const G0 = gera(r.q[r.s]), { id, ch } = G0, [i, g, k, d] = r.q[r.s] = G0.q, L = LOC[i - 1], semC = repetido(r) ? 'nivel' : G0.novo ? '' : 'exercicio', lenda = r.k === 'nivel' && r.l === NN, t0 = Date.now(); contaB = !semC; grava();
  document.body.classList.add('jogar'); document.body.style.background = L.c; ['mapa', 'fala', 'topo'].forEach(x => $(x).hidden = true); const J = $('jogo'); J.hidden = false;
  const rot = r.k === 'boba' ? `Treino do Boba · ${r.s+1}/5 · ${L.n}` : r.k === 'nivel' ? `${L.n}, nível ${NIV[r.l - 1]}` : r.k === 'dia' ? `Missão do dia: ${L.n}` : r.k === 'fim' ? `${SHOW[r.sh].n}, ${r.sh === 2 ? 'cofre' : 'cadeado'} ${r.s + 1} de ${r.q.length}: ${L.n}` : `Ensaio livre: ${L.n}, ${GRAU[d]}`;
  J.innerHTML = `<div class="barra"><button type="button" class="sair" aria-label="Sair para o mapa">✕</button><div class="pass" role="img" aria-label="Desafio ${r.s + 1}${r.k === 'livre' ? '' : ` de ${r.q.length}`}">${r.k === 'livre' ? `<b>${r.s} ${r.s === 1 ? 'resolvido' : 'resolvidos'} neste ensaio</b>` : r.q.map((_, j) => `<i class="${j < r.s ? (r.p[j] ? 'f' : 'm') : j === r.s ? 'a' : ''}"></i>`).join('')}</div><span class="cor" style="display:flex;gap:5px;background:#fff;border:var(--b);border-radius:99px;padding:4px 14px;font-weight:900">♥ <span id="c2">${S.h}</span></span></div><div class="bon" id="bon2"><i></i><b></b><small></small></div>${Palco.html(estadoPalco(r))}
  <article class="cart"><p class="onde">${rot}${semC === 'nivel' ? ' (já concluído, não dá corações)' : ''}</p>${ch.w.k === 'steps' || /DJ Baralha/.test(ch.x) ? `<div class="djt">${A.gente(A.DJ)}</div>` : ''}<h2 tabindex="-1" id="tit">${ch.t}</h2><div class="enun">${ch.x}</div>${ch.fig || ''}<div class="mec"></div><div class="acoes" id="ac"></div><div id="dic"></div><div id="res" aria-live="polite"></div><canvas id="rasc" hidden aria-label="Rascunho para desenhar"></canvas></article>`;
  ligaPalco(r); scrollTo(0, 0); const W = window.Mec(ch.w, J.querySelector('.mec')); const ac = $('ac'); let err = 0, pis = 0, fim = 0;
  J.querySelector('.sair').onclick = () => { grava(); inicio(); };
  const premeia = q => { const v = S.st[id] || [0, 0, ch.t], ganho = !q || semC ? 0 : (rep ? 1 : q + d - 1 + (g === 'l')) + (r.k === 'livre' && r.s % 6 === 5 ? 5 : 0); v[0]++; if (q === 3) v[1]++; v[2] = ch.t; S.st[id] = v; guardaFeito(id, G0.m); S.seg += Math.min(480, Math.round((Date.now() - t0) / 1000)); S.tot++; r.p[r.s] = q; if (r.k === 'livre') { r.seg = q === 3 ? r.seg + 1 : q < 2 ? Math.min(0, r.seg) - 1 : 0; if (r.seg >= 2 && r.l < 3) { r.l++; r.seg = 0; } if (r.seg <= -2 && r.l > 1) { r.l--; r.seg = 0; } } ganha(ganho, 'des:'+id+':'+G0.m); return ganho; };
  const segue = () => { r.s++; if (r.k === 'livre') maisLivre(); grava(); r.k !== 'livre' && r.s >= r.q.length ? acaba() : joga(); };
  const sol = () => typeof ch.s === 'function' ? ch.s() : ch.s;
  const caixa = (c, t, m, bts, ex) => { const R0 = $('res'); R0.innerHTML = `<div class="res ${c}"><h3>${t}</h3><p>${m}</p>${ex ? `<div class="expl">${ex}</div>` : ''}<div class="acoes"></div></div>`; R0.querySelector('.acoes').append(...bts); if (!bts.length) R0.querySelector('.acoes').remove(); R0.firstChild.scrollIntoView({ block: 'nearest', behavior: mov ? 'smooth' : 'auto' }); };
  const verifica = () => {
    if (fim) return; const z = W.check(); if (z.vazio) { caixa('nao', 'Ainda falta', z.msg || 'Preenche todos os espaços.', []); return; }
    if (z.ok) { fim = 1;
      const novaPeca = !err && !pis && !rep && !visto(id)[1] && pecas.find(x=>x[1]===conquistas()+1);
      regista(id,ch.t,d,err,pis); const q = rep ? 1 : Math.max(1, 3 - err - pis); const gn = premeia(q); pintaPalco(r); som('ok'); if (q === 3) confete(26); ac.hidden = true; $('dic').innerHTML = ''; const b = botao(r.k !== 'livre' && r.s + 1 >= r.q.length ? 'Terminar' : 'Continuar', segue); caixa('sim', gn ? `Mais ${gn} ${gn === 1 ? 'coração' : 'corações'}!` : 'Está certo!', gn ? '' : semC === 'nivel' ? 'Já tinhas concluído isto, por isso não ganhas corações.' : 'Este exercício já te tinha saído, por isso não dá corações.', [b], sol()); if(novaPeca) $('res').querySelector('h3').textContent += ' Casa da Estrela: '+novaPeca[0]+'!';
      $('res').firstChild.prepend(festa(i, q)); $('res').firstChild.scrollIntoView({ block: 'nearest', behavior: mov ? 'smooth' : 'auto' }); b.focus({ preventScroll: true }); return; }
    err++; som('no');
    if (err >= 3) { fim = 1; regista(id,ch.t,d,err,pis); W.show(); guardaFeito(id, G0.m); grava(); ac.hidden = true; $('dic').innerHTML = ''; const o = [botao('Tentar outro parecido', () => joga(1)), botao(r.k !== 'livre' && r.s + 1 >= r.q.length ? 'Terminar' : 'Seguir em frente', () => { premeia(0); segue(); }, 'bt2')]; caixa('nao', 'Vamos ver juntos', 'Este era difícil. Lê a resolução com calma e experimenta outro do mesmo género.', o, sol()); return; }
    caixa('nao', err === 1 ? 'Ainda não é isto' : 'Continua a tentar', z.msg, []);
  };
  ac.append(botao('Verificar', verifica));
  if (!lenda && ch.h.length) { const b = botao('Pista', () => { if (pis >= ch.h.length) return; pis++; $('dic').innerHTML = `<div class="dica"><b>${pis === 1 ? 'Pista' : 'Pistas'}:</b> ${ch.h.slice(0, pis).join('<br>')}</div>`; b.textContent = 'Outra pista'; if (pis >= ch.h.length) b.disabled = true; som('tic'); }, 'bt2'); ac.append(b); }
  pintaBonus(); const rs = $('rasc'), br = botao('Rascunho', () => { rs.hidden = !rs.hidden; br.textContent = rs.hidden ? 'Rascunho' : 'Fechar rascunho'; if (!rs.hidden) { risca(rs); rs.scrollIntoView({ block: 'nearest' }); } }, 'bt2'); ac.append(br);
  J.onkeydown = e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); const c = [...J.querySelectorAll('.mec input:not([readonly])')], v = c.slice(c.indexOf(e.target) + 1).find(x => !x.value); v ? v.focus() : verifica(); } };
  $('tit').focus({ preventScroll: true });
};
/* As idols do grupo dão os parabéns: três à primeira, uma nas outras vezes. */
const festa = (i, q) => {
  const nm = esc(S.nome), pool = X.S([...new Set([...faixas(), i])]).slice(0, q === 3 ? 3 : 1), k = X.P(q === 3 ? KOR.slice(0, 4) : KOR.slice(4)), f = X.P(q === 3 ? [`À primeira, ${nm}!`, `Que cabeça, ${nm}!`, `${nm}, os fãs estão ao rubro!`, `Vais direta para o palco, ${nm}!`, `${nm}, ensina-nos esse truque!`] : [`Conseguiste, ${nm}!`, `Não desististe, ${nm}!`, `É assim mesmo, ${nm}!`, `${nm}, foi por pouco mas foi!`]), d = document.createElement('div');
  d.className = 'festa'; d.innerHTML = `<div class="fl"><b class="ko">${k[0]}!</b> <b>${f}</b><small>${k[1]} quer dizer “${k[2]}”. ${A.IDOLS[pool[0] - 1].n}</small></div><div class="pl">${pool.map(x => A.gente({ ...A.IDOLS[x - 1].o, feliz: 1 })).join('')}</div>`; return d;
};
const risca = c => { if (c.dataset.on) return; c.dataset.on = 1; const k = devicePixelRatio || 1; c.width = c.clientWidth * k; c.height = c.clientHeight * k; const g = c.getContext('2d'); g.scale(k, k); g.lineWidth = 3; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#2b0b3a'; let p = 0; const at = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }; c.onpointerdown = e => { p = at(e); c.setPointerCapture(e.pointerId); }; c.onpointermove = e => { if (!p) return; const q = at(e); g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); p = q; }; c.onpointerup = c.onpointercancel = () => p = 0; };
const acaba = () => {
  const r = S.run, tot = X.sum(r.p.map(x => x || 0)), mx = r.q.length * 3, e = tot >= mx * .84 ? 3 : tot >= mx * .5 ? 2 : 1; S.run = null; const J = $('jogo'), bt = []; let h;
  if (r.k === 'fim') { const k = r.sh; const novoShow=!S.sh[k]; S.sh[k] = 1; if (novoShow) ganha([20, 30, 50][k], 'show:'+k); if (k === 2) S.fin = 1; grava(); inicio(); return concerto(k); }
  if (r.k === 'boba') {
    const certas = r.p.filter(Boolean).length, nova = certas===5 && !S.roupaBoba;
    if(nova) S.roupaBoba=true;
    h = `<h2>Treino do Boba concluído!</h2><p>Resolveste ${certas} de 5 desafios. À primeira e sem pistas: ${r.p.filter(x=>x===3).length}.</p>
    <p>${nova?'Ganhaste o conjunto Aurora! Experimenta-o no camarim.':S.roupaBoba?'Volta ao mapa para ver as próximas revisões.':'Resolve os cinco desafios num treino para ganhares o conjunto Aurora.'}</p>`;
    bt.push(botao('Voltar ao mapa',inicio));
    if(nova) bt.push(botao('Experimentar Aurora',()=>{inicio();camarim();},'bt2'));
  } else if (r.k === 'dia') { S.dia = hoje(); S.dias++; ganha(10, 'dia:'+S.dia); h = `<h2>Missão do dia cumprida!</h2><p>Mais 10 corações. Amanhã há outra.</p>`; bt.push(botao('Voltar ao mapa', inicio)); }
  else { const i = r.i, a = S.lv[i] || (S.lv[i] = []), nova = !a[r.l - 1], o = A.IDOLS[i - 1]; a[r.l - 1] = Math.max(a[r.l - 1] || 0, e); const f = nova && r.l === 1; if (nova) ganha(5, 'nivel:'+i+':'+r.l);
    h = `<h2>${f ? `Faixa recuperada: ${o.faixa}!` : `Nível ${NIV[r.l - 1]} concluído!`}</h2><div class="est" role="img" aria-label="${e} de 3 estrelas">${[1, 2, 3].map(x => ESTR(x <= e)).join('')}</div>${photocard(i, feitos(i))}<p>${f ? `A ${o.n} junta-se a ti. Em coreano, <span class="ko" style="font-size:22px">${o.w[0]}</span> (${o.w[1]}) quer dizer <b>${o.w[2]}</b>.` : nova ? `A photocard da ${o.n} ficou ${MOLD[r.l - 1]}.` : 'Treinar outra vez também conta, mas para ganhares corações precisas de desafios novos: experimenta outro nível ou o ensaio livre.'}${nova ? ' Mais 5 corações.' : ''}</p>`;
    if (faixas().length) { const b = botao(f ? 'Ouvir a canção até agora' : 'Ouvir a canção', () => { if (A.canta.a) { A.canta.para(); b.textContent = 'Ouvir outra vez'; } else if (A.canta.toca(faixas())) b.textContent = 'Parar'; }, 'bt2'); bt.push(b); } if (r.l < NN) bt.unshift(botao(`Nível ${NIV[r.l]}`, () => { A.canta.para(); comeca({ k: 'nivel', i, l: r.l + 1, q: fila(i, r.l + 1) }); }, 'bt2')); bt.unshift(botao('Voltar ao mapa', () => { A.canta.para(); inicio(); })); }
  grava(); J.innerHTML = `<article class="cart fimn" style="margin-top:20px">${h}<div class="acoes"></div></article>`; J.querySelector('.acoes').append(...bt); scrollTo(0, 0); confete(60); som('uau');
};
const concerto = k => {
  const fx = k === 0 ? faixas() : [1, 2, 3, 4, 5, 6, 7, 8], g = fx.map(i => A.gente({ ...A.IDOLS[i - 1].o, feliz: 1 })), m = g.length > 5 ? 4 : 0, b = g.slice(m), h = Math.ceil(b.length / 2), nm = esc(S.nome), gr = esc(S.grupo), n = 8 - faixas().length;
  const [t, p] = [['O Showcase foi um sucesso!', `${nm} e ${gr} encheram a primeira sala. ${n ? `Ainda ${n === 1 ? 'falta 1 faixa' : `faltam ${n} faixas`} para a canção ficar completa.` : 'E a canção já está completa: segue-se o Concerto esgotado.'}`], ['Bilhetes esgotados!', `As 8 faixas tocaram juntas pela primeira vez. ${S.sh[2] ? '' : 'Agora só falta o Grande Concerto: faz o nível Rookie nos 8 locais.'}`], ['A canção está salva!', `${nm} e ${gr} ganharam o Daesang, o grande prémio do ano. Foste tu que resolveste tudo.`]][k], pz = k === 2 && S.prize;
  const d = janela(''); d.className = ''; d.innerHTML = `<div class="show"><div class="palco">${m ? `<div class="fila">${g.slice(0, m).join('')}</div>` : ''}<div class="fila">${b.slice(0, h).join('')}${A.gente({ ...S.av, feliz: 1 }, 'eu')}${b.slice(h).join('')}</div><div class="chao"></div></div><h2>${t}</h2><p>${p}</p>${pz ? '<div class="premio"></div>' : ''}<div class="acoes" style="padding:0 20px;justify-content:center"></div></div>`;
  if (pz) d.querySelector('.premio').textContent = 'O teu tesouro: ' + S.prize; const bo = botao('Parar a música', () => { if (A.canta.a) { A.canta.para(); bo.textContent = 'Tocar a canção'; } else { A.canta.toca(fx); bo.textContent = 'Parar a música'; } }); d.querySelector('.acoes').append(bo); A.canta.toca(fx); confete(90);
};

/* ───────── Arranque ───────── */
$('n1').onclick = cancao; $('n2').onclick = album; $('n3').onclick = () => S.nome ? camarim() : boas(); $('n4').onclick = entraPais; $('n5').onclick = () => { querer = -1; S.nome ? loja() : boas(); };
const arranca = z => { try { const g = z?.S || JSON.parse(localStorage.getItem(KEY) || 'null'); if (g && g.v === 1) S = migra(g); } catch { falha = 1; } if(window.JDGame) S.h=JDGame.balance(); inicio(); if (z?.j && S.run) joga(); };
addEventListener('hashchange',visitaCasa);
const quente = window.claude?.hot; quente?.snapshot?.(() => ({ S, j: !$('jogo').hidden })); quente?.ready ? quente.ready(arranca) : arranca(quente?.data);
visitaCasa();
const ro = new ResizeObserver(() => { const w = $('mapa').clientWidth; if (w && Math.abs(w - ultimoW) > 2) mapa(); }); ro.observe($('mapa'));
}
