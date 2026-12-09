// Builds 1920x960 Marketplace pages from real key renders: node tools/marketing.js <outDir>
// Screenshot each page with a headless browser (see tools/marketing.ps1).
const fs = require('fs');
const path = require('path');
const { renderTime, renderDate } = require('../src/bin/render');

const out = process.argv[2] || 'marketing';
fs.mkdirSync(out, { recursive: true });
const now = new Date(2026, 11, 8, 22, 11, 0);

const K = 300;
function key(svg, caption) {
    return `<div class="k"><div class="bezel"><div class="face">${svg.replace('width="144" height="144"', `width="${K}" height="${K}"`)}</div></div>` +
        (caption ? `<div class="cap">${caption}</div>` : '') + '</div>';
}
function page(file, title, subtitle, keys, footer) {
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
body{margin:0;width:1920px;height:960px;overflow:hidden;font-family:'Segoe UI',sans-serif;color:#fff;
background:linear-gradient(180deg,#1e2028 0%,#0a0a0d 100%)}
h1{margin:0;padding-top:78px;text-align:center;font:600 80px 'Segoe UI Semibold','Segoe UI'}
h2{margin:14px 0 0;text-align:center;font:400 38px 'Segoe UI';color:#b4b4be}
.row{display:flex;justify-content:center;gap:64px;margin-top:70px}
.k{display:flex;flex-direction:column;align-items:center}
.bezel{background:#040406;border-radius:52px;padding:10px}
.face{width:${K}px;height:${K}px;border-radius:42px;overflow:hidden}
.cap{margin-top:26px;font:600 34px 'Segoe UI Semibold','Segoe UI';color:#cdcdd7}
.foot{position:absolute;bottom:64px;width:100%;text-align:center;font:400 36px 'Segoe UI';color:#a0a0ac}
</style></head><body><h1>${title}</h1><h2>${subtitle}</h2><div class="row">${keys.join('')}</div>` +
        (footer ? `<div class="foot">${footer}</div>` : '') + '</body></html>';
    fs.writeFileSync(path.join(out, file), html);
}

page('thumbnail-1920x960.html', 'Big Clock', 'The time and date as big as your keys allow', [
    key(renderTime(now, {})),
    key(renderDate(now, { part: 'weekdayMonthDay' })),
    key(renderDate(now, { part: 'year' })),
], 'Sized to fill the key  •  Never cut off  •  Works with Smart App Control');

page('gallery-2-layouts.html', 'Spread it across keys', 'Time on one key, the date on one or two more', [
    key(renderTime(now, { ampm: 'right' }), 'Time'),
    key(renderDate(now, { part: 'weekday' }), 'Weekday'),
    key(renderDate(now, { part: 'monthdayyear' }), 'Date'),
    key(renderDate(now, {}), 'Or all on one key'),
], null);

page('gallery-3-fonts.html', 'Pick your font', 'Condensed fonts that use the full height of the key', [
    key(renderTime(now, { font: 'oswald' }), 'Oswald'),
    key(renderTime(now, { font: 'barlow' }), 'Barlow Condensed'),
    key(renderTime(now, { font: 'bebas' }), 'Bebas Neue'),
], '12 or 24 hours  •  AM/PM below, after or hidden  •  Optional blinking colon');

page('gallery-4-dates.html', 'Show the date your way', 'Built-in formats or your own pattern', [
    key(renderDate(now, { part: 'weekdayMonthDay', font: 'bebas' }), 'Tuesday / Dec 8'),
    key(renderDate(now, { part: 'custom', custom: 'ddd|MMM d', upper: true }), 'Custom: ddd|MMM d'),
    key(renderDate(now, { part: 'numeric', font: 'barlow' }), 'Numeric'),
    key(renderDate(now, { part: 'monthday', background: 'black' }), 'Month and day'),
], 'Text color, background and alignment are adjustable too');

console.log('pages written to', out);
