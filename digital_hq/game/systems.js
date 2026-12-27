/** The Systems Room: what a system is made of, and whether it runs in the cloud, on site, or both. */

export const places = {
  cloud: { name: "Full cloud", text: "Everything runs on secure rented computers. Quick to start, nothing to look after, and it grows with you. It needs the internet, and your data sits with a provider you approve." },
  hybrid: { name: "Hybrid", text: "Private data stays in your office. Only the small piece the AI needs is sent to the cloud. You get the strongest AI models, with a little more to set up." },
  local: { name: "Local", text: "Everything runs on a computer in your building, even without internet. Your data never leaves. You buy the computer up front, and the AI models are smaller." },
};

/** Each part of a system, and where it runs in each setup. */
export const parts = [
  ["Inbox", "Collects calls, messages, forms and files.", { cloud: "Cloud", hybrid: "Cloud", local: "Your office" }],
  ["Rules", "Checks prices, limits and dates. Plain code, never a guess.", { cloud: "Cloud", hybrid: "Your office", local: "Your office" }],
  ["AI model", "Reads, sorts and writes.", { cloud: "Cloud", hybrid: "Cloud", local: "Your office" }],
  ["Your data", "Files, customers, stock and calendars.", { cloud: "Cloud", hybrid: "Your office", local: "Your office" }],
  ["Log and alerts", "Records every step, and calls a person when needed.", { cloud: "Cloud", hybrid: "Your office", local: "Your office" }],
];

export const fitQuestions = [
  { name: "data", label: "How private is the information?", value: "everyday", options: { everyday: "Everyday business information", sensitive: "Sensitive, like client files", stay: "It must never leave our building" } },
  { name: "offline", label: "What if the internet goes down?", value: "wait", options: { wait: "It can wait until it's back", run: "It must keep working" } },
  { name: "care", label: "Who looks after your computers?", value: "nobody", options: { nobody: "Nobody in particular", team: "Someone on our team, or an IT company" } },
  { name: "load", label: "How much work would it do?", value: "some", options: { some: "Some each day", heavy: "A lot, all day long" } },
];

/** A starting point, with the reasons, so the visitor can disagree with it. */
export function bestFit({ data, offline, care, load }) {
  const place = data === "stay" || offline === "run" ? "local" : data === "sensitive" ? "hybrid" : "cloud";
  const reasons = [
    data === "stay" && "Your information has to stay in the building, so the AI model runs there too.",
    offline === "run" && "It has to work without internet, so nothing can depend on the cloud.",
    place === "hybrid" && "Client files stay in your office, and only the small piece needed goes out, with names removed where possible.",
    place === "cloud" && "Nothing here needs special handling, so the quickest and simplest setup wins.",
    place !== "cloud" && care === "nobody" && "Someone needs to look after the computer. We can do that for you.",
    place !== "local" && load === "heavy" && "With this much work, compare monthly cloud costs with owning a computer. Owning can cost less over time.",
    place === "local" && load === "heavy" && "Plan for a stronger computer, because it will be busy all day.",
  ];
  return { place, reasons: reasons.filter(Boolean) };
}

export function fitSummary(values) {
  return [
    "My answers from Digital HQ (Systems Room)",
    ...fitQuestions.map(({ name, label, options }) => `- ${label} ${options[values[name]]}`),
    "", `Suggested starting point: ${places[bestFit(values).place].name}`,
  ].join("\n");
}

export const builds = [
  { name: "IntakeAI", kind: "Client work", place: "cloud", does: "Answers a clinic's messages day and night, then books the visit.",
    flow: ["Message arrives", "AI replies and asks questions", "Details saved", "Real opening offered", "Booked"],
    tools: "n8n, Twilio, OpenAI models, Airtable, Calendly", why: "The tools it connects are already online, so the cloud keeps it simple.", link: ["/case-studies/#panel-intake", "Read the case study"] },
  { name: "Private document assistant", kind: "Example design", place: "hybrid", does: "Answers staff questions from private files and shows the page it used.",
    flow: ["Question asked", "Files searched in your office", "Names removed", "Cloud AI writes the answer", "Source checked"],
    tools: "Chroma, Python, a cloud AI model, RAGAS for testing", why: "The files stay put. The AI sees only the few lines it needs.", link: ["/case-studies/#panel-rag", "See how we test answers"] },
  { name: "InspectAgent V1", kind: "Open project", place: "local", does: "Turns inspection video into a report that a person reviews.",
    flow: ["Video added", "Snapshots taken", "AI marks possible damage", "A person confirms", "Report made"],
    tools: "Python, FastAPI, FFmpeg, a local vision model", why: "Video files are large and private, so everything runs on one computer.", link: ["https://github.com/digitalstoneai/InspectAgentv1", "See it on GitHub"] },
];

export const upkeep = [
  ["We watch it", "Speed, errors and odd results are tracked, so problems are found early."],
  ["We test it", "The same set of real questions is run after every change, so quality can't slip quietly."],
  ["It fails safely", "If a tool goes down, work waits in line and a person is told. Nothing disappears."],
  ["People stay in charge", "Your limits decide what needs a person's OK, and every step is recorded."],
];
