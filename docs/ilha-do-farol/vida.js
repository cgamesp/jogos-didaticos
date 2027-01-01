/* Vida na ilha: som, vozes, menu «Mais», primeiros minutos guiados, habitantes, pedidos e fotografia.
   Usa o estado e as funções do jogo (s, gather, modal…) e o motor 3D exposto em world.motor. */
(() => {
const HIS = window.Historias, { HIST, VIZ } = HIS, el = (t, c, h = '') => { const e = document.createElement(t); if (c) e.className = c; e.innerHTML = h; return e; };
const rpg = () => s.rpg, guarda = () => save();

/* ───────── Som: tudo sintetizado, sem ficheiros (as vozes são gravações) ───────── */
let C = null, sai, amb, mus, ef, mar, vento, obraAte = 0, pAve = 0, pMar = 0, pMus = 0, pObra = 0, comp = 0, baixo = false;
const comSom = () => !rpg().quiet, comMus = () => !rpg().semMusica, VA = () => comSom() ? .7 * (baixo ? .4 : 1) : 0, VM = () => comMus() ? .26 * (baixo ? .28 : 1) : 0;
const ruido = (sg, cast) => { const n = C.sampleRate * sg, b = C.createBuffer(1, n, C.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; if (cast) { l = (l + .03 * w) / 1.03; d[i] = l * 3.2; } else d[i] = w; } const k = C.sampleRate * .4 | 0; for (let i = 0; i < k; i++) { const a = i / k; d[i] = d[i] * a + d[n - k + i] * (1 - a); } return b; };
function abreSom() {
  if (C) { if (C.state !== 'running') C.resume(); return; }
  try { C = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  sai = C.createDynamicsCompressor(); sai.connect(C.destination); const g = v => { const q = C.createGain(); q.gain.value = v; q.connect(sai); return q; }; amb = g(VA()); ef = g(comSom() ? .7 : 0); mus = g(VM());
  const eco = C.createDelay(1), r = C.createGain(), lp = C.createBiquadFilter(); eco.delayTime.value = .42; r.gain.value = .3; lp.type = 'lowpass'; lp.frequency.value = 1700; mus.connect(eco); eco.connect(lp); lp.connect(r); r.connect(eco); r.connect(sai);
  const ciclo = (b, f, q, tipo) => { const z = C.createBufferSource(), G = C.createGain(), F = C.createBiquadFilter(); z.buffer = b; z.loop = true; z.loopEnd = b.duration - .4; F.type = tipo; F.frequency.value = f; F.Q.value = q; G.gain.value = 0; z.connect(F); F.connect(G); G.connect(amb); z.start(); return { g: G.gain, f: F.frequency }; };
  const c = ruido(5, 1); mar = ciclo(c, 420, .4, 'lowpass'); vento = ciclo(c, 300, .6, 'lowpass'); pMus = C.currentTime + .8; pAve = pMar = C.currentTime + 2; if (C.state !== 'running') C.resume();
}
const nota = (f, t, d, v, tipo = 'sine', onde = ef, at = .006) => { const o = C.createOscillator(), g = C.createGain(); o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(g); g.connect(onde); o.start(t); o.stop(t + d + .05); return o; };
const pancada = (t, v, f) => { const z = C.createBufferSource(), g = C.createGain(), F = C.createBiquadFilter(); z.buffer = pancada.b || (pancada.b = ruido(1, 0)); F.type = 'bandpass'; F.frequency.value = f; F.Q.value = 2; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0004, t + .09); z.connect(F); F.connect(g); g.connect(amb); z.start(t, Math.random() * .5, .12); };
const gaivota = (t, v) => { const n = 2 + Math.random() * 3 | 0; for (let i = 0; i < n; i++) { const q = t + i * .34, o = nota(1050 + Math.random() * 120, q, .3, v, 'sawtooth', gaivota.f || (gaivota.f = (() => { const F = C.createBiquadFilter(); F.type = 'bandpass'; F.frequency.value = 1700; F.Q.value = 1.4; F.connect(amb); return F; })()), .04); o.frequency.linearRampToValueAtTime(1500, q + .09); o.frequency.linearRampToValueAtTime(880, q + .3); } };
// música: dedilhado em seis tempos, como uma barca a balançar. De noite fica mais lenta e grave.
const AC = [[0, 7, 12, 16], [-3, 4, 9, 12], [5, 12, 17, 21], [-5, 7, 11, 14], [0, 7, 14, 16], [-8, 4, 11, 16], [-7, 5, 9, 12], [-5, 2, 7, 14]], ESC = [0, 2, 4, 7, 9, 12, 14, 16], hz = k => 174.6 * 2 ** (k / 12); let mel = 4;
function musica(t) {
  if (!comMus() || t < pMus - .4) return; const T = Math.max(pMus, t + .05), noite = s.rpg.wave || s.fog, b = noite ? .5 : .33, A = AC[comp % 8], tr = noite ? -5 : 0;
  nota(hz(A[0] - 12 + tr), T, b * 6.5, .17, 'sine', mus, .04); [0, 2, 3, 1, 3, 2].forEach((k, i) => { nota(hz(A[k] + tr), T + i * b, 1.5, i ? .10 : .13, 'triangle', mus, .004); nota(hz(A[k] + 12 + tr), T + i * b, .5, .025, 'sine', mus, .003); });
  if (!noite && (comp >> 2) % 3) for (const i of [0, 2, 3, 5]) if (Math.random() < .55) { mel = Math.max(1, Math.min(7, mel + [-2, -1, -1, 1, 1, 2][Math.random() * 6 | 0])); for (const q of [-3, 3]) nota(hz(ESC[mel] + 12) * (1 + q / 1800), T + i * b, b * 2.4, .03, 'triangle', mus, .07); }
  comp++; pMus = T + 6 * b;
}
setInterval(() => {
  if (!C || C.state !== 'running' || document.hidden || !window.world || !world.motor) return; const t = C.currentTime, m = world.motor, z = (a, v, k = .6) => a.setTargetAtTime(v, t, k), p = m.eu, dentro = m.dentro(), gruta = s.rpg.zone === 3;
  const dm = gruta ? 99 : s.rpg.zone ? 6 : Math.max(0, distMar(p.x, p.z)); z(mar.g, (dentro ? .05 : .5 * Math.max(0, 1 - dm / 95) ** 1.5 + .03) * (.6 + .4 * Math.sin(t * .6))); z(mar.f, 380 + 160 * Math.sin(t * .6)); z(vento.g, dentro ? 0 : (.05 + .07 * Math.min(1, Math.max(0, p.y / 25))) * (1 + .5 * Math.sin(t * .31)));
  if (comSom() && !dentro && !gruta) {
    if (t > pAve) { pAve = t + 6 + Math.random() * 12; if (!s.fog && !s.rpg.wave) { if (dm < 60) gaivota(t, .05 * (1 - dm / 70)); else for (let i = 0; i < 4; i++) { const f = 2400 + Math.random() * 1400, o = nota(f, t + i * .13, .09, .022, 'sine', amb, .01); o.frequency.linearRampToValueAtTime(f * 1.15, t + i * .13 + .07); } } }
    if (t > pObra) { const a = t < obraAte, perto = vila.some(v => v.faz === 'obra' && v.vis && Math.hypot(v.x - p.x, v.z - p.z) < 16); pObra = t + 1.1; if (a || perto || manuelPerto(p)) { const v = a ? .3 : .1; [0, .27, .54].forEach(d => pancada(t + d, v, 900 + Math.random() * 500)); pObra = t + 1.1 + Math.random() * (a ? .4 : 3); } }
  }
  musica(t);
}, 120);
const manuelPerto = p => !s.rpg.zone && world.motor.npcs[1] && Math.hypot(world.motor.npcs[1].g.position.x - p.x, world.motor.npcs[1].g.position.z - p.z) < 11;
const distMar = (x, z) => 175 * (1 - Math.hypot(x / 212, (z + 154) / 175)) * .8;
function volumes() { if (!C) return; const t = C.currentTime; amb.gain.setTargetAtTime(VA(), t, .15); ef.gain.setTargetAtTime(comSom() ? .7 : 0, t, .1); mus.gain.setTargetAtTime(VM(), t, .2); }
addEventListener('pointerdown', abreSom, true); addEventListener('keydown', abreSom, true); document.addEventListener('visibilitychange', () => { if (!C) return; if (document.hidden) { C.suspend(); cala(); } else C.resume(); });

/* ───────── Vozes gravadas ───────── */
const chave = (v, t) => { let h = 0x811c9dc5; for (const ch of v + '|' + t) for (let i = 0; i < ch.length; i++) h = Math.imul(h ^ ch.charCodeAt(i), 0x01000193) >>> 0; return h.toString(16).padStart(8, '0'); };
let audio2 = null, temVoz = new Set(window.VOZES || []);
function cala() { if (audio2) { audio2.pause(); audio2 = null; } baixo = false; volumes(); }
function diz(quem, t) { cala(); const k = chave(quem, t); if (rpg().quiet || !temVoz.has(k)) return; const a = audio2 = new Audio('vozes/' + k + '.mp3'); baixo = true; volumes(); a.onended = a.onerror = () => { if (audio2 === a) { audio2 = null; baixo = false; volumes(); } }; a.play().catch(() => a.onerror()); }
const ouvir = (q, t) => `<button class="ouvir" aria-label="Ouvir outra vez" onclick="vida.diz('${q}','${t.replace(/'/g, "\\'")}')"><svg viewBox="0 0 24 24" width="24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9Z" fill="currentColor"/><path d="M16 8q3 4 0 8M19 5q6 7 0 14" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg></button>`;

/* ───────── Faixa de fala (primeiros minutos e mudança de casa) ───────── */
const faixa = el('div', 'faixa'); faixa.hidden = true; document.body.appendChild(faixa); let segue = null;
function fala(L) { return new Promise(ok => { let i = 0; const mostra = () => { if (i >= L.length) { faixa.hidden = true; segue = null; cala(); return ok(); } const [q, t] = L[i++]; faixa.innerHTML = `<b>${VIZ[q][0]}</b><p>${t}</p><span>Continuar</span>`; faixa.hidden = false; diz(q, t); }; segue = mostra; mostra(); }); }
faixa.onclick = () => segue && segue(); addEventListener('keydown', e => { if (segue && (e.key === 'Enter' || e.key === ' ' || e.key.toLowerCase() === 'e')) { e.preventDefault(); e.stopPropagation(); segue(); } }, true);

/* ───────── Primeiros minutos ───────── */
const INI = ['A tempestade apagou o farol. Ainda bem que chegaste! Tu és a nova presidente da ilha.', 'Vem aí uma família no barco e não tem onde dormir. Vamos construir-lhe uma casa?'];
const MUD = ['Uma casa só para nós! Obrigada, presidente.', 'Dá para ver o mar do meu quarto! Posso ir explorar com o Floco?', 'Agora tens o mapa, a mochila e o caderno. Há mais gente à procura de casa nesta ilha.'];
const novato = () => !visitor && !rpg().guia && !n() && !has(1) || !visitor && rpg().guia === 1 && !has(1);
const passoG = () => !novato() ? '' : s.stock[0] < 1 ? 'arvore' : s.stock[1] < 1 ? 'pedra' : 'casa';
let seta = null, passoV = '', aMudar = false;
const TX = { arvore: ['Corta uma árvore', 'Anda com o joystick ou com as setas até à árvore da seta amarela. Depois toca em «Cortar árvore».'], pedra: ['Agora, a pedra', 'Já tens madeira! Segue a seta até à rocha e toca em «Extrair pedra».'], casa: ['Constrói a casa', 'Já tens tudo. Toca em «Construir».'] };
function alvoG() { const g = passoG(), m = world.motor; if (g !== 'arvore' && g !== 'pedra') return null; const k = g === 'pedra' ? 1 : 0; return rawNodes.filter(a => !s.cut[a.id] && a.m === k).sort((a, b) => Math.hypot(a.x - 0, a.z - 6) - Math.hypot(b.x - 0, b.z - 6))[0]; }

/* ───────── Habitantes ───────── */
// dia da ilha: cada habitante tem os seus passos e vai alternando entre eles
const GENTE = [
  { id: 'tomas', f: 'meteo', alt: .74, cab: 1.24, roupa: 0xffc36b, casa: 0, crianca: 1, r: ['escola', 'diversao', 'jardim', 'cais'] },
  { id: 'clara', f: 'biologa', alt: 1, cab: 1, roupa: 0xbfe3ff, casa: 0, r: ['saude', 'compras', 'jardim', 'cais'] },
  { id: 'bea', f: 'geologa', alt: .7, cab: 1.26, roupa: 0xff9fb8, casa: 1, crianca: 1, r: ['escola', 'jardim', 'diversao', 'cais'] },
  { id: 'joaquim', f: 'vigilante', alt: .98, cab: 1, roupa: 0x9db7c9, cabelo: 0xe9e6df, casa: 1, r: ['cais', 'compras', 'jardim', 'obra'] }];
const vila = []; let carregou = {}, dec = null, decK = '', sinos = [], rideT = 0;
const lares = () => s.lots.map((l, i) => l && (l[0] === 1 || isBlock(l[0])) ? i : -1).filter(i => i >= 0);
const frente = (i, extra = 1.1) => { const [x, z, d] = s.pos[i], h = funHalf(s.lots[i][0]), M = world.motor; for (const a of [0, .5, -.5, 1, -1, 1.57, -1.57, 3.14]) for (const e of [extra, extra + .8, extra + 1.6]) { const p = { x: x + Math.sin(d + a) * (h + e), z: z + Math.cos(d + a) * (h + e) }; if (M.livre(p.x, p.z)) return p; } return null; };
const lote = ts => { const a = s.lots.map((l, i) => l && ts.includes(l[0]) ? i : -1).filter(i => i >= 0); return a.length ? a[Math.random() * a.length | 0] : -1; };
function destino(v, k) {
  if (k === 'escola') { const i = lote([4]); return i < 0 ? null : { k, i, p: frente(i), dentro: 14, txt: 'nas aulas' }; }
  if (k === 'saude') { const i = lote([5]); return i < 0 ? null : { k, i, p: frente(i), dentro: 12 }; }
  if (k === 'compras') { const i = lote([2, 8]); return i < 0 ? null : { k, i, p: frente(i), fica: 7 }; }
  if (k === 'jardim') { const i = lote([3]); return i < 0 ? null : { k, i, p: frente(i, .3), fica: 10 }; }
  if (k === 'diversao') { const i = lote([29, 30, 31, 33, 34, 35, 36]); return i < 0 ? null : { k, i, p: frente(i, .6), anda: 16 }; }
  if (k === 'obra') { const i = lote([1, 2, 4, 5, 8, 9, 10]); return i < 0 ? null : { k, i, p: frente(i, .9), fica: 9 }; }
  if (k === 'cais') { const p = { x: (v.ix % 2 ? 1 : -1) * (.45 + v.ix * .12), z: 15.5 + v.ix * .7 }; return { k, p, fica: 9 }; }
  const c = lares(), i = c[Math.min(v.d.casa, c.length - 1)]; return i === undefined ? null : { k: 'casa', i, p: frente(i), dentro: 9 };
}
// caminho numa grelha de meio em meio metro? um metro chega para pessoas
function rota(a, b) {
  const L = world.motor.livre, st = { x: a.x, z: a.z, g: 0, i: 0, j: 0 }, ab = [st], visto = new Set(['0,0']), H = q => Math.hypot(q.x - b.x, q.z - b.z); let m = st;
  for (let k = 0; ab.length && k < 2600; k++) { let bi = 0; for (let q = 1; q < ab.length; q++) if (ab[q].f < ab[bi].f) bi = q; const p = ab.splice(bi, 1)[0]; if (H(p) < H(m)) m = p; if (H(p) < 1.05) { m = p; break; } for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const ky = (p.i + i) + ',' + (p.j + j); if (visto.has(ky)) continue; const x = p.x + i, z = p.z + j; if (!L(x, z) || !L(p.x + i / 2, p.z + j / 2)) { if (!L(x, z)) visto.add(ky); continue; } visto.add(ky); const g = p.g + Math.hypot(i, j); ab.push({ x, z, i: p.i + i, j: p.j + j, g, p, f: g + 1.3 * Math.hypot(x - b.x, z - b.z) }); } }
  if (H(m) > 2.2) return null; const r = [b]; for (let p = m; p.p; p = p.p) r.unshift(p); return r;
}
async function traz(d) {
  const M = world.motor; if (!window.models['p_' + d.f]) { const r = await fetch('gente/p_' + d.f + '.txt'); if (!r.ok) throw Error('gente'); window.models['p_' + d.f] = (await r.text()).trim(); }
  const o = await M.pessoa(d.f); o.g.scale.setScalar(d.alt); o.cab.scale.setScalar(d.cab); const ja = new Set(); o.g.traverse(q => { if (!q.isSkinnedMesh) return; q.castShadow = false; const mt = q.material; if (ja.has(mt)) return; ja.add(mt); const nm = q.userData.mat || ''; if (d.roupa && /roupa|tecido|camis|casac/.test(nm + q.name) && !/calc|bota|sapat/.test(q.name)) { mt.color && mt.color.multiply(new mt.color.constructor(d.roupa)); } if (d.cabelo && nm === 'cabelo') mt.color && mt.color.setHex(d.cabelo); });
  const sb = M.cil(o.g, 5399872, 0, .039, 0, .79, .015, .52); sb.castShadow = false; return o;
}
function povoa() {
  if (visitor || !window.world || !world.motor || aMudar || rpg().guia === 1) return; const k = lares().length; GENTE.forEach((d, ix) => { if (d.casa >= k || carregou[d.id]) return; carregou[d.id] = 1;
    traz(d).then(o => { const M = world.motor, v = { d, ix, o, x: 0, z: 0, faz: '', t: 0, rota: null, vis: true, passo: ix, m: null }; const c = destino(v, 'casa'); if (!c || !c.p) { carregou[d.id] = 0; return; } v.x = c.p.x; v.z = c.p.z; M.cena.add(o.g); vila.push(v); pontos(); }).catch(() => { carregou[d.id] = 2; }); });
}
function pontos() { // pontos de conversa: o mundo apaga-os sempre que se reconstrói
  const M = world.motor; if (!M || s.rpg.zone) return; for (const v of vila) { if (v.m && M.pts().includes(v.m)) continue; v.m = M.ponto(v.x, v.z, 1.9 * v.d.alt + .3, VIZ[v.d.id][0], () => conversa(v.d.id), 'viz_' + v.d.id, 2.1); }
}
const SEN = new Set();
function largaPasseio(v) { if (v.sobre) { v.sobre = null; const p = frente(v.dest.i, .6) || { x: v.x, z: v.z }; v.x = p.x; v.z = p.z; v.o.g.scale.setScalar(v.d.alt); } }
function anda(v, dt) {
  const M = world.motor, g = v.o.g, eu = M.eu, dist = Math.hypot(v.x - eu.x, v.z - eu.z), some = !!s.rpg.zone || !!s.rpg.wave || !!visitor; let vel = 0;
  if (some) { g.visible = false; largaPasseio(v); if (v.m) v.m.x = 9999; return; }
  if (dist > 5) v.par = 0; const junto = dist < 2.6 && v.vis && !v.sobre, perto = v.m && v.m === M.alvo() || junto && (v.par = (v.par || 0) + dt) < 7;
  if (v.sobre) { const P = M.parques().find(q => q.index === v.dest.i); v.t -= dt; if (!P || v.t < 0) { largaPasseio(v); v.dest = null; } else { const a = M.tempo() * (P.type === 30 ? .28 : P.type === 29 ? .72 : P.type === 31 ? .59 : P.type === 35 ? .27 : .51) + P.index, ps = P.model.pose(a, 0, null), w = P.root.localToWorld(ps.p.clone()); g.position.copy(w); g.rotation.y = ps.yaw + P.root.rotation.y; g.scale.setScalar(.72 * v.d.alt); g.visible = dist < 60; v.x = P.root.position.x; v.z = P.root.position.z; v.o.acenar = v.o.acenar || (Math.random() < .004 ? 1.5 : 0); if (g.visible) v.o.anima(dt, 0, { sentado: [29, 30, 31, 33, 34].includes(P.type) }); if (v.m) { v.m.x = 9999; } return; } }
  if (!v.dest) { const l = v.d.r; for (let k = 0; k < 5 && !v.dest; k++) { v.passo++; v.dest = destino(v, v.passo % 5 === 4 ? 'casa' : l[v.passo % 5]); } if (!v.dest || !v.dest.p) { v.dest = { k: 'para', p: { x: v.x, z: v.z }, fica: 6 }; } v.vis = true; v.rota = rota(v, v.dest.p); v.t = 0; if (!v.rota && dist > 24) { v.x = v.dest.p.x; v.z = v.dest.p.z; } if (!v.rota) v.rota = []; }
  if (perto) { const a = Math.atan2(eu.x - v.x, eu.z - v.z); g.rotation.y += Math.atan2(Math.sin(a - g.rotation.y), Math.cos(a - g.rotation.y)) * Math.min(1, dt * 6); if (!v.viu) { v.viu = 1; v.o.acenar = 1.5; } }
  else if (v.rota && v.rota.length) { const q = v.rota[0], dx = q.x - v.x, dz = q.z - v.z, r = Math.hypot(dx, dz), sp = (v.d.crianca ? 1.9 : 1.35) * Math.min(1, dt); if (dist > 9) v.viu = 0; if (r < .12 || r < sp) { v.rota.shift(); } else { v.x += dx / r * sp; v.z += dz / r * sp; vel = v.d.crianca ? 1.9 : 1.35; const a = Math.atan2(dx, dz); g.rotation.y += Math.atan2(Math.sin(a - g.rotation.y), Math.cos(a - g.rotation.y)) * Math.min(1, dt * 8); } }
  else { const D = v.dest; v.t += dt; v.faz = D.k; if (D.i !== undefined && !s.lots[D.i]) { v.dest = null; v.vis = true; return; } if (D.dentro) { v.vis = false; if (v.t > D.dentro) { v.vis = true; v.dest = null; v.faz = ''; } } else if (D.anda) { v.sobre = 1; v.t = D.anda; return; } else { if (D.i !== undefined) { const [x, z] = s.pos[D.i], a = Math.atan2(x - v.x, z - v.z); g.rotation.y += Math.atan2(Math.sin(a - g.rotation.y), Math.cos(a - g.rotation.y)) * Math.min(1, dt * 4); } else if (D.k === 'cais') g.rotation.y += (0 - g.rotation.y) * dt * 2; if (v.t > D.fica) { v.dest = null; v.faz = ''; } } }
  g.visible = v.vis && dist < 60; g.position.set(v.x, M.alto(v.x, v.z), v.z); g.scale.setScalar(v.d.alt); if (v.m) { v.m.x = v.vis ? v.x : 9999; v.m.z = v.z; } if (g.visible) v.o.anima(dt, vel);
  if (v.m && v.m.ui && Math.random() < .05) { const q = pedido(v.d.id) && !novato(), nm = VIZ[v.d.id][0] + (q ? ' precisa de ajuda' : ''); if (v.m.ui.textContent !== nm) { v.m.ui.textContent = nm; v.m.ui.classList.toggle('pede', !!q); } v.m.name = q ? 'Ajudar ' + VIZ[v.d.id][0] : 'Falar com ' + VIZ[v.d.id][0]; }
}

/* ───────── Pedidos com história ───────── */
const ped = () => { const p = rpg().ped; return p && typeof p === 'object' && p.f && typeof p.f === 'object' && !Array.isArray(p.f) && Number.isInteger(p.n) ? p : (rpg().ped = { f: {}, n: -9 }); };
const presente = q => ['rosa', 'manuel', 'ines'].includes(q) ? rpg().jobs[['rosa', 'manuel', 'ines'].indexOf(q)] > 0 : vila.some(v => v.d.id === q);
function pedido(q) { // um pedido por pessoa; depois de ajudar alguém há dois problemas de pausa
  const p = ped(); if (n() < p.n + 2 || !presente(q)) return null; const l = Object.keys(HIST).filter(k => HIST[k].q === q), k = Math.min(...l.map(k => p.f[k] || 0)); return l.find(x => (p.f[x] || 0) === k);
}
const CUMP = { tomas: ['Sabes que já dei três voltas à ilha a correr?', 'O Floco é o cão mais rápido do mundo!', 'Quando for grande, quero ser faroleiro.'], clara: ['Aqui respira-se muito melhor do que na cidade.', 'Não te esqueças de beber água quando andas ao sol.', 'O Tomás não fala de outra coisa senão do farol.'], bea: ['Hoje vi uma garça no cais. Fica muito quietinha.', 'Ando a desenhar todas as árvores da ilha.', 'O meu avô conhece as estrelas pelo nome.'], joaquim: ['Mar calmo, vento de norte. Vai estar bom dia.', 'No meu tempo, o farol via-se do continente.', 'A minha neta desenha melhor do que os mapas.'] };
function conversa(q) {
  if (visitor || s.rpg.wave) return; if (s.fog) return gather(0); const k = pedido(q), [nm, of] = VIZ[q];
  if (!k || novato()) { const t = CUMP[q][(n() + ped().n + Object.keys(ped().f).length) % 3]; modal(`<small>${of}</small><h2>${nm}</h2><p class="dito">${ouvir(q, t)}${t}</p>${btn('Até já!', 'closePane()', 'main')}`); diz(q, t); return; }
  mostraPedido(k);
}
function mostraPedido(k) { const H = HIST[k], [nm, of] = VIZ[H.q]; modal(`<small>${of} · Pedido de ajuda</small><h2>${nm}</h2><p class="dito">${ouvir(H.q, H.abre)}${H.abre}</p><p>Se ajudares, ganhas 4 moedas${ped().f[k] ? '.' : ' e uma lembrança para o cais: <b>' + H.e.toLowerCase() + '</b>.'}</p>${btn('Ajudar', `vida.ajuda('${k}')`, 'main')}${btn('Agora não', 'closePane()', 'light')}`); diz(H.q, H.abre); }
function ajuda(k) { if (s.fog) return gather(0); const H = HIST[k], r = () => { const p = ped(); p.f[k] = (p.f[k] || 0) + 1; p.n = n(); s.rpg.money += 4; setTimeout(() => { diz(H.q, H.fim); decora(); }, 500); return `${VIZ[H.q][0]}: «${H.fim}» +4 moedas.`; }; r.story = k; gather(H.m, false, H.i, r); }
function historia(k) { const H = HIST[k], d = s.dif || Math.min(3, 1 + Math.floor(s.stats[H.i][1] / 4)); for (let j = 0; j < 60; j++) { const ch = H.g(d), id = HIS.idP(ch); if (!s.seen.includes(id) && !s.shown.includes(id)) return { ch, id }; } return desafio(H.i, 1); }
// um problema destes, com outra roupagem, também aparece nas obras: assim ninguém fica sem os treinar
function variado(i) { const l = Object.keys(HIST).filter(k => HIST[k].i === i); return historia(l[Math.floor(Math.random() * l.length)]); }

/* ───────── Lembranças no cais, uma por cada pedido resolvido ───────── */
function decora() {
  const M = world.motor; if (!M) return; const f = ped().f, L = Object.keys(HIST).filter(k => f[k]), key = s.rpg.zone || visitor ? 'x' : L.join(); if (key === decK) return; decK = key; if (dec) { M.limpa(dec); dec = null; } sinos = []; if (!L.length || key === 'x') return; dec = M.grupo();
  const { caixa: B, cil: Q, cone: K, bola: O } = M, mad = 0x8f5f3a, lado = (sx, z) => { const g = M.grupo(dec); g.position.set(sx, M.alto(sx, z), z); return g; };
  const D = {
    desfile: () => { for (const x of [-2.3, 2.3]) for (let i = 0; i < 2; i++) Q(dec, mad, x, 1.5, 13.4 + i * 3.4, .1, 3, .1); for (let i = 0; i < 9; i++) for (const z of [13.4, 16.8]) { const q = K(dec, [0xe0524a, 0xf4bd4f, 0x3c8fb0, 0x5a9a5c][i % 4], -2 + i * .5, 2.72 - .34 * Math.sin((i + .5) / 9 * Math.PI), z, .3, .36, .06); q.rotation.z = Math.PI; } },
    cofre: () => { const g = lado(-3.3, 17); B(g, 0x7a4a25, 0, .3, 0, 1, .6, .66); B(g, 0xf1c04f, 0, .62, 0, .9, .08, .56); const t = B(g, 0x8a5730, 0, .92, -.34, 1, .2, .66); t.rotation.x = -1.1; B(g, 0xf1c04f, 0, .42, .34, .16, .2, .04); },
    tesouro: () => { const g = lado(3.5, 16.9); for (const x of [-.5, .5]) Q(g, mad, x, .6, 0, .1, 1.2, .1); B(g, 0xf3e2b6, 0, 1.25, 0, 1.4, .95, .07); B(g, 0xa83a3a, .3, 1.4, .05, .3, .07, .03).rotation.z = .8; B(g, 0xa83a3a, .3, 1.4, .05, .3, .07, .03).rotation.z = -.8; for (let i = 0; i < 4; i++) B(g, 0x2e6c86, -.5 + i * .17, 1 + i * .07, .05, .1, .05, .03); },
    portao: () => { const g = lado(-3.6, 13.2); for (const x of [-.55, .55]) { B(g, 0x2f7f8e, x, .62, 0, 1, 1.1, .1); B(g, 0xffe7a8, x, .62, .06, .8, .12, .03).rotation.z = x < 0 ? .7 : -.7; } },
    receita: () => { const g = lado(4.6, 13.3); B(g, mad, 0, .45, 0, 1.6, .9, .7); for (let i = 0; i < 6; i++) O(g, 0xd99a4e, -.55 + i * .22, 1, (i % 2) * .22 - .1, .3, .22, .22); for (const x of [-.75, .75]) Q(g, mad, x, 1.2, 0, .07, 1.6, .07); for (let i = 0; i < 6; i++) B(g, i % 2 ? 0xffffff : 0xe0524a, -.72 + i * .29, 2.02, .05, .29, .08, 1); },
    fatia: () => { const g = lado(5.6, 15.4); B(g, 0xa9713f, 0, .7, 0, 1.5, .1, .8); for (const z of [-.7, .7]) B(g, 0xa9713f, 0, .4, z, 1.5, .09, .3); for (const x of [-.5, .5]) B(g, mad, x, .35, 0, .1, .7, .7); Q(g, 0xffe3ea, 0, .84, 0, .5, .18, .5); O(g, 0xd7374b, 0, .97, 0, .13, .13, .13); },
    cesto: () => { const g = lado(-4.7, 13.5); Q(g, 0xb98a50, 0, .25, 0, .8, .5, .8); [[0xe04b43, -.2, 0], [0xf2b03c, .2, .1], [0x6aa84f, 0, -.2], [0xe04b43, .05, .2]].forEach(([c, x, z]) => O(g, c, x, .55, z, .3, .3, .3)); },
    promo: () => { const g = lado(-5.6, 15); for (const [x, y, z] of [[0, .28, 0], [.62, .28, .1], [.3, .78, .05]]) { O(g, 0xf0e4c8, x, y, z, .66, .6, .5); B(g, 0xc9463d, x, y, z + .25, .25, .14, .03); } },
    escala: () => { const g = lado(2.7, 12.9); Q(g, mad, 0, 1, 0, .12, 2, .12); [[1.75, .3, 0xf6d27a], [1.35, -.3, 0xa7d5df], [.95, .3, 0xf0a78b]].forEach(([y, x, c]) => B(g, c, x, y, .05, .95, .26, .07)); },
    cabras: () => { for (let i = 0; i < 2; i++) { const g = lado(-7.2 - i * 1.4, 12.2 + i); g.rotation.y = 1 + i; O(g, i ? 0xffffff : 0xb98a62, 0, .5, 0, .42, .42, .8); O(g, i ? 0xffffff : 0xb98a62, 0, .8, .45, .28, .3, .36); for (const x of [-.13, .13]) { for (const z of [-.25, .25]) Q(g, 0x5a4636, x, .17, z, .07, .36, .07); K(g, 0x6b5a48, x * .6, 1.03, .4, .07, .2, .07); } sinos.push([g, 'cabra', i]); } },
    vela: () => { const g = M.grupo(dec); g.position.set(-4.6, -.25, 23); B(g, 0xf7f3e6, 0, .1, 0, .9, .35, 2.1); B(g, 0x2f7f8e, 0, .3, 0, .96, .1, 2.15); Q(g, mad, 0, 1.5, 0, .08, 2.6, .08); const v = K(g, 0xffffff, 0, 1.6, .42, .06, 2.1, 1.1); sinos.push([g, 'barco', 0]); },
    luzes: () => { for (let i = 0; i < 12; i++) { const a = i / 11, q = O(dec, [0xffe08a, 0xffb86b, 0xfff3c4][i % 3], -1.72, 1.15 + .35 * Math.abs(Math.sin(a * 9.4)), 18 + a * 5.8, .17, .2, .17, 1); q.name = 'luz'; } for (let i = 0; i < 4; i++) Q(dec, mad, -1.72, .8, 18 + i * 1.95, .07, 1.5, .07); },
    conchas: () => { const g = lado(3, 14.2); B(g, 0xcdbd9a, 0, .28, 0, 1.6, .56, .36); for (let i = 0; i < 7; i++) O(g, [0xffd9cf, 0xfff3e0, 0xf3b7a7][i % 3], -.66 + i * .22, .62, 0, .19, .12, .2); },
    fosseis: () => { const g = lado(-2.9, 14.9); B(g, 0xe8dfc9, 0, .4, 0, 1.1, .8, .6); [[0x9c7bd0, -.3, .5], [0x6fc3d8, 0, .7], [0xe08bb5, .3, .45]].forEach(([c, x, h]) => K(g, c, x, .8 + h / 2, 0, .26, h, .26)); },
    caixas: () => { const g = lado(1.1, 13.1); [[0, .2, 0], [.66, .2, .05], [.32, .6, 0]].forEach(([x, y, z], i) => { B(g, 0xc79a5f, x + .9, y, z, .6, .36, .5); for (let j = 0; j < 3; j++) O(g, 0x9fc4cf, x + .75 + j * .15, y + .2, z, .1, .08, .36); }); },
    aves: () => { const g = lado(6.1, 13.6); for (const x of [-.6, .6]) Q(g, mad, x, .7, 0, .09, 1.4, .09); B(g, 0xfdfbf0, 0, 1.35, 0, 1.5, 1, .07); [.3, .62, .45, .2].forEach((h, i) => B(g, [0x3c8fb0, 0xe0524a, 0xf4bd4f, 0x5a9a5c][i], -.45 + i * .3, .95 + h / 2, .05, .2, h, .03)); },
    barco: () => { const g = lado(1.95, 17.4); Q(g, 0x33495a, 0, 1.1, 0, .1, 2.2, .1); B(g, 0x1f5f78, 0, 1.9, .04, .85, .6, .08); for (let i = 0; i < 3; i++) B(g, 0xffffff, 0, 2.05 - i * .16, .09, .62, .06, .02); },
    jornal: () => { const g = lado(5, 16.9); B(g, 0xc9463d, 0, .6, 0, .7, 1.1, .5); B(g, 0xffffff, 0, .75, .26, .5, .45, .03); for (let i = 0; i < 3; i++) B(g, 0x555555, 0, .88 - i * .12, .285, .38, .04, .01); } };
  for (const k of L) if (D[k]) try { D[k](); } catch (e) { console.error(k, e); }
}

/* ───────── A mudança: a família chega à casa nova ───────── */
async function mudanca(i) {
  aMudar = true; rpg().guia = 2; guarda(); document.body.classList.add('cena'); const M = world.motor, p = frente(i, 1.3) || { x: 0, z: 8 }, ini = [{ x: p.x + 5, z: p.z + 3.4 }, { x: p.x - 5, z: p.z + 3.4 }, { x: p.x, z: p.z + 6 }].find(q => M.livre(q.x, q.z)) || p, at = []; M.parar();
  try { for (const id of ['clara', 'tomas']) { const d = GENTE.find(g => g.id === id), o = await traz(d); carregou[id] = 1; M.cena.add(o.g); const v = { d, ix: GENTE.indexOf(d), o, x: ini.x + (id === 'tomas' ? .9 : 0), z: ini.z, vis: true, passo: GENTE.indexOf(d), m: null, t: 0 }; v.o.g.position.set(v.x, M.alto(v.x, v.z), v.z); at.push(v); } } catch (e) { console.error(e); } cenaAt = at;
  const meio = () => at.length ? { x: (at[0].x + p.x) / 2, y: M.alto(p.x, p.z), z: (at[0].z + p.z) / 2 } : { x: p.x, y: 0, z: p.z }; const c = meio(); M.camara({ x: c.x, y: c.y + .25, z: c.z, d: 6.4 });
  const fim = at.map((v, k) => ({ x: p.x + (k ? .85 : -.35), z: p.z + .3 })); await new Promise(ok => { const t0 = performance.now(); let ant = t0; const f = () => { const ag = performance.now(), dt = Math.min(.05, (ag - ant) / 1000); ant = ag; let tudo = true; at.forEach((v, k) => { const dx = fim[k].x - v.x, dz = fim[k].z - v.z, r = Math.hypot(dx, dz), sp = (k ? 2.3 : 1.9) * dt; if (r > .1) { tudo = false; v.x += dx / r * Math.min(r, sp); v.z += dz / r * Math.min(r, sp); v.o.g.rotation.y = Math.atan2(dx, dz); } v.o.g.position.set(v.x, M.alto(v.x, v.z), v.z); v.vel = r > .1 ? 1.9 : 0; }); if (tudo || ag - t0 > 9000) ok(); else setTimeout(f, 16); }; f(); });
  at.forEach(v => { v.vel = 0; v.o.g.rotation.y = Math.atan2(M.eu.x - v.x, M.eu.z - v.z); v.o.acenar = 2.5; }); await fala([['clara', MUD[0]], ['tomas', MUD[1]], ['rosa', MUD[2]]]); cenaAt = null; M.camara(null); document.body.classList.remove('cena'); vila.push(...at); aMudar = false; pontos(); draw(); dicaMenu();
}
let cenaAt = null;
function dicaMenu() { const m = $('mais'); m.classList.add('pulsa'); setTimeout(() => m.classList.remove('pulsa'), 9000); toast('Novo: Mapa, Mochila e Mais. Fala com os vizinhos, que têm pedidos para ti.'); }

/* ───────── Menu «Mais» ───────── */
const IC = { estrada: 'M7 21L10 3M17 21L14 3M12 5v3M12 11v3M12 17v3', vista: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5', destinos: 'M12 21Q5 13 5 9a7 7 0 0114 0q0 4-7 12ZM12 11.500a2.500 2.500 0 100-5 2.500 2.500 0 000 5', caderno: 'M6 3h12v18H6ZM6 7H4M6 12H4M6 17H4M10 8h5M10 12h5', foto: 'M4 7h4l2-3h4l2 3h4v12H4ZM12 16.500a3.500 3.500 0 100-7 3.500 3.500 0 000 7', album: 'M4 5h16v14H4ZM4 15l5-5 4 4 3-3 4 4', musica: 'M9 18V5l10-2v13M9 18a2.500 2.500 0 11-5 0 2.500 2.500 0 015 0M19 16a2.500 2.500 0 11-5 0 2.500 2.500 0 015 0', som: 'M4 9v6h4l5 4V5L8 9ZM17 9q2 3 0 6', ajuda: 'M9 9a3 3 0 116 0q0 2-3 3v2M12 18v.5' };
const ib = (k, t, js, sub = '') => `<button class="cmd opm" onclick="${js}"><svg viewBox="0 0 24 24" width="34" aria-hidden="true"><path d="${IC[k]}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><b>${t}</b>${sub ? `<span>${sub}</span>` : ''}</button>`;
function mais() {
  if (visitor || s.rpg.wave) return; const z = s.rpg.zone;
  modal(`<h2>Mais</h2><div class="opms">${z ? '' : ib('estrada', 'Estrada', "atlas('road')", 'Liga dois sítios')}${ib('destinos', 'Destinos', 'nav()', 'O Floco leva-te')}${ib('caderno', 'Caderno', 'book()', 'Missões e temas')}${ib('vista', world.longe() ? 'Vista próxima' : 'Vista ampla', 'closePane();world.wide()', 'Afasta a câmara')}${ib('foto', 'Fotografar', 'vida.foto()', 'Sem botões no ecrã')}${ib('album', 'Álbum', 'vida.album()', fotos().length + ' fotografias')}${ib('musica', 'Música', 'vida.liga(1)', comMus() ? 'Ligada' : 'Desligada')}${ib('som', 'Sons e vozes', 'vida.liga(0)', comSom() ? 'Ligados' : 'Desligados')}${ib('ajuda', 'Ajuda', 'help()', 'Todas as regras')}</div>`);
}
function liga(m) { if (m) rpg().semMusica = !rpg().semMusica; else { rpg().quiet = !rpg().quiet; cala(); } guarda(); if (m && comMus() && C) pMus = C.currentTime + .1; volumes(); mais(); }

/* ───────── Fotografia ───────── */
const KF = 'ilhaFarol.fotos', fotos = () => { try { const a = JSON.parse(localStorage.getItem(KF)); return Array.isArray(a) ? a.filter(x => typeof x === 'string' && x.startsWith('data:image/jpeg')) : []; } catch { return []; } };
const barra = el('div', 'fotobar', '<button data-k="pose">Pose</button><button data-k="menos" aria-label="Afastar">−</button><button data-k="tira" aria-label="Tirar fotografia"><i></i></button><button data-k="mais" aria-label="Aproximar">+</button><button data-k="sai">Sair</button>'); barra.hidden = true; document.body.appendChild(barra); const flash = el('div', 'flash'); document.body.appendChild(flash);
function foto() { if (s.rpg.wave) return; closePane(); cala(); document.body.classList.add('fotomodo'); barra.hidden = false; toast(''); }
function saiFoto() { document.body.classList.remove('fotomodo'); barra.hidden = true; world.motor.pose(0); draw(); }
const mini = (url, w) => new Promise(ok => { const i = new Image; i.onload = () => { const c = document.createElement('canvas'), k = w / i.width; c.width = w; c.height = Math.round(i.height * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', .8)); }; i.src = url; });
async function tira() { const u = world.motor.foto(); flash.classList.remove('on'); void flash.offsetWidth; flash.classList.add('on'); if (C && comSom()) { pancada(C.currentTime, .4, 2600); pancada(C.currentTime + .08, .3, 1800); } const a = fotos(); a.unshift(await mini(u, 900)); let ok = false; while (a.length > 12) a.pop(); while (a.length && !ok) { try { localStorage.setItem(KF, JSON.stringify(a)); ok = true; } catch { a.pop(); } } document.body.classList.add('guardou'); setTimeout(() => document.body.classList.remove('guardou'), 1600); }
barra.onclick = e => { const k = e.target.closest('button')?.dataset.k; if (k === 'tira') tira(); else if (k === 'sai') saiFoto(); else if (k === 'pose') world.motor.pose(); else if (k) world.zoom(k === 'mais' ? -1.6 : 1.6); };
function album() { const a = fotos(); modal(`<small>Ficam guardadas só neste aparelho</small><h2>O meu álbum</h2>${a.length ? `<div class="album">${a.map((u, i) => `<button onclick="vida.ver(${i})"><img src="${u}" alt="Fotografia ${i + 1}"></button>`).join('')}</div><p>Cabem 12. A mais antiga sai quando tiras outra.</p>` : '<p>Ainda não tens fotografias.</p>'}${btn('Fotografar', 'vida.foto()', 'main')}${btn('Voltar', 'vida.mais()', 'light')}`); }
function ver(i) { const a = fotos(); if (!a[i]) return album(); modal(`<h2>Fotografia</h2><img class="grande" src="${a[i]}" alt="Fotografia da ilha"><p></p><a class="cmd main guardar" download="ilha-do-farol.jpg" href="${a[i]}">Guardar no aparelho</a>${btn('Apagar', `vida.apaga(${i})`, 'light')}${btn('Voltar', 'vida.album()', 'light')}`); }
function apaga(i) { const a = fotos(); a.splice(i, 1); try { localStorage.setItem(KF, JSON.stringify(a)); } catch { } album(); }
addEventListener('keydown', e => { if (document.body.classList.contains('fotomodo')) { if (e.key === 'Escape') { e.stopPropagation(); saiFoto(); } else if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); tira(); } } }, true);

/* ───────── Ligações ao jogo ───────── */
let proxP = 0, prim = true;
window.vida = {
  diz, ajuda, historia, variado, mais, liga, foto, album, ver, apaga, pontos, novato, passoG, mudanca, conversa, mostraPedido, pedido, cala, falas: () => [...INI.map(t => ['rosa', t]), ['clara', MUD[0]], ['tomas', MUD[1]], ['rosa', MUD[2]], ...Object.values(HIST).flatMap(h => [[h.q, h.abre], [h.q, h.fim]]), ...Object.entries(CUMP).flatMap(([q, l]) => l.map(t => [q, t]))], chave, get vila() { return vila; }, get som() { return C; },
  obra: () => { if (C) obraAte = C.currentTime + 7; },
  fechou: () => { cala(); },
  passo(dt) { const M = world.motor; for (const v of vila) try { anda(v, dt); } catch (e) { console.error(e); v.dest = null; v.sobre = null; } if (cenaAt) cenaAt.forEach(v => v.o.anima(dt, v.vel || 0)); sinos.forEach(([g, t, i]) => { const c = M.tempo(); if (t === 'barco') { g.position.y = -.25 + .07 * Math.sin(c * 1.5); g.rotation.z = .05 * Math.sin(c * 1.3); } else g.rotation.x = .12 * Math.max(0, Math.sin(c * .7 + i * 2)); });
    document.body.classList.toggle('semacao', !M.perto()); const a = alvoG(); if (a && !seta) { seta = M.grupo(); const k = M.cone(seta, 0xffc72e, 0, 0, 0, .75, .95, .75); k.rotation.z = Math.PI; if (k.material.emissive) { k.material.emissive.set(0xffa200); k.material.emissiveIntensity = .7; } } const pg = passoG(); if (a && pg !== passoV && segue === null) { passoV = pg; M.vira(Math.atan2(M.eu.x - a.x, M.eu.z - a.z) + .25); } if (seta) { seta.visible = !!a && !s.rpg.zone; if (a) { const e = M.eu, r = Math.hypot(e.x - a.x, e.z - a.z) || 1, f = Math.min(1, r / 2) * (a.m ? .2 : .8); seta.position.set(a.x + (e.x - a.x) / r * f, M.alto(a.x, a.z) + (a.m ? 2.1 : 2.5) + .2 * Math.sin(M.tempo() * 4), a.z + (e.z - a.z) / r * f); seta.rotation.y += dt * 2; } } },
  hud() { if (!window.world || !world.motor) return; const g = passoG(), b = document.body; b.classList.toggle('guia', !!g); b.dataset.guia = g; if (g) { $('objective').innerHTML = `<small>Primeiros passos</small><b>${TX[g][0]}</b><span>${TX[g][1]}</span>`; $('objective').onclick = null; } if (prim && rpg().guia === 1 && has(1)) rpg().guia = 2; povoa(); decora(); pontos();
    if (prim) { prim = false; if (g && !rpg().guia && !n()) { rpg().guia = 1; guarda(); fala([['rosa', INI[0]], ['rosa', INI[1]]]); } } }
};
})();
