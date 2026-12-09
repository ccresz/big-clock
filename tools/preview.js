// Writes sample key SVGs and an HTML contact sheet: node tools/preview.js <outDir>
const fs = require('fs');
const path = require('path');
const { renderTime, renderDate } = require('../src/bin/render');

const out = process.argv[2] || 'preview';
fs.mkdirSync(out, { recursive: true });
const now = new Date(2026, 11, 8, 22, 11, 0);

const rows = ['oswald', 'barlow', 'bebas'].map((font) => [font, [
    ['Time', renderTime(now, { font })],
    ['Time, AM/PM hidden', renderTime(now, { font, ampm: 'hide' })],
    ['Full date', renderDate(now, { font })],
    ['Weekday', renderDate(now, { font, part: 'weekday' })],
    ['Date', renderDate(now, { font, part: 'monthdayyear' })],
    ['ddd|MMM d', renderDate(now, { font, part: 'custom', custom: 'ddd|MMM d', upper: true })],
]]);

let html = '<!DOCTYPE html><html><body style="background:#111;margin:0;padding:16px;font:14px Segoe UI;color:#aaa">';
for (const [font, samples] of rows) {
    html += `<div style="margin:4px 0 6px;color:#ddd;font-size:16px">${font}</div><div style="display:flex;gap:18px;margin-bottom:14px">`;
    for (const [label, svg] of samples) {
        html += `<div style="width:144px;text-align:center"><div style="border-radius:16px;overflow:hidden;width:144px;height:144px">${svg}</div><div style="margin-top:4px">${label}</div></div>`;
    }
    html += '</div>';
}
html += '</body></html>';
fs.writeFileSync(path.join(out, 'sheet.html'), html);

fs.writeFileSync(path.join(__dirname, '..', 'src', 'imgs', 'key-time.svg'), renderTime(now, {}));
fs.writeFileSync(path.join(__dirname, '..', 'src', 'imgs', 'key-date.svg'), renderDate(now, { part: 'custom', custom: 'ddd|MMM d', upper: true }));
console.log('ok');
