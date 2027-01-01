// สร้างไฟล์แจ้งเตือนลงปฏิทิน plan-18.ics, plan-1930.ics, plan-21.ics จาก data/plan.js: node make_ics.js
const fs = require('fs'); global.window = {};
for (let i = 1; i <= 15; i++) eval(fs.readFileSync(`${__dirname}/data/c${i}.js`, 'utf8'));
eval(fs.readFileSync(__dirname + '/data/plan.js', 'utf8'));
const URL = 'https://tanaphon-create.github.io/law40101/#plan', Z = '20261230T000000Z';
const x = s => s.replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n');
const fold = l => { let o = '', n = 0; for (const c of l) { const b = Buffer.byteLength(c); if (n + b > 74) { o += '\r\n '; n = 1; } o += c; n += b; } return o; };
const at = (i, h, m) => new Date(Date.UTC(2026, 11, 31 + i, h - 7, m)).toISOString().replace(/[-:]|\.000/g, '');
const topic = a => { const m = /^es:(c\d+)-es-(\d+)/.exec(a); return m ? ` เรื่อง ${window.CIVIL.find(u => 'c' + u.no === m[1]).essay[m[2] - 1].t}` : ''; };
const ev = (id, i, h, m, min, t, d, al) => ['BEGIN:VEVENT', `UID:${id}@law40101-plan`, 'DTSTAMP:' + Z, 'DTSTART:' + at(i, h, m), 'DTEND:' + at(i, h, m + min), 'SUMMARY:' + x(t), 'DESCRIPTION:' + x(d + '\n\nเปิดแผน ' + URL), 'URL:' + URL, 'TRANSP:TRANSPARENT', ...al.flatMap(a => ['BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:' + a, 'DESCRIPTION:' + x(t), 'END:VALARM']), 'END:VEVENT'];
const chk = 'วันและเวลาจากตารางสอบรายวิชาของ มสธ. ดูเมื่อ 30 ธ.ค. 2569 ให้ยืนยันวันและสนามสอบของตัวเองในระบบ มสธ. อีกครั้ง';
for (const [name, h, m] of [['18', 18, 0], ['1930', 19, 30], ['21', 21, 0]]) {
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//law40101//plan//TH', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:แผนติวสอบ มสธ.', 'X-WR-TIMEZONE:Asia/Bangkok'];
  window.PLAN.forEach((p, i) => {
    if (!i || p.k === 'exam' || p.k === 'start') return;
    if (p.k === 'rest') return L.push(...ev('d' + i, i, 9, 0, 30, p.t, p.n, ['PT0M']));
    const min = p.do.reduce((s, d) => s + d[1], 0);
    L.push(...ev('d' + i, i, h, m, min, 'ติวสอบ: ' + p.t, p.do.map((d, j) => `${j + 1}. ${d[0]}${topic(d[2])}${d[1] ? ` (${d[1]} นาที)` : ''}`).join('\n'), ['PT0M']));
  });
  L.push(...ev('x1', 37, 9, 0, 180, 'สอบ 41214', chk, ['-P1D', '-PT2H30M']), ...ev('x2', 38, 9, 0, 180, 'สอบ 40101', chk, ['-P1D', '-PT2H30M']), ...ev('x3', 38, 13, 30, 180, 'สอบ 10151 ไทยศึกษา', chk, ['-PT1H']), 'END:VCALENDAR');
  fs.writeFileSync(`${__dirname}/plan-${name}.ics`, L.map(fold).join('\r\n') + '\r\n');
}
