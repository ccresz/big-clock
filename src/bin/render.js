'use strict';
// Renders Big Clock keys as SVG (144x144). Letters are drawn as vector outlines taken from the
// bundled OFL fonts (fonts.js), so every key looks the same on any PC and text can be sized
// exactly to fill the key without being cut off.
const FONTS = require('./fonts');

const SIZE = 144;
const PAD = 8;
const SAFETY = 0.98;

function fontOf(key) {
    return FONTS[key] || FONTS.oswald;
}

// Font metrics as fractions of the font size.
function metrics(f) {
    return {
        cap: f.cap / 1000,
        digit: f.digit / 1000,
        desc: f.desc / 1000,
        line: (f.cap + Math.max(f.desc, 90) + 70) / 1000, // baseline-to-baseline
    };
}

function glyph(f, ch) {
    return f.glyphs[ch.codePointAt(0)] || f.glyphs[63]; // unknown -> "?"
}

function textWidth(str, f, size) {
    let w = 0;
    for (const ch of str) w += glyph(f, ch)[0];
    return (w * size) / 1000;
}

function run(x, y, str, f, size, color, anchor, opacity) {
    const w = textWidth(str, f, size);
    const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    let pen = 0;
    let paths = '';
    for (const ch of str) {
        const g = glyph(f, ch);
        if (g[1]) paths += `<path transform="translate(${pen} 0)" d="${g[1]}"/>`;
        pen += g[0];
    }
    const op = opacity != null ? ` fill-opacity="${opacity}"` : '';
    return `<g transform="translate(${x0.toFixed(2)} ${y.toFixed(2)}) scale(${(size / 1000).toFixed(5)})" fill="${color}"${op}>${paths}</g>`;
}

function background(style) {
    if (style === 'black') return `<rect width="${SIZE}" height="${SIZE}" fill="#000"/>`;
    let out =
        `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">` +
        `<stop offset="0" stop-color="#25252c"/><stop offset="1" stop-color="#0b0b0e"/></linearGradient></defs>` +
        `<rect width="${SIZE}" height="${SIZE}" fill="url(#bg)"/>`;
    if (style !== 'plain') {
        let d = '';
        for (let x = -SIZE; x < SIZE * 2; x += 9) d += `M${x} ${SIZE}L${x + SIZE * 0.7} 0`;
        out += `<path d="${d}" stroke="#fff" stroke-opacity="0.045" stroke-width="1" fill="none"/>`;
    }
    return out;
}

function svg(body, style) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">` +
        background(style) + body + '</svg>';
}

function anchorX(align) {
    if (align === 'left') return { x: PAD, anchor: 'start' };
    if (align === 'right') return { x: SIZE - PAD, anchor: 'end' };
    return { x: SIZE / 2, anchor: 'middle' };
}

// ---------------------------------------------------------------- fitting

// Best way to break `str` into 1..maxLines lines so the text is as large as possible.
// "|" forces a line break; no-break spaces keep words together.
function fitLines(str, f, W, H, maxLines) {
    const m = metrics(f);
    let candidates;
    if (str.includes('|')) {
        candidates = [str.split('|').map((s) => s.trim()).filter(Boolean)];
    } else {
        const words = str.split(/[ \t\r\n]+/).filter(Boolean);
        const n = words.length;
        candidates = [];
        const walk = (i, left, acc) => {
            if (left === 1) { candidates.push([...acc, words.slice(i).join(' ')]); return; }
            for (let j = i + 1; j <= n - (left - 1); j++) walk(j, left - 1, [...acc, words.slice(i, j).join(' ')]);
        };
        for (let L = 1; L <= Math.min(maxLines, n); L++) walk(0, L, []);
    }
    let best = null;
    for (const lines of candidates) {
        if (!lines.length) continue;
        const maxW = Math.max(...lines.map((l) => textWidth(l, f, 1000)));
        const desc = /[gjpqyQ,;()]/.test(lines[lines.length - 1]) ? m.desc : 0;
        const units = (lines.length - 1) * m.line + m.cap + desc;
        const size = Math.min((W * 1000) / maxW, H / units) * SAFETY;
        if (!best || size > best.size + 0.05) best = { lines, size, desc };
    }
    return best;
}

function drawBlock(fit, f, color, align, top, H) {
    const m = metrics(f);
    const { x, anchor } = anchorX(align);
    const s = fit.size;
    const blockH = (fit.lines.length - 1) * m.line * s + m.cap * s + fit.desc * s;
    let y = top + (H - blockH) / 2 + m.cap * s;
    let out = '';
    for (const l of fit.lines) { out += run(x, y, l, f, s, color, anchor); y += m.line * s; }
    return out;
}

// ---------------------------------------------------------------- time

function timeParts(now, s) {
    const h24 = now.getHours();
    const mm = String(now.getMinutes()).padStart(2, '0');
    if (s.hourFormat === '24') return { hh: String(h24).padStart(2, '0'), mm, ampm: '' };
    const h = h24 % 12 === 0 ? 12 : h24 % 12;
    return { hh: s.leadingZero ? String(h).padStart(2, '0') : String(h), mm, ampm: h24 < 12 ? 'AM' : 'PM' };
}

function timeRun(x, base, hh, mm, f, size, color, colonOn) {
    if (colonOn) return run(x, base, `${hh}:${mm}`, f, size, color, 'start');
    const wH = textWidth(hh, f, size);
    const wC = textWidth(':', f, size);
    return run(x, base, hh, f, size, color, 'start') +
        run(x + wH, base, ':', f, size, color, 'start', 0.15) +
        run(x + wH + wC, base, mm, f, size, color, 'start');
}

function renderTime(now, s = {}) {
    const f = fontOf(s.font);
    const m = metrics(f);
    const color = s.color || '#ffffff';
    const sub = s.subColor || '#b4bccd';
    const { hh, mm, ampm } = timeParts(now, s);
    const ampmPos = ampm ? (s.ampm || 'below') : 'hide';
    const colonOn = !s.blink || now.getSeconds() % 2 === 0;
    const W = SIZE - PAD * 2;
    const H = SIZE - PAD * 2;
    const tW = textWidth(`${hh}:${mm}`, f, 1000);
    let body = '';

    if (ampmPos === 'right') {
        const ratio = 0.34;
        const aW = textWidth(ampm, f, 1000) * ratio;
        const gap = 4;
        const size = Math.min(((W - gap) * 1000) / (tW + aW), H / m.digit) * SAFETY;
        const total = ((tW + aW) * size) / 1000 + gap;
        const x0 = (SIZE - total) / 2;
        const base = SIZE / 2 + (m.digit * size) / 2;
        body += timeRun(x0, base, hh, mm, f, size, color, colonOn);
        body += run(x0 + total, base, ampm, f, size * ratio, sub, 'end');
    } else if (ampmPos === 'below') {
        const aSize = 34;
        const gap = 9;
        const avail = H - m.cap * aSize - gap;
        const size = Math.min((W * 1000) / tW, avail / m.digit) * SAFETY;
        const blockH = m.digit * size + gap + m.cap * aSize;
        const top = (SIZE - blockH) / 2;
        const tx = (SIZE - (tW * size) / 1000) / 2;
        body += timeRun(tx, top + m.digit * size, hh, mm, f, size, color, colonOn);
        body += run(SIZE / 2, top + blockH, ampm, f, aSize, sub, 'middle');
    } else {
        const size = Math.min((W * 1000) / tW, H / m.digit) * SAFETY;
        const tx = (SIZE - (tW * size) / 1000) / 2;
        body += timeRun(tx, SIZE / 2 + (m.digit * size) / 2, hh, mm, f, size, color, colonOn);
    }
    return svg(body, s.background);
}

// ---------------------------------------------------------------- date

function fmt(now, opts) {
    return new Intl.DateTimeFormat(undefined, opts).format(now);
}

function customDate(now, pattern) {
    const tokens = {
        dddd: () => fmt(now, { weekday: 'long' }),
        ddd: () => fmt(now, { weekday: 'short' }),
        dd: () => String(now.getDate()).padStart(2, '0'),
        d: () => String(now.getDate()),
        MMMM: () => fmt(now, { month: 'long' }),
        MMM: () => fmt(now, { month: 'short' }),
        MM: () => String(now.getMonth() + 1).padStart(2, '0'),
        M: () => String(now.getMonth() + 1),
        yyyy: () => String(now.getFullYear()),
        yy: () => String(now.getFullYear()).slice(-2),
    };
    // [text in brackets] is kept literally
    return pattern.replace(/\[([^\]]*)\]|dddd|ddd|dd|d|MMMM|MMM|MM|M|yyyy|yy/g, (t, lit) => (lit !== undefined ? lit : tokens[t]()));
}

// Keep "December 8" / "8 December" together on one line when wrapping.
function bindMonthDay(str) {
    return str.replace(/(\p{L}+\.?) (\d{1,2})(?!\d)/gu, '$1 $2').replace(/(?<!\d)(\d{1,2}\.?) (\p{L}+)/gu, '$1 $2');
}

function rawDateText(now, s) {
    switch (s.part || 'full') {
        case 'weekday': return fmt(now, { weekday: 'long' });
        case 'weekdayMonthDay': return customDate(now, 'dddd|MMM d');
        case 'weekdayShort': return fmt(now, { weekday: 'short' });
        case 'monthday': return fmt(now, { month: 'long', day: 'numeric' });
        case 'monthdayyear': return fmt(now, { month: 'long', day: 'numeric', year: 'numeric' });
        case 'short': return fmt(now, { weekday: 'short', month: 'short', day: 'numeric' });
        case 'year': return String(now.getFullYear());
        case 'numeric': return fmt(now, { year: 'numeric', month: 'numeric', day: 'numeric' });
        case 'custom': return customDate(now, s.custom || 'dddd|MMMM d');
        default: return fmt(now, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    }
}

function dateText(now, s) {
    return bindMonthDay(rawDateText(now, s));
}

function renderDate(now, s = {}) {
    const f = fontOf(s.font);
    let str = dateText(now, s);
    if (s.upper) str = str.toUpperCase();
    const maxLines = Math.max(1, Math.min(4, parseInt(s.maxLines, 10) || 3));
    const W = SIZE - PAD * 2;
    const H = SIZE - PAD * 2;
    const fit = fitLines(str, f, W, H, maxLines);
    const body = fit ? drawBlock(fit, f, s.color || '#ffffff', s.align || 'center', PAD, H) : '';
    return svg(body, s.background);
}

module.exports = { renderTime, renderDate, dateText, fitLines, textWidth, FONTS };
