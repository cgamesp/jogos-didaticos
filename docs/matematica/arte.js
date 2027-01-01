/* Desenhos (personagens, locais) e a canção em 8 faixas. */
(() => {
const INK = '#2b0b3a', st = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const HAIR = {
  liso: ['<path d="M24 54Q18 10 60 10Q102 10 96 54L101 104Q90 112 80 103L82 60H38L40 103Q30 112 19 104Z"/>', ''],
  totos: ['<ellipse cx="17" cy="66" rx="14" ry="27"/><ellipse cx="103" cy="66" rx="14" ry="27"/><path d="M26 58Q20 12 60 12Q100 12 94 58Z"/>', '<circle cx="27" cy="44" r="5" fill="#ffe14a"/><circle cx="93" cy="44" r="5" fill="#ffe14a"/>'],
  bob: ['<path d="M22 78Q16 10 60 10Q104 10 98 78Q88 86 80 78V54H40V78Q32 86 22 78Z"/>', ''],
  rabo: ['<path d="M84 22Q118 8 114 48Q112 78 100 88Q104 56 86 40Z"/><path d="M26 58Q22 12 60 12Q98 12 94 58Z"/>', '<circle cx="89" cy="28" r="6" fill="#ff5fa2"/>'],
  coques: ['<circle cx="30" cy="17" r="15"/><circle cx="90" cy="17" r="15"/><path d="M26 60Q20 12 60 12Q100 12 94 60Z"/>', ''],
  curto: ['<path d="M25 56Q18 8 58 9Q104 4 95 56Q90 48 86 46H34Q28 48 25 56Z"/>', '']
};
const FRANJA = { curto: 'M30 50Q34 20 62 20Q88 20 91 50Q86 38 76 34Q58 42 44 34Q34 40 30 50Z', x: 'M29 54Q29 19 60 19Q91 19 91 54Q86 39 77 38Q72 45 61 40Q49 47 44 38Q34 40 29 54Z' };
const FIT = { uniforme: ['#ffffff', '#3a3df0', '#ff5fa2'], punk: ['#2b0b3a', '#ff5fa2', '#ffe14a'], galaxia: ['#3a3df0', '#7fd8ff', '#ffffff'], sol: ['#ffe14a', '#ff8a3c', '#ffffff'], morango: ['#ff5fa2', '#ffffff', '#e4002b'], lilas: ['#c9a6ff', '#7a4be0', '#ffffff'], dourado: ['#ffd23f', '#fff3b8', '#c98a00'], festa: ['#ff5fa2', '#ffe14a', '#ffffff'], noite: ['#2b0b3a', '#7a4be0', '#7fd8ff'], diamante: ['#dff7ff', '#b9c4ff', '#ff5fa2'] };
const ACC = {
  nada: '', micro: `<path d="M29 58Q24 74 44 74" fill="none" ${st}/><circle cx="46" cy="74" r="4" fill="${INK}"/>`,
  oculos: `<path d="M36 52h20v10q-10 8-20 0zM64 52h20v10q-10 8-20 0z" fill="${INK}"/><path d="M56 55h8" ${st}/>`,
  gato: `<path d="M30 26L28 2 48 14zM90 26L92 2 72 14z" fill="${INK}"/><path d="M33 17l-1-8 8 5zM87 17l1-8-8 5z" fill="#ff8fc0"/>`,
  estrela: '<path d="M88 12l4 8 9 1-6 6 2 9-9-4-8 4 1-9-6-6 9-1z" fill="#ffe14a" ' + st.replace('3', '2') + '/>',
  coroa: '<path d="M36 18L34-2 48 8 60-6 72 8 86-2 84 18Q60 10 36 18z" fill="#ffd23f" ' + st + '/><circle cx="60" cy="8" r="3.5" fill="#ff5fa2"/>',
  laco: '<path d="M60 14L42 4v20zM60 14L78 4v20z" fill="#ff5fa2" ' + st + '/><circle cx="60" cy="14" r="5" fill="#ff5fa2" ' + st + '/>'
};
ACC.fones = `<path d="M27 56Q22 14 60 14T93 56" fill="none" stroke="${INK}" stroke-width="10"/><path d="M27 56Q22 14 60 14T93 56" fill="none" stroke="#ffe14a" stroke-width="5"/><rect x="19" y="48" width="14" height="22" rx="7" fill="#ffe14a" ${st}/><rect x="87" y="48" width="14" height="22" rx="7" fill="#ffe14a" ${st}/>`;
ACC.borboleta = `<g transform="rotate(-18 34 22)" ${st}><path d="M34 22Q18 4 14 18T34 24ZM34 22Q50 4 54 18T34 24ZM34 24Q20 26 24 36T34 26ZM34 24Q48 26 44 36T34 26Z" fill="#7fd8ff"/></g>`;
ACC.aureola = `<ellipse cx="60" cy="1" rx="24" ry="7" fill="none" stroke="${INK}" stroke-width="9"/><ellipse cx="60" cy="1" rx="24" ry="7" fill="none" stroke="#ffe14a" stroke-width="4"/>`;
const PELE = ['#ffe0cc', '#f6c6a0', '#d99a6c', '#9a5f3c'];
const gente = (o, cls = '') => {
  const f = FIT[o.fit] || FIT.uniforme, h = HAIR[o.hair] || HAIR.liso, sk = PELE[o.skin || 0], hc = o.hc || '#2b0b3a', ls = o.ls || '#7fd8ff';
  return `<svg class="gente ${cls}" viewBox="-4 -10 132 166" aria-hidden="true">
<g fill="${hc}" ${st}>${h[0]}</g>
<g ${st}><path d="M44 126v22M76 126v22" stroke="${sk}" stroke-width="13"/><path d="M36 148h16M68 148h16" stroke="${f[1]}" stroke-width="10"/><g class="br"><path d="M82 94L104 78" stroke="${INK}" stroke-width="15"/><path d="M82 94L104 78" stroke="${sk}" stroke-width="9"/></g><path d="M38 94L22 112" stroke="${INK}" stroke-width="15"/><path d="M38 94L22 112" stroke="${sk}" stroke-width="9"/>
<path d="M42 86Q60 96 78 86L85 114H35Z" fill="${f[0]}"/><path d="${o.cal ? 'M35 111H85V136H63L60 124L57 136H35Z' : 'M36 111H84L95 131Q60 140 25 131Z'}" fill="${f[1]}"/></g><path d="M54 91l6 7 6-7v12l-6-4-6 4z" fill="${f[2]}"/>
<g class="br"><g ${st}><path d="M106 84L112 52" stroke-width="8" stroke="${INK}"/><path d="M106 84L112 52" stroke="#fff" stroke-width="4"/><circle cx="114" cy="42" r="12" fill="${ls}"/></g><path d="M114 35l2 5 5 .5-4 3.500 1 5-4-3-4 3 1-5-4-3.500 5-.5z" fill="#fff"/></g>
<circle cx="60" cy="56" r="33" fill="${sk}" ${st}/>${o.feliz ? `<path d="M39 62Q46 52 53 62M67 62Q74 52 81 62" fill="none" ${st} stroke-width="4"/>` : `<g fill="${INK}"><ellipse cx="46" cy="60" rx="5.500" ry="7"/><ellipse cx="74" cy="60" rx="5.500" ry="7"/></g><g fill="#fff"><circle cx="48" cy="57" r="2.200"/><circle cx="76" cy="57" r="2.200"/></g>`}<g fill="#ff7fa8" opacity=".65"><ellipse cx="37" cy="70" rx="6" ry="4"/><ellipse cx="83" cy="70" rx="6" ry="4"/></g>${o.feliz ? `<path d="M50 70H70Q69 84 60 84T50 70Z" fill="#c2185b" ${st}/><path d="M54 80Q60 75 66 80" stroke="#ff9ccb" stroke-width="4" fill="none" stroke-linecap="round"/>` : `<path d="M53 72Q60 ${o.mau ? 66 : 80} 67 72" fill="none" ${st}/>`}
<path d="${FRANJA[o.hair === 'curto' ? 'curto' : 'x']}" fill="${hc}" ${st}/>${h[1]}${ACC[o.acc] || ''}</svg>`;
};
const boba = (triste) => `<svg class="boba" viewBox="0 0 120 140" aria-hidden="true"><path d="M70 4L58 40" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M70 4L58 40" stroke="#3a3df0" stroke-width="7" stroke-linecap="round"/><path d="M22 44H98L87 126Q86 134 78 134H42Q34 134 33 126Z" fill="#ffd3a8" ${st}/><path d="M28 88h64l-5 38q-1 8-9 8H42q-8 0-9-8z" fill="#f2b27c"/><g fill="${INK}"><circle cx="44" cy="122" r="6"/><circle cx="58" cy="126" r="6"/><circle cx="73" cy="123" r="6"/><circle cx="51" cy="111" r="6"/><circle cx="67" cy="112" r="6"/><circle cx="81" cy="112" r="5"/></g><path d="M18 46Q18 26 60 26T102 46Z" fill="#fff" ${st}/><path d="M22 44H98L87 126Q86 134 78 134H42Q34 134 33 126Z" fill="none" ${st}/><g fill="${INK}"><ellipse cx="47" cy="68" rx="5" ry="6.500"/><ellipse cx="73" cy="68" rx="5" ry="6.500"/></g><g fill="#fff"><circle cx="49" cy="65.500" r="2"/><circle cx="75" cy="65.500" r="2"/></g><path d="M53 80Q60 ${triste ? 74 : 88} 67 80" fill="none" ${st}/><g fill="#ff7fa8" opacity=".8"><ellipse cx="37" cy="78" rx="5" ry="3.500"/><ellipse cx="83" cy="78" rx="5" ry="3.500"/></g><path d="M20 66Q14 14 60 14T100 66" fill="none" stroke="${INK}" stroke-width="12"/><path d="M20 66Q14 14 60 14T100 66" fill="none" stroke="#ffe14a" stroke-width="6"/><rect x="10" y="56" width="17" height="27" rx="8" fill="#ffe14a" ${st}/><rect x="93" y="56" width="17" height="27" rx="8" fill="#ffe14a" ${st}/></svg>`;

/* As 8 integrantes: uma por faixa da canção */
const IDOLS = [
  { n: 'Luma', k: '루마', papel: 'Líder', faixa: 'Bateria', w: ['안녕', 'annyeong', 'olá'], o: { hair: 'liso', hc: '#ff5fa2', fit: 'uniforme', acc: 'micro', skin: 0, ls: '#ffe14a' }, bg: '#7fd8ff' },
  { n: 'Haru', k: '하루', papel: 'Baixista', faixa: 'Baixo', w: ['하루', 'haru', 'um dia'], o: { hair: 'curto', hc: '#3a3df0', fit: 'punk', acc: 'nada', cal: 1, skin: 1, ls: '#ff8fc0' }, bg: '#ffe14a' },
  { n: 'Nabi', k: '나비', papel: 'Dançarina', faixa: 'Palmas', w: ['나비', 'nabi', 'borboleta'], o: { hair: 'totos', hc: '#ffb52e', fit: 'morango', acc: 'nada', skin: 2, ls: '#7fd8ff' }, bg: '#c9a6ff' },
  { n: 'Kori', k: '코리', papel: 'Teclista', faixa: 'Acordes', w: ['꿈', 'kkum', 'sonho'], o: { hair: 'bob', hc: '#2b0b3a', fit: 'sol', acc: 'estrela', skin: 0, ls: '#ff5fa2' }, bg: '#ff8fc0' },
  { n: 'Nuri', k: '누리', papel: 'Voz aguda', faixa: 'Arpejo', w: ['별', 'byeol', 'estrela'], o: { hair: 'coques', hc: '#7a4be0', fit: 'galaxia', acc: 'nada', skin: 3, ls: '#ffe14a' }, bg: '#ffd23f' },
  { n: 'Tami', k: '타미', papel: 'Voz principal', faixa: 'Melodia', w: ['노래', 'norae', 'canção'], o: { hair: 'rabo', hc: '#e4002b', fit: 'lilas', acc: 'nada', skin: 1, ls: '#7fd8ff' }, bg: '#7fd8ff' },
  { n: 'Tori', k: '토리', papel: 'Rapper', faixa: 'Sinos', w: ['춤', 'chum', 'dança'], o: { hair: 'curto', hc: '#ff8a3c', fit: 'galaxia', cal: 1, acc: 'oculos', skin: 2, ls: '#ff8fc0' }, bg: '#ff5fa2' },
  { n: 'Soli', k: '솔리', papel: 'A mais nova', faixa: 'Coro', w: ['화이팅', 'hwaiting', 'força!'], o: { hair: 'bob', hc: '#7fd8ff', fit: 'punk', acc: 'gato', skin: 0, ls: '#ffe14a' }, bg: '#ffe14a' }
];
const DJ = { cal: 1, hair: 'curto', hc: '#19c37d', fit: 'punk', acc: 'oculos', skin: 1, mau: 1, ls: '#8a8a99' };

/* Autocolantes dos 9 locais */
const S = [
  // 1 bateria
  `<path d="M34 40l34 8M166 34l-34 14" ${st} stroke-width="5"/><ellipse cx="40" cy="38" rx="34" ry="8" fill="#ffd23f" ${st} transform="rotate(-10 40 38)"/><ellipse cx="160" cy="34" rx="34" ry="8" fill="#ffd23f" ${st} transform="rotate(12 160 34)"/><path d="M42 44v88M158 40v92" ${st} stroke-width="5"/><rect x="58" y="44" width="38" height="30" rx="6" fill="#7fd8ff" ${st}/><rect x="104" y="44" width="38" height="30" rx="6" fill="#7fd8ff" ${st}/><circle cx="100" cy="102" r="40" fill="#e4002b" ${st}/><circle cx="100" cy="102" r="30" fill="#fff" ${st}/><path d="M100 118l-15-15q-7-9 2-14 8-3 13 5 5-8 13-5 9 5 2 14z" fill="#ff5fa2"/><path d="M60 20l34 24M140 16l-30 28" stroke="#ffb06b" stroke-width="7" stroke-linecap="round"/>`,
  // 2 palco das luzes
  `<path d="M50 34L18 122h58zM150 34l-26 88h58z" fill="#fff7b0"/><path d="M100 30L70 122h60z" fill="#ffe14a"/><path d="M22 18h156v16H22z" fill="${INK}"/><g ${st} fill="#3a3df0"><path d="M38 34h24l6 20H32zM88 34h24l6 20H82zM138 34h24l6 20h-36z"/></g><path d="M16 118h168l12 24H4z" fill="#7a4be0" ${st}/><path d="M16 118h168v8H16z" fill="#c9a6ff"/><path d="M100 78l6 13 14 1-11 9 4 14-13-8-13 8 4-14-11-9 14-1z" fill="#ff5fa2" ${st}/>`,
  // 3 café
  `<path d="M12 104L84 62l40 26v44H12z" fill="#ffd9ec" ${st}/><path d="M12 104l72-42 40 26-6 16z" fill="#ff5fa2" ${st}/><path d="M12 118h112" stroke="#fff" stroke-width="8"/><circle cx="82" cy="58" r="10" fill="#e4002b" ${st}/><path d="M156 12l-8 36" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M156 12l-8 36" stroke="#3a3df0" stroke-width="5" stroke-linecap="round"/><path d="M122 50h60l-8 84h-44z" fill="#ffd3a8" ${st}/><path d="M118 50q0-14 34-14t34 14z" fill="#fff" ${st}/><g fill="${INK}"><circle cx="138" cy="124" r="6"/><circle cx="152" cy="126" r="6"/><circle cx="166" cy="124" r="6"/><circle cx="145" cy="112" r="6"/><circle cx="160" cy="112" r="6"/></g>`,
  // 4 loja
  `<rect x="26" y="56" width="148" height="80" rx="6" fill="#fff" ${st}/><rect x="40" y="78" width="54" height="40" rx="4" fill="#7fd8ff" ${st}/><rect x="110" y="76" width="44" height="60" fill="#3a3df0" ${st}/><circle cx="118" cy="108" r="3.500" fill="#ffe14a"/><path d="M18 30h164l10 30H8z" fill="#ff5fa2" ${st}/><path d="M50 30l-6 30h32l3-30zM121 30l3 30h32l-6-30z" fill="#fff"/><path d="M8 60q0 14 18.400 14T45 60q0 14 18 14t18.500-14q0 14 18.500 14t18.500-14q0 14 18.500 14T155 60q0 14 18.500 14T192 60z" fill="#ffd9ec" ${st}/><path d="M56 98l8-8h18v18l-8 0z" fill="#ffe14a" ${st}/><rect x="70" y="8" width="60" height="22" rx="8" fill="#ffe14a" ${st}/><path d="M82 19h36" ${st}/>`,
  // 5 oficina do cenário
  `<path d="M8 26Q100 62 192 26" fill="none" ${st} stroke-width="4"/><g ${st}><path d="M20 31l30 11-22 26z" fill="#ff5fa2"/><path d="M56 43l32 5-19 27z" fill="#ffe14a"/><path d="M96 48l32-3-13 29z" fill="#3a3df0"/><path d="M136 43l30-9-8 32z" fill="#7fd8ff"/></g><path d="M34 138L150 138 34 76z" fill="#ffd23f" ${st}/><path d="M54 126h50l-50-27z" fill="#fff" ${st}/><path d="M50 138v-6M66 138v-6M82 138v-6M98 138v-6M114 138v-6M130 138v-6" ${st}/><path d="M146 126l34-44 12 9-34 44-15 5z" fill="#ff8a3c" ${st}/><path d="M146 126l-3 14 15-5z" fill="#fff" ${st}/>`,
  // 6 sala de dança
  `<path d="M52 50V28q0-10 10-10h76q10 0 10 10v22" fill="none" ${st} stroke-width="7"/><rect x="14" y="46" width="172" height="90" rx="14" fill="#c9a6ff" ${st}/><circle cx="54" cy="96" r="29" fill="${INK}"/><circle cx="54" cy="96" r="18" fill="#ff5fa2"/><circle cx="54" cy="96" r="7" fill="#fff"/><circle cx="146" cy="96" r="29" fill="${INK}"/><circle cx="146" cy="96" r="18" fill="#ff5fa2"/><circle cx="146" cy="96" r="7" fill="#fff"/><rect x="82" y="60" width="36" height="24" rx="4" fill="#ffe14a" ${st}/><path d="M86 122v-12M93 122v-20M100 122v-9M107 122v-24M114 122v-14" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  // 7 lightsticks
  `<g transform="rotate(-18 60 90)"><rect x="52" y="78" width="18" height="58" rx="8" fill="#fff" ${st}/><path d="M61 14l25 14v30L61 74 36 58V28z" fill="#7fd8ff" ${st}/><path d="M61 14v26m0 34V40m0 0L36 28m25 12l25-12" ${st} stroke-width="2.500"/><path d="M61 40L36 28v30l25 16z" fill="#fff" opacity=".45"/></g><g transform="rotate(16 140 90)"><rect x="131" y="78" width="18" height="58" rx="8" fill="#3a3df0" ${st}/><path d="M140 10l30 62h-60z" fill="#ff8fc0" ${st}/><path d="M140 10l8 62M110 72h60" ${st} stroke-width="2.500"/><path d="M140 10l-30 62h38z" fill="#fff" opacity=".4"/></g><path d="M100 96l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#ffe14a" ${st}/>`,
  // 8 rádio
  `<rect x="98" y="92" width="20" height="44" fill="#7fd8ff" ${st}/><rect x="124" y="66" width="20" height="70" fill="#ffe14a" ${st}/><rect x="150" y="36" width="20" height="100" fill="#ff5fa2" ${st}/><path d="M56 88v36M34 136h44" ${st} stroke-width="7"/><rect x="34" y="18" width="44" height="72" rx="22" fill="#fff" ${st}/><path d="M34 42h44M34 54h44M34 66h44M48 20v68M64 20v68" stroke="${INK}" stroke-width="2"/><path d="M34 58h44v10q0 22-22 22T34 68z" fill="#3a3df0" ${st}/><path d="M22 54v12q0 36 34 36t34-36V54" fill="none" ${st} stroke-width="5"/>`,
  // 9 arena
  `<path d="M58 60L20 4M100 48V0M142 60l38-56" stroke="#ffe14a" stroke-width="12" stroke-linecap="round"/><path d="M8 130Q8 48 100 48t92 82z" fill="#ff5fa2" ${st}/><path d="M50 62Q34 92 34 130M150 62q16 30 16 68M100 48v82" fill="none" stroke="#fff" stroke-width="4"/><path d="M4 126h192v16H4z" fill="${INK}"/><path d="M76 142v-26q0-18 24-18t24 18v26z" fill="#ffe14a" ${st}/><path d="M100 60l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#fff" ${st}/>`
];
const local = i => `<svg class="local" viewBox="-8 -10 216 164" aria-hidden="true"><g stroke="#fff" stroke-width="15" stroke-linejoin="round" stroke-linecap="round" fill="#fff" class="orla">${S[i - 1].replace(/stroke="[^"]*"/g, '').replace(/stroke-width="[^"]*"/g, '').replace(/fill="none"/g, 'fill="none" stroke="#fff"')}</g>${S[i - 1]}</svg>`;

/* ───────── A canção: 8 faixas, 4 compassos, 120 bpm ───────── */
let ctx, ganhoG, vol = .5, out, timer, step = 0, next = 0, on = new Set(), noise, cb;
const hz = m => 440 * 2 ** ((m - 69) / 12);
const CH = [[65, 69, 72, 76], [67, 71, 74, 79], [64, 67, 71, 74], [69, 72, 76, 79]], ROOT = [41, 43, 40, 45];
const MEL = [[[0, 76, 2], [3, 74, 1], [4, 72, 2], [6, 69, 2], [8, 72, 3], [12, 74, 2], [14, 76, 2]], [[0, 74, 3], [4, 71, 2], [6, 67, 2], [8, 71, 3], [12, 74, 4]], [[0, 71, 2], [3, 72, 1], [4, 74, 2], [6, 76, 2], [8, 79, 3], [12, 76, 2], [14, 74, 2]], [[0, 72, 3], [4, 69, 2], [6, 72, 2], [8, 76, 6]]];
const init = () => { if (ctx) return; ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createDynamicsCompressor(); const g = ganhoG = ctx.createGain(); g.gain.value = vol; out.connect(g).connect(ctx.destination); noise = ctx.createBuffer(1, ctx.sampleRate * .4, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; };
const env = (t, v, a, len) => { const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + len); g.connect(out); return g; };
const tom = (m, t, len, type, v, { a = .008, cut, det = 0 } = {}) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = hz(m); o.detune.value = det; let g = env(t, v, a, len); if (cut) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; f.connect(g); g = f; } o.connect(g); o.start(t); o.stop(t + len + .02); };
const chi = (t, v, len, type, f) => { const s = ctx.createBufferSource(), q = ctx.createBiquadFilter(); s.buffer = noise; q.type = type; q.frequency.value = f; s.connect(q).connect(env(t, v, .002, len)); s.start(t); s.stop(t + len + .02); };
const bombo = t => { const o = ctx.createOscillator(), g = env(t, .9, .003, .28); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + .12); o.connect(g); o.start(t); o.stop(t + .3); };
const S16 = .125;
const FX = [
  (b, s, t) => { if (s % 4 === 0) bombo(t); if (s % 4 === 2) chi(t, .16, .05, 'highpass', 8000); if (b === 3 && s > 11) chi(t, .2, .08, 'bandpass', 1800); },
  (b, s, t) => { if (s % 2 === 0 && s % 8 !== 0 || s === 0) tom(ROOT[b] + (s % 8 === 6 ? 12 : 0), t, .22, 'sawtooth', .32, { cut: 520 }); },
  (b, s, t) => { if (s % 8 === 4) { chi(t, .5, .14, 'bandpass', 1500); chi(t + .012, .3, .1, 'bandpass', 2100); } if (s === 15) chi(t, .2, .06, 'bandpass', 2600); },
  (b, s, t) => { if ([0, 3, 6, 10, 13].includes(s)) CH[b].forEach(m => tom(m, t, .2, 'square', .045, { cut: 2400 })); },
  (b, s, t) => tom(CH[b][[0, 2, 1, 3][s % 4]] + 12, t, .13, 'triangle', .1),
  (b, s, t) => MEL[b].forEach(([q, m, l]) => { if (q === s) { tom(m, t, l * S16 * .95, 'sawtooth', .13, { a: .015, cut: 3000 }); tom(m, t, l * S16 * .95, 'square', .05, { a: .015, cut: 2600, det: 8 }); } }),
  (b, s, t) => { const q = { 2: 3, 7: 2, 10: 1 }[s]; if (q !== undefined) { tom(CH[b][q] + 24, t, .7, 'sine', .11, { a: .002 }); tom(CH[b][q] + 36, t, .3, 'sine', .03, { a: .002 }); } },
  (b, s, t) => { if (s === 0) CH[b].slice(0, 3).forEach((m, i) => [-7, 7].forEach(d => tom(m, t, 1.95, 'sawtooth', .035, { a: .25, cut: 1100, det: d + i }))); }
];
const canta = {
  toca(set, f) { try { init(); ctx.resume(); } catch { return false; } on = new Set(set); cb = f; if (timer) return true; step = 0; next = ctx.currentTime + .06; timer = setInterval(() => { while (next < ctx.currentTime + .14) { const b = Math.floor(step / 16) % 4, s = step % 16; on.forEach(i => FX[i - 1]?.(b, s, next)); const k = step; setTimeout(() => cb?.(k % 64), Math.max(0, (next - ctx.currentTime) * 1000)); step++; next += S16; } }, 30); return true; },
  para() { clearInterval(timer); timer = 0; cb = null; }, muda(set) { on = new Set(set); }, vol(v) { vol = v; if (ganhoG) ganhoG.gain.value = v; }, get a() { return !!timer; },
  som(k) { try { init(); ctx.resume(); } catch { return; } const t = ctx.currentTime + .01; if (k === 'ok') [72, 76, 79, 84].forEach((m, i) => tom(m, t + i * .07, .22, 'triangle', .22)); if (k === 'no') [64, 60].forEach((m, i) => tom(m, t + i * .12, .2, 'triangle', .18)); if (k === 'tic') tom(88, t, .05, 'triangle', .08); if (k === 'uau') [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => tom(m, t + i * .08, .5, 'square', .07, { cut: 3000 })); }
};
window.Arte = { gente, boba, local, IDOLS, DJ, HAIR, FIT, ACC, PELE, canta };
})();
