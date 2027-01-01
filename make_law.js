// สร้าง data/law.js เฉพาะมาตราที่เว็บพูดถึง: node make_law.js <all.json> [pages.json] [--audit]
const fs = require('fs'), fix = require('./law_fix.js'); global.window = {};
const F = fs.readdirSync('data').filter(f => f.endsWith('.js') && f !== 'law.js'), first = f => /^[uct]\d/.test(f);
for (const f of [...F.filter(first), ...F.filter(f => !first(f))]) eval(fs.readFileSync('data/' + f, 'utf8'));
const A = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), PG = JSON.parse(fs.readFileSync(process.argv[3], 'utf8')), FROM = { c: 'ccc', p: 'pc', r: 'crpc', w: 'cpc', k: 'con' };
const need = {}, miss = new Set(), log = [];
const see = (s, k, p) => { const plain = s.replace(/==/g, ''); for (const r of window.lawRefs(plain, k)) {
  const c = plain.slice(Math.max(0, r.i - 45), r.j + 25).replace(/\n/g, ' ');
  if (!r.law) { miss.add(`${k} ${r.law} ${r.a} | ${c}`); continue; }
  const T = A[FROM[r.law] || r.law], K = Object.keys(T), x = K.indexOf(r.a), y = r.b ? K.indexOf(r.b) : x;
  if (x < 0 || y < x || y - x > 40) { miss.add(`BAD ${k} ${r.law} ${r.a}-${r.b} | ${c}`); continue; }
  for (const n of K.slice(x, y + 1)) (need[r.law] ??= new Set()).add(n);
  log.push(`${k} ${r.law} ${r.a}${r.b ? '-' + r.b : ''} | ${c}`); } };
const walk = (o, k, p) => { if (typeof o === 'string') see(o, k, p); else if (o && typeof o === 'object') for (const i in o) walk(o[i], k, p + '.' + i); };
window.UNITS.forEach(u => walk(u, String(u.no), '')); window.CIVIL.forEach(u => walk(u, 'c' + u.no, ''));
for (const n of ['KEYS', 'EASY']) for (const k in window[n] || {}) walk(window[n][k], k, n);
for (const n of ['GUIDE', 'WRITE']) walk(window[n], 'c', n);
const out = {}; let n = 0;
for (const l in need) { out[l] = {}; for (const s of Object.keys(A[FROM[l] || l])) if (need[l].has(s)) { out[l][s] = fix(l + ' ' + s, A[FROM[l] || l][s]); n++; } }
const pg = {}; for (const s in PG) if (out.c[s]) { const m = {}; for (const [u, p] of PG[s]) (m[u] ??= new Set()).add(p); pg[s] = Object.entries(m).map(([u, p]) => `หน่วยที่ ${u} หน้า ${[...p].sort((a, b) => a - b).slice(0, 4).join(', ')}`).join(' · '); }
fs.writeFileSync('data/law.js', '// ตัวบทจากฐานข้อมูลสำนักงานคณะกรรมการกฤษฎีกา ฉบับปรับปรุงล่าสุด ณ 31 ธ.ค. 2569 สร้างด้วย make_law.js\nwindow.LAW = ' + JSON.stringify(out).replace(/"(\d+(?:\/\d+)?)":\[/g, '\n"$1":[') + ';\nwindow.LAWPG = ' + JSON.stringify(pg) + ';\n');
console.log(n, Object.entries(out).map(([l, o]) => l + ':' + Object.keys(o).length).join(' '), 'pages', Object.keys(pg).length, fs.statSync('data/law.js').size);
if (process.argv[4]) { console.log('MISS\n' + [...miss].join('\n')); fs.writeFileSync(process.argv[4], [...new Set(log)].join('\n')); }
