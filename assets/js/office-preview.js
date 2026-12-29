/** Home page preview of Digital HQ: each office does one job, then the next office takes over.
 *  Uses the game's own artwork, so the preview always matches the game. */
import { surface } from "/digital_hq/game/pixels.js";
import { art, buildConsole, screens } from "/digital_hq/game/art.js";
import { cast } from "/digital_hq/game/people.js";
import { T, officeIds, rooms, themes } from "/digital_hq/game/rooms.js";
import * as sound from "/digital_hq/game/sound.js";

/** What happens at each stop: the job arrives, the AI works on it, the job is done. */
const STORIES = {
  receptionist: ["The phone rings after closing", "AI answers and checks the calendar", "Booked, and nobody was missed"],
  "event-inquiry": ["A party request arrives", "AI checks the date and your rules", "A manager approves it"],
  knowledge: ["Someone needs an answer", "AI searches your documents", "Answer found, with its source"],
  automation: ["Orders pour in", "AI files them and skips repeats", "The odd one goes to a person"],
  inventory: ["The shelves get counted", "AI compares the count with sales", "Missing stock is flagged"],
  vision: ["Cameras watch the site", "AI spots something unusual", "A person checks and confirms"],
  systems: ["Your data comes in", "AI runs in the cloud or on site", "The work is done and logged"],
};
/** Tallies for the offices that keep score on the wall. */
const COUNTS = {
  automation: [{}, { done: 2, skipped: 1 }, { done: 3, skipped: 2, asked: 1 }],
  inventory: [{}, { ok: 2 }, { ok: 2, gap: 1, order: 1 }],
};
const JOB = 6.5; // seconds per office
const WALKS = [[0.22, 0.34], [0.56, 0.68]]; // when the worker crosses to the next station
const SOUNDS = ["job", "work", "right"]; // one for each step
const DONE = 0.95; // the still picture shown while paused
const INK = "#2b2640";

const box = document.querySelector(".office-preview");
const canvas = box.querySelector("canvas");
const g = canvas.getContext("2d");
const nameEl = box.querySelector(".office-preview-name");
const stepEl = box.querySelector(".office-preview-step");
const toggle = box.querySelector(".office-preview-toggle");
const soundButton = box.querySelector(".office-preview-sound");
const tabs = [...box.querySelectorAll("[data-office]")];

const consoles = Object.fromEntries(officeIds.map(id => [`console:${id}`, buildConsole(themes[id].accent, themes[id].shade, screens[id])]));
const image = name => art[name] ?? consoles[name];
const painter = target => (color, x, y, w = 1, h = 1) => { target.fillStyle = color; target.fillRect(x, y, w, h); };
const r = painter(g);

let office = officeIds[0];
let progress = 0; // 0 to 1 through the current job
let clock = 0;
let playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;
let visible = false;
let last;

for (const id of officeIds) {
  const room = rooms[id];
  const [background, target] = surface(room.cols * T, room.rows * T);
  room.paint(painter(target), target, { image });
  room.background = background;
}

const stepAt = t => WALKS.filter(([, end]) => t >= end).length;

/** Where the worker is: standing at a station, or between two of them. */
function workerAt(t, stops) {
  const walk = WALKS.findIndex(([start, end]) => t >= start && t < end);
  if (walk < 0) return { x: stops[stepAt(t)][0], walking: false };
  const [start, end] = WALKS[walk];
  const [from, to] = [stops[walk][0], stops[walk + 1][0]];
  return { x: from + (to - from) * (t - start) / (end - start), walking: true };
}

function drawWorker(room, { x, walking }, base) {
  const frame = walking ? 1 + Math.floor(clock * 8) % 2 : 0;
  const lift = walking ? 0 : Math.floor(clock * 4) % 2;
  r("#2b264030", x - 6, base - 2, 12, 4);
  g.drawImage(cast[room.people[0].name][walking ? "right" : "up"][frame], x - 8, base - 21 - lift);
  if (!walking) return;
  r(INK, x + 5, base - 13, 9, 8); r("#ffffff", x + 6, base - 12, 7, 6); // the job, carried as a page
  r("#9aa3c7", x + 7, base - 10, 5, 1); r("#9aa3c7", x + 7, base - 8, 4, 1);
}

/** The sign over a station: new job, working, or done. */
const SIGNS = [
  (x, y) => {
    const up = Math.floor(clock * 4) % 2;
    r(INK, x - 4, y - up - 2, 8, 13); r("#ffd66e", x - 3, y - up - 1, 6, 11);
    r(INK, x - 1, y - up + 1, 2, 5); r(INK, x - 1, y - up + 7, 2, 2);
  },
  (x, y) => {
    r(INK, x - 15, y + 2, 30, 9);
    for (let i = 0; i < 3; i += 1) r(Math.floor(clock * 6) % 3 === i ? "#8fe3ff" : "#5e5b7c", x - 9 + i * 7, y + 4, 4, 5);
  },
  (x, y, t) => {
    r(INK, x - 8, y - 4, 16, 15); r("#4bab66", x - 7, y - 3, 14, 13);
    [3, 4, 5, 4, 3, 2, 1, 0].forEach((dy, i) => r("#ffffff", x - 4 + i, y + dy, 2, 2));
    const burst = (t - WALKS[1][1]) / 0.08;
    if (burst >= 1) return;
    for (let i = 0; i < 8; i += 1) {
      const angle = i * Math.PI / 4;
      r(["#ffd66e", "#8ddb7d", "#5cc9f2"][i % 3], x + Math.cos(angle) * (8 + burst * 16), y + 3 + Math.sin(angle) * (8 + burst * 16), 2, 2);
    }
  },
];

function draw() {
  const room = rooms[office];
  const step = stepAt(progress);
  const width = (room.cols - 2) * T; // the room without its outer walls
  const height = width * 10 / 16;
  const scale = canvas.width / width;
  const stops = ["numbers", "play", "blueprint"].map(kind => room.uses.find(use => use.kind === kind).mark);
  const stations = room.props.slice(0, 3);
  const base = Math.max(...stations.map(item => item.base)) + 9;
  room.run = { step: step + (progress > 0.8 ? 1 : 0), counts: COUNTS[office]?.[step] ?? {} };

  g.setTransform(scale, 0, 0, scale, -T * scale, -Math.max(8, base + 6 - height) * scale);
  g.imageSmoothingEnabled = false;
  g.drawImage(room.background, 0, 0);
  room.back?.(r, clock, false, g);
  const worker = workerAt(progress, stops);
  const things = room.props.filter(item => image(item.art)).map(item => ({ base: item.base, draw: () => g.drawImage(image(item.art), item.x, item.base - image(item.art).height) }));
  things.push({ base, draw: () => drawWorker(room, worker, base) });
  things.sort((a, b) => a.base - b.base).forEach(thing => thing.draw());
  room.front?.(r, clock, false);
  if (!worker.walking) SIGNS[step](stops[step][0], stops[step][1] - 4, progress);

  stepEl.textContent = STORIES[office][step];
  box.style.setProperty("--progress", progress);
}

function show(id) {
  office = id;
  progress = playing ? 0 : DONE;
  sound.music(id);
  if (playing) sound.effect(SOUNDS[0]);
  nameEl.textContent = themes[id].name;
  for (const link of box.querySelectorAll("a")) link.href = `/digital-hq/${id}/`;
  for (const tab of tabs) tab.setAttribute("aria-pressed", tab.dataset.office === id);
  draw();
}

function frame(now) {
  if (!playing || !visible) { last = undefined; return; }
  const dt = Math.min(0.1, (now - (last ?? now)) / 1000);
  last = now;
  clock += dt;
  const step = stepAt(progress);
  progress += dt / JOB;
  if (stepAt(progress) > step) sound.effect(SOUNDS[stepAt(progress)]);
  if (progress >= 1) show(officeIds[(officeIds.indexOf(office) + 1) % officeIds.length]);
  else draw();
  requestAnimationFrame(frame);
}

function setPlaying(on) {
  playing = on;
  toggle.setAttribute("aria-label", on ? "Pause animation" : "Start animation");
  toggle.classList.toggle("is-paused", !on);
  quiet();
}

/** Sound follows the picture: silent while paused or off screen. */
const quiet = () => sound.rest(!playing || !visible);

/** Always silent until the visitor asks for sound. */
soundButton.addEventListener("click", () => {
  const on = !sound.soundOn();
  sound.setSound(on);
  soundButton.setAttribute("aria-label", on ? "Turn sound off" : "Turn sound on");
  soundButton.classList.toggle("is-muted", !on);
  if (on && !playing) toggle.click();
});

toggle.addEventListener("click", () => {
  setPlaying(!playing);
  if (playing) requestAnimationFrame(frame);
});
for (const tab of tabs) tab.addEventListener("click", () => show(tab.dataset.office));

/** Draw at screen resolution so the pixels stay sharp at any size. */
new ResizeObserver(() => {
  canvas.width = Math.round(canvas.clientWidth * devicePixelRatio);
  canvas.height = Math.round(canvas.clientHeight * devicePixelRatio);
  draw();
}).observe(canvas);

/** Only run while the window is on screen. */
new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting && !visible && playing) requestAnimationFrame(frame);
  visible = entry.isIntersecting;
  quiet();
}).observe(canvas);

setPlaying(playing);
show(office);
