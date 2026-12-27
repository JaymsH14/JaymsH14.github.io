/** Digital HQ: the game loop, movement, camera, doors and conversations. */
import { INK, drawText, surface, textWidth } from "./pixels.js";
import { art, buildConsole, screens } from "./art.js";
import { cast } from "./people.js";
import { T, officeIds, openTile, plate, rooms, themes } from "./rooms.js";
import { guide, offices, problems } from "./offices.js";
import { challengeUrl } from "./contact.js";
import { closePanel, contact, openBlueprint, openInfo, openMap, openNumbers, openShared, panelOpen, samplePain, sampleProof, track } from "./panels.js";
import * as ui from "./ui.js";

const canvas = document.querySelector("#game");
const view = canvas.getContext("2d");
const live = document.querySelector("#live");
const hint = document.querySelector("#hint");
const hud = document.querySelector("#hud");
const pad = document.querySelector("#pad");
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const touch = matchMedia("(pointer: coarse)");

const WALK = 5; // tiles per second
const RUN = 9;
const STROLL = 2.2;
const TALLEST = 150; // art pixels needed by the text box with a card above it
const STEPS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const OPPOSITE = { up: "down", down: "up", left: "right", right: "left" };
const KEYS = { ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down", ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right" };
const ACTION = ["KeyE", "Enter", "Space"];

const player = { col: 0, row: 0, dir: "up", progress: 0, moving: false, steps: 0 };
const held = [];
const met = new Set();
const finished = new Set();
const tried = new Set();
let chosen; // the door Maya marked
let room = rooms[document.body.dataset.room] ?? rooms.lobby;
let running = false;
let tapped; // keeps a tap that is released before the next frame
let path = [];
let arrive;
let goal; // where a tap is heading, so the walk can go around Sam
let wipe;
let effect;
let banner = 0;
let clock = 0;
let top = 0; // height of the page controls, in game pixels
let bottom = 0; // height of a phone's home bar, in game pixels
let camera = { x: 0, y: 0 };

const r = (color, x, y, w = 1, h = 1) => { view.fillStyle = color; view.fillRect(x, y, w, h); };
const key = (col, row) => `${col},${row}`;
const host = name => ({ name, portrait: cast[name]?.portrait });

/* ---------- Artwork ---------- */
const consoles = Object.fromEntries(officeIds.map(id => [`console:${id}`, buildConsole(themes[id].accent, themes[id].shade, screens[id])]));
const image = name => art[name] ?? consoles[name];

function paintRoom(target, logo) {
  const [background, g] = surface(target.cols * T, target.rows * T);
  const paint = (color, x, y, w = 1, h = 1) => { g.fillStyle = color; g.fillRect(x, y, w, h); };
  target.paint(paint, g, { logo, image });
  const wall = (target.cols - 1) * T;
  for (const item of target.props) if (image(item.art)) paint("#2b264030", item.x + 2, item.base - 3, Math.min(image(item.art).width, wall - item.x - 3), 5);
  target.background = background;
}

/* ---------- People ---------- */
const walkers = room => room.people.filter(person => person.route);
const at = person => [person.col, person.row];
const ahead = person => person.moving ? [person.col + STEPS[person.dir][0], person.row + STEPS[person.dir][1]] : at(person);
const personOn = (col, row) => walkers(room).find(person => [at(person), ahead(person)].some(([c, r]) => c === col && r === row));

function stroll(person, dt) {
  if (person.wait > 0) { person.wait -= dt; return; }
  if (!person.moving) {
    person.leg ??= 1;
    if (key(...at(person)) === key(...person.route[person.leg])) person.leg = (person.leg + 1) % person.route.length;
    const [col, row] = person.route[person.leg];
    person.dir = col > person.col ? "right" : col < person.col ? "left" : row > person.row ? "down" : "up";
    const next = [person.col + STEPS[person.dir][0], person.row + STEPS[person.dir][1]];
    if ([at(player), ahead(player)].some(([c, r]) => c === next[0] && r === next[1])) { person.wait = 0.6; return; }
    person.moving = true;
  }
  person.progress = (person.progress ?? 0) + dt * STROLL;
  if (person.progress < 1) return;
  [person.col, person.row] = ahead(person);
  person.progress = 0;
  person.moving = false;
  person.steps = (person.steps ?? 0) + 1;
}

/* ---------- Movement ---------- */
const canWalk = (col, row) => openTile(room, col, row) && !personOn(col, row);

function startStep() {
  const chosen = held.at(-1) ?? tapped;
  const dir = chosen ?? path.shift();
  tapped = undefined;
  if (!dir) return false;
  hint.hidden = true;
  player.dir = dir;
  if (!canWalk(player.col + STEPS[dir][0], player.row + STEPS[dir][1])) {
    path = [];
    if (!chosen) goTo(...goal);
    return false;
  }
  player.moving = true;
  return true;
}

function finishStep() {
  [player.col, player.row] = ahead(player);
  player.progress = 0;
  player.moving = false;
  player.steps += 1;
  const exit = room.exits.get(key(player.col, player.row));
  if (exit) { travel(exit.to, exit.spawn); return; }
  if (!path.length && !held.length && arrive) { const done = arrive; arrive = undefined; done(); }
}

function walk(dt) {
  let budget = dt * (running ? RUN : WALK);
  while (budget > 0 && !wipe && !ui.talking() && !panelOpen()) {
    if (!player.moving && !startStep()) return;
    const use = Math.min(1 - player.progress, budget);
    player.progress += use;
    budget -= use;
    if (player.progress >= 0.9999) finishStep();
  }
}

/** Shortest path to the first tile that satisfies goal, as a list of directions. */
function route(goal) {
  const start = ahead(player);
  const seen = new Set([key(...start)]);
  const queue = [{ tile: start, dirs: [] }];
  for (const { tile: [col, row], dirs } of queue) {
    if (goal(col, row)) return dirs;
    if (room.exits.has(key(col, row))) continue;
    for (const [dir, [dx, dy]] of Object.entries(STEPS)) {
      const next = [col + dx, row + dy];
      if (seen.has(key(...next)) || !canWalk(...next)) continue;
      seen.add(key(...next));
      queue.push({ tile: next, dirs: [...dirs, dir] });
    }
  }
}

const useOn = (col, row) => room.useAt.get(key(col, row)) ?? personOn(col, row)?.use;
const facing = (use, col, row) => Object.keys(STEPS).find(dir => useOn(col + STEPS[dir][0], row + STEPS[dir][1]) === use);

/** Walk to a tapped spot. Tapping something usable walks up to it and uses it. */
export function goTo(x, y) {
  goal = [x, y];
  const col = Math.floor(x / T);
  const row = Math.max(Math.floor(y / T), 3);
  const use = useOn(col, row) ?? (y % T > 3 ? useOn(col, row + 1) : undefined);
  const person = room.people.find(entry => entry.use === use);
  if (person?.route) person.wait = 5;
  const found = route(use ? (c, r) => facing(use, c, r) !== undefined : (c, r) => c === col && r === row);
  if (!found) return;
  path = found;
  arrive = use && (() => { const dir = facing(use, player.col, player.row); if (dir) { player.dir = dir; interact(); } });
  if (arrive && !path.length && !player.moving) { const done = arrive; arrive = undefined; done(); }
}

/* ---------- Rooms ---------- */
export function travel(to, spawn = rooms[to].entry) {
  path = [];
  arrive = tapped = undefined;
  wipe = { time: 0, to, spawn, swapped: false };
}

function enter(target, spawn) {
  room = target;
  Object.assign(player, spawn, { progress: 0, moving: false });
  banner = 2.4;
  if (room.id === chosen) chosen = undefined;
  live.textContent = room.name;
  document.title = room === rooms.lobby ? "Digital HQ | DigitalStone AI" : `${room.name} | Digital HQ`;
  const address = room === rooms.lobby ? "/digital-hq/" : `/digital-hq/${room.id}/`;
  if (location.pathname !== address) history.pushState(null, "", address); // also counts as a page view in Cloudflare Web Analytics
}

function updateWipe(dt) {
  wipe.time += dt / (calm.matches ? 0.01 : 0.34);
  if (wipe.time >= 1 && !wipe.swapped) { enter(rooms[wipe.to], wipe.spawn); wipe.swapped = true; }
  if (wipe.time >= 2) { wipe = undefined; greet(); }
}

/* ---------- Conversations ---------- */
/** On a first visit the specialist speaks up, so nobody has to work out what the room is for. */
const greet = () => { if (room !== rooms.lobby && !met.has(room.id)) ui.scene(() => specialist(room.id)); };

const infoUnderfoot = () => room.doors?.find(door => door.info.at.includes(key(player.col, player.row)))?.info;
const target = () => useOn(player.col + STEPS[player.dir][0], player.row + STEPS[player.dir][1]) ?? infoUnderfoot();
const showInfo = id => openInfo(id, () => travel(id));

export function interact() {
  if (ui.talking()) { ui.press(); return; }
  if (wipe || player.moving || panelOpen()) return;
  const use = target();
  if (!use) return;
  path = [];
  if (use.kind === "play") ui.scene(() => met.has(room.id) ? challenge(room.id) : specialist(room.id));
  if (use.kind === "numbers") numbers(room.id);
  if (use.kind === "blueprint") openBlueprint(room.id);
  if (use.kind === "map") showMap();
  if (use.kind === "info") showInfo(use.id);
  if (use.kind === "line") ui.scene(() => ui.say({ name: use.who }, use.text));
  if (use.kind === "leave") ui.scene(leave);
  if (use.kind === "person") ui.scene(() => use.who === "Maya" ? maya() : use.who === "Sam" ? sam() : specialist(room.id));
}

async function leave() {
  if (await ui.ask({ name: "Main entrance" }, "Head back to the DigitalStone website?", ["Yes, let's go", "Stay here"]) === 0) location.href = "/";
}

async function maya() {
  const me = host("Maya");
  if (!met.has("Maya")) {
    met.add("Maya");
    await ui.say(me, guide.welcome);
    await ui.say(me, guide.how, { title: "How it works", lines: guide.steps });
  } else await ui.say(me, guide.back);
  const picked = await ui.ask(me, guide.choose, [...officeIds.map(id => problems[id]), guide.other, "Just looking around"]);
  if (picked === officeIds.length) { await challengeUs(me); return; }
  const id = officeIds[picked];
  if (!id) { await ui.say(me, "Take your time! Press the INFO button under any sign to see what's inside."); return; }
  const go = await ui.ask(me, `We can help with that. ${offices[id].solution} Shall I take you there?`, ["Yes, take me", "I'll walk"]);
  if (go === 0) { travel(id); return; }
  chosen = id;
  await ui.say(me, `It's the ${themes[id].sign.join(" ")} door. I've marked it for you. Ask for ${themes[id].host}.`);
}

/** For visitors whose problem isn't behind any door. */
async function challengeUs(me) {
  await ui.say(me, guide.challenge, { title: "Good signs AI can help", lines: guide.signs });
  if (await ui.ask(me, guide.invite, ["Yes, tell you about it", "Not right now"]) === 0) location.href = challengeUrl;
}

async function sam() {
  const person = rooms.lobby.people.find(entry => entry.name === "Sam");
  person.wait = Infinity;
  person.dir = OPPOSITE[player.dir];
  try {
    person.line = ((person.line ?? -1) + 1) % guide.sam.length;
    await ui.say(host("Sam"), guide.sam[person.line]);
  } finally { person.wait = 1; }
}

/** What the three stations are called in conversation. */
const MENU = { play: "Play the game", numbers: "Try my numbers", blueprint: "See how it works" };
const menuFor = id => offices[id].menu ?? MENU;

const talkingAs = (id, tag) => ({ ...host(themes[id].host), tag });
const numbers = id => { tried.add(id); openNumbers(id); };

/** Why this office exists, before anyone is asked to play. */
async function explain(id) {
  const office = offices[id];
  met.add(id);
  await ui.say(talkingAs(id, "THE PROBLEM"), office.problem, samplePain(id));
  await ui.say(talkingAs(id, "THE SOLUTION"), office.solution);
  await ui.say(talkingAs(id, "THIS GAME"), office.shows);
  await ui.say(talkingAs(id, "HOW TO PLAY"), office.how, { title: "How to play", lines: office.steps });
}

async function specialist(id) {
  const me = host(themes[id].host);
  const first = !met.has(id);
  const menu = menuFor(id);
  if (first) {
    met.add(id);
    await ui.say(me, `Hi, I'm ${me.name}! Let me show you what this office is about.`);
    await explain(id);
  }
  const picked = await ui.ask(me, first ? "Ready to try it?" : "What would you like to do?",
    [menu.play, first ? "Explain that again" : "Explain this office", menu.numbers, menu.blueprint, "Talk to DigitalStone", "Look around"]);
  if (picked === 0) await challenge(id);
  if (picked === 1) { await explain(id); await specialist(id); }
  if (picked === 2) numbers(id);
  if (picked === 3) openBlueprint(id);
  if (picked === 4) contact(id);
}

/** The heart of each office: make the calls an AI agent makes, then see what they add up to. */
async function challenge(id) {
  const office = offices[id];
  const run = rooms[id].run = { step: 0, counts: {} };
  track(id, "demo_start");
  let score = 0;
  for (const round of office.rounds) {
    const turn = talkingAs(id, `ROUND ${run.step + 1} OF ${office.rounds.length}`);
    const picked = await ui.ask(turn, round.text, round.options, round.card);
    const right = picked === round.answer;
    if (right) score += 1;
    effect = { right, time: 0 };
    run.step += 1;
    if (round.bin) run.counts[round.bin] = (run.counts[round.bin] ?? 0) + 1;
    await ui.say(turn, right ? round.good : round.bad, Array.isArray(round.after) ? round.after[picked] : round.after);
  }
  finished.add(id);
  track(id, "demo_complete");
  await ui.say(talkingAs(id, "THE POINT"), `You got ${score} of ${office.rounds.length}. ${office.lesson}`);
  await ui.say(talkingAs(id, "THE RESULT"), office.result, sampleProof(id));
  const picked = await ui.ask(talkingAs(id, "YOUR TURN"), office.next ?? "That was a sample business. Now try your own numbers. Rough guesses are fine.",
    [menuFor(id).numbers, "Play again", menuFor(id).blueprint, "Talk to DigitalStone", "Look around"]);
  if (picked === 0) numbers(id);
  if (picked === 1) await challenge(id);
  if (picked === 2) openBlueprint(id);
  if (picked === 3) contact(id);
}

export function showMap() {
  if (wipe) return;
  ui.close();
  openMap({ visit: id => { if (rooms[id] !== room) travel(id); }, current: room.id, finished });
}

/* ---------- Drawing ---------- */
function spotOf(person) {
  if (person.x !== undefined) return { x: person.x, base: person.base };
  const [dx, dy] = person.moving ? STEPS[person.dir] : [0, 0];
  const progress = person.progress ?? 0;
  return { x: Math.round((person.col + dx * progress) * T), base: Math.round((person.row + dy * progress + 1) * T) - 2 };
}

function drawFigure(look, dir, pose, x, base) {
  r("#2b264038", x + 2, base - 2, 12, 3); r("#2b264038", x + 4, base + 1, 8, 1);
  view.drawImage(pose === "blink" ? look[dir].blink : look[dir][pose], x, base - 20 - (pose === 1 || pose === 2 ? 1 : 0));
}
const strideOf = person => person.moving && person.progress < 0.55 ? 1 + (person.steps ?? 0) % 2 : 0;

function drawPerson(person) {
  const { x, base } = spotOf(person);
  const mine = ui.speaker() === person.name;
  const hop = mine && ui.speaking() && !calm.matches && Math.floor(clock * 6) % 4 === 0 ? 1 : 0;
  const idle = !person.route && !mine && !calm.matches ? ["down", "down", "left", "down", "right"][Math.floor(clock / 2.2) % 5] : person.dir ?? "down";
  drawFigure(cast[person.name], idle, strideOf(person) || (clock % 3.1 < 0.13 ? "blink" : 0), x, base - hop);
}

const INFO = { top: 66, width: 42, height: 15 };

function drawInfoButton(center, theme) {
  const x = center - INFO.width / 2;
  const { top, width, height } = INFO;
  r(INK, x, top, width, height); r("#ffffff", x + 1, top + 1, width - 2, height - 2); r(theme.light, x + 1, top + height - 3, width - 2, 2);
  r(theme.accent, x + 4, top + 3, 8, 8); r("#ffffff", x + 7, top + 4, 2, 1); r("#ffffff", x + 7, top + 6, 2, 4);
  drawText(view, "INFO", x + 16, top + 4, theme.shade);
}

/** The door whose INFO button is at a point in the room, with a little extra room for fingers. */
const infoAt = (x, y) => room.doors?.find(door => Math.abs(x - door.x - 16) <= INFO.width / 2 + 2 && y >= INFO.top - 2 && y <= INFO.top + INFO.height + 4);

function drawDoor(door) {
  const near = Math.abs(player.col - door.col - 0.5) < 1.6 && player.row < 6;
  const theme = themes[door.id];
  const goal = near ? 1 : 0;
  door.open += Math.sign(goal - door.open) * Math.min(Math.abs(goal - door.open), 0.09);
  const slide = Math.round(door.open * 13);
  const d = (color, x, y, w, h) => r(color, door.x + x, y, w, h);
  d(INK, -3, 28, 38, 36); d("#ffffff", -2, 29, 36, 35); d(INK, 0, 31, 32, 33); d("#ffe9a6", 1, 32, 30, 32); d("#e0b25c", 1, 60, 30, 4);
  for (const side of [0, 1]) {
    const x = side ? 16 + slide : 1;
    const w = 15 - slide;
    d("#8ed8fb", x, 32, w, 32); d("#ffffff", x, 32, w, 1); d("#d6f3ff", x + 2, 36, Math.max(0, Math.min(3, w - 4)), 18); d(theme.accent, x, 56, w, 3);
    d(INK, side ? x : x + w, 32, 1, 32);
  }
  const edge = plate(r, view, theme.sign, door.x + 16, 6, theme.accent, theme.light);
  drawInfoButton(door.x + 16, theme);
  if (finished.has(door.id)) {
    const x = edge - 5;
    r(INK, x, 8, 10, 10); r("#4bab66", x + 1, 9, 8, 8);
    for (const [dx, dy] of [[2, 12], [3, 13], [4, 14], [5, 13], [6, 12], [7, 11]]) r("#ffffff", x + dx, dy, 1, 2);
  }
}

function bubble(text, x, bottom, color = "#1f62ab") {
  const y = bottom - 15 + (calm.matches ? 0 : Math.floor(clock * 3) % 2);
  const w = textWidth(text) + 9;
  const left = Math.round(x - w / 2);
  r(INK, left, y, w, 13); r(INK, left + w / 2 - 2, y + 13, 4, 2); r("#ffffff", left + 1, y + 1, w - 2, 11); r("#ffffff", left + w / 2 - 1, y + 12, 2, 2);
  drawText(view, text, left + 5, y + 3, color);
}

function drawLabels() {
  const busy = ui.talking() || wipe;
  const next = busy || !met.has(room.id) || finished.has(room.id) && tried.has(room.id) ? undefined : finished.has(room.id) ? "numbers" : "play";
  for (const use of room.uses) {
    if (!use.label) continue;
    const [x, y] = use.mark;
    const main = use.kind === "play";
    if (main && next === "play") plate(r, view, "PLAY ME", x, y - (calm.matches ? 0 : Math.floor(clock * 3) % 2), "#d9403a", "#ff8d7d");
    else plate(r, view, use.label, x, y, main ? room.theme.accent : "#4d4a68", main ? room.theme.light : "#77749a");
  }
  if (busy) return;
  for (const person of room.people) {
    if (person.route || met.has(person.name === "Maya" ? "Maya" : room.id)) continue;
    const { x, base } = spotOf(person);
    if (target() !== person.use) bubble(person.name === "Maya" ? "START HERE" : "!", x + 8, base - 22, "#d9403a");
  }
  const station = next === "numbers" && room.uses.find(use => use.kind === next);
  if (station && target() !== station) bubble("YOUR TURN", ...station.mark, "#d9403a");
  if (chosen && infoUnderfoot()?.id !== chosen) { const door = room.doors?.find(entry => entry.id === chosen); if (door) bubble("THIS ONE", door.x + 16, 58, "#d9403a"); }
  const use = !player.moving && target();
  if (!use) return;
  const person = room.people.find(entry => entry.use === use);
  const [x, y] = person ? [spotOf(person).x + 8, spotOf(person).base - 22] : use.mark;
  bubble(touch.matches ? "A" : "E", x, y);
}

function drawEffect() {
  const { x, base } = spotOf(player);
  const t = effect.time;
  if (!effect.right) return;
  for (let i = 0; i < 10; i += 1) {
    const angle = i / 10 * Math.PI * 2;
    const reach = 6 + t * 34;
    r(["#ffd66e", "#8ddb7d", "#5cc9f2"][i % 3], Math.round(x + 8 + Math.cos(angle) * reach), Math.round(base - 14 + Math.sin(angle) * reach - t * 8), t < 0.45 ? 3 : 2, t < 0.45 ? 3 : 2);
  }
}

function drawWipe() {
  const { x, base } = spotOf(player);
  const open = wipe.time < 1 ? 1 - wipe.time : wipe.time - 1;
  const reach = Math.hypot(canvas.width, canvas.height) * open ** 1.6;
  const cx = x - camera.x + 8;
  const cy = base - camera.y - 10;
  for (let y = 0; y < canvas.height; y += 1) {
    const half = Math.floor(Math.sqrt(Math.max(0, reach ** 2 - (y - cy) ** 2)));
    r("#1b1830", 0, y, Math.max(0, cx - half), 1);
    r("#1b1830", cx + half, y, canvas.width, 1);
  }
}

function draw() {
  const spot = spotOf(player);
  const follow = (point, size, world) => world <= size ? Math.round((world - size) / 2) : Math.max(0, Math.min(world - size, Math.round(point - size / 2)));
  camera = { x: follow(spot.x + 8, canvas.width, room.cols * T), y: follow(spot.base - 8, canvas.height - top, room.rows * T) - top };
  const shake = effect && !effect.right && !calm.matches ? Math.round(Math.sin(effect.time * 60) * 2 * (1 - effect.time)) : 0;
  r("#1b1830", 0, 0, canvas.width, canvas.height);
  view.save();
  view.translate(shake - camera.x, -camera.y);
  view.drawImage(room.background, 0, 0);
  room.doors?.forEach(drawDoor);
  room.back?.(r, clock, calm.matches, view);
  const things = [
    ...room.props.filter(item => image(item.art)).map(item => ({ base: item.base, draw: () => view.drawImage(image(item.art), item.x, item.base - image(item.art).height) })),
    ...room.people.map(person => ({ base: spotOf(person).base, draw: () => drawPerson(person) })),
    { base: spot.base, draw: () => drawFigure(cast.visitor, player.dir, strideOf(player), spot.x, spot.base) },
  ];
  things.sort((a, b) => a.base - b.base).forEach(thing => thing.draw());
  room.front?.(r, clock, calm.matches);
  drawLabels();
  if (effect && !calm.matches) drawEffect();
  view.restore();

  if (wipe) drawWipe();
  if (banner > 0 && !ui.talking()) {
    const width = textWidth(room.name) + 22;
    const x = Math.round((canvas.width - width) / 2);
    const drop = calm.matches ? 0 : Math.round(Math.max(0, 1 - Math.min(2.4 - banner, banner) / 0.25) * (30 + top));
    ui.panel(r, x, top + 5 - drop, width, 19);
    drawText(view, room.name, x + 11, top + 11 - drop, INK);
  }
  ui.draw(view, clock, r);
}

/* ---------- Loop and input ---------- */
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, Math.max(0, now - last) / 1000);
  last = now;
  clock += dt;
  banner -= dt;
  if (wipe) updateWipe(dt);
  if (effect && (effect.time += dt * 1.8) >= 1) effect = undefined;
  ui.tick(dt);
  if (!panelOpen()) walkers(room).forEach(person => stroll(person, dt));
  walk(dt);
  draw();
  pad.classList.toggle("away", ui.talking());
  if (ui.talking()) hint.hidden = true;
  requestAnimationFrame(frame);
}

/** Use whole device pixels per art pixel so pixels stay sharp, and leave room for a card above the text. */
function resize() {
  const width = Math.round(innerWidth * devicePixelRatio);
  const height = Math.round(innerHeight * devicePixelRatio);
  const controls = hud.offsetHeight * devicePixelRatio;
  const homeBar = parseFloat(getComputedStyle(canvas.parentElement).paddingBottom) * devicePixelRatio;
  const scale = Math.max(1, Math.min(Math.round(Math.sqrt(width * height / 68000)), Math.floor((height - controls - homeBar) / TALLEST)));
  canvas.width = Math.ceil(width / scale);
  canvas.height = Math.ceil(height / scale);
  canvas.style.width = `${canvas.width * scale / devicePixelRatio}px`;
  canvas.style.height = `${canvas.height * scale / devicePixelRatio}px`;
  top = Math.ceil(controls / scale);
  bottom = Math.ceil(homeBar / scale);
  ui.relayout();
}

function press(dir) {
  if (ui.talking()) { if (dir === "up" || dir === "down") ui.move(dir === "up" ? -1 : 1); return; }
  if (!held.includes(dir)) held.push(dir);
  if (!wipe) tapped = dir;
  path = [];
  arrive = undefined;
}
function release(dir) { if (held.includes(dir)) held.splice(held.indexOf(dir), 1); }

addEventListener("keydown", event => {
  if (panelOpen() || event.ctrlKey || event.metaKey || event.altKey) return;
  running = event.shiftKey;
  if (KEYS[event.code]) { event.preventDefault(); if (!event.repeat || ui.talking()) press(KEYS[event.code]); return; }
  if (event.code === "Escape") { ui.close(); return; }
  if (event.code === "KeyM") { showMap(); return; }
  if (!ACTION.includes(event.code) || (event.code !== "KeyE" && event.target.closest("a, button"))) return;
  event.preventDefault();
  if (!event.repeat) interact();
});
addEventListener("keyup", event => {
  running = event.shiftKey;
  if (KEYS[event.code]) release(KEYS[event.code]);
});
/** The browser's Back and Forward buttons move between rooms. */
addEventListener("popstate", () => {
  ui.close();
  closePanel();
  travel(rooms[location.pathname.split("/")[2]]?.id ?? "lobby");
});
addEventListener("hashchange", () => { if (location.hash) location.reload(); }); // a shared link pasted while the game is open
addEventListener("blur", () => { held.length = 0; running = false; });
addEventListener("resize", resize);

// Taps act on click, when the finger lifts. Acting sooner lets the same tap press a panel that just opened.
canvas.addEventListener("click", event => {
  const bounds = canvas.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width * canvas.width;
  const y = (event.clientY - bounds.top) / bounds.height * canvas.height;
  if (ui.talking()) ui.tap(x, y);
  else if (!wipe) {
    const door = infoAt(x + camera.x, y + camera.y);
    if (door) showInfo(door.id);
    else goTo(x + camera.x, y + camera.y);
  }
});
for (const button of pad.querySelectorAll("[data-dir]")) {
  button.addEventListener("pointerdown", () => press(button.dataset.dir));
  for (const type of ["pointerup", "pointercancel", "pointerleave"]) button.addEventListener(type, () => release(button.dataset.dir));
}
pad.querySelector("[data-act]").addEventListener("click", interact);
pad.addEventListener("contextmenu", event => event.preventDefault());
document.querySelector("#open-map").addEventListener("click", showMap);

/* ---------- Start ---------- */
ui.setup({ canvas, instant: () => calm.matches, edges: () => ({ top, bottom }), thumbs: () => touch.matches, announce: text => { live.textContent = text; } });
const logo = new Image();
logo.src = new URL("./logo.png", import.meta.url);
await logo.decode().catch(() => {});
Object.values(rooms).forEach(target => paintRoom(target, logo));
Object.assign(player, room.entry);
banner = 2.4;
document.documentElement.classList.add("playing");
resize();
requestAnimationFrame(frame);
if (location.hash && room !== rooms.lobby) {
  met.add(room.id);
  openShared(room.id, location.hash);
  history.replaceState(null, "", location.pathname);
} else setTimeout(greet, 900); // a direct link to an office starts the conversation, so nobody has to find it first
