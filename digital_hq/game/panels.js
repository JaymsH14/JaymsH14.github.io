/** HTML panels over the game: the office map, "your numbers", and the blueprint. */
import { challengeUrl, contactUrl, readShared, shareUrl, summary } from "./contact.js";
import { demos, formatMetric, questions, runDemo } from "./models.js";
import { explainStep } from "./explain.js";
import { offices, problems } from "./offices.js";
import { officeIds, themes } from "./rooms.js";
import { cast } from "./people.js";
import { bestFit, builds, fitQuestions, fitSummary, parts, places, upkeep } from "./systems.js";

const dialog = document.querySelector("#panel");
const { liveUrl, analyticsUrl, email } = document.body.dataset;
const saved = {};
let pdfUrl;

/** Aggregate event counts only. Nothing is sent unless an endpoint is configured. */
export function track(demo, event) {
  if (!analyticsUrl) return;
  fetch(analyticsUrl, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ demo, event }), keepalive: true, credentials: "omit",
  }).catch(() => {});
}

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

export const defaults = id => Object.fromEntries(demos[id].fields.map(field => [field.name, field.value]));
const valuesFor = id => saved[id] ??= defaults(id);

const reader = (id, values = defaults(id)) => {
  const { metrics } = runDemo(demos[id], values);
  return label => metrics.find(item => item.label === label);
};
export const samplePain = id => offices[id].pain(demos[id] && reader(id));

/** The before and after card that closes each challenge. */
export function sampleProof(id) {
  const { proof, columns, proofCard } = offices[id];
  if (proofCard) return proofCard;
  const { baseline, assisted } = reader(id)(proof.metric);
  return { title: "Sample result", scene: "compare", label: proof.label, columns, before: baseline, after: assisted };
}

function open(title, intro, accent, ...content) {
  const close = el("button", { type: "button", className: "close", ariaLabel: "Close" }, "×");
  close.addEventListener("click", () => dialog.close());
  dialog.style.setProperty("--accent", accent);
  dialog.replaceChildren(el("header", {}, el("h2", { id: "panel-title", tabIndex: -1 }, title), close), el("div", { className: "body" }, ...intro ? [el("p", { className: "intro" }, intro)] : [], ...content));
  if (!dialog.open) dialog.showModal();
  dialog.querySelector("h2").focus();
  dialog.querySelector(".body").scrollTop = 0;
}
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });

/** Opens the contact form, with the visitor's numbers if they have looked at them. */
export function contact(id) {
  track(id, "contact_click");
  location.href = contactUrl(id, saved[id] && (id === "systems" ? fitSummary : values => summary(id, values))(saved[id]));
}

const panelButton = (label, action) => {
  const button = el("button", { type: "button", className: "button" }, label);
  button.addEventListener("click", action);
  return button;
};

const contactButton = id => {
  const button = el("button", { type: "button", className: "button primary" }, "Talk to us about this");
  button.addEventListener("click", () => contact(id));
  return button;
};

/** The Systems Room collects answers; every other office collects numbers. */
const inputs = id => id === "systems" ? "answers" : "numbers";

/** Phones open their share sheet. Computers copy the link. */
function shareButton(id, values, status) {
  return panelButton("Share with my team", async () => {
    const url = new URL(shareUrl(id, values), location.origin).href;
    track(id, "share_click");
    if (matchMedia("(pointer: coarse)").matches && navigator.share) {
      navigator.share({ title: `${themes[id].name} | DigitalStone AI`, url }).catch(() => {}); // closing the sheet is not an error
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = `Link copied. It opens this page with your ${inputs(id)} filled in.`;
    } catch {
      status.replaceChildren("Copy this link: ", el("a", { href: url }, `your ${inputs(id)}`));
    }
  });
}

/** Someone followed a shared link, so go straight to the numbers they were sent. */
export function openShared(id, hash) {
  saved[id] = readShared(id, hash);
  openNumbers(id);
  dialog.querySelector(".body").prepend(el("p", { className: "shared" }, `These ${inputs(id)} were shared with you. Change anything to see how it would work for you.`));
}

/* ---------- Office map ---------- */
export function openMap({ visit, current, finished }) {
  const list = el("ul", { className: "offices" }, ...officeIds.map(id => {
    const button = el("button", { type: "button" },
      el("strong", {}, themes[id].name, finished.has(id) ? el("span", { className: "tick" }, " ✓ played") : ""),
      el("em", {}, `“${problems[id]}”`), el("span", {}, offices[id].solution));
    button.style.setProperty("--accent", themes[id].shade);
    if (id === current) button.setAttribute("aria-current", "true");
    button.addEventListener("click", () => { dialog.close(); visit(id); });
    return el("li", {}, button);
  }), el("li", { className: "wide" }, el("a", { href: challengeUrl },
    el("strong", {}, "Something else?"), el("em", {}, "Bring us a challenge"), el("span", {}, "These are only examples. Tell us your problem, and we'll tell you honestly whether AI can help."))));
  const lobby = el("button", { type: "button", className: "button" }, "Go to the lobby");
  lobby.addEventListener("click", () => { dialog.close(); visit("lobby"); });
  open("Where to?", "Pick the problem that sounds like yours and go straight there.", "#1f62ab", list,
    el("p", { className: "actions" }, lobby, el("a", { className: "button", href: "/contact/" }, "Talk to DigitalStone")),
    el("p", {}, "Prefer email? Write to ", el("a", { href: `mailto:${email}` }, email), "."),
    el("p", { className: "note" }, "Walk with the arrow keys or WASD, or tap where you want to go. Hold Shift to run. Press E to talk, Escape to stop, and M for this map."));
}

/* ---------- Door info ---------- */
export function openInfo(id, enter) {
  const { problem, solution, shows, how } = offices[id];
  const go = el("button", { type: "button", className: "button primary" }, "Go inside");
  const stay = el("button", { type: "button", className: "button" }, "Stay in the lobby");
  go.addEventListener("click", () => { dialog.close(); enter(); });
  stay.addEventListener("click", () => dialog.close());
  const story = [["The problem", problem], ["The solution", solution], ["What the game shows", shows], ["How to play", how]]
    .map(([title, text]) => el("section", {}, el("h3", {}, title), el("p", {}, text)));
  open(themes[id].name, `For teams who say: “${problems[id]}.”`, themes[id].shade,
    el("div", { className: "story" }, ...story),
    el("p", { className: "actions" }, go, stay));
}

/* ---------- Your numbers ---------- */
function fieldControl(field, values, update, help) {
  const control = el(field.options ? "select" : "input", { name: field.name });
  if (field.options) for (const [value, text] of Object.entries(field.options)) control.add(new Option(text, value));
  else Object.assign(control, { type: "number", inputMode: "numeric", min: field.min, max: field.max, step: 1, required: true });
  control.value = values[field.name];
  control.addEventListener("input", () => {
    if (!control.reportValidity()) return;
    values[field.name] = field.options ? control.value : Number(control.value);
    update();
  });
  const label = el("label", {}, field.label, control);
  if (field.unit === "slider") {
    control.type = "range";
    const value = el("output", {}, `${control.value}%`);
    label.insertBefore(value, control);
    control.addEventListener("input", () => { value.textContent = `${control.value}%`; });
  }
  if (help) label.append(el("small", {}, help));
  return label;
}

function resultRow(item, columns) {
  const max = Math.max(item.baseline, item.assisted, 1);
  const bar = (label, value, className) => {
    const fill = el("i", { className });
    fill.style.width = `${value / max * 100}%`;
    return el("div", { className: "bar" }, el("span", {}, label), el("b", {}, formatMetric(value, item.unit)), el("span", { className: "track" }, fill));
  };
  return el("section", {}, el("h4", {}, item.label), bar(columns[0], item.baseline, "before"), bar(columns[1], item.assisted, "after"));
}

/** The vision clip, picture by picture, so the effect of the alert rule is easy to see. */
function pictureStrip({ trace }, { threshold }) {
  return el("ol", { className: "pictures" }, ...trace.map((step, index) => {
    const { score, targetInFrame, review } = step.details;
    const alert = score >= threshold;
    const [text, tone] = review ? ["Person checks", "check"] : alert ? targetInFrame ? ["Alert", "good"] : ["False alarm", "bad"] : targetInFrame ? ["Missed", "bad"] : ["Quiet", "quiet"];
    return el("li", { className: tone }, el("span", {}, `Picture ${index + 1}`), el("b", {}, targetInFrame ? "Someone there" : "Nobody there"), el("span", {}, `Score ${score}%`), el("em", {}, text));
  }));
}

export function openNumbers(id) {
  if (id === "systems") { openFit(); return; }
  const demo = demos[id];
  const office = offices[id];
  const values = valuesFor(id);
  const headline = el("p", { className: "headline", role: "status" });
  const results = el("div", { className: "results" });
  const status = el("p", { className: "note", role: "status" });
  const note = el("p", { className: "note" });
  const sample = el("p", { className: "note" });
  const pictures = el("div");
  const save = el("button", { type: "button", className: "button" }, "Save as PDF");
  let run;

  const update = () => {
    const result = runDemo(demo, values);
    run = { id, values: { ...values }, result, columns: office.columns };
    headline.textContent = office.means(reader(id, values));
    sample.textContent = result.sample ? `The AI would say: “${result.sample}”` : "";
    pictures.replaceChildren(...id === "vision" ? [pictureStrip(result, values)] : []);
    results.replaceChildren(...result.metrics.map(item => resultRow(item, office.columns)));
    note.textContent = `These are estimates, not a promise. How it’s worked out: ${result.note}`;
    status.textContent = "";
  };
  const main = office.main.map(name => demo.fields.find(field => field.name === name));
  const rest = demo.fields.filter(field => !main.includes(field));
  const controls = fields => fields.map(field => fieldControl(field, values, update, office.help[field.name]));
  const form = el("form", {}, ...controls(main));
  if (rest.length) form.append(el("details", {}, el("summary", {}, office.more ?? "More settings"), ...controls(rest), sample));
  form.addEventListener("submit", event => event.preventDefault());

  const presets = office.presets.map(([label, changes]) => {
    const button = el("button", { type: "button", className: "button" }, label);
    button.addEventListener("click", () => {
      Object.assign(values, defaults(id), changes);
      for (const control of form.elements) if (control.name) control.value = values[control.name];
      for (const output of form.querySelectorAll("output")) output.textContent = `${output.nextElementSibling.value}%`;
      update();
    });
    return button;
  });
  const guideRow = el("div", { className: "guide" }, el("img", { src: cast[themes[id].host].portrait.toDataURL(), alt: "", width: 80, height: 80 }),
    el("div", {}, el("strong", {}, themes[id].host), el("p", {}, office.point),
      el("p", { className: "note" }, id === "vision" ? "Try an example below, then move the slider yourself." : "Try an example below, then type in your own numbers. The grey bar is today. The colored bar is after.")));

  save.addEventListener("click", async () => {
    save.disabled = true;
    status.textContent = "Preparing your PDF…";
    try {
      const { makeReport } = await import("./report.js");
      const blob = await makeReport(run);
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
      pdfUrl = URL.createObjectURL(blob);
      el("a", { href: pdfUrl, download: `digitalstone-ai-${id}-report.pdf` }).click();
      status.replaceChildren("Your PDF is ready. ", el("a", { href: pdfUrl, target: "_blank" }, "Open it"));
    } catch {
      status.textContent = "The PDF could not be prepared. Try again.";
    } finally {
      save.disabled = false;
    }
  });

  update();
  open("Your numbers", "", themes[id].shade, guideRow,
    el("div", { className: "presets" }, el("strong", {}, "Try an example:"), ...presets),
    headline, el("div", { className: "split" }, form, el("div", {}, pictures, results)),
    el("div", { className: "actions" }, contactButton(id), save, shareButton(id, values, status), status),
    el("p", { className: "note" }, "“Talk to us about this” opens our contact form with these numbers filled in. You can edit them, and nothing is sent until you press send."), note, ...(id === "knowledge" && liveUrl ? [liveSample()] : []));
}

/** Optional hosted example. It only appears when a live endpoint is configured. */
function liveSample() {
  const select = el("select", { ariaLabel: "Sample question" });
  for (const [value, text] of Object.entries(questions)) select.add(new Option(text, value));
  const submit = el("button", { type: "submit", className: "button" }, "Ask the live model");
  const answer = el("p", { role: "status" });
  const form = el("form", { className: "live" }, el("h3", {}, "Try it live"), select, submit, answer);
  form.addEventListener("submit", async event => {
    event.preventDefault();
    submit.disabled = true;
    answer.textContent = "Asking…";
    try {
      const response = await fetch(liveUrl, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: select.value }), signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) throw new Error("Live service unavailable");
      const output = await response.json();
      answer.textContent = output.citation ? `${output.answer} Source: ${output.citation}.` : output.answer;
    } catch {
      answer.textContent = "The live model is unavailable right now. The simulation above still works.";
    } finally {
      submit.disabled = false;
    }
  });
  return form;
}

/* ---------- Blueprint ---------- */
export function openBlueprint(id) {
  if (id === "systems") { openBuilds(); return; }
  track(id, "engineer_view");
  const demo = demos[id];
  const values = valuesFor(id);
  const { trace } = runDemo(demo, values);
  const steps = el("ol", { className: "steps" }, ...trace.map(step => el("li", {}, el("strong", {}, step.stage), el("p", {}, explainStep(step, values)), el("p", { className: "note" }, `In this run: ${step.message}`))));
  const numbers = el("button", { type: "button", className: "button" }, "Try your numbers");
  numbers.addEventListener("click", () => openNumbers(id));
  open("How it works", "This is what the AI does behind the scenes, one step at a time. It's a simulation that uses the settings from Your numbers.", themes[id].shade, steps,
    el("details", {}, el("summary", {}, "Technical log"), el("pre", { tabIndex: 0 }, JSON.stringify(trace, null, 2))),
    el("p", { className: "actions" }, contactButton(id), numbers, el("a", { className: "button", href: demo.reference.href }, demo.reference.label)));
}

/* ---------- Systems Room ---------- */
const badge = place => el("span", { className: `place ${place}` }, places[place].name);

/** Four questions, a suggestion, and where each part would run. */
export function openFit() {
  const values = saved.systems ??= Object.fromEntries(fitQuestions.map(({ name, value }) => [name, value]));
  const answer = el("div", { role: "status" });
  const status = el("p", { className: "note", role: "status" });
  const update = () => {
    const { place, reasons } = bestFit(values);
    answer.replaceChildren(
      el("p", { className: "headline" }, `A good place to start: ${places[place].name}`), el("p", {}, places[place].text),
      el("ul", { className: "reasons" }, ...reasons.map(text => el("li", {}, text))),
      el("table", {}, el("caption", {}, "Where each part would run"), el("tbody", {}, ...parts.map(([name, text, where]) =>
        el("tr", {}, el("th", { scope: "row" }, name, el("small", {}, text)), el("td", {}, el("span", { className: `place ${where[place] === "Cloud" ? "cloud" : "local"}` }, where[place])))))));
  };
  const form = el("form", {}, ...fitQuestions.map(question => fieldControl(question, values, update)));
  form.addEventListener("submit", event => event.preventDefault());
  update();
  open("Find my best fit", "Answer four questions about your business. This is a starting point, not a final plan.", themes.systems.shade,
    el("div", { className: "split" }, form, answer),
    el("div", { className: "actions" }, contactButton("systems"), shareButton("systems", values, status), panelButton("What we built", openBuilds), status),
    el("p", { className: "note" }, "“Talk to us about this” opens our contact form with these answers filled in. Nothing is sent until you press send. If you have legal or medical privacy rules, we'll go through them with you first."));
}

/** One system for each setup, then how they are kept running. */
export function openBuilds() {
  track("systems", "engineer_view");
  open("What we've built", "Three systems, three ways to run them.", themes.systems.shade,
    el("div", { className: "builds" }, ...builds.map(({ name, kind, place, does, flow, tools, why, link: [href, label] }) =>
      el("section", {}, badge(place), el("h3", {}, name), el("p", { className: "note" }, kind), el("p", {}, does),
        el("ol", {}, ...flow.map(step => el("li", {}, step))), el("p", {}, el("strong", {}, "Why here: "), why),
        el("p", { className: "note" }, `Built with ${tools}.`), el("a", { href }, label)))),
    el("h3", {}, "How we keep them running"),
    el("div", { className: "story" }, ...upkeep.map(([title, text]) => el("section", {}, el("h3", {}, title), el("p", {}, text)))),
    el("div", { className: "actions" }, contactButton("systems"), panelButton("Find my best fit", openFit)));
}

export const panelOpen = () => dialog.open;
export const closePanel = () => dialog.close();
