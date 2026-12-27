/** Links to the contact form that bring a visitor's numbers along. */
import { briefs } from "./briefs.js";
import { demos, formatMetric, runDemo } from "./models.js";
import { offices } from "./offices.js";
import { themes } from "./rooms.js";

/** The settings behind the results, as label and value pairs. */
export const settings = (id, values) => demos[id].fields
  .filter(field => !briefs[id].sample?.includes(field.name))
  .map(({ name, label, options }) => [label, options ? options[values[name]] : values[name].toLocaleString("en-US")]);

/** True until a visitor changes something, so example numbers are never mistaken for their own. */
const isExample = (id, values) => offices[id].presets
  .some(([, changes]) => demos[id].fields.every(({ name, value }) => values[name] === (changes[name] ?? value)));

export function summary(id, values) {
  const [before, after] = offices[id].columns;
  return [
    `${isExample(id, values) ? "Example" : "My"} numbers from Digital HQ (${themes[id].name})`,
    ...settings(id, values).map(([label, value]) => `- ${label}: ${value}`),
    "", `Estimated results (${before} / ${after})`,
    ...runDemo(demos[id], values).metrics.map(({ label, unit, baseline, assisted }) => `- ${label}: ${formatMetric(baseline, unit)} / ${formatMetric(assisted, unit)}`),
  ].join("\n");
}

/** Everything after # stays in the browser, so the numbers never reach a server until the form is sent. */
const link = (starter, details) => `/contact/?starter=${starter}#${new URLSearchParams(details)}`;

export const contactUrl = (id, details) => link(demos[id]?.contact ?? "assessment", { hq: themes[id].name, ...details && { numbers: details } });
export const challengeUrl = link("challenge", { hq: "New challenge" });
