/** Game and model checks. Run with: node digital_hq/tests/verify.mjs */
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { demos, runDemo } from "../game/models.js";
import { explainStep } from "../game/explain.js";
import { briefs } from "../game/briefs.js";
import { contactUrl, readShared, shareUrl, summary } from "../game/contact.js";
import { bestFit, builds, fitQuestions, fitSummary, parts, places } from "../game/systems.js";
import { guide, offices, problems } from "../game/offices.js";
import { officeIds, openTile, rooms, themes } from "../game/rooms.js";
import { effects, pitch, roomTunes, steps, tunes } from "../game/sound.js";
import worker, { DailyBudget } from "../service/worker.mjs";

const demoIds = officeIds.filter(id => id !== "systems"); // the Systems Room has answers instead of numbers
const STEPS = [[0, -1], [0, 1], [-1, 0], [1, 0]];
const key = (col, row) => `${col},${row}`;

/** Every tile you can stand on, starting from where the room puts you. */
function reachable(room) {
  const seen = new Map([[key(room.entry.col, room.entry.row), room.entry]]);
  for (const { col, row } of seen.values()) {
    if (room.exits.has(key(col, row))) continue;
    for (const [dx, dy] of STEPS) {
      const next = { col: col + dx, row: row + dy };
      if (openTile(room, next.col, next.row) && !seen.has(key(next.col, next.row))) seen.set(key(next.col, next.row), next);
    }
  }
  return seen;
}

for (const room of Object.values(rooms)) {
  const seen = reachable(room);
  assert.ok(openTile(room, room.entry.col, room.entry.row), `${room.id} entry is clear`);
  for (const [tile, exit] of room.exits) {
    assert.ok(seen.has(tile), `${room.id} exit ${tile} is reachable`);
    assert.ok(openTile(rooms[exit.to], exit.spawn.col, exit.spawn.row), `${room.id} leads to a clear tile`);
  }
  for (const use of new Set(room.useAt.values())) {
    const tiles = [...room.useAt].filter(([, value]) => value === use).map(([tile]) => tile.split(",").map(Number));
    assert.ok(tiles.some(([col, row]) => STEPS.some(([dx, dy]) => seen.has(key(col + dx, row + dy)))), `${room.id} ${use.kind} ${use.who ?? ""} is reachable`);
  }
  for (const { route = [] } of room.people) {
    route.forEach(([col, row], index) => {
      const [toCol, toRow] = route[(index + 1) % route.length];
      assert.ok(col === toCol || row === toRow, "routes run in straight lines");
      for (let i = 0; i <= Math.abs(toCol - col) + Math.abs(toRow - row); i += 1) {
        assert.ok(openTile(room, col + Math.sign(toCol - col) * i, row + Math.sign(toRow - row) * i), "routes avoid furniture");
      }
    });
  }
}
assert.deepEqual(demoIds.toSorted(), Object.keys(demos).toSorted());
console.log("PASS Rooms: every door, station and person can be reached, and doors lead to clear tiles");

const spoken = [...Object.values(problems), guide.welcome, guide.other, guide.challenge, ...guide.signs, guide.back, ...guide.sam, ...Object.values(themes).flatMap(theme => [...theme.sign, theme.name])];
for (const id of officeIds) {
  const { rounds, main = [], intro, problem, pain, solution, shows, how, steps, lesson, proof, proofCard, presets = [], means, help = {}, menu = {} } = offices[id];
  const metrics = values => label => run(id, values).metrics.find(metric => metric.label === label);
  const painCard = pain(metrics());
  for (const text of [intro, `You got 4 of 4. ${lesson}`]) assert.ok(text.length <= 115, `${id} fits one screen: ${text}`);
  spoken.push(intro, problem, solution, shows, how, ...steps, lesson, painCard.title, ...painCard.lines);
  if (proofCard) spoken.push(proofCard.title, ...proofCard.lines, ...Object.values(menu));
  else { spoken.push(proof.label); assert.ok(metrics()(proof.metric), `${id} result exists`); }
  for (const [label, values] of presets) assert.doesNotMatch(means(metrics(values)), /undefined|NaN/, `${id}: ${label}`);
  for (const name of [...main, ...Object.keys(help)]) assert.ok(demos[id].fields.some(field => field.name === name), `${id} has ${name}`);
  for (const round of rounds) {
    assert.ok(round.answer < round.options.length);
    spoken.push(round.text, round.good, round.bad, round.card.title, ...round.card.lines ?? [], ...(round.card.checks ?? []).map(([text]) => text), ...round.options);
    for (const card of [round.after ?? []].flat()) spoken.push(card.title, ...card.lines ?? []);
  }
}
for (const text of spoken) assert.match(text, /^[ -~]+$/, `The pixel font can draw: ${text}`);
const nextStep = { "Ready for package follow-up": 0, "Needs more information": 1, "Human review required": 2, "Outside venue capacity": 3 };
for (const round of offices["event-inquiry"].rounds) {
  assert.equal(nextStep[run("event-inquiry", { scenario: round.scenario }).headline], round.answer);
}
const rules = [{ threshold: 90, policy: "threshold" }, { threshold: 50, policy: "threshold" }, { threshold: 50, policy: "review" }];
offices.vision.rounds.at(-1).after.forEach(({ lines }, index) => {
  const result = run("vision", rules[index]);
  assert.deepEqual(lines.slice(0, 2), [`Spotted: ${get(result, "People spotted")} of 4`, `False alarms: ${get(result, "False alarms")}`]);
  if (lines[2]) assert.equal(lines[2], `Checked by a person: ${get(result, "Pictures a person checks")}`);
});
console.log("PASS Challenges: text is drawable and event answers match the simulation");

for (const id of demoIds) {
  const { story, stakes, gain, flow, people, needs, first, sample = [] } = briefs[id];
  for (const name of sample) assert.ok(demos[id].fields.some(field => field.name === name), `${id} has ${name}`);
  for (const [, changes] of [["defaults", {}], ...offices[id].presets]) {
    const values = { ...Object.fromEntries(demos[id].fields.map(field => [field.name, field.value])), ...changes };
    const find = label => run(id, changes).metrics.find(metric => metric.label === label);
    const copy = [story(values, find), stakes, gain(find, values).text, first, ...people, ...needs, ...flow(values).flatMap(Object.values)];
    for (const text of copy) assert.doesNotMatch(text, /undefined|NaN|\$\{|--/, `${id} report: ${text}`);
  }
}
console.log("PASS Reports: every office has a full brief that reads correctly with each example");

for (const id of demoIds) {
  const values = Object.fromEntries(demos[id].fields.map(field => [field.name, field.value]));
  const number = demos[id].fields.find(field => !field.options);
  const own = { ...values, [number.name]: number.value + 1 };
  assert.match(summary(id, values), /^Example numbers/);
  assert.match(summary(id, own), /^My numbers/);
  assert.doesNotMatch(summary(id, own), /undefined|NaN/);
  const url = new URL(contactUrl(id, summary(id, own)), "https://example.com");
  assert.equal(new URLSearchParams(url.hash.slice(1)).get("numbers"), summary(id, own));
  assert.deepEqual([...url.searchParams.keys()], ["starter"], "numbers stay after the #, out of server logs");
}
console.log("PASS Contact link: carries each office's numbers, and says when they are only examples");

const sample = (id, changes) => ({ ...Object.fromEntries(demos[id].fields.map(field => [field.name, field.value])), ...changes });
const hashOf = url => new URL(url, "https://example.com").hash;
for (const id of demoIds) {
  const values = sample(id, offices[id].presets.at(-1)[1]);
  assert.deepEqual(readShared(id, hashOf(shareUrl(id, values))), values);
  assert.equal(new URL(shareUrl(id, values), "https://example.com").search, "", "numbers stay after the #");
  const nonsense = new URLSearchParams(demos[id].fields.map(({ name }) => [name, "<b>-1e9"]));
  assert.deepEqual(readShared(id, `#${nonsense}`), sample(id));
  assert.deepEqual(readShared(id, "#nothing"), sample(id));
}
const answers = { data: "stay", offline: "run", care: "team", load: "heavy" };
assert.deepEqual(readShared("systems", hashOf(shareUrl("systems", answers))), answers);
console.log("PASS Share links: numbers survive the trip, and bad values fall back to the sample");

const fit = answers => bestFit({ ...Object.fromEntries(fitQuestions.map(({ name, value }) => [name, value])), ...answers }).place;
assert.equal(fit(), "cloud");
assert.equal(fit({ data: "sensitive" }), "hybrid");
assert.equal(fit({ data: "stay" }), "local");
assert.equal(fit({ offline: "run" }), "local");
assert.ok(parts.every(([, , where]) => Object.keys(places).every(place => where[place])));
assert.deepEqual(builds.map(({ place }) => place).toSorted(), Object.keys(places).toSorted());
assert.doesNotMatch(fitSummary({ data: "stay", offline: "wait", care: "team", load: "heavy" }), /undefined/);
console.log("PASS Systems Room: answers lead to the right setup, with a built example of each");

const shell = readFileSync(new URL("../pages/_shell.html", import.meta.url), "utf8");
for (const file of readdirSync(new URL("../game/", import.meta.url)).filter(name => name.endsWith(".js"))) {
  assert.ok(shell.includes(`/digital_hq/game/${file}?v=`), `${file} is versioned in the page shell`);
}
assert.equal(new Set(shell.match(/\?v=\d+/g)).size, 1, "all versions match");
const home = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
assert.deepEqual(new Set(home.match(/game\/\w+\.js\?v=\d+/g).map(use => use.split("?")[1])), new Set([shell.match(/v=\d+/)[0]]), "the home page preview uses the same version");
console.log("PASS Page shell: every game file shares one version");

function get(result, label) {
  return result.metrics.find(metric => metric.label === label).assisted;
}

function run(id, options = {}) {
  const demo = demos[id];
  const defaults = Object.fromEntries(demo.fields.map(field => [field.name, field.value]));
  return runDemo(demo, { ...defaults, ...options });
}

for (const [id, demo] of Object.entries(demos)) {
  const baseline = run(id);
  assert.deepEqual(baseline, run(id));
  assert.ok(baseline.trace.length && baseline.metrics.length);
  for (const step of baseline.trace) assert.ok(explainStep(step, { threshold: 60 }), `${step.stage} is explained`);
  for (const field of demo.fields) {
    const values = field.options ? Object.keys(field.options) : [field.min, field.max];
    for (const value of values) {
      const result = run(id, { [field.name]: value });
      assert.ok(result.metrics.every(({ baseline, assisted }) => Number.isFinite(baseline) && Number.isFinite(assisted)));
    }
    assert.throws(() => run(id, { [field.name]: "invalid input" }), RangeError);
  }
  console.log(`PASS ${id}: deterministic replay, all option values, numeric limits, invalid inputs`);
}

const event = run("event-inquiry");
assert.equal(get(event, "Requests answered"), 240);
assert.equal(get(event, "Estimated booking value"), 129600);
assert.equal(get(run("event-inquiry", { failure: "unavailable" }), "Requests answered"), 180);
assert.equal(run("event-inquiry", { scenario: "missing-date" }).headline, "Needs more information");
assert.equal(run("event-inquiry", { capacity: 119 }).headline, "Outside venue capacity");
assert.equal(get(run("receptionist", { calendar: "offline" }), "Calls answered"), 120);
assert.equal(get(run("receptionist", { calls: 0 }), "Estimated bookings"), 0);
assert.equal(get(run("knowledge"), "Staff time finding answers"), 3);
assert.match(run("knowledge", { corpus: "mixed" }).sample, /ask the team/);
assert.match(run("knowledge", { corpus: "mixed", policy: "current" }).sample, /25 or more/);
assert.equal(get(run("automation", { fault: "offline" }), "Jobs finished"), 25);
assert.equal(get(run("inventory"), "Stock lost"), 720);
assert.equal(get(run("inventory"), "Staff time counting"), 10);
assert.equal(get(run("inventory", { sales: "manual" }), "Stock lost"), 1200);
assert.equal(get(run("vision", { threshold: 60 }), "People missed"), 1);
assert.equal(get(run("vision"), "False alarms"), 0);
console.log("PASS Outcome assertions: financial math, zero traffic, exceptions, conflicts, retry and review");

const origin = "https://www.digitalstoneai.com";
const recorded = [];
let calls = 0;
const env = {
  ALLOWED_ORIGINS: origin,
  LIVE_LIMIT: { limit: async () => ({ success: true }) },
  EVENT_LIMIT: { limit: async () => ({ success: true }) },
  BUDGET: { idFromName: name => name, get: () => ({ fetch: async () => new Response(null, { status: 204 }) }) },
  AI: { async run(model, { messages, max_tokens }) {
    calls += 1;
    assert.ok(model && messages[1].content.includes("25") && max_tokens === 85);
    return { response: "Groups of 25 or more must submit a group request." };
  } },
  METRICS: { writeDataPoint: event => recorded.push(event) },
};
const api = (path, data, incomingOrigin = origin) => worker.fetch(
  new Request(`https://preview.example/${path}`, {
    method: "POST", headers: { Origin: incomingOrigin, "Content-Type": "application/json" }, body: JSON.stringify(data),
  }),
  env,
);
assert.equal((await api("knowledge", { question: "group" }, "https://example.org")).status, 403);
assert.equal((await api("knowledge", { question: "x".repeat(600) })).status, 400);
assert.equal((await api("knowledge", { question: "group", extra: true })).status, 400);
assert.equal((await (await api("knowledge", { question: "parking" })).json()).citation, null);
assert.equal(calls, 0);
const answer = await api("knowledge", { question: "group" });
assert.equal(answer.headers.get("Access-Control-Allow-Origin"), origin);
assert.equal((await answer.json()).citation, "Event booking policy");
assert.equal(calls, 1);
env.LIVE_LIMIT.limit = async () => ({ success: false });
assert.equal((await api("knowledge", { question: "group" })).status, 429);
env.LIVE_LIMIT.limit = async () => ({ success: true });
env.AI.run = async () => { throw new Error("unavailable"); };
assert.equal((await api("knowledge", { question: "group" })).status, 503);
assert.equal((await api("event", { demo: "vision", event: "demo_complete", inputs: "discard" })).status, 400);
assert.equal((await api("event", { demo: "vision", event: "demo_complete" })).status, 204);
assert.deepEqual(recorded, [{ indexes: ["vision"], blobs: ["demo_complete"], doubles: [1] }]);
let quota;
const budget = new DailyBudget({ storage: { transaction: fn => fn({
  get: async () => quota, put: async (key, data) => { quota = data; },
}) } });
for (let i = 0; i < 150; i += 1) assert.equal((await budget.fetch()).status, 204);
assert.equal((await budget.fetch()).status, 429);
console.log("PASS Worker contract: origin, size/field limits, grounded payload, failure, edge and daily limits, aggregate analytics");

for (const [name, tune] of Object.entries(tunes)) {
  assert.equal(steps(tune).length, tune.chords.split(" ").length * 8, `${name} has eight steps for every chord`);
  for (const note of steps(tune).filter(step => !"-.".includes(step))) assert.ok(pitch(note) > 60 && pitch(note) < 2000, `${name}: ${note}`);
}
for (const { notes } of Object.values(effects)) for (const [note] of notes) assert.ok(pitch(note) > 60);
for (const id of Object.keys(rooms)) assert.ok(tunes[roomTunes[id]], `${id} has music`);
console.log("PASS Sound: every room has a tune and every note is playable");
