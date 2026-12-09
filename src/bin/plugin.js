'use strict';
// Big Clock - Stream Deck plugin. Pure JavaScript, run by Stream Deck's bundled Node.js,
// so there is no executable of our own (nothing for Smart App Control to block).
const { renderTime, renderDate } = require('./render');

const args = {};
for (let i = 2; i < process.argv.length - 1; i++) {
    if (process.argv[i].startsWith('-')) args[process.argv[i].slice(1)] = process.argv[i + 1];
}

const TIME = 'com.ccresz.big-clock.time';
const keys = new Map(); // context -> { action, settings, last }
const ws = new WebSocket(`ws://127.0.0.1:${args.port}`);

function send(obj) {
    if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(obj));
}

function draw(ctx, k, now, force) {
    let svg;
    try {
        svg = k.action === TIME ? renderTime(now, k.settings) : renderDate(now, k.settings);
    } catch (e) {
        console.error('render failed', e);
        return;
    }
    if (!force && svg === k.last) return; // only send when the picture changes
    k.last = svg;
    send({ event: 'setImage', context: ctx, payload: { image: 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64'), target: 0 } });
}

function drawAll(force) {
    const now = new Date();
    for (const [ctx, k] of keys) draw(ctx, k, now, force);
}

// Tick just after each second boundary; drawing is skipped when nothing changed.
function tick() {
    drawAll(false);
    setTimeout(tick, 1000 - (Date.now() % 1000) + 15);
}

ws.onopen = () => {
    send({ event: args.registerEvent, uuid: args.pluginUUID });
    tick();
};

ws.onmessage = (e) => {
    let m;
    try { m = JSON.parse(e.data); } catch { return; }
    const ctx = m.context;
    switch (m.event) {
        case 'willAppear':
        case 'didReceiveSettings': {
            const k = { action: m.action, settings: (m.payload && m.payload.settings) || {}, last: null };
            keys.set(ctx, k);
            draw(ctx, k, new Date(), true);
            break;
        }
        case 'willDisappear':
            keys.delete(ctx);
            break;
        case 'systemDidWakeUp':
            drawAll(true);
            break;
    }
};

ws.onclose = () => process.exit(0);
ws.onerror = (e) => console.error('websocket error', e && e.message);
