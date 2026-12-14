'use strict';
/* Thornbanner Tactics — an original turn-based tactics game.
   Four heroes, three hand-made maps, terrain that matters, and an enemy
   force that hunts the weakest blade. Everything is drawn in code on a
   single canvas; no assets, no network. */

const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
const statusEl = document.getElementById('status');
const W = 1200, H = 720;
const COLS = 10, ROWS = 8, TILE = 68;
const BX = 36, BY = 118;                 // board origin
const PX = 736, PW = 428;                // side panel

const TERRAIN = {
  '.': { name: 'Meadow',  cost: 1, def: 0, desc: 'Open grass. No cover.' },
  'F': { name: 'Thornwood', cost: 2, def: 2, desc: 'Forest cover: +2 defence, slow going.' },
  'H': { name: 'High ground', cost: 2, def: 1, desc: 'Hill: +2 attack, +1 range for bow & spell.' },
  'W': { name: 'River',   cost: 99, def: 0, desc: 'Deep water. Impassable.' },
  'R': { name: 'Crag',    cost: 99, def: 0, desc: 'Broken rock. Impassable.' },
  'S': { name: 'Old shrine', cost: 1, def: 2, desc: 'Shrine: +2 defence, mends 4 HP each dawn.' },
};

const CLASSES = {
  knight: { label: 'Thorn Knight', hp: 30, atk: 11, def: 5, move: 4, rMin: 1, rMax: 1,
            color: '#4f83c2', dark: '#2c4f7c', accent: '#f5d98b',
            blurb: 'Armoured wall. Guards adjacent allies (+2 def).' },
  archer: { label: 'Briar Archer', hp: 20, atk: 10, def: 2, move: 5, rMin: 2, rMax: 3,
            color: '#5da653', dark: '#35662e', accent: '#e8f2c8',
            blurb: 'Long bow. Cannot shoot point-blank; loves hills.' },
  mage:   { label: 'Ember Mage', hp: 18, atk: 13, def: 1, move: 4, rMin: 1, rMax: 2,
            color: '#b0523c', dark: '#6e2f20', accent: '#ffb347',
            blurb: 'Emberburst splashes foes beside the target.' },
  mender: { label: 'Dawn Mender', hp: 21, atk: 7, def: 2, move: 5, rMin: 1, rMax: 2,
            color: '#e3d3a8', dark: '#9a8552', accent: '#fff3c4',
            blurb: 'Heals an ally for 10 instead of striking.' },
  brute:  { label: 'Husk Brute', hp: 32, atk: 12, def: 3, move: 3, rMin: 1, rMax: 1,
            color: '#7a6a4f', dark: '#4a3f2c', accent: '#c9b458', blurb: 'Slow, huge, hits like a falling tree.' },
  wolf:   { label: 'Gloom Wolf', hp: 19, atk: 10, def: 1, move: 6, rMin: 1, rMax: 1,
            color: '#5b5f7a', dark: '#34374d', accent: '#a8c8e8', blurb: 'Fast pack hunter. Circles to the frail.' },
  slinger:{ label: 'Spore Slinger', hp: 18, atk: 9, def: 1, move: 4, rMin: 2, rMax: 3,
            color: '#8a5fa0', dark: '#553a66', accent: '#d8a8e8', blurb: 'Lobs spore pods from the treeline.' },
  acolyte:{ label: 'Hex Acolyte', hp: 20, atk: 11, def: 2, move: 4, rMin: 1, rMax: 2,
            color: '#4a4a5e', dark: '#26262f', accent: '#8ef0d8', blurb: 'Hexes heroes, mends its own brood.' },
  boss:   { label: 'Thorn Revenant', hp: 46, atk: 14, def: 5, move: 4, rMin: 1, rMax: 2,
            color: '#3f5a3a', dark: '#1f2f1c', accent: '#b8e86a', blurb: 'The Gloom given a crown of thorns.' },
};

const MAPS = [
  {
    name: 'I. The Thornwood Ford',
    goal: 'Drive the Gloom from the ford. Rout every foe!',
    rows: [
      '..F....F..',
      '.F..WW..F.',
      '....WW....',
      '.H..WW..H.',
      '....WW.F..',
      '.F..WW....',
      '..F.WW..S.',
      '....WW....',
    ],
    heroes: [['knight','Ser Bramble',1,3],['archer','Wren',0,1],['mage','Asha',0,5],['mender','Lumen',1,6]],
    foes: [['brute','Husk Brute',8,3],['wolf','Gloom Wolf',7,1],['wolf','Gloom Wolf',7,6],
           ['slinger','Spore Slinger',9,2],['acolyte','Hex Acolyte',8,5]],
  },
  {
    name: 'II. The Ember Hills',
    goal: 'Seize the high ground. The crags funnel every charge.',
    rows: [
      '.H..R...H.',
      '...RR..F..',
      '.F.R..HH..',
      '....S.....',
      '..HH...R..',
      '.F...RR.F.',
      '...H.R....',
      '.S....F.H.',
    ],
    heroes: [['knight','Ser Bramble',1,4],['archer','Wren',0,2],['mage','Asha',1,6],['mender','Lumen',0,5]],
    foes: [['brute','Husk Brute',8,4],['wolf','Gloom Wolf',6,1],['wolf','Gloom Wolf',7,6],
           ['slinger','Spore Slinger',9,1],['slinger','Spore Slinger',9,6],['acolyte','Hex Acolyte',8,3]],
  },
  {
    name: "III. The Revenant's Hollow",
    goal: 'Fell the Thorn Revenant and break the Gloom for good.',
    rows: [
      'F...WW...F',
      '..F.WW.F..',
      '.H..WW..H.',
      '....SS....',
      '.F......F.',
      '...R..R...',
      '.H..FF..H.',
      'F........F',
    ],
    heroes: [['knight','Ser Bramble',3,6],['archer','Wren',1,7],['mage','Asha',6,7],['mender','Lumen',5,6]],
    foes: [['boss','Thorn Revenant',3,2],['brute','Husk Brute',6,2],['wolf','Gloom Wolf',2,3],
           ['wolf','Gloom Wolf',7,3],['acolyte','Hex Acolyte',6,1],['slinger','Spore Slinger',8,1]],
  },
];

/* ---------- state ---------- */
let level = 0, turn = 1, phase = 'player';   // player | enemy | won | lost | campaign
let units = [], selected = null, hover = { x: 0, y: 0 }, cursor = { x: 1, y: 3 };
let moveTiles = new Map(), targets = [], healTargets = [], movedFrom = null;
let floats = [], particles = [], projectiles = [], log = [], buttons = [];
let busy = false, showHelp = false, banner = null, shake = 0, uid = 1;
let heroCarry = null;                        // HP carried between maps

const key = (x, y) => x + ',' + y;
const inB = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS;
const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const terrainAt = (x, y) => TERRAIN[MAPS[level].rows[y][x]];
const unitAt = (x, y) => units.find(u => u.hp > 0 && u.x === x && u.y === y);
const alive = side => units.filter(u => u.hp > 0 && u.side === side);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function makeUnit(cls, name, x, y, side) {
  const c = CLASSES[cls];
  return { id: uid++, cls, name, x, y, side, hp: c.hp, maxHp: c.hp,
           acted: false, px: BX + x * TILE, py: BY + y * TILE, flash: 0, lunge: 0, lx: 0, ly: 0 };
}

function loadLevel(n, keepHp) {
  level = n; turn = 1; phase = 'player'; selected = null; movedFrom = null;
  moveTiles = new Map(); targets = []; healTargets = [];
  floats = []; particles = []; projectiles = []; busy = false;
  const m = MAPS[n];
  units = [];
  for (const [cls, name, x, y] of m.heroes) {
    const u = makeUnit(cls, name, x, y, 'hero');
    if (keepHp && heroCarry && heroCarry[name] != null)
      u.hp = clamp(Math.round(heroCarry[name] + u.maxHp * 0.45), 1, u.maxHp);
    units.push(u);
  }
  for (const [cls, name, x, y] of m.foes) units.push(makeUnit(cls, name, x, y, 'foe'));
  log = [m.name + ' — ' + m.goal];
  banner = { text: m.name, sub: m.goal, t: 0 };
  cursor = { x: units[0].x, y: units[0].y };
  say(m.name + '. ' + m.goal + ' Your move.');
}

function say(s) { statusEl.textContent = s; }
function addLog(s) { log.push(s); if (log.length > 6) log.shift(); }

/* ---------- rules ---------- */
function rangeOf(u, x, y) {
  const c = CLASSES[u.cls];
  let mx = c.rMax;
  if (MAPS[level].rows[y][x] === 'H' && (u.cls === 'archer' || u.cls === 'mage' || u.cls === 'slinger')) mx += 1;
  return { min: c.rMin, max: mx };
}

function reachable(u) {
  // Dijkstra over terrain costs; foes block, allies may be passed but not shared.
  const c = CLASSES[u.cls];
  const best = new Map([[key(u.x, u.y), { x: u.x, y: u.y, cost: 0, from: null }]]);
  const open = [{ x: u.x, y: u.y, cost: 0 }];
  while (open.length) {
    open.sort((a, b) => a.cost - b.cost);
    const cur = open.shift();
    if (cur.cost > best.get(key(cur.x, cur.y)).cost) continue;
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (!inB(nx, ny)) continue;
      const t = terrainAt(nx, ny);
      if (t.cost >= 99) continue;
      const occ = unitAt(nx, ny);
      if (occ && occ.side !== u.side) continue;
      const nc = cur.cost + t.cost;
      if (nc > c.move) continue;
      const k = key(nx, ny);
      if (!best.has(k) || nc < best.get(k).cost) {
        best.set(k, { x: nx, y: ny, cost: nc, from: key(cur.x, cur.y) });
        open.push({ x: nx, y: ny, cost: nc });
      }
    }
  }
  for (const [k, v] of [...best]) {
    const occ = unitAt(v.x, v.y);
    if (occ && occ !== u) best.delete(k);
  }
  return best;
}

function pathTo(tiles, x, y) {
  const path = []; let k = key(x, y);
  while (k) { const n = tiles.get(k); if (!n) break; path.unshift({ x: n.x, y: n.y }); k = n.from; }
  return path;
}

function targetsFrom(u, x, y) {
  const r = rangeOf(u, x, y), out = [];
  for (const v of units) {
    if (v.hp <= 0 || v.side === u.side) continue;
    const d = Math.abs(v.x - x) + Math.abs(v.y - y);
    if (d >= r.min && d <= r.max) out.push(v);
  }
  return out;
}
function healTargetsFrom(u, x, y) {
  if (u.cls !== 'mender' && u.cls !== 'acolyte') return [];
  const out = [];
  for (const v of units) {
    if (v.hp <= 0 || v.side !== u.side || v === u || v.hp >= v.maxHp) continue;
    const d = Math.abs(v.x - x) + Math.abs(v.y - y);
    if (d >= 1 && d <= 2) out.push(v);
  }
  return out;
}

function defenceOf(u) {
  let d = CLASSES[u.cls].def + terrainAt(u.x, u.y).def;
  // The knight's guard: adjacent allies shelter behind the thorn shield.
  if (u.side === 'hero' && u.cls !== 'knight') {
    const k = units.find(v => v.hp > 0 && v.cls === 'knight' && dist(v, u) === 1);
    if (k) d += 2;
  }
  return d;
}
function forecast(att, def, fromX, fromY) {
  let atk = CLASSES[att.cls].atk;
  if (MAPS[level].rows[fromY][fromX] === 'H') atk += 2;
  const dmg = Math.max(1, atk - defenceOf(def));
  return { dmg, crit: Math.round(dmg * 1.5), kill: dmg >= def.hp };
}

function addFloat(x, y, text, color, big) {
  floats.push({ x: BX + x * TILE + TILE / 2, y: BY + y * TILE + 14, text, color, t: 0, big: !!big });
}
function burst(x, y, color, n) {
  for (let i = 0; i < (n || 14); i++) {
    const a = Math.random() * Math.PI * 2, s = 30 + Math.random() * 90;
    particles.push({ x: BX + x * TILE + TILE / 2, y: BY + y * TILE + TILE / 2,
                     vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, t: 0, color, r: 2 + Math.random() * 3 });
  }
}

/* tiny synth blips, only after a user gesture */
let audio = null;
function blip(freq, dur, type, vol) {
  try {
    if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type || 'triangle'; o.frequency.value = freq;
    g.gain.setValueAtTime(vol || 0.05, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + (dur || 0.12));
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + (dur || 0.12));
  } catch (e) { /* silent is fine */ }
}

/* ---------- actions ---------- */
async function animateMove(u, path) {
  for (const step of path.slice(1)) {
    const sx = u.px, sy = u.py, tx = BX + step.x * TILE, ty = BY + step.y * TILE;
    for (let i = 1; i <= 7; i++) {
      u.px = sx + (tx - sx) * i / 7; u.py = sy + (ty - sy) * i / 7;
      await sleep(24);
    }
    u.x = step.x; u.y = step.y;
  }
  u.px = BX + u.x * TILE; u.py = BY + u.y * TILE;
}

async function strike(att, def) {
  const ranged = dist(att, def) > 1;
  if (ranged) {
    const p = { x: att.px + TILE / 2, y: att.py + 22, tx: def.px + TILE / 2, ty: def.py + 30,
                t: 0, color: att.cls === 'mage' || att.cls === 'acolyte' ? '#ffb347' : '#e8dcbb',
                big: att.cls === 'mage' || att.cls === 'boss' };
    projectiles.push(p);
    for (let i = 0; i <= 10; i++) { p.t = i / 10; await sleep(26); }
    projectiles = projectiles.filter(q => q !== p);
  } else {
    att.lx = Math.sign(def.x - att.x) * 14; att.ly = Math.sign(def.y - att.y) * 14; att.lunge = 1;
    await sleep(130); att.lunge = 0;
  }
  const f = forecast(att, def, att.x, att.y);
  const crit = Math.random() < 0.15;
  const dmg = crit ? f.crit : f.dmg;
  def.hp -= dmg; def.flash = 1; shake = crit ? 7 : 3;
  addFloat(def.x, def.y, (crit ? 'CRIT ' : '') + '-' + dmg, crit ? '#ffd24d' : '#ff7a5c', crit);
  burst(def.x, def.y, crit ? '#ffd24d' : '#e86a4a', crit ? 22 : 13);
  blip(crit ? 180 : 240, 0.14, 'sawtooth', 0.045);
  addLog(att.name + ' hits ' + def.name + ' for ' + dmg + (crit ? ' (critical!)' : '') + '.');
  if (att.cls === 'mage') {                       // ember splash
    for (const v of units) {
      if (v.hp > 0 && v.side !== att.side && v !== def && dist(v, def) === 1) {
        const sd = Math.max(1, Math.round(dmg / 2));
        v.hp -= sd; v.flash = 1;
        addFloat(v.x, v.y, '-' + sd, '#ffb347');
        addLog('Embers scorch ' + v.name + ' for ' + sd + '.');
        if (v.hp <= 0) fell(v);
      }
    }
  }
  if (def.hp <= 0) fell(def);
  await sleep(340);
}

function fell(u) {
  u.hp = 0;
  addFloat(u.x, u.y, 'FALLEN', '#f0e6cf', true);
  burst(u.x, u.y, CLASSES[u.cls].color, 26);
  addLog(u.name + ' has fallen!');
  blip(90, 0.35, 'triangle', 0.07);
}

async function mend(u, ally) {
  const amt = Math.min(10, ally.maxHp - ally.hp);
  ally.hp += amt; ally.flash = 0.6;
  addFloat(ally.x, ally.y, '+' + amt, '#9fe88a', true);
  burst(ally.x, ally.y, '#b8f09a', 16);
  addLog(u.name + ' mends ' + ally.name + ' for ' + amt + '.');
  blip(660, 0.18, 'sine', 0.05); await sleep(150); blip(880, 0.2, 'sine', 0.045);
  await sleep(260);
}

function checkEnd() {
  if (alive('foe').length === 0) {
    heroCarry = {};
    for (const h of alive('hero')) heroCarry[h.name] = h.hp;
    phase = level >= MAPS.length - 1 ? 'campaign' : 'won';
    banner = { text: phase === 'campaign' ? 'THE GLOOM BREAKS!' : 'VICTORY!',
               sub: phase === 'campaign' ? 'The thornbanner flies over a free hollow.'
                                         : 'The ford is ours. The hills await…', t: 0 };
    say('Victory on ' + MAPS[level].name);
    return true;
  }
  if (alive('hero').length === 0) {
    phase = 'lost';
    banner = { text: 'THE BANNER FALLS', sub: 'The Gloom takes this ground… this time.', t: 0 };
    say('Defeat. Press R to try the map again.');
    return true;
  }
  return false;
}

function finishUnit(u) {
  u.acted = true; selected = null; movedFrom = null;
  moveTiles = new Map(); targets = []; healTargets = [];
  if (checkEnd()) return;
  if (alive('hero').every(h => h.acted)) endTurn();
  else say(u.name + ' done. Choose the next hero, or end the turn (E).');
}

function select(u) {
  selected = u; movedFrom = null;
  moveTiles = reachable(u);
  targets = targetsFrom(u, u.x, u.y);
  healTargets = healTargetsFrom(u, u.x, u.y);
  cursor = { x: u.x, y: u.y };
  blip(520, 0.07, 'sine', 0.035);
  say(u.name + ', ' + CLASSES[u.cls].label + ', ' + u.hp + ' HP. Blue tiles are movement; red-ringed foes can be struck now.');
}

async function clickTile(x, y) {
  if (busy || showHelp) return;
  cursor = { x, y };
  if (phase !== 'player') return;
  const u = unitAt(x, y);
  if (selected) {
    const foe = targets.find(t => t.x === x && t.y === y);
    if (foe) { busy = true; const a = selected; await strike(a, foe); busy = false; finishUnit(a); return; }
    const ally = healTargets.find(t => t.x === x && t.y === y);
    if (ally) { busy = true; const a = selected; await mend(a, ally); busy = false; finishUnit(a); return; }
    if (!movedFrom && moveTiles.has(key(x, y)) && !(x === selected.x && y === selected.y)) {
      busy = true;
      const a = selected, from = { x: a.x, y: a.y };
      await animateMove(a, pathTo(moveTiles, x, y));
      movedFrom = from; moveTiles = new Map();
      targets = targetsFrom(a, a.x, a.y);
      healTargets = healTargetsFrom(a, a.x, a.y);
      busy = false;
      blip(440, 0.07, 'sine', 0.03);
      say(a.name + ' moved. Strike a red-ringed foe' +
          (healTargets.length ? ', mend a green-ringed ally,' : '') + ' or Wait. U undoes the move.');
      return;
    }
    if (u && u.side === 'hero' && !u.acted && !movedFrom) { select(u); return; }
    if (!movedFrom) { selected = null; moveTiles = new Map(); targets = []; healTargets = []; }
    return;
  }
  if (u && u.side === 'hero' && !u.acted) select(u);
  else if (u) say(u.name + ' — ' + CLASSES[u.cls].label + ', ' + u.hp + '/' + u.maxHp + ' HP. ' + CLASSES[u.cls].blurb);
}

async function endTurn() {
  if (busy || phase !== 'player') return;
  selected = null; movedFrom = null; moveTiles = new Map(); targets = []; healTargets = [];
  phase = 'enemy'; busy = true;
  banner = { text: 'ENEMY TURN', sub: 'The Gloom stirs…', t: 0 };
  say('Enemy turn.');
  await sleep(650);
  for (const foe of alive('foe')) {
    if (phase !== 'enemy') break;
    await foeAct(foe);
    if (checkEnd()) { busy = false; return; }
    await sleep(160);
  }
  turn++; phase = 'player'; busy = false;
  for (const u of units) {
    u.acted = false;
    if (u.hp > 0 && MAPS[level].rows[u.y][u.x] === 'S' && u.hp < u.maxHp) {
      const amt = Math.min(4, u.maxHp - u.hp);
      u.hp += amt; addFloat(u.x, u.y, '+' + amt, '#9fe88a');
      addLog('The shrine mends ' + u.name + ' for ' + amt + '.');
    }
  }
  banner = { text: 'TURN ' + turn, sub: 'Your move, commander.', t: 0 };
  addLog('— Turn ' + turn + ' —');
  say('Turn ' + turn + '. Your move.');
}

async function foeAct(foe) {
  if (foe.hp <= 0) return;
  // A wounded brood-mate comes first for the acolyte.
  if (foe.cls === 'acolyte') {
    const hurt = alive('foe').filter(v => v !== foe && v.hp < v.maxHp * 0.55)
                             .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
    if (hurt) {
      const tiles = reachable(foe);
      let bestTile = null;
      for (const t of tiles.values()) {
        const d = Math.abs(hurt.x - t.x) + Math.abs(hurt.y - t.y);
        if (d >= 1 && d <= 2 && (!bestTile || t.cost < bestTile.cost)) bestTile = t;
      }
      if (bestTile) {
        if (bestTile.x !== foe.x || bestTile.y !== foe.y)
          await animateMove(foe, pathTo(tiles, bestTile.x, bestTile.y));
        await mend(foe, hurt);
        foe.acted = true; return;
      }
    }
  }
  // Score every reachable tile × every hero in range from it: damage dealt,
  // a kill, a frail target and good cover all count; standing in the open
  // next to Ser Bramble does not.
  const tiles = reachable(foe);
  let best = null;
  for (const t of tiles.values()) {
    for (const hero of targetsFrom(foe, t.x, t.y)) {
      const f = forecast(foe, hero, t.x, t.y);
      let score = f.dmg * 3 + (f.kill ? 60 : 0) + (hero.maxHp - hero.hp) * 0.7
                + terrainAt(t.x, t.y).def * 2 - t.cost * 0.4;
      if (hero.cls === 'mender' || hero.cls === 'mage') score += 6;
      if (!best || score > best.score) best = { score, tile: t, hero };
    }
  }
  if (best) {
    if (best.tile.x !== foe.x || best.tile.y !== foe.y)
      await animateMove(foe, pathTo(tiles, best.tile.x, best.tile.y));
    await strike(foe, best.hero);
  } else {
    // No shot this turn: close on the nearest hero, preferring cover.
    let bestTile = null, bestScore = -1e9;
    for (const t of tiles.values()) {
      const near = Math.min(...alive('hero').map(h => Math.abs(h.x - t.x) + Math.abs(h.y - t.y)));
      const score = -near * 4 + terrainAt(t.x, t.y).def * 2 - t.cost * 0.3;
      if (score > bestScore) { bestScore = score; bestTile = t; }
    }
    if (bestTile && (bestTile.x !== foe.x || bestTile.y !== foe.y))
      await animateMove(foe, pathTo(tiles, bestTile.x, bestTile.y));
    addLog(foe.name + ' advances through the gloom.');
  }
  foe.acted = true;
}

function undoMove() {
  if (!selected || !movedFrom || busy) return;
  selected.x = movedFrom.x; selected.y = movedFrom.y;
  selected.px = BX + selected.x * TILE; selected.py = BY + selected.y * TILE;
  movedFrom = null;
  moveTiles = reachable(selected);
  targets = targetsFrom(selected, selected.x, selected.y);
  healTargets = healTargetsFrom(selected, selected.x, selected.y);
  say(selected.name + ' steps back. Choose again.');
}

function restartMap() {
  if (busy) return;
  loadLevel(level, level > 0);
  addLog('The banner is raised again.');
}

/* ---------- input ---------- */
function toGame(e) {
  const r = cv.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
cv.addEventListener('mousemove', e => {
  const p = toGame(e);
  const tx = Math.floor((p.x - BX) / TILE), ty = Math.floor((p.y - BY) / TILE);
  if (inB(tx, ty)) hover = { x: tx, y: ty };
});
cv.addEventListener('click', e => {
  const p = toGame(e);
  if (showHelp) { showHelp = false; return; }
  for (const b of buttons) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { b.fn(); return; }
  }
  const tx = Math.floor((p.x - BX) / TILE), ty = Math.floor((p.y - BY) / TILE);
  if (inB(tx, ty)) { hover = { x: tx, y: ty }; clickTile(tx, ty); }
});
document.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === 'h') { showHelp = !showHelp; return; }
  if (showHelp) { showHelp = false; return; }
  if (k === 'r') { restartMap(); return; }
  if (phase === 'won' && (k === 'enter' || k === ' ')) { loadLevel(level + 1, true); return; }
  if (phase === 'campaign' && (k === 'enter' || k === ' ')) { heroCarry = null; loadLevel(0, false); return; }
  if (phase === 'lost' && (k === 'enter' || k === ' ')) { restartMap(); return; }
  if (busy || phase !== 'player') return;
  const moves = { arrowleft: [-1,0], a: [-1,0], arrowright: [1,0], d: [1,0],
                  arrowup: [0,-1], w: [0,-1], arrowdown: [0,1], s: [0,1] };
  if (moves[k]) {
    cursor.x = clamp(cursor.x + moves[k][0], 0, COLS - 1);
    cursor.y = clamp(cursor.y + moves[k][1], 0, ROWS - 1);
    hover = { ...cursor }; e.preventDefault();
  } else if (k === 'enter' || k === ' ') { clickTile(cursor.x, cursor.y); e.preventDefault(); }
  else if (k === 'tab') {
    e.preventDefault();
    const ready = alive('hero').filter(h => !h.acted);
    if (ready.length) {
      const i = selected ? ready.indexOf(selected) : -1;
      select(ready[(i + 1) % ready.length]);
    }
  }
  else if (k === 'e') endTurn();
  else if (k === 'u') undoMove();
  else if (k === 'escape' && selected && !movedFrom) {
    selected = null; moveTiles = new Map(); targets = []; healTargets = [];
  }
});

/* ---------- drawing ---------- */
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function text(s, x, y, size, color, align, bold, font) {
  ctx.font = (bold ? '700 ' : '') + size + 'px ' + (font || '"Segoe UI", system-ui, sans-serif');
  ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}
// Deterministic per-tile jitter so the meadow does not shimmer.
function jitter(x, y, n) { let v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453; return v - Math.floor(v); }

function drawTerrain(now) {
  const rows = MAPS[level].rows;
  // board frame
  ctx.fillStyle = '#3a2a16'; rr(BX - 12, BY - 12, COLS * TILE + 24, ROWS * TILE + 24, 14); ctx.fill();
  ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 2; ctx.stroke();
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const px = BX + x * TILE, py = BY + y * TILE, t = rows[y][x];
    const alt = (x + y) % 2 === 0;
    if (t === 'W') {
      const g = ctx.createLinearGradient(px, py, px, py + TILE);
      g.addColorStop(0, '#2e6b8a'); g.addColorStop(1, '#1d4a63');
      ctx.fillStyle = g; ctx.fillRect(px, py, TILE, TILE);
      ctx.strokeStyle = 'rgba(190,230,245,.55)'; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const wy = py + 16 + i * 18, off = Math.sin(now / 700 + x + i * 2) * 4;
        ctx.beginPath(); ctx.moveTo(px + 10 + off, wy);
        ctx.quadraticCurveTo(px + 24 + off, wy - 5, px + 38 + off, wy);
        ctx.quadraticCurveTo(px + 48 + off, wy + 4, px + 58 + off, wy); ctx.stroke();
      }
      continue;
    }
    ctx.fillStyle = t === 'H' ? (alt ? '#8a7a4a' : '#7d6e42')
                  : t === 'S' ? (alt ? '#6a7a52' : '#61734a')
                  : (alt ? '#5d7f45' : '#54743d');
    ctx.fillRect(px, py, TILE, TILE);
    // grass tufts
    ctx.strokeStyle = 'rgba(30,50,22,.5)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) {
      const gx = px + 8 + jitter(x, y, i) * 52, gy = py + 12 + jitter(y, x, i + 9) * 48;
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 3, gy - 7);
      ctx.moveTo(gx + 3, gy); ctx.lineTo(gx + 5, gy - 8); ctx.stroke();
    }
    if (t === 'F') drawTree(px + 20, py + 44, 1); 
    if (t === 'F') drawTree(px + 46, py + 38, 0.8);
    if (t === 'F') drawTree(px + 34, py + 54, 0.65);
    if (t === 'H') {
      ctx.fillStyle = '#9a8a58';
      ctx.beginPath(); ctx.moveTo(px + 6, py + 58);
      ctx.quadraticCurveTo(px + 34, py + 8, px + 62, py + 58); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#b3a06a';
      ctx.beginPath(); ctx.moveTo(px + 20, py + 58);
      ctx.quadraticCurveTo(px + 34, py + 22, px + 48, py + 58); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e8dcbb';   // little summit pennant
      ctx.fillRect(px + 33, py + 12, 2, 14);
      ctx.beginPath(); ctx.moveTo(px + 35, py + 12); ctx.lineTo(px + 46, py + 16);
      ctx.lineTo(px + 35, py + 20); ctx.closePath(); ctx.fill();
    }
    if (t === 'R') {
      ctx.fillStyle = '#6e6a63';
      ctx.beginPath();
      ctx.moveTo(px + 8, py + 60); ctx.lineTo(px + 16, py + 26); ctx.lineTo(px + 34, py + 12);
      ctx.lineTo(px + 52, py + 28); ctx.lineTo(px + 60, py + 60); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#8a857c';
      ctx.beginPath(); ctx.moveTo(px + 16, py + 26); ctx.lineTo(px + 34, py + 12);
      ctx.lineTo(px + 40, py + 34); ctx.lineTo(px + 26, py + 48); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(40,38,34,.6)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(px + 34, py + 12); ctx.lineTo(px + 36, py + 40);
      ctx.lineTo(px + 48, py + 54); ctx.stroke();
    }
    if (t === 'S') {
      const glow = 0.5 + Math.sin(now / 500) * 0.18;
      const g = ctx.createRadialGradient(px + 34, py + 34, 4, px + 34, py + 34, 34);
      g.addColorStop(0, 'rgba(255,240,180,' + glow + ')'); g.addColorStop(1, 'rgba(255,240,180,0)');
      ctx.fillStyle = g; ctx.fillRect(px, py, TILE, TILE);
      ctx.fillStyle = '#a89a7c';
      for (const [sx, sy, sh] of [[14, 26, 30], [46, 26, 30], [30, 18, 38]])
        ctx.fillRect(px + sx, py + sy, 8, sh);
      ctx.fillRect(px + 10, py + 20, 48, 7);
      text('✦', px + 34, py + 44, 17, '#fff3c4', 'center', true);
    }
  }
  // grid
  ctx.strokeStyle = 'rgba(20,32,16,.35)'; ctx.lineWidth = 1;
  for (let x = 0; x <= COLS; x++) { ctx.beginPath(); ctx.moveTo(BX + x * TILE, BY); ctx.lineTo(BX + x * TILE, BY + ROWS * TILE); ctx.stroke(); }
  for (let y = 0; y <= ROWS; y++) { ctx.beginPath(); ctx.moveTo(BX, BY + y * TILE); ctx.lineTo(BX + COLS * TILE, BY + y * TILE); ctx.stroke(); }
}
function drawTree(cx, base, s) {
  ctx.fillStyle = '#4a3520'; ctx.fillRect(cx - 2.5 * s, base - 10 * s, 5 * s, 11 * s);
  for (const [w, top, col] of [[30, 44, '#2e5426'], [23, 56, '#38662e'], [15, 66, '#437a36']]) {
    ctx.fillStyle = col; ctx.beginPath();
    ctx.moveTo(cx - w * s / 2, base - 8 * s); ctx.lineTo(cx, base - top * s);
    ctx.lineTo(cx + w * s / 2, base - 8 * s); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(180,230,140,.5)';
  ctx.beginPath(); ctx.arc(cx - 4 * s, base - 40 * s, 2.4 * s, 0, 7); ctx.fill();
}

function drawOverlays(now) {
  const pulse = 0.55 + Math.sin(now / 280) * 0.16;
  for (const t of moveTiles.values()) {
    if (selected && t.x === selected.x && t.y === selected.y) continue;
    ctx.fillStyle = 'rgba(90,170,255,' + pulse * 0.55 + ')';
    rr(BX + t.x * TILE + 3, BY + t.y * TILE + 3, TILE - 6, TILE - 6, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(190,225,255,.9)'; ctx.lineWidth = 1.6; ctx.stroke();
    text(String(t.cost), BX + t.x * TILE + TILE - 11, BY + t.y * TILE + 12, 11, 'rgba(235,248,255,.95)', 'center', true);
  }
  for (const t of targets) {
    ctx.strokeStyle = 'rgba(255,80,55,' + (0.75 + Math.sin(now / 200) * 0.25) + ')';
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(BX + t.x * TILE + 34, BY + t.y * TILE + 36, 27, 0, 7); ctx.stroke();
    text('⚔', BX + t.x * TILE + 34, BY + t.y * TILE + 9, 15, '#ffb09a', 'center', true);
  }
  for (const t of healTargets) {
    ctx.strokeStyle = 'rgba(120,240,140,.95)'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(BX + t.x * TILE + 34, BY + t.y * TILE + 36, 27, 0, 7); ctx.stroke();
    text('✚', BX + t.x * TILE + 34, BY + t.y * TILE + 9, 15, '#b8f09a', 'center', true);
  }
  // cursor + hover
  ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 2.6;
  rr(BX + cursor.x * TILE + 2, BY + cursor.y * TILE + 2, TILE - 4, TILE - 4, 8); ctx.stroke();
  if (hover.x !== cursor.x || hover.y !== cursor.y) {
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.8;
    rr(BX + hover.x * TILE + 2, BY + hover.y * TILE + 2, TILE - 4, TILE - 4, 8); ctx.stroke();
  }
  if (selected) {
    ctx.strokeStyle = '#ffd24d'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(selected.px + 34, selected.py + 60, 24, 8, 0, 0, 7); ctx.stroke();
  }
}

/* Distinct silhouettes per class, all paths in code. cx,cy = feet centre. */
function drawUnit(u, now) {
  const c = CLASSES[u.cls];
  const cx = u.px + TILE / 2 + (u.lunge ? u.lx : 0);
  const bob = u.hp > 0 ? Math.sin(now / 480 + u.id * 1.7) * 1.6 : 0;
  const cy = u.py + TILE - 8 + (u.lunge ? u.ly : 0) + bob;
  ctx.save();
  if (u.acted && u.side === 'hero' && phase === 'player') ctx.globalAlpha = 0.55;
  // shadow + side ring
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.beginPath(); ctx.ellipse(cx, u.py + TILE - 7, 21, 6.5, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = u.side === 'hero' ? 'rgba(120,200,255,.95)' : 'rgba(255,105,80,.95)';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(cx, u.py + TILE - 7, 22, 7.5, 0, 0, 7); ctx.stroke();

  const skin = '#eec39a';
  const body = (w, h, col) => {           // robe / torso trapezoid
    ctx.fillStyle = col; ctx.beginPath();
    ctx.moveTo(cx - w / 2, cy); ctx.lineTo(cx - w / 3, cy - h);
    ctx.lineTo(cx + w / 3, cy - h); ctx.lineTo(cx + w / 2, cy); ctx.closePath(); ctx.fill();
  };
  const head = (r, col) => { ctx.fillStyle = col || skin; ctx.beginPath(); ctx.arc(cx, cy - 40, r, 0, 7); ctx.fill(); };
  const eyes = (col) => {
    ctx.fillStyle = col || '#26221c';
    ctx.beginPath(); ctx.arc(cx - 3.4, cy - 40, 1.5, 0, 7); ctx.arc(cx + 3.4, cy - 40, 1.5, 0, 7); ctx.fill();
  };

  if (u.cls === 'knight') {
    body(34, 34, c.color);
    ctx.fillStyle = c.dark; ctx.fillRect(cx - 11, cy - 34, 22, 7);          // belt
    ctx.fillStyle = c.accent; ctx.fillRect(cx - 2.5, cy - 34, 5, 7);
    head(9.5, '#c8ccd4');                                                    // helm
    ctx.fillStyle = '#9aa0ac'; ctx.fillRect(cx - 9.5, cy - 42, 19, 4);
    ctx.fillStyle = '#26221c'; ctx.fillRect(cx - 6, cy - 40, 12, 2.6);       // visor
    ctx.fillStyle = '#c23b2e';                                               // plume
    ctx.beginPath(); ctx.moveTo(cx, cy - 50); ctx.quadraticCurveTo(cx + 13, cy - 56, cx + 15, cy - 44);
    ctx.quadraticCurveTo(cx + 6, cy - 47, cx, cy - 44); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7c8aa0';                                               // shield
    ctx.beginPath(); ctx.moveTo(cx - 24, cy - 34); ctx.lineTo(cx - 9, cy - 34);
    ctx.lineTo(cx - 9, cy - 14); ctx.quadraticCurveTo(cx - 16.5, cy - 4, cx - 24, cy - 14);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = c.accent; ctx.lineWidth = 2; ctx.stroke();
    text('❦', cx - 16.5, cy - 22, 13, c.accent, 'center', true);
    ctx.strokeStyle = '#dfe6ee'; ctx.lineWidth = 3.4;                        // sword
    ctx.beginPath(); ctx.moveTo(cx + 14, cy - 20); ctx.lineTo(cx + 26, cy - 42); ctx.stroke();
    ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx + 10, cy - 26); ctx.lineTo(cx + 19, cy - 18); ctx.stroke();
  } else if (u.cls === 'archer') {
    body(27, 33, c.color);
    ctx.fillStyle = c.dark; ctx.beginPath();                                 // hood
    ctx.moveTo(cx - 11, cy - 30); ctx.quadraticCurveTo(cx, cy - 58, cx + 11, cy - 30);
    ctx.quadraticCurveTo(cx, cy - 37, cx - 11, cy - 30); ctx.fill();
    head(8); eyes();
    ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 3;                          // bow
    ctx.beginPath(); ctx.arc(cx + 17, cy - 26, 17, -1.25, 1.25); ctx.stroke();
    ctx.strokeStyle = 'rgba(240,230,200,.9)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(cx + 17 + Math.cos(-1.25) * 17, cy - 26 + Math.sin(-1.25) * 17);
    ctx.lineTo(cx + 17 + Math.cos(1.25) * 17, cy - 26 + Math.sin(1.25) * 17); ctx.stroke();
    ctx.strokeStyle = '#d8c9a0'; ctx.lineWidth = 2;                          // arrow
    ctx.beginPath(); ctx.moveTo(cx + 4, cy - 26); ctx.lineTo(cx + 33, cy - 26); ctx.stroke();
    ctx.fillStyle = '#5a4028'; ctx.fillRect(cx - 19, cy - 36, 7, 17);        // quiver
    ctx.strokeStyle = '#e8f2c8'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(cx - 17, cy - 36); ctx.lineTo(cx - 19, cy - 44);
    ctx.moveTo(cx - 14, cy - 36); ctx.lineTo(cx - 13, cy - 44); ctx.stroke();
  } else if (u.cls === 'mage') {
    body(30, 36, c.color);
    ctx.fillStyle = c.accent;                                                // robe trim
    ctx.beginPath(); ctx.moveTo(cx - 3, cy); ctx.lineTo(cx, cy - 34); ctx.lineTo(cx + 3, cy); ctx.fill();
    head(8.4); eyes();
    ctx.fillStyle = '#8a3a28'; ctx.beginPath();                              // beard
    ctx.moveTo(cx - 6, cy - 35); ctx.lineTo(cx + 6, cy - 35); ctx.lineTo(cx, cy - 20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c.dark;                                                  // pointed hat
    ctx.beginPath(); ctx.moveTo(cx - 13, cy - 45); ctx.lineTo(cx + 4, cy - 72);
    ctx.lineTo(cx + 13, cy - 45); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c.color; ctx.fillRect(cx - 15, cy - 47, 30, 4.5);
    text('✦', cx + 1, cy - 56, 11, c.accent, 'center', true);
    ctx.strokeStyle = '#6a4526'; ctx.lineWidth = 3.4;                        // staff
    ctx.beginPath(); ctx.moveTo(cx + 16, cy); ctx.lineTo(cx + 19, cy - 46); ctx.stroke();
    const fl = 6.5 + Math.sin(now / 130 + u.id) * 1.6;                       // ember orb
    const g = ctx.createRadialGradient(cx + 19, cy - 51, 1, cx + 19, cy - 51, fl + 7);
    g.addColorStop(0, 'rgba(255,220,150,.95)'); g.addColorStop(0.45, 'rgba(255,140,60,.85)');
    g.addColorStop(1, 'rgba(255,90,40,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx + 19, cy - 51, fl + 7, 0, 7); ctx.fill();
  } else if (u.cls === 'mender') {
    body(31, 37, c.color);
    ctx.fillStyle = '#c9a86a'; ctx.fillRect(cx - 10, cy - 30, 20, 5);        // sash
    head(8.4); eyes();
    ctx.fillStyle = '#f4ead0';                                               // veil
    ctx.beginPath(); ctx.moveTo(cx - 10, cy - 38);
    ctx.quadraticCurveTo(cx, cy - 56, cx + 10, cy - 38);
    ctx.lineTo(cx + 13, cy - 18); ctx.lineTo(cx + 8, cy - 18);
    ctx.lineTo(cx + 7, cy - 34); ctx.lineTo(cx - 7, cy - 34);
    ctx.lineTo(cx - 8, cy - 18); ctx.lineTo(cx - 13, cy - 18); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2.4;                        // halo
    ctx.beginPath(); ctx.ellipse(cx, cy - 55, 10, 3.6, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#9a8552'; ctx.lineWidth = 3.2;                        // dawn staff
    ctx.beginPath(); ctx.moveTo(cx + 16, cy); ctx.lineTo(cx + 16, cy - 44); ctx.stroke();
    ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx + 16, cy - 56); ctx.lineTo(cx + 16, cy - 42);
    ctx.moveTo(cx + 9, cy - 50); ctx.lineTo(cx + 23, cy - 50); ctx.stroke();
  } else if (u.cls === 'wolf') {
    ctx.fillStyle = c.color;                                                 // haunches & body
    ctx.beginPath(); ctx.ellipse(cx, cy - 18, 24, 13, 0, 0, 7); ctx.fill();
    ctx.fillStyle = c.dark;
    for (const lx of [-16, -7, 9, 18]) ctx.fillRect(cx + lx, cy - 14, 5.5, 14);
    ctx.strokeStyle = c.dark; ctx.lineWidth = 5;                             // tail
    ctx.beginPath(); ctx.moveTo(cx - 22, cy - 24);
    ctx.quadraticCurveTo(cx - 34, cy - 34, cx - 30, cy - 12); ctx.stroke();
    ctx.fillStyle = c.color;                                                 // head + snout
    ctx.beginPath(); ctx.arc(cx + 20, cy - 30, 10.5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx + 26, cy - 34); ctx.lineTo(cx + 38, cy - 27);
    ctx.lineTo(cx + 26, cy - 23); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c.dark;                                                  // ears
    ctx.beginPath(); ctx.moveTo(cx + 13, cy - 38); ctx.lineTo(cx + 15, cy - 48); ctx.lineTo(cx + 19, cy - 39);
    ctx.moveTo(cx + 21, cy - 39); ctx.lineTo(cx + 25, cy - 48); ctx.lineTo(cx + 27, cy - 38); ctx.fill();
    ctx.fillStyle = '#bfe3ff'; ctx.beginPath(); ctx.arc(cx + 23, cy - 32, 2, 0, 7); ctx.fill();
    ctx.fillStyle = '#e8f4ff';                                               // fangs
    ctx.beginPath(); ctx.moveTo(cx + 32, cy - 26); ctx.lineTo(cx + 34, cy - 21); ctx.lineTo(cx + 35.5, cy - 26); ctx.fill();
    ctx.strokeStyle = 'rgba(168,200,232,.7)'; ctx.lineWidth = 2;             // gloom mane
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(cx - 8 + i * 7, cy - 29);
      ctx.lineTo(cx - 12 + i * 7, cy - 39); ctx.stroke();
    }
  } else if (u.cls === 'brute') {
    body(44, 36, c.color);
    ctx.fillStyle = c.dark; ctx.fillRect(cx - 15, cy - 20, 30, 8);
    ctx.fillStyle = c.color;                                                 // huge arms
    ctx.beginPath(); ctx.ellipse(cx - 24, cy - 20, 8, 17, 0.25, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 24, cy - 20, 8, 17, -0.25, 0, 7); ctx.fill();
    head(10, '#c9a87c');
    ctx.fillStyle = '#3a2f1e'; ctx.fillRect(cx - 8, cy - 45, 16, 4.5);        // brow
    ctx.fillStyle = '#ff5a3c';
    ctx.beginPath(); ctx.arc(cx - 3.6, cy - 40, 1.8, 0, 7); ctx.arc(cx + 3.6, cy - 40, 1.8, 0, 7); ctx.fill();
    ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 3.4;                        // tusks
    ctx.beginPath(); ctx.moveTo(cx - 6, cy - 33); ctx.quadraticCurveTo(cx - 9, cy - 40, cx - 7, cy - 44);
    ctx.moveTo(cx + 6, cy - 33); ctx.quadraticCurveTo(cx + 9, cy - 40, cx + 7, cy - 44); ctx.stroke();
    ctx.strokeStyle = '#5a4a30'; ctx.lineWidth = 6;                          // club
    ctx.beginPath(); ctx.moveTo(cx + 26, cy - 8); ctx.lineTo(cx + 34, cy - 40); ctx.stroke();
    ctx.fillStyle = '#6e5a38'; ctx.beginPath(); ctx.arc(cx + 35, cy - 44, 8, 0, 7); ctx.fill();
    ctx.fillStyle = '#4a5a34';                                               // moss
    ctx.beginPath(); ctx.arc(cx - 13, cy - 33, 6, 0, 7); ctx.arc(cx + 12, cy - 30, 5, 0, 7); ctx.fill();
  } else if (u.cls === 'slinger') {
    body(27, 32, c.color);
    ctx.fillStyle = c.dark; ctx.beginPath();                                 // spore hood
    ctx.arc(cx, cy - 40, 13, Math.PI, 0); ctx.lineTo(cx + 13, cy - 30); ctx.lineTo(cx - 13, cy - 30);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8d8f0';                                              // spots
    for (const [sx, sy, r] of [[-7,-46,2.6],[4,-50,2],[8,-42,1.7],[-2,-43,1.5]]) {
      ctx.beginPath(); ctx.arc(cx + sx, cy + sy, r, 0, 7); ctx.fill();
    }
    head(7.6, '#d8c8b8');
    ctx.fillStyle = '#553a66';
    ctx.beginPath(); ctx.arc(cx - 3, cy - 40, 1.6, 0, 7); ctx.arc(cx + 3, cy - 40, 1.6, 0, 7); ctx.fill();
    ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 2.4;                        // sling
    ctx.beginPath(); ctx.moveTo(cx + 12, cy - 30);
    ctx.quadraticCurveTo(cx + 30, cy - 52, cx + 22, cy - 34); ctx.stroke();
    ctx.fillStyle = '#b87fd8'; ctx.beginPath(); ctx.arc(cx + 27, cy - 46, 5.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#e8d8f0'; ctx.beginPath(); ctx.arc(cx + 25, cy - 48, 1.6, 0, 7); ctx.fill();
  } else {  // acolyte & boss share a cowled shape; the boss wears thorns
    const boss = u.cls === 'boss';
    body(boss ? 40 : 30, boss ? 42 : 36, c.color);
    if (boss) {                                                              // tattered cape
      ctx.fillStyle = c.dark; ctx.beginPath();
      ctx.moveTo(cx - 16, cy - 38); ctx.lineTo(cx - 30, cy); ctx.lineTo(cx - 18, cy - 4);
      ctx.lineTo(cx - 12, cy); ctx.lineTo(cx - 8, cy - 30); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx + 16, cy - 38); ctx.lineTo(cx + 30, cy);
      ctx.lineTo(cx + 18, cy - 4); ctx.lineTo(cx + 12, cy); ctx.lineTo(cx + 8, cy - 30);
      ctx.closePath(); ctx.fill();
    }
    head(boss ? 10 : 8.6, boss ? '#b8c8a0' : '#cfd4d8');
    ctx.fillStyle = boss ? '#d8ff7a' : '#8ef0d8';                            // glowing eyes
    ctx.beginPath(); ctx.arc(cx - 3.6, cy - 40, 1.9, 0, 7); ctx.arc(cx + 3.6, cy - 40, 1.9, 0, 7); ctx.fill();
    ctx.fillStyle = c.dark;                                                  // cowl
    ctx.beginPath(); ctx.moveTo(cx - 12, cy - 32);
    ctx.quadraticCurveTo(cx, cy - 60, cx + 12, cy - 32);
    ctx.quadraticCurveTo(cx, cy - 40, cx - 12, cy - 32); ctx.fill();
    if (boss) {                                                              // thorn crown
      ctx.strokeStyle = '#2c4426'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy - 47, 11, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      ctx.fillStyle = c.accent;
      for (let i = 0; i < 5; i++) {
        const a = Math.PI * (1.08 + i * 0.21), tx = cx + Math.cos(a) * 11, ty = cy - 47 + Math.sin(a) * 11;
        ctx.beginPath(); ctx.moveTo(tx - 2.4, ty); ctx.lineTo(tx + Math.cos(a) * 9, ty + Math.sin(a) * 9);
        ctx.lineTo(tx + 2.4, ty); ctx.closePath(); ctx.fill();
      }
    } else text('☾', cx, cy - 50, 13, c.accent, 'center', true);
    ctx.strokeStyle = '#3a3226'; ctx.lineWidth = 3.4;                        // staff
    ctx.beginPath(); ctx.moveTo(cx + 17, cy); ctx.lineTo(cx + 19, cy - 44); ctx.stroke();
    const g = ctx.createRadialGradient(cx + 19, cy - 50, 1, cx + 19, cy - 50, 13);
    g.addColorStop(0, boss ? 'rgba(216,255,122,.95)' : 'rgba(142,240,216,.95)');
    g.addColorStop(1, 'rgba(80,200,160,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx + 19, cy - 50, 13, 0, 7); ctx.fill();
  }
  if (u.flash > 0) {
    ctx.globalAlpha = u.flash * 0.75; ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(cx, cy - 26, 19, 27, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  // HP bar
  const bw = 46, bx = u.px + TILE / 2 - bw / 2, by = u.py + TILE - 4;
  ctx.fillStyle = 'rgba(10,14,8,.78)'; rr(bx - 1.5, by - 1.5, bw + 3, 8, 3); ctx.fill();
  const frac = clamp(u.hp / u.maxHp, 0, 1);
  ctx.fillStyle = frac > 0.55 ? '#7ed957' : frac > 0.28 ? '#ffc94d' : '#ff5a3c';
  if (frac > 0) { rr(bx, by, bw * frac, 5, 2.5); ctx.fill(); }
  text(u.hp + '', u.px + TILE / 2, by - 8, 11.5, '#fff', 'center', true);
}

function drawTopBar(now) {
  // turn-order strip: heroes then foes, acted dimmed, fallen crossed
  text(MAPS[level].name, BX, 34, 25, '#f5d98b', 'left', true, 'Georgia, serif');
  const phaseTxt = phase === 'player' ? 'YOUR TURN' : phase === 'enemy' ? 'ENEMY TURN'
                 : phase === 'lost' ? 'DEFEAT' : 'VICTORY';
  ctx.fillStyle = phase === 'player' ? '#2e5a34' : phase === 'enemy' ? '#6e2f20' : '#5a4a1e';
  rr(BX, 52, 168, 30, 8); ctx.fill();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 1.4; ctx.stroke();
  text('⚑ ' + phaseTxt + ' · ' + turn, BX + 84, 68, 15.5, '#f0e6cf', 'center', true);
  // order chips
  let ox = BX + 186;
  const order = [...units].sort((a, b) => (a.side === b.side ? a.id - b.id : a.side === 'hero' ? -1 : 1));
  for (const u of order) {
    const c = CLASSES[u.cls];
    ctx.save();
    if (u.hp <= 0 || u.acted) ctx.globalAlpha = 0.38;
    ctx.fillStyle = c.dark; rr(ox, 50, 46, 34, 8); ctx.fill();
    ctx.strokeStyle = u.side === 'hero' ? '#78c8ff' : '#ff6950'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(ox + 14, 67, 9, 0, 7); ctx.fill();
    text(u.cls === 'knight' ? '♞' : u.cls === 'archer' ? '➶' : u.cls === 'mage' ? '✦'
       : u.cls === 'mender' ? '✚' : u.cls === 'wolf' ? '♟' : u.cls === 'boss' ? '♛' : '◆',
       ox + 14, 68, 13, '#fff', 'center', true);
    text(u.hp + '', ox + 33, 68, 13, '#f0e6cf', 'center', true);
    ctx.restore();
    if (u.hp <= 0) {
      ctx.strokeStyle = '#ff5a3c'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(ox + 5, 54); ctx.lineTo(ox + 41, 80); ctx.stroke();
    }
    ox += 52;
  }
  text('Heroes ' + alive('hero').length + '  ·  Foes ' + alive('foe').length,
       BX + COLS * TILE, 100, 13.5, '#cdbd97', 'right', false);
}

function button(x, y, w, h, label, fn, hot) {
  buttons.push({ x, y, w, h, fn });
  const g = ctx.createLinearGradient(x, y, x, y + h);
  if (hot) { g.addColorStop(0, '#b8542e'); g.addColorStop(1, '#8a3a1e'); }
  else { g.addColorStop(0, '#42563a'); g.addColorStop(1, '#2e4028'); }
  ctx.fillStyle = g; rr(x, y, w, h, 9); ctx.fill();
  ctx.strokeStyle = hot ? '#ffb347' : '#8a9a6a'; ctx.lineWidth = 1.6; ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, 16, '#f5ecd2', 'center', true);
}

function drawPanel(now) {
  const x = PX, y = 24, w = PW, h = H - 48;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#2c3524'); g.addColorStop(1, '#1c2416');
  ctx.fillStyle = g; rr(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(201,168,106,.35)'; ctx.lineWidth = 1;
  rr(x + 6, y + 6, w - 12, h - 12, 10); ctx.stroke();

  text('❦  WAR COUNCIL  ❦', x + w / 2, y + 30, 19, '#f5d98b', 'center', true, 'Georgia, serif');
  text(MAPS[level].goal, x + w / 2, y + 54, 13.5, '#cdbd97', 'center', false);

  // focus card: selected hero, else hovered unit
  const focus = selected || unitAt(hover.x, hover.y);
  let cy = y + 78;
  ctx.fillStyle = 'rgba(0,0,0,.28)'; rr(x + 16, cy, w - 32, 118, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(201,168,106,.4)'; ctx.stroke();
  if (focus) {
    const c = CLASSES[focus.cls];
    ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(x + 48, cy + 34, 19, 0, 7); ctx.fill();
    ctx.strokeStyle = focus.side === 'hero' ? '#78c8ff' : '#ff6950'; ctx.lineWidth = 2.4; ctx.stroke();
    text(focus.cls === 'knight' ? '♞' : focus.cls === 'archer' ? '➶' : focus.cls === 'mage' ? '✦'
       : focus.cls === 'mender' ? '✚' : focus.cls === 'boss' ? '♛' : '◆',
       x + 48, cy + 35, 20, '#fff', 'center', true);
    text(focus.name, x + 78, cy + 24, 20, '#f5ecd2', 'left', true, 'Georgia, serif');
    text(c.label + (focus.side === 'hero' ? '' : ' · foe') +
         (focus.acted && focus.side === 'hero' ? ' · has acted' : ''),
         x + 78, cy + 46, 13.5, '#cdbd97', 'left', false);
    const r = rangeOf(focus, focus.x, focus.y);
    const stats = [
      ['HP', focus.hp + '/' + focus.maxHp], ['ATK', c.atk], ['DEF', defenceOf(focus)],
      ['MOVE', c.move], ['RANGE', r.min + '–' + r.max],
    ];
    let sx = x + 30;
    for (const [k, v] of stats) {
      text(k, sx + 26, cy + 74, 11, '#9a8a62', 'center', true);
      text(String(v), sx + 26, cy + 93, 17, '#f5ecd2', 'center', true);
      sx += 74;
    }
    text(c.blurb, x + w / 2, cy + 110, 12.5, '#b7c49a', 'center', false);
  } else {
    text('Click a hero to give orders.', x + w / 2, cy + 34, 16, '#f5ecd2', 'center', true, 'Georgia, serif');
    text('Blue tiles: movement (number = cost).', x + w / 2, cy + 60, 13.5, '#cdbd97', 'center', false);
    text('Red rings: foes in range. Green: mend.', x + w / 2, cy + 82, 13.5, '#cdbd97', 'center', false);
    text('Forest and shrines cover; hills empower.', x + w / 2, cy + 102, 13.5, '#cdbd97', 'center', false);
  }
  cy += 132;

  // forecast / terrain readout
  const hov = unitAt(hover.x, hover.y);
  ctx.fillStyle = 'rgba(0,0,0,.28)'; rr(x + 16, cy, w - 32, 62, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(201,168,106,.4)'; ctx.stroke();
  if (selected && hov && targets.includes(hov)) {
    const f = forecast(selected, hov, selected.x, selected.y);
    text('⚔  ' + selected.name + ' → ' + hov.name, x + 30, cy + 20, 15.5, '#ffb09a', 'left', true);
    text('Damage ' + f.dmg + '  (crit ' + f.crit + ')' + (f.kill ? '  —  A KILLING BLOW!' : '  ·  foe left on ' + (hov.hp - f.dmg) + ' HP'),
         x + 30, cy + 43, 14, f.kill ? '#ffd24d' : '#f0e6cf', 'left', f.kill);
  } else if (selected && hov && healTargets.includes(hov)) {
    text('✚  ' + selected.name + ' mends ' + hov.name, x + 30, cy + 20, 15.5, '#b8f09a', 'left', true);
    text('Restores ' + Math.min(10, hov.maxHp - hov.hp) + ' HP.', x + 30, cy + 43, 14, '#f0e6cf', 'left', false);
  } else {
    const t = terrainAt(hover.x, hover.y);
    text('⌖ ' + t.name + (t.def ? '  ·  +' + t.def + ' defence' : ''), x + 30, cy + 20, 15.5, '#e8dcbb', 'left', true);
    text(t.desc, x + 30, cy + 43, 13.5, '#cdbd97', 'left', false);
  }
  cy += 76;

  // battle log
  text('CHRONICLE', x + 30, cy + 6, 12, '#9a8a62', 'left', true);
  cy += 18;
  for (const line of log.slice(-4)) {
    text(line.length > 52 ? line.slice(0, 51) + '…' : line, x + 30, cy + 9, 13, '#d8ccaa', 'left', false);
    cy += 20;
  }
  // warband roster with HP bars fills the council table
  cy += 4;
  text('THE WARBAND', x + 30, cy + 6, 12, '#9a8a62', 'left', true);
  text('THE GLOOM', x + w - 30, cy + 6, 12, '#9a8a62', 'right', true);
  cy += 18;
  const roster = side => units.filter(u => u.side === side);
  const rowsN = Math.max(roster('hero').length, roster('foe').length);
  for (let i = 0; i < rowsN; i++) {
    for (const [side, rx] of [['hero', x + 30], ['foe', x + w / 2 + 14]]) {
      const u = roster(side)[i];
      if (!u) continue;
      const c = CLASSES[u.cls];
      ctx.save();
      if (u.hp <= 0) ctx.globalAlpha = 0.35;
      ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(rx + 8, cy + 9, 8, 0, 7); ctx.fill();
      text(u.name, rx + 22, cy + 9, 13, '#e8dcbb', 'left', false);
      const bw = 116;
      ctx.fillStyle = 'rgba(0,0,0,.45)'; rr(rx + 22, cy + 19, bw, 5, 2.5); ctx.fill();
      const frac = clamp(u.hp / u.maxHp, 0, 1);
      ctx.fillStyle = frac > 0.55 ? '#7ed957' : frac > 0.28 ? '#ffc94d' : '#ff5a3c';
      if (frac > 0) { rr(rx + 22, cy + 19, bw * frac, 5, 2.5); ctx.fill(); }
      text(u.hp + '/' + u.maxHp, rx + 146, cy + 9, 11.5, '#cdbd97', 'left', false);
      ctx.restore();
    }
    cy += 25;
  }
  cy = y + h - 118;
  // buttons
  if (phase === 'won') button(x + 16, cy, w - 32, 46, '▶  March on — ' + MAPS[level + 1].name, () => loadLevel(level + 1, true), true);
  else if (phase === 'campaign') button(x + 16, cy, w - 32, 46, '↻  Play the campaign again', () => { heroCarry = null; loadLevel(0, false); }, true);
  else if (phase === 'lost') button(x + 16, cy, w - 32, 46, '↻  Raise the banner again (R)', restartMap, true);
  else if (phase === 'player') {
    if (selected) {
      button(x + 16, cy, 128, 46, '⛺ Wait', () => { const a = selected; finishUnit(a); }, false);
      button(x + 152, cy, 128, 46, '↩ Undo (U)', undoMove, false);
      button(x + 288, cy, w - 304, 46, 'End Turn ▶', endTurn, true);
    } else {
      button(x + 16, cy, 196, 46, '?  Help (H)', () => { showHelp = true; }, false);
      button(x + 220, cy, w - 236, 46, 'End Turn ▶  (E)', endTurn, true);
    }
  } else {
    ctx.fillStyle = 'rgba(0,0,0,.3)'; rr(x + 16, cy, w - 32, 46, 9); ctx.fill();
    text('The Gloom is moving…', x + w / 2, cy + 24, 15.5, '#ffb09a', 'center', true);
  }
  button(x + 16, cy + 56, 196, 38, '↻ Restart map', restartMap, false);
  button(x + 220, cy + 56, w - 236, 38, '?  How to play', () => { showHelp = true; }, false);
}

function drawBanner(now) {
  if (!banner) return;
  banner.t += 1 / 60;
  if (banner.t > 2.4) { banner = null; return; }
  const a = banner.t < 0.25 ? banner.t / 0.25 : banner.t > 1.9 ? (2.4 - banner.t) / 0.5 : 1;
  ctx.save(); ctx.globalAlpha = clamp(a, 0, 1);
  const bw = 560, bx = BX + COLS * TILE / 2 - bw / 2, byy = BY + ROWS * TILE / 2 - 52;
  ctx.fillStyle = 'rgba(16,22,12,.88)'; rr(bx, byy, bw, 104, 14); ctx.fill();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 2.4; ctx.stroke();
  text(banner.text, BX + COLS * TILE / 2, byy + 38, 34, '#f5d98b', 'center', true, 'Georgia, serif');
  text(banner.sub, BX + COLS * TILE / 2, byy + 74, 16, '#e8dcbb', 'center', false);
  ctx.restore();
}

function drawEndOverlay() {
  if (phase !== 'won' && phase !== 'lost' && phase !== 'campaign') return;
  ctx.fillStyle = 'rgba(8,12,6,.55)';
  ctx.fillRect(BX - 12, BY - 12, COLS * TILE + 24, ROWS * TILE + 24);
  const cx = BX + COLS * TILE / 2, cy = BY + ROWS * TILE / 2;
  text(phase === 'lost' ? '✝' : '⚑', cx, cy - 108, 54, phase === 'lost' ? '#c9c9c9' : '#f5d98b', 'center', true);
  text(phase === 'campaign' ? 'THE GLOOM BREAKS!' : phase === 'won' ? 'VICTORY!' : 'THE BANNER FALLS',
       cx, cy - 52, 42, '#f5d98b', 'center', true, 'Georgia, serif');
  const lines = phase === 'campaign'
    ? ['The Revenant crumbles to mulch and memory.', 'Four heroes walk home under a clean dawn.',
       'Campaign cleared in ' + turn + ' turns on the final map.']
    : phase === 'won'
    ? [MAPS[level].name + ' is held — turn ' + turn + '.',
       'Wounded heroes mend 45% on the march.', 'Use the button at right, or press Enter.']
    : ['Every hero has fallen on ' + MAPS[level].name + '.',
       'Use the forest, the hills and Ser Bramble\u2019s guard.', 'Press R to raise the banner again.'];
  lines.forEach((s, i) => text(s, cx, cy - 6 + i * 28, 17, '#f0e6cf', 'center', false));
  // surviving heroes honour roll
  let hx = cx - (alive('hero').length - 1) * 44;
  for (const h of alive('hero')) {
    const c = CLASSES[h.cls];
    ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(hx, cy + 104, 17, 0, 7); ctx.fill();
    ctx.strokeStyle = '#78c8ff'; ctx.lineWidth = 2; ctx.stroke();
    text(h.hp + '', hx, cy + 105, 14, '#fff', 'center', true);
    text(h.name.split(' ').pop(), hx, cy + 132, 12.5, '#e8dcbb', 'center', false);
    hx += 88;
  }
}

function drawHelp() {
  if (!showHelp) return;
  ctx.fillStyle = 'rgba(6,10,5,.82)'; ctx.fillRect(0, 0, W, H);
  const x = 250, y = 66, w = 700, h = 588;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#333f28'); g.addColorStop(1, '#202a18');
  ctx.fillStyle = g; rr(x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 2.4; ctx.stroke();
  text('❦  HOW TO PLAY  ❦', x + w / 2, y + 42, 28, '#f5d98b', 'center', true, 'Georgia, serif');
  const rows = [
    ['Your turn', 'Click a hero. Blue tiles are where they can move (the number is the terrain cost). Click one to move, then click a red-ringed foe to strike, a green-ringed ally to mend, or Wait. You may also strike without moving. U undoes a move.'],
    ['The four heroes', '♞ Ser Bramble, Thorn Knight — armoured; adjacent allies gain +2 defence.   ➶ Wren, Briar Archer — range 2–3, never point-blank.   ✦ Asha, Ember Mage — her burst splashes foes beside the target.   ✚ Lumen, Dawn Mender — heals 10 instead of striking.'],
    ['Terrain', 'Thornwood +2 defence but slow. High ground +2 attack and +1 range for bow and spell. Shrines +2 defence and mend 4 HP at dawn. Rivers and crags cannot be crossed.'],
    ['The Gloom', 'Wolves run down the frail, slingers shoot from cover, the acolyte mends its brood, brutes walk through your line. They focus the wounded — screen your mage and mender behind Ser Bramble.'],
    ['Winning', 'Rout every foe on all three maps: the ford, the ember hills, and the Revenant\u2019s hollow. Heroes carry their wounds between maps, mending 45% on the march. Critical hits (15%) deal half again as much.'],
    ['Keys', 'WASD / arrows — cursor · Enter — select & confirm · Tab — next hero · U — undo move · E — end turn · R — restart map · H — this help.'],
  ];
  let cy = y + 84;
  for (const [head, body] of rows) {
    text(head, x + 36, cy, 17, '#9fd08a', 'left', true, 'Georgia, serif');
    cy += 24;
    // simple word wrap
    const words = body.split(' '); let line = '';
    for (const word of words) {
      if ((line + ' ' + word).length > 86) { text(line, x + 36, cy, 14.5, '#e8dcbb', 'left', false); cy += 20; line = word; }
      else line = line ? line + ' ' + word : word;
    }
    if (line) { text(line, x + 36, cy, 14.5, '#e8dcbb', 'left', false); cy += 20; }
    cy += 14;
  }
  text('Click anywhere to return to the battle.', x + w / 2, y + h - 26, 14, '#cdbd97', 'center', false);
}

function frame(now) {
  buttons = [];
  ctx.save();
  if (shake > 0) {
    ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    shake *= 0.82; if (shake < 0.3) shake = 0;
  }
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#22301c'); g.addColorStop(1, '#141d10');
  ctx.fillStyle = g; ctx.fillRect(-10, -10, W + 20, H + 20);
  drawTopBar(now);
  drawTerrain(now);
  drawOverlays(now);
  const sorted = [...units].filter(u => u.hp > 0).sort((a, b) => a.py - b.py);
  for (const u of sorted) drawUnit(u, now);
  // projectiles
  for (const p of projectiles) {
    const px = p.x + (p.tx - p.x) * p.t;
    const py = p.y + (p.ty - p.y) * p.t - Math.sin(p.t * Math.PI) * 42;
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(px, py, p.big ? 7 : 4.5, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,160,.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(px, py);
    ctx.lineTo(px - (p.tx - p.x) * 0.08, py - (p.ty - p.y) * 0.08 + 8); ctx.stroke();
  }
  // particles & floats
  for (const p of particles) {
    p.t += 1 / 60; p.x += p.vx / 60; p.y += p.vy / 60; p.vy += 260 / 60;
    ctx.globalAlpha = clamp(1 - p.t / 0.8, 0, 1);
    ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  particles = particles.filter(p => p.t < 0.8);
  for (const f of floats) {
    f.t += 1 / 60;
    const a = clamp(1 - Math.max(0, f.t - 0.9) / 0.5, 0, 1);
    ctx.save(); ctx.globalAlpha = a;
    ctx.font = '700 ' + (f.big ? 27 : 20) + 'px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(10,14,8,.85)';
    const fy = f.y - f.t * 44;
    ctx.strokeText(f.text, f.x, fy);
    ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, fy);
    ctx.restore();
  }
  floats = floats.filter(f => f.t < 1.45);
  for (const u of units) if (u.flash > 0) u.flash = Math.max(0, u.flash - 0.045);
  drawPanel(now);
  drawEndOverlay();
  drawBanner(now);
  drawHelp();
  ctx.restore();
  requestAnimationFrame(frame);
}

/* ---------- screenshot staging (?shot=…) & boot ---------- */
function stage(shot) {
  if (shot === 'cover') {
    // Mid-battle at the ford: Wren selected on the hill, ranges lit,
    // the brute bloodied, a crit still hanging in the air.
    loadLevel(0, false); banner = null; turn = 3;
    const put = (name, x, y, hp) => {
      const u = units.find(v => v.name === name);
      u.x = x; u.y = y; u.px = BX + x * TILE; u.py = BY + y * TILE; if (hp) u.hp = hp;
      return u;
    };
    put('Ser Bramble', 3, 4, 24); put('Wren', 3, 3, 20);
    put('Asha', 2, 5, 15); put('Lumen', 2, 6, 21);
    put('Husk Brute', 6, 3, 19); put('Gloom Wolf', 6, 5, 12);
    units.filter(u => u.cls === 'wolf')[1].hp = 19;
    put('Spore Slinger', 8, 2, 18); put('Hex Acolyte', 7, 5, 16);
    log = ['— Turn 3 —', 'Ser Bramble holds the ford against the brute.',
           'Asha\u2019s embers scorch the wolf for 6.', 'Wren draws a bead across the river!'];
    const wren = units.find(u => u.name === 'Wren');
    select(wren); hover = { x: 6, y: 3 }; cursor = { x: 3, y: 3 };
    addFloat(6, 3, 'CRIT -13', '#ffd24d', true);
    addFloat(2, 6, '+10', '#9fe88a', true);
    floats.forEach(f => { f.t = 0.25; });
  } else if (shot === 'enemy') {
    loadLevel(1, false); turn = 4; phase = 'enemy'; banner = null;
    const put = (name, x, y, hp) => {
      const u = units.find(v => v.name === name);
      u.x = x; u.y = y; u.px = BX + x * TILE; u.py = BY + y * TILE; if (hp) u.hp = hp;
      return u;
    };
    put('Ser Bramble', 4, 3, 21); put('Wren', 2, 2, 14);
    put('Asha', 3, 5, 18); put('Lumen', 3, 4, 17);
    put('Husk Brute', 6, 3, 26); put('Hex Acolyte', 7, 2, 20);
    log = ['— Turn 4 —', 'The wolf circles behind Wren…',
           'Husk Brute hits Ser Bramble for 5.', 'Spore Slinger lobs a pod at Asha!'];
    banner = { text: 'ENEMY TURN', sub: 'The Gloom stirs…', t: 0.9 };
    addFloat(4, 3, '-5', '#ff7a5c', true);
    addFloat(3, 5, '-8', '#ff7a5c', true);
    floats.forEach(f => { f.t = 0.3; });
    hover = { x: 6, y: 3 }; cursor = { x: 4, y: 3 };
  } else if (shot === 'boss') {
    loadLevel(2, false); banner = null; turn = 2;
    const put = (name, x, y, hp) => {
      const u = units.find(v => v.name === name);
      u.x = x; u.y = y; u.px = BX + x * TILE; u.py = BY + y * TILE; if (hp) u.hp = hp;
      return u;
    };
    put('Ser Bramble', 3, 4, 26); put('Wren', 2, 6, 18);
    put('Asha', 4, 3, 16); put('Lumen', 5, 6, 20);
    put('Thorn Revenant', 3, 2, 38);
    log = ['— Turn 2 —', 'The Revenant raises its thorn crown…',
           'Asha stands on the shrine stones, embers ready.'];
    select(units.find(u => u.name === 'Asha'));
    hover = { x: 3, y: 2 }; cursor = { x: 4, y: 3 };
    addFloat(3, 2, '-9', '#ff7a5c', true);
    floats.forEach(f => { f.t = 0.25; });
  } else if (shot === 'victory') {
    loadLevel(0, false); turn = 6;
    for (const f of alive('foe')) f.hp = 0;
    units.find(u => u.name === 'Ser Bramble').hp = 18;
    units.find(u => u.name === 'Wren').hp = 20;
    units.find(u => u.name === 'Asha').hp = 11;
    units.find(u => u.name === 'Lumen').hp = 21;
    log = ['Asha\u2019s embers finish the acolyte!', 'The ford is ours.'];
    checkEnd(); banner = null;
  } else {
    loadLevel(0, false);
  }
}
const params = new URLSearchParams(location.search);
stage(params.get('shot') || '');
requestAnimationFrame(frame);
