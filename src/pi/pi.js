// Shared property inspector logic: every input/select with an id is a setting of the same name.
let ws = null, ctx = null, settings = {};

function readInputs() {
    for (const el of document.querySelectorAll('[data-setting]')) {
        const key = el.id;
        const def = el.dataset.default;
        let v = settings[key];
        if (v === undefined) v = el.type === 'checkbox' ? def === 'true' : def;
        if (el.type === 'checkbox') el.checked = !!v; else el.value = v;
    }
    if (typeof onSettingsShown === 'function') onSettingsShown();
}

function save() {
    for (const el of document.querySelectorAll('[data-setting]')) {
        settings[el.id] = el.type === 'checkbox' ? el.checked : el.value;
    }
    if (typeof onSettingsShown === 'function') onSettingsShown();
    if (ws && ws.readyState === 1) ws.send(JSON.stringify({ event: 'setSettings', context: ctx, payload: settings }));
}

function connectElgatoStreamDeckSocket(port, uuid, registerEvent, info, actionInfo) {
    ctx = uuid;
    try { settings = JSON.parse(actionInfo).payload.settings || {}; } catch (e) { settings = {}; }
    readInputs();
    ws = new WebSocket('ws://127.0.0.1:' + port);
    ws.onopen = () => ws.send(JSON.stringify({ event: registerEvent, uuid: uuid }));
}

document.addEventListener('DOMContentLoaded', () => {
    for (const el of document.querySelectorAll('[data-setting]')) {
        el.addEventListener(el.tagName === 'INPUT' && el.type === 'text' ? 'input' : 'change', save);
    }
});
