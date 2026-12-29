/** Dialogue on the game canvas. say() and ask() return promises, so scenes read like a script. */
import { INK, disc, drawText, textWidth, wrapText } from "./pixels.js";
import { effect } from "./sound.js";

const CLOSED = Symbol("closed");
const LINE = 10;
const SPEED = 130; // letters a second
const TALK = 11; // letters between voice blips
const PAUSE = 0.3; // seconds before a choice can be tapped, so a double tap never picks one by accident
let box;
let running = false;
let canvas;
let instant = () => false;
let edges = () => ({ top: 0, bottom: 0 }); // space taken by the page buttons and the phone's home bar
let thumbs = () => false;
let announce = () => {};

export function setup(options) { ({ canvas, instant, announce, edges, thumbs } = options); }
export const talking = () => running;
export const speaker = () => box?.who.name;
export const speaking = () => Boolean(box && box.shown < box.length);

/** Run a conversation. Closing it early simply ends the scene. */
export async function scene(script) {
  if (running) return;
  running = true;
  try { await script(); } catch (error) { if (error !== CLOSED) throw error; } finally { box = undefined; running = false; announce(""); }
}

function layout() {
  const width = Math.min(canvas.width - 8, 300);
  const { top, bottom } = edges();
  const floor = canvas.height - bottom - 4;
  const height = 24 + (box.rows ?? 3) * LINE;
  const area = { width, height, x: Math.round((canvas.width - width) / 2), y: floor - height };
  const wide = canvas.width >= 290;
  const menu = box.options && placeMenu(area, floor, top);
  const card = box.card && { width: wide ? Math.min(164, area.width - (menu?.width ?? 0) - 4) : area.width, x: area.x };
  if (card) {
    card.rows = box.card.scene ? [] : box.card.lines.flatMap(line => wrapText(line, card.width - 18));
    card.title = wrapText(box.card.title, card.width - 18);
    card.body = 10 + card.title.length * LINE; // where the content starts, below the title
    card.height = box.card.scene ? 78 : card.body + 7 + card.rows.length * LINE + (box.card.checks?.length ?? 0) * 13;
    card.y = (wide || !menu ? area.y : menu.y) - card.height - 3;
  }
  return { area, menu, card };
}

/** Choices sit above the text. On a phone held sideways a long list sits beside it instead. */
function placeMenu(area, floor, top) {
  const count = box.options.length;
  const row = space => Math.min(thumbs() ? 18 : 13, Math.floor((space - 9) / count));
  const above = area.y - 3 - top;
  const beside = !box.card && row(above) < (thumbs() ? 16 : 13);
  const menu = { beside, row: row(beside ? floor - top : above), width: Math.max(...box.options.map(textWidth)) + 26 };
  menu.height = count * menu.row + 9;
  menu.x = area.x + area.width - menu.width;
  menu.y = (beside ? floor : area.y - 3) - menu.height;
  if (beside) area.width -= menu.width + 3;
  return menu;
}

const portraitIn = menu => menu?.beside ? undefined : box.who.portrait;

/** Upright phones are narrow but tall, so the box grows to fit the text instead of adding pages. */
function paginate() {
  const { area, menu } = layout();
  const rows = wrapText(box.text, area.width - (portraitIn(menu) ? 62 : 20));
  const most = canvas.width < 290 ? 7 : 3;
  box.rows = Math.min(most, Math.max(3, rows.length));
  box.pages = Array.from({ length: Math.ceil(rows.length / most) }, (_, i) => rows.slice(i * most, i * most + most));
  turn(0);
}

function turn(page) {
  box.page = page;
  box.length = box.pages[page].join("").length;
  box.shown = instant() ? box.length : 0;
}

export const relayout = () => { if (box) paginate(); };
/** Choices appear with the text, so nobody has to wait for it to finish. */
const choosing = () => box?.options && box.page === box.pages.length - 1;

const describe = card => card.checks?.map(([text, pass]) => `${text}: ${pass ? "yes" : "no"}.`).join(" ") ?? card.lines?.join(" ")
  ?? ({
    camera: `The camera shows: ${card.subject}. Score ${card.score}%.`,
    gauge: `Visits arriving a minute: ${card.load}. Site can serve: ${card.capacity}.`,
    compare: `${card.label}. ${card.columns?.[0]}: ${card.before}. ${card.columns?.[1]}: ${card.after}.`,
  })[card.scene];

function show(entry) {
  return new Promise((resolve, reject) => {
    box = { ...entry, selected: 0, age: 0, resolve, reject };
    paginate();
    const facts = entry.card ? `${entry.card.title}. ${describe(entry.card)}` : "";
    const list = entry.options ? ` Choices: ${entry.options.join(", ")}. Use up and down, then E.` : "";
    announce(`${entry.who.name}: ${entry.who.tag ? `${entry.who.tag}. ` : ""}${facts} ${entry.text}${list}`);
  });
}

export const say = (who, text, card) => show({ who, text, card });
export const ask = (who, text, options, card) => show({ who, text, options, card });

function choose(index) {
  if (box.options) effect("select");
  box.resolve(index);
}

export function press() {
  if (!box) return;
  if (box.shown < box.length) box.shown = box.length;
  else if (box.page < box.pages.length - 1) turn(box.page + 1);
  else choose(box.options ? box.selected : undefined);
}

export function move(step) {
  if (!choosing()) return;
  box.selected = (box.selected + step + box.options.length) % box.options.length;
  announce(box.options[box.selected]);
  effect("move");
}

export function close() { box?.reject(CLOSED); }

/** Tap an option to pick it. Tap anywhere else to move the text along. */
export function tap(x, y) {
  if (!choosing()) { press(); return; }
  const { menu } = layout();
  const index = Math.floor((y - menu.y - 5) / menu.row);
  if (box.age < PAUSE) return;
  if (x >= menu.x && x < menu.x + menu.width && index >= 0 && index < box.options.length) choose(index);
  else box.shown = box.length;
}

export function tick(dt) {
  if (!box) return;
  box.age += dt;
  const before = box.shown;
  box.shown = Math.min(box.length, box.shown + dt * SPEED);
  if (Math.floor(box.shown / TALK) > Math.floor(before / TALK)) effect("talk");
}

/* ---------- Drawing ---------- */
export function panel(r, x, y, w, h, fill = "#fdfcff") {
  r(INK, x + 1, y, w - 2, h); r(INK, x, y + 1, w, h - 2);
  r("#2f86dd", x + 1, y + 1, w - 2, h - 2); r("#8fd0ff", x + 2, y + 1, w - 4, 1);
  r(fill, x + 3, y + 3, w - 6, h - 6);
}

const scenes = {
  camera(r, g, { subject, score }, x, y, w) {
    r("#2c4a57", x, y, w, 52); r("#47707c", x, y + 32, w, 20);
    for (let i = 0; i < w; i += 16) r("#3b616d", x + i, y + 32, 1, 20);
    r("#1f3640", x + 14, y + 6, 26, 27); r("#7fa3ad", x + 16, y + 8, 22, 25);
    r("#c9a676", x + w - 32, y + 20, 18, 15); r("#e0bd8c", x + w - 32, y + 20, 18, 3); r("#c9a676", x + w - 26, y + 9, 12, 11); r("#e0bd8c", x + w - 26, y + 9, 12, 2);
    const cx = x + Math.floor(w / 2) - 4;
    if (subject === "person") { disc(r, "#ffd9b0", cx, y + 15, 4, 4); r("#4a3432", cx - 4, y + 10, 8, 4); r("#e8685e", cx - 6, y + 20, 12, 12); r("#20233f", cx - 5, y + 32, 4, 10); r("#20233f", cx + 1, y + 32, 4, 10); }
    if (subject === "cart") { r("#aab8c8", cx - 9, y + 22, 18, 13); r("#d6dfe8", cx - 9, y + 22, 18, 2); r("#aab8c8", cx + 9, y + 15, 2, 14); r("#20233f", cx - 7, y + 35, 4, 4); r("#20233f", cx + 4, y + 35, 4, 4); }
    if (subject !== "empty") for (const [dx, dy, bw, bh] of [[-13, 6, 26, 1], [-13, 44, 26, 1], [-13, 6, 1, 39], [13, 6, 1, 39]]) r("#ffd66e", cx + dx, y + dy, bw, bh);
    r("#1b1830", x, y + 42, 62, 10); drawText(g, `SCORE ${score}%`, x + 3, y + 43, "#ffd66e");
  },
  gauge(r, g, { load, capacity }, x, y, w) {
    r("#181b36", x, y, w, 52);
    const over = load > capacity;
    const away = over ? `${load - capacity} a minute get errors` : "Everyone gets in";
    drawText(g, away, x + 5, y + 42, over ? "#ff8d7d" : "#8ddb7d");
    [["Arriving", load, over ? "#ff8d7d" : "#8ddb7d"], ["Can serve", capacity, "#5cc9f2"]].forEach(([label, value, color], i) => {
      const top = y + 3 + i * 19;
      drawText(g, label, x + 5, top, "#d7d8ea");
      drawText(g, String(value), x + w - 5 - textWidth(String(value)), top, color);
      r("#3a3e69", x + 5, top + 10, w - 10, 6); r(color, x + 5, top + 10, Math.round((w - 10) * value / 1600), 6); r("#ffffff66", x + 5, top + 10, Math.round((w - 10) * value / 1600), 2);
    });
  },
  compare(r, g, { label, columns, before, after }, x, y, w) {
    const most = Math.max(before, after, 1);
    drawText(g, label, x + 1, y, INK);
    [[columns[0], before, "#a09db8"], [columns[1], after, "#35915a"]].forEach(([name, value, color], i) => {
      const top = y + 13 + i * 20;
      const text = value.toLocaleString("en-US");
      drawText(g, name, x + 1, top, "#5a5672");
      drawText(g, text, x + w - 1 - textWidth(text), top, i ? "#1f6349" : INK);
      r("#e6e4f0", x, top + 10, w, 6); r(color, x, top + 10, Math.round(w * value / most), 6);
    });
  },
};

const TICK = [[2, 5], [3, 6], [4, 7], [5, 6], [6, 5], [7, 4], [8, 3]];
const CROSS = [[2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 7], [7, 2], [6, 3], [5, 4], [4, 5], [3, 6], [2, 7]];
function drawCheck(r, g, text, pass, x, y) {
  r(pass ? "#35915a" : "#d9534f", x, y - 1, 11, 11);
  for (const [dx, dy] of pass ? TICK : CROSS) r("#ffffff", x + dx, y - 1 + dy, 2, 2);
  drawText(g, text, x + 15, y + 1, pass ? INK : "#a8353d");
}

export function draw(g, clock, r) {
  if (!box) return;
  const { area, menu, card } = layout();
  if (card) {
    panel(r, card.x, card.y, card.width, card.height, "#fffaf0");
    card.title.forEach((row, i) => drawText(g, row, card.x + 9, card.y + 8 + i * LINE, "#1f62ab"));
    if (box.card.scene) scenes[box.card.scene](r, g, box.card, card.x + 8, card.y + 19, card.width - 16);
    card.rows.forEach((row, i) => drawText(g, row, card.x + 9, card.y + card.body + i * LINE, INK));
    box.card.checks?.forEach(([text, pass], i) => drawCheck(r, g, text, pass, card.x + 9, card.y + card.body + i * 13));
  }
  const portrait = portraitIn(menu);
  const inset = portrait ? 51 : 10;
  panel(r, area.x, area.y, area.width, area.height);
  if (portrait) { r("#cfe6ff", area.x + 6, area.y + 6, 40, 42); g.drawImage(portrait, area.x + 6, area.y + 8); }
  drawText(g, box.who.name, area.x + inset, area.y + 7, "#1f62ab");
  if (box.who.tag) {
    const width = textWidth(box.who.tag) + 8;
    r("#1f62ab", area.x + area.width - width - 7, area.y + 5, width, 11);
    drawText(g, box.who.tag, area.x + area.width - width - 3, area.y + 7, "#ffffff");
  }
  let left = Math.floor(box.shown);
  box.pages[box.page].forEach((line, i) => {
    drawText(g, line.slice(0, Math.max(0, left)), area.x + inset, area.y + 18 + i * LINE, INK);
    left -= line.length;
  });
  if (choosing()) {
    panel(r, menu.x, menu.y, menu.width, menu.height);
    box.options.forEach((option, i) => {
      const y = menu.y + 5 + i * menu.row + Math.floor((menu.row - 13) / 2);
      if (i === box.selected) { r("#dcecff", menu.x + 4, menu.y + 5 + i * menu.row, menu.width - 8, menu.row); for (let s = 0; s < 4; s += 1) r("#e8685e", menu.x + 9 + s, y + 3 + s, 1, 7 - s * 2); }
      drawText(g, option, menu.x + 17, y + 3, i === box.selected ? "#1f62ab" : INK);
    });
  } else if (box.shown >= box.length) {
    const y = area.y + area.height - 9 + Math.floor(clock * 3) % 2;
    for (let i = 0; i < 3; i += 1) r("#e8685e", area.x + area.width - 13 + i, y + i, 5 - i * 2, 1);
  }
}
