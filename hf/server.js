'use strict';
// Servidor online da Última Doca: roda o motor do jogo (autoritativo) e liga jogadores por WebSocket.
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const { WebSocketServer } = require('ws');
const Engine = require('./engine.js');

const PORT = +process.env.PORT || 7860;
const MAX_PLAYERS = 18, MAX_ROOMS = +process.env.MAX_ROOMS || 40, MAX_CONN = +process.env.MAX_CONN || 600;
const PUB = path.join(__dirname, 'public');

// ---------- arquivos estáticos ----------
const cache = new Map();
function file(name) {
  let e = cache.get(name);
  if (!e) {
    const raw = fs.readFileSync(path.join(PUB, name));
    e = { raw, gz: zlib.gzipSync(raw, { level: 9 }), type: name.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream' };
    cache.set(name, e);
  }
  return e;
}
const server = http.createServer((req, res) => {
  const url = (req.url || '/').split('?')[0];
  if (url === '/healthz') { res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end('ok'); }
  if (url === '/stats') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ rooms: rooms.size, players: [...rooms.values()].reduce((n, r) => n + r.clients.size, 0), connections: wss.clients.size }));
  }
  if (url === '/' || url === '/index.html') {
    const f = file('index.html'), gz = /\bgzip\b/.test(req.headers['accept-encoding'] || '');
    res.writeHead(200, { 'Content-Type': f.type, 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff', ...(gz ? { 'Content-Encoding': 'gzip' } : {}) });
    return res.end(gz ? f.gz : f.raw);
  }
  res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('Não encontrado');
});

// ---------- salas ----------
const rooms = new Map();
const clean = (n, fb) => String(n || '').replace(/[^\p{L}\p{N} _.-]/gu, '').trim().slice(0, 14) || fb;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const send = (c, o) => { if (c.ws.readyState === 1) c.ws.send(typeof o === 'string' ? o : JSON.stringify(o)); };

function newCode() {
  for (let k = 0; k < 50; k++) {
    const code = Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random() * 24)]).join('');
    if (!rooms.has(code)) return code;
  }
  return null;
}
function makeRoom(code) {
  const room = { code, match: new Engine.Match(), clients: new Set(), owner: null, evBuf: [], lastSnap: 0, last: Date.now(), acc: 0, created: Date.now() };
  rooms.set(code, room); return room;
}
const ordered = r => [...r.clients].sort((a, b) => a.slot - b.slot);
function refreshLobby(room) {          // no saguão, deixa a partida com um piloto por jogador
  const m = room.match;
  if (m.status !== 'lobby') return;
  const n = room.clients.size;
  m.reset(n, clamp(n, 8, MAX_PLAYERS));
  for (const c of room.clients) { m.nm[c.slot] = c.name; m.setCfg(c.slot, c.model, c.col); }
}
function addClient(room, c) {
  let slot = 0; const used = new Set([...room.clients].map(x => x.slot));
  while (used.has(slot)) slot++;
  c.slot = slot; c.room = room; c.seq = 0; c.msgs = 0; c.ready = false;
  c.name = clean(c.rawName, 'Jogador' + (slot + 1));
  room.clients.add(c);
  if (!room.owner) room.owner = c;
  refreshLobby(room);
  if (room.match.status === 'lobby') for (const x of room.clients) if (x !== c) send(x, { t: 'own', owner: x === room.owner });
  room.sn = 0;
  send(c, { t: 'hi', code: room.code, slot: c.slot, owner: c === room.owner });
}
function removeClient(c) {
  const room = c.room; if (!room) return;
  room.clients.delete(c); c.room = null;
  const m = room.match;
  if (!room.clients.size) { rooms.delete(room.code); return; }
  if (room.owner === c) { room.owner = ordered(room)[0]; send(room.owner, { t: 'own', owner: true }); }
  if (m.status === 'drop' || m.status === 'live') { const p = m.p[c.slot]; if (p) p.ai = true; }   // vira bot
  else if (m.status === 'lobby') {
    ordered(room).forEach((x, i) => { x.slot = i; send(x, { t: 'hi', code: room.code, slot: i, owner: x === room.owner }); });
    refreshLobby(room);
  }
}
function startMatch(room, c, o) {
  const m = room.match;
  if (c !== room.owner || (m.status !== 'lobby' && m.status !== 'end')) return;
  ordered(room).forEach((x, i) => { x.slot = i; x.seq = 0; x.ready = false; });
  const n = room.clients.size, opts = {
    diff: clamp(Math.round(+o?.diff || 0), 0, 2),
    dur: [150, 210, 300].includes(+o?.dur) ? +o.dur : 210,
    power: 0
  };
  m.start(n, opts, clamp(n, 8, MAX_PLAYERS));
  for (const x of room.clients) { m.nm[x.slot] = x.name; m.setCfg(x.slot, x.model, x.col); }
  room.sn = 0;
  for (const x of room.clients) send(x, { t: 'hi', code: room.code, slot: x.slot, owner: x === room.owner });
}
function runCmd(room, c, cmd) {
  const m = room.match, i = c.slot;
  if (typeof cmd !== 'string' || cmd.length > 8) return;
  if (cmd === 'pause') { if (c !== room.owner) return; if (m.status === 'drop' || m.status === 'live') m.paused = !m.paused; else if (m.paused) m.paused = false; return; }
  if (cmd === 'start') { if (c === room.owner && m.paused) m.paused = false; return; }
  const sp = /^spawn(\d{1,2})$/.exec(cmd);
  if (sp) {
    if (m.status !== 'drop' || m.paused) return;
    const s = Engine.SPAWNS[+sp[1]], q = m.p[i]; if (!s || !q) return;
    const o = m.p.find(x => x.i !== i && x.x === s[0] && x.y === s[1]);
    if (o && o.i < m.humans && !o.ai) return;
    if (o) { o.x = q.x; o.y = q.y; } q.x = s[0]; q.y = s[1]; return;
  }
  if (['use', 'reload', 'switch', 'power'].includes(cmd)) m.action(i, cmd);
}
function onMessage(c, raw) {
  let d; try { d = JSON.parse(raw); } catch { return; }
  if (!d || typeof d.t !== 'string') return;
  if (d.t === 'create') {
    if (c.room) return;
    if (rooms.size >= MAX_ROOMS) return send(c, { t: 'err', why: 'O servidor está cheio agora. Tente de novo em alguns minutos.' });
    const code = newCode(); if (!code) return send(c, { t: 'err', why: 'Não foi possível criar a sala.' });
    c.rawName = d.name; c.model = d.model; c.col = d.col; addClient(makeRoom(code), c); return;
  }
  if (d.t === 'join') {
    if (c.room) return;
    const room = rooms.get(String(d.code || '').toUpperCase().slice(0, 4));
    if (!room) return send(c, { t: 'err', why: 'Sala não encontrada. Confira o código com quem criou.' });
    if (room.match.status !== 'lobby') return send(c, { t: 'err', why: 'Essa partida já começou. Peça para criarem outra sala ou esperem a próxima.' });
    if (room.clients.size >= MAX_PLAYERS) return send(c, { t: 'err', why: 'Sala lotada (18 jogadores).' });
    c.rawName = d.name; c.model = d.model; c.col = d.col; addClient(room, c); return;
  }
  const room = c.room; if (!room) return;
  if (d.t === 'start') return startMatch(room, c, d.opts);
  if (d.t === 'rdy') { const st = room.match.status; if (st === 'lobby' || st === 'end') c.ready = !!d.v; return; }
  if (d.t === 'cfg') { const st = room.match.status; if (st === 'lobby' || st === 'end') { c.model = d.model; c.col = d.col; if (st === 'lobby') refreshLobby(room); } return; }
  if (d.t === 'in') {
    const m = room.match, q = m.p[c.slot];
    if (m.status === 'live' && q && q.alive && !q.ai) {
      q.dx = clamp(+d.dx || 0, -1.5, 1.5); q.dy = clamp(+d.dy || 0, -1.5, 1.5); q.angle = +d.angle || 0; q.fire = !!d.fire; q.run = d.sh ? 1 : 0; q.lease = .4;
    }
    if (Array.isArray(d.cmds)) for (const k of d.cmds.slice(0, 20)) {
      if (!Array.isArray(k) || !(k[0] > c.seq)) continue;
      c.seq = k[0]; runCmd(room, c, k[1]);
    }
  }
}

// ---------- laço do jogo ----------
let lastT = Date.now();
const round = (k, v) => typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 100) / 100 : v;
setInterval(() => {
  const now = Date.now(), dt = Math.min(0.25, (now - lastT) / 1000); lastT = now;
  for (const room of rooms.values()) {
    const m = room.match;
    room.acc = Math.min(room.acc + dt, .25);
    while (room.acc >= 1 / 60) { m.tick(1 / 60); room.acc -= 1 / 60; if (m.ev.length) { room.evBuf.push(...m.ev); m.ev = []; } }
    if (now - room.lastSnap >= 55) {
      room.lastSnap = now;
      const s = m.snapshot(); s.count = room.clients.size;
      if (m.status === 'lobby' || m.status === 'end') s.lob = ordered(room).map(c => [c.slot, c.name, c.model | 0, c.col | 0, c.ready ? 1 : 0, c === room.owner ? 1 : 0]);
      const notes = s.p.map(p => p.note); s.p.forEach(p => { p.note = ''; });   // a dica de cada jogador vai só para ele
      if ((room.sn = (room.sn || 0) + 1) % 20 !== 1) delete s.nm;               // nomes só de tempos em tempos
      const body = ',"ev":' + JSON.stringify(room.evBuf) + ',"s":' + JSON.stringify(s, round) + '}';
      room.evBuf = [];
      for (const c of room.clients) send(c, '{"t":"snap","ack":' + c.seq + ',"nt":' + JSON.stringify(notes[c.slot] || '') + body);
    }
    if (now - room.created > 4 * 3600e3) for (const c of [...room.clients]) c.ws.close(1000, 'sala expirada');
  }
}, 8);

// ---------- WebSocket ----------
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 8192 });
wss.on('connection', ws => {
  if (wss.clients.size > MAX_CONN) { ws.close(1013, 'cheio'); return; }
  const c = { ws, room: null, msgs: 0 };
  ws._c = c; ws._dead = false;
  ws.on('pong', () => { ws._dead = false; });
  ws.on('message', data => {
    if (++c.msgs > 150) return;            // limite de mensagens por segundo
    try { onMessage(c, data.toString()); } catch (e) { console.error('erro', e.message); }
  });
  ws.on('close', () => removeClient(c));
  ws.on('error', () => {});
});
setInterval(() => { for (const ws of wss.clients) if (ws._c) ws._c.msgs = 0; }, 1000);
setInterval(() => {                         // batimento: derruba conexões mortas
  for (const ws of wss.clients) { if (ws._dead) { ws.terminate(); continue; } ws._dead = true; try { ws.ping(); } catch {} }
}, 25000);

server.listen(PORT, () => console.log('Última Doca online na porta ' + PORT));
