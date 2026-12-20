#!/usr/bin/env node
// Gera os SVGs animados do README (preto + prata).
//   node scripts/build-assets.mjs
// Edite o bloco CONFIG abaixo e rode de novo.

import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
mkdirSync(OUT, { recursive: true });

// ───────────────────────────── CONFIG ─────────────────────────────
const USER = 'wkaiquedev';
const TAGLINE = 'if it runs, it can be reversed.';
const ROLES = ['LOW-LEVEL', 'REVERSE ENGINEERING', 'LUAU [Sometimes]']; // [..] sai mais apagado

// '*' = linguagem principal (chip prateado invertido)
const STACK = [
  ['core', ['*C', '*C++', 'x86-64 ASM', 'Dear ImGui']],
  ['reversing', ['IDA Pro', 'Ghidra', 'x64dbg', 'ReClass.NET', 'Cheat Engine']],
  ['scripting', ['*Luau', 'Lua', 'Python']],
  ['web', ['Node.js', 'Express', 'React', 'Vite', 'SQLite']],
  ['env', ['Windows', 'Visual Studio', 'CMake', 'Git']],
];

// O "about me" vive nos comentários do disassembly.
const ASM = [
  // offset, bytes, mnemonic, operands, comment
  ['1000', '48 89 5C 24 08', 'mov', 'qword ptr [rsp+8], rbx', ''],
  ['1005', '55', 'push', 'rbp', ''],
  ['1006', '48 8B EC', 'mov', 'rbp, rsp', ''],
  ['1009', '48 8D 0D F0 2F 00 00', 'lea', 'rcx, [s_native]', '; "C / C++"'],
  ['1010', 'E8 3B 01 00 00', 'call', 'load_core', ''],
  ['1015', '48 8D 0D E4 2F 00 00', 'lea', 'rcx, [s_focus]', '; "reverse engineering"'],
  ['101C', 'E8 9F 02 00 00', 'call', 'attach_process', ''],
  ['1021', '48 8D 0D D8 2F 00 00', 'lea', 'rcx, [s_now]', '; "luau"'],
  ['1028', 'E8 C3 04 00 00', 'call', 'hook_vm', ''],
  ['102D', '85 C0', 'test', 'eax, eax', ''],
  ['102F', '74 03', 'je', 'talk_less', '; always taken'],
  ['1031', 'C3', 'ret', '', ''],
];
// ──────────────────────────────────────────────────────────────────

const FONT = `'JetBrains Mono','Fira Code','Cascadia Code',Consolas,'SF Mono',Menlo,monospace`;
const K = {
  bg: '#0a0a0a', panel: '#0c0c0c', bar: '#101010', line: '#1c1c1c', grid: '#131313',
  dim: '#363636', mute: '#5c5c5c', mid: '#8f8f8f', silver: '#c0c0c0', hi: '#e8e8e8', white: '#ffffff',
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const f = (n) => +n.toFixed(4);
const svg = (w, h, title, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" role="img" aria-label="${esc(title)}" font-family="${FONT}">
<title>${esc(title)}</title>
${body}
</svg>
`;
const save = (name, data) => { writeFileSync(join(OUT, name), data); console.log('  assets/' + name); };

function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hex2 = (r) => Math.floor(r() * 256).toString(16).toUpperCase().padStart(2, '0');

// ───────────────────────────── HEADER ─────────────────────────────
function header() {
  const W = 1200, H = 340, LH = 20, N = 16, PERIOD = LH * N;

  const column = (x, anchor, seed) => {
    const r = rng(seed);
    const rows = Array.from({ length: N }, () => ({
      t: Array.from({ length: 8 }, () => hex2(r)).join(' '),
      c: r() < 0.14 ? '#4d4d4d' : '#232323',
    }));
    return [...rows, ...rows, ...rows]
      .map((row, i) => `<text x="${x}" y="${18 + i * LH}" fill="${row.c}" text-anchor="${anchor}">${row.t}</text>`)
      .join('');
  };

  // digitação
  const cw = 10.2, n = TAGLINE.length, phraseW = n * cw, total = 2 * cw + phraseW;
  const x0 = W / 2 - total / 2, px = x0 + 2 * cw, TY = 282;
  const kt = [0], wv = [0];
  for (let i = 1; i <= n; i++) { kt.push(f(0.06 + i * 0.012)); wv.push(f(i * cw)); }
  for (let i = n - 1; i >= 0; i--) { kt.push(f(0.82 + (n - i) * 0.004)); wv.push(f(i * cw)); }
  const typeAnim = (attr, offset) =>
    `<animate attributeName="${attr}" values="${wv.map((w) => f(w + offset)).join(';')}" keyTimes="${kt.join(';')}" calcMode="discrete" dur="10s" repeatCount="indefinite"/>`;

  const glitch = (id, fill, dx1, dx2) => `
  <g clip-path="url(#${id})"><text x="600" y="184" fill="${fill}" opacity="0">${esc(USER)}
    <animate attributeName="opacity" values="0;.9;0;.75;0;0" keyTimes="0;.6;.615;.88;.895;1" calcMode="discrete" dur="7s" repeatCount="indefinite"/>
    <animateTransform attributeName="transform" type="translate" values="0 0;${dx1} 0;0 0;${dx2} 0;0 0;0 0" keyTimes="0;.6;.615;.88;.895;1" calcMode="discrete" dur="7s" repeatCount="indefinite"/>
  </text></g>`;

  return svg(W, H, `${USER} — ${ROLES.join(', ').toLowerCase()}`, `<defs>
  <clipPath id="frame"><rect width="${W}" height="${H}" rx="16"/></clipPath>
  <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" stroke="${K.grid}"/></pattern>
  <radialGradient id="vig" cx=".5" cy=".5" r=".75">
    <stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".9"/>
  </radialGradient>
  <linearGradient id="fadeYg" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#000"/><stop offset=".3" stop-color="#fff"/><stop offset=".7" stop-color="#fff"/><stop offset="1" stop-color="#000"/>
  </linearGradient>
  <mask id="fadeY" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="url(#fadeYg)"/></mask>
  <linearGradient id="silver" x1="0" y1="0" x2="1" y2="0" spreadMethod="reflect">
    <stop offset="0" stop-color="#5a5a5a"/><stop offset=".35" stop-color="#b8b8b8"/><stop offset=".5" stop-color="#ffffff"/>
    <stop offset=".65" stop-color="#b8b8b8"/><stop offset="1" stop-color="#5a5a5a"/>
    <animateTransform attributeName="gradientTransform" type="translate" from="-1 0" to="1 0" dur="5s" repeatCount="indefinite"/>
  </linearGradient>
  <clipPath id="sliceA"><rect x="0" y="128" width="${W}" height="20"/></clipPath>
  <clipPath id="sliceB"><rect x="0" y="156" width="${W}" height="22"/></clipPath>
  <clipPath id="typeClip"><rect x="${f(px)}" y="260" width="${f(phraseW)}" height="32">${typeAnim('width', 0)}</rect></clipPath>
</defs>
<g clip-path="url(#frame)">
  <rect width="${W}" height="${H}" fill="${K.bg}"/>
  <rect width="${W}" height="${H}" fill="url(#grid)"/>

  <g mask="url(#fadeY)" font-size="12">
    <g>${column(28, 'start', 0xc0ffee)}
      <animateTransform attributeName="transform" type="translate" from="0 0" to="0 -${PERIOD}" dur="18s" repeatCount="indefinite"/></g>
    <g>${column(W - 28, 'end', 0xdead)}
      <animateTransform attributeName="transform" type="translate" from="0 -${PERIOD}" to="0 0" dur="22s" repeatCount="indefinite"/></g>
  </g>

  <rect width="${W}" height="${H}" fill="url(#vig)"/>

  <text x="600" y="98" font-size="12" fill="#474747" letter-spacing="3" text-anchor="middle">0x7FF61A2B0000 <tspan fill="${K.dim}">·</tspan> ${esc(USER)}.exe <tspan fill="${K.dim}">·</tspan> x64</text>

  <g font-size="80" font-weight="800" text-anchor="middle" letter-spacing="2">
    <text x="600" y="184" fill="url(#silver)">${esc(USER)}</text>${glitch('sliceA', K.white, -9, 7)}${glitch('sliceB', '#4a4a4a', 8, -6)}
  </g>

  <text x="600" y="230" font-size="15" fill="${K.mid}" letter-spacing="6" text-anchor="middle">${ROLES.map((r) => esc(r).replace(/\[(.*?)\]/g, `<tspan fill="${K.mute}">[$1]</tspan>`)).join(', ')}</text>

  <text x="${f(x0)}" y="${TY}" font-size="17" fill="${K.mute}">$</text>
  <text x="${f(px)}" y="${TY}" font-size="17" fill="${K.hi}" textLength="${f(phraseW)}" lengthAdjust="spacing" clip-path="url(#typeClip)">${esc(TAGLINE)}</text>
  <rect x="${f(px + phraseW + 2)}" y="266" width="10" height="20" fill="${K.hi}">
    ${typeAnim('x', px + 2)}
    <animate attributeName="opacity" values="1;0" dur="1s" calcMode="discrete" repeatCount="indefinite"/>
  </rect>

  <text x="56" y="${H - 22}" font-size="11" fill="#3d3d3d" letter-spacing="2">RIP 7FF61A2B1A3C</text>
  <circle cx="${W - 136}" cy="${H - 26}" r="3.5" fill="${K.silver}">
    <animate attributeName="opacity" values="1;.15;1" dur="1.6s" repeatCount="indefinite"/>
  </circle>
  <text x="${W - 56}" y="${H - 22}" font-size="11" fill="#6a6a6a" letter-spacing="2" text-anchor="end" textLength="70" lengthAdjust="spacing">ATTACHED</text>
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16" stroke="${K.line}"/>`);
}

// ───────────────────────────── DISASM ─────────────────────────────
function disasm() {
  const W = 1200, H = 430, N = ASM.length, DUR = `${f(N * 0.85)}s`;
  const Y0 = 92, LH = 24, SPLIT = 810, BAR = 392, BASE = '00007FF61A2B';

  const vis = (a, b) => {
    if (a === 0 && b === N) return '';
    let v, k;
    if (a === 0) { v = '1;0'; k = `0;${f(b / N)}`; }
    else if (b === N) { v = '0;1'; k = `0;${f(a / N)}`; }
    else { v = '0;1;0'; k = `0;${f(a / N)};${f(b / N)}`; }
    return `<animate attributeName="opacity" values="${v}" keyTimes="${k}" calcMode="discrete" dur="${DUR}" repeatCount="indefinite"/>`;
  };
  const timeline = (x, y, vals, base = K.mid, extra = '') => {
    const segs = [];
    vals.forEach((v, i) => {
      const c = i > 0 && v !== vals[i - 1] ? K.white : base;
      const last = segs[segs.length - 1];
      if (last && last.v === v && last.c === c) last.b = i + 1;
      else segs.push({ v, c, a: i, b: i + 1 });
    });
    return segs.map((s) => `<text x="${x}" y="${y}" fill="${s.c}" opacity="${s.a === 0 ? 1 : 0}"${extra}>${esc(s.v)}${vis(s.a, s.b)}</text>`).join('');
  };
  const steps = (fn) => Array.from({ length: N }, (_, i) => fn(i));

  // estado dos registradores antes de executar a linha i
  const regs = [
    ['RAX', steps((i) => (i < 5 ? '0000000000000000' : i < 7 ? '0000000000000001' : i < 9 ? '00000000000001F4' : '0000000000000000'))],
    ['RBX', steps(() => '0000000000000001')],
    ['RCX', steps((i) => (i < 4 ? '00000000000000FE' : i < 6 ? '00007FF61A2B4000' : i < 8 ? '00007FF61A2B4010' : '00007FF61A2B4020'))],
    ['RDX', steps(() => '00007FF61A2C0000')],
    ['RSP', steps((i) => (i < 2 ? '000000B8D9AFF6E8' : '000000B8D9AFF6E0'))],
    ['RBP', steps((i) => (i < 3 ? '000000B8D9AFF730' : '000000B8D9AFF6E0'))],
    ['RIP', steps((i) => BASE + ASM[i][0])],
  ];
  const rcxStr = steps((i) => (i < 4 ? '—' : i < 6 ? '"C / C++"' : i < 8 ? '"reverse engineering"' : '"luau"'));
  const zf = steps((i) => (i < 10 ? '0' : '1'));

  const code = ASM.map(([off, bytes, mn, ops, cm], i) => {
    const y = Y0 + i * LH;
    const strong = mn === 'call' || mn === 'ret';
    const flow = mn === 'call' || mn === 'je';
    return `<g>
    <text x="44" y="${y}" fill="#4a4a4a">${BASE.slice(0, 8)}<tspan fill="${K.dim}">\`</tspan>${BASE.slice(8)}${off}</text>
    <text x="200" y="${y}" fill="#3a3a3a">${bytes}</text>
    <text x="376" y="${y}" fill="${strong ? K.white : '#cfcfcf'}"${strong ? ' font-weight="700"' : ''}>${mn}</text>
    <text x="434" y="${y}" fill="${flow ? K.hi : K.mid}">${esc(ops)}</text>
    ${cm ? `<text x="614" y="${y}" fill="${cm.includes('"') ? '#9e9e9e' : '#4f4f4f'}" font-style="italic">${esc(cm)}</text>` : ''}
  </g>`;
  }).join('\n  ');

  const hl = steps((i) => `0 ${i * LH}`).join(';');
  const hlKt = steps((i) => f(i / N)).join(';');

  return svg(W, H, `${USER}::main — disassembly`, `<defs>
  <clipPath id="win"><rect width="${W}" height="${H}" rx="14"/></clipPath>
</defs>
<g clip-path="url(#win)" font-size="13">
  <rect width="${W}" height="${H}" fill="${K.panel}"/>
  <rect width="${W}" height="38" fill="${K.bar}"/>
  <path d="M0 38.5H${W}" stroke="${K.line}"/>
  <circle cx="24" cy="19" r="5.5" fill="#3a3a3a"/><circle cx="44" cy="19" r="5.5" fill="#555"/><circle cx="64" cy="19" r="5.5" fill="#7a7a7a"/>
  <text x="600" y="23" font-size="12" fill="#6a6a6a" text-anchor="middle" letter-spacing="1">${esc(USER)}.exe <tspan fill="${K.dim}">—</tspan> .text <tspan fill="${K.dim}">—</tspan> x64</text>

  <path d="M${SPLIT}.5 38V${BAR}" stroke="${K.line}"/>

  <!-- linha atual (step over) -->
  <g>
    <rect x="10" y="${Y0 - 16}" width="${SPLIT - 18}" height="22" fill="#fff" fill-opacity=".055"/>
    <rect x="10" y="${Y0 - 16}" width="2" height="22" fill="${K.silver}"/>
    <path d="M18 ${Y0 - 10}L26 ${Y0 - 5}L18 ${Y0}Z" fill="${K.hi}"/>
    <animateTransform attributeName="transform" type="translate" values="${hl}" keyTimes="${hlKt}" calcMode="discrete" dur="${DUR}" repeatCount="indefinite"/>
  </g>
  <circle cx="34" cy="${Y0 + 6 * LH - 5}" r="3.5" fill="#8a8a8a"/>

  <text x="44" y="64" fill="#6f6f6f">${esc(USER)}::main <tspan fill="${K.dim}">proc near</tspan></text>
  ${code}
  <text x="44" y="${Y0 + N * LH}" fill="#3a3a3a">${esc(USER)}::main endp</text>

  <!-- registradores -->
  <text x="832" y="64" font-size="11" fill="#4a4a4a" letter-spacing="3">REGISTERS</text>
  ${regs.map(([name, vals], k) => `<text x="832" y="${Y0 + k * LH}" fill="${K.mute}">${name}</text>${timeline(884, Y0 + k * LH, vals)}`).join('\n  ')}
  <text x="832" y="${Y0 + 7 * LH + 12}" fill="${K.mute}">ZF</text>${timeline(860, Y0 + 7 * LH + 12, zf)}
  <text x="890" y="${Y0 + 7 * LH + 12}" fill="${K.mute}">CF <tspan fill="${K.mid}">0</tspan>   SF <tspan fill="${K.mid}">0</tspan>   OF <tspan fill="${K.mid}">0</tspan></text>

  <path d="M832 ${Y0 + 8 * LH + 6}H${W - 24}" stroke="${K.line}"/>
  <text x="832" y="${Y0 + 9 * LH + 8}" font-size="11" fill="#4a4a4a" letter-spacing="3">[RCX] → STRING</text>
  ${timeline(832, Y0 + 10 * LH + 14, rcxStr, K.silver, ' font-size="16"')}

  <!-- status -->
  <rect y="${BAR}" width="${W}" height="${H - BAR}" fill="${K.bar}"/>
  <path d="M0 ${BAR}.5H${W}" stroke="${K.line}"/>
  <rect x="20" y="${BAR + 14}" width="9" height="9" fill="${K.silver}">
    <animate attributeName="opacity" values="1;.2;1" dur="1.4s" repeatCount="indefinite"/>
  </rect>
  <text x="38" y="${BAR + 23}" font-size="11" fill="${K.silver}" letter-spacing="2">PAUSED</text>
  <text x="112" y="${BAR + 23}" font-size="11" fill="${K.mute}" letter-spacing="1">step over <tspan fill="${K.mid}">[F10]</tspan></text>
  <text x="${W - 20}" y="${BAR + 23}" font-size="11" fill="#4a4a4a" letter-spacing="1" text-anchor="end">thread 0x1F4C · ${esc(USER)}.exe · x64</text>
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" stroke="${K.line}"/>`);
}

// ───────────────────────────── STACK ──────────────────────────────
function stack() {
  const W = 1200, TOP = 24, ROWH = 58, CH = 34, CX = 236, GAP = 12, CW = 9;
  const H = TOP * 2 + (STACK.length - 1) * ROWH + CH;
  const chips = [];
  let idx = 0;

  const rows = STACK.map(([label, items], r) => {
    const y = TOP + r * ROWH;
    let x = CX;
    const out = items.map((raw) => {
      const main = raw.startsWith('*');
      const name = main ? raw.slice(1) : raw;
      const tw = name.length * CW, w = tw + 36;
      chips.push(`<rect x="${x}" y="${y}" width="${w}" height="${CH}" rx="7"/>`);
      const delay = 0.15 + idx++ * 0.07, dur = delay + 0.5;
      const g = `<g>
    <rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${CH - 1}" rx="7" fill="${main ? '#e6e6e6' : '#111'}" stroke="${main ? '#ffffff' : '#2a2a2a'}"/>
    <text x="${x + 18}" y="${y + 22}" font-size="15" fill="${main ? K.bg : '#cfcfcf'}"${main ? ' font-weight="700"' : ''} textLength="${tw}" lengthAdjust="spacing">${esc(name)}</text>
    <animate attributeName="opacity" values="0;0;1" keyTimes="0;${f(delay / dur)};1" dur="${f(dur)}s" fill="freeze"/>
  </g>`;
      x += w + GAP;
      return g;
    }).join('');
    const lbl = `<text x="40" y="${y + 22}" font-size="12" fill="${K.dim}">0x${String(r).padStart(2, '0')}<tspan dx="14" fill="${K.mute}" letter-spacing="3">${esc(label.toUpperCase())}</tspan></text>`;
    const rule = `<path d="M200 ${y + CH / 2}H${CX - 14}" stroke="${K.line}"/>`;
    return lbl + rule + out;
  }).join('\n');

  return svg(W, H, 'stack', `<defs>
  <clipPath id="chips">${chips.join('')}</clipPath>
  <linearGradient id="shine" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </linearGradient>
</defs>
<rect width="${W}" height="${H}" rx="14" fill="${K.bg}"/>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" stroke="${K.line}"/>
${rows}
<g clip-path="url(#chips)">
  <rect x="-300" y="0" width="200" height="${H}" fill="url(#shine)" transform="skewX(-20)">
    <animate attributeName="x" values="-300;${W + 300};${W + 300}" keyTimes="0;.55;1" dur="5s" repeatCount="indefinite"/>
  </rect>
</g>`);
}

// ───────────────────────────── FOOTER ─────────────────────────────
function footer() {
  const W = 1200, H = 110, msg = '[ process exited with code 0x0 ]', tw = msg.length * 8.4;
  return svg(W, H, 'process exited with code 0x0', `<defs>
  <linearGradient id="rule" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="${K.silver}" stop-opacity="0"/><stop offset=".5" stop-color="${K.silver}" stop-opacity=".5"/><stop offset="1" stop-color="${K.silver}" stop-opacity="0"/>
  </linearGradient>
  <radialGradient id="glow"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
</defs>
<path d="M120 28.5H${W - 120}" stroke="url(#rule)"/>
<circle cx="120" cy="28.5" r="10" fill="url(#glow)">
  <animate attributeName="cx" values="120;${W - 120};120" dur="7s" repeatCount="indefinite"/>
  <animate attributeName="opacity" values="0;1;1;0;0;1;1;0" keyTimes="0;.06;.44;.5;.5;.56;.94;1" dur="7s" repeatCount="indefinite"/>
</circle>
<text x="${W / 2 - tw / 2}" y="76" font-size="14" fill="#5e5e5e" letter-spacing="0" textLength="${f(tw)}" lengthAdjust="spacing">${esc(msg)}</text>
<rect x="${f(W / 2 + tw / 2 + 8)}" y="63" width="9" height="17" fill="${K.silver}">
  <animate attributeName="opacity" values="1;0" dur="1s" calcMode="discrete" repeatCount="indefinite"/>
</rect>`);
}

console.log('gerando:');
save('header.svg', header());
save('disasm.svg', disasm());
save('stack.svg', stack());
save('footer.svg', footer());
