export const scenarios = {
  "large-group": { type: "company dinner", guests: 120, date: "2027-06-12" },
  standard: { type: "company dinner", guests: 45, date: "2027-06-12" },
  "missing-date": { type: "private dinner", guests: 32, date: null },
  "over-capacity": { type: "reception", guests: 180, date: "2027-06-19" },
};

export function simulateInquiry({ inquiry, capacity, reviewAt }) {
  for (const limit of [capacity, reviewAt]) {
    if (!Number.isInteger(limit) || limit < 1 || limit > 500) {
      throw new RangeError("Venue rules must be whole numbers between 1 and 500.");
    }
  }

  const trace = [
    { stage: "Intake", message: "Received a sample web inquiry.", channel: "web" },
    { stage: "Extraction", message: `Identified a ${inquiry.type} for ${inquiry.guests} guests.`, fields: inquiry },
  ];

  if (inquiry.guests > capacity) {
    trace.push({ stage: "Capacity check", message: "The group exceeds the venue limit.", capacity });
    return { outcome: "Outside venue capacity", detail: "Flag the inquiry for an alternate venue or a smaller guest count.", trace };
  }

  if (!inquiry.date) {
    trace.push({ stage: "Missing information", message: "Ask for the event date before checking availability.", missing: ["date"] });
    return { outcome: "Needs more information", detail: "Send a follow-up question and wait for a reply.", trace };
  }

  trace.push({ stage: "Capacity check", message: "The group fits the configured capacity.", capacity });

  if (inquiry.guests >= reviewAt) {
    trace.push({ stage: "Human review", message: "Route the inquiry to the events manager before making an offer.", reviewAt });
    return { outcome: "Human review required", detail: "The group meets the configured review threshold.", trace };
  }

  trace.push({ stage: "Package recommendation", message: "Prepare the standard event package for a staff availability check.", package: "standard-event" });
  return { outcome: "Ready for package follow-up", detail: "Staff can confirm availability and send an offer.", trace };
}

const count = Math.round;
const metric = (label, baseline, assisted, unit = "") => ({ label, baseline, assisted, unit });
const step = (stage, message, details) => ({ stage, message, details });
const number = (name, label, value, min, max, unit = "") => ({ name, label, value, min, max, unit });
const choice = (name, label, options) => ({ name, label, value: Object.keys(options)[0], options });

export const handbook = {
  groups: { title: "Event booking policy", text: "Groups of 25 or more must submit a group request. The venue holds confirmed quotes for 48 hours." },
  service: { title: "Service guide", text: "Weekend dinner service starts at 5 p.m. The events manager reviews requests for outside catering." },
  legacy: { title: "Archived event policy", text: "The old booking policy says groups of 20 or more should submit a request. This policy has been superseded." },
};

export const questions = {
  group: "When is a group request required?",
  hours: "When does weekend dinner service start?",
  parking: "Does the venue validate parking?",
};

export const visionClips = {
  "Stockroom doorway": [
    [1, true, 92], [2, false, 26], [3, true, 81], [4, true, 71],
    [5, false, 67], [6, true, 54], [7, false, 35], [8, false, 16],
  ],
  "Loading area at dusk": [
    [1, false, 59], [2, true, 76], [3, true, 62], [4, false, 32],
    [5, true, 49], [6, false, 71], [7, true, 56], [8, false, 43],
  ],
};

export const demos = {
  "event-inquiry": {
    title: "Event & Group Inquiry Agent",
    reference: { href: "/hospitality/#hpanel-event", label: "Read the hospitality demo" },
    contact: "hosp-events",
    fields: [
      choice("scenario", "Sample request (used in How it works)", {
        "large-group": "Company dinner · 120 guests", standard: "Company dinner · 45 guests",
        "missing-date": "Private dinner · date missing", "over-capacity": "Reception · 180 guests",
      }),
      number("volume", "Event requests you get a month", 240, 0, 10000),
      number("minutes", "Staff hours a month for answering them", 36, 0, 750),
      number("manual", "Minutes per request today", 12, 1, 90),
      number("assisted", "Minutes per request with AI", 6, 1, 90),
      number("conversion", "Answered requests that book (%)", 30, 0, 100),
      number("value", "Average booking value ($)", 1800, 0, 100000),
      number("cost", "AI cost a month ($)", 350, 0, 100000),
      number("capacity", "Most guests your room holds", 150, 1, 500),
      number("reviewAt", "Ask a manager at this many guests", 100, 1, 500),
      choice("failure", "Your customer system", { online: "Available", recovered: "Comes back after a retry", unavailable: "Stays down" }),
    ],
    run(c) {
      const sample = simulateInquiry({ inquiry: scenarios[c.scenario], capacity: c.capacity, reviewAt: c.reviewAt });
      const trace = [
        step("Intake", "Normalize the request from the web form.", { inquiryId: "HSE-041", channel: "web" }),
        step("Deduplication", "Check the sample inquiry ID against existing leads.", { duplicate: false }),
        ...sample.trace.slice(1).map(({ stage, message, ...details }) => step(stage, message, details)),
      ];
      if (c.failure !== "online") trace.push(step("CRM retry", "Primary CRM write returns a simulated 503.", { retryAfterSeconds: 2 }));
      trace.push(c.failure === "unavailable"
        ? step("Staff queue", "Preserve the lead for manual entry after retries are exhausted.", { status: "manual_entry" })
        : step("Lead tracker", "Record the lead and its qualification status.", { status: "recorded", outcome: sample.outcome }));
      const baseline = Math.min(c.volume, Math.floor(c.minutes * 60 / c.manual));
      const assistedMinutes = c.failure === "unavailable" ? c.manual : c.assisted;
      const assisted = Math.min(c.volume, Math.floor(c.minutes * 60 / assistedMinutes));
      const booked = handled => count(handled * c.conversion / 100);
      return {
        headline: sample.outcome, trace,
        metrics: [
          metric("Requests answered", baseline, assisted),
          metric("Requests left waiting", c.volume - baseline, c.volume - assisted),
          metric("Staff time spent", baseline * c.manual / 60, assisted * assistedMinutes / 60, "hours"),
          metric("Estimated bookings", booked(baseline), booked(assisted)),
          metric("Estimated booking value", booked(baseline) * c.value, booked(assisted) * c.value, "USD"),
          metric("AI cost", 0, c.cost, "USD"),
        ],
        note: "Requests answered = staff minutes divided by minutes per request, up to the number you get. Both sides use the same booking rate. If your customer system stays down, requests take as long as they do today. Booking value leaves out your costs, cancellations and profit margin.",
      };
    },
  },
  receptionist: {
    title: "AI Receptionist",
    reference: { href: "/hospitality/#hpanel-recovery", label: "Read about guest recovery" },
    contact: "hosp-recovery",
    fields: [
      number("calls", "Calls you get a week", 180, 0, 10000),
      number("hours", "Calls that come after closing (%)", 35, 0, 100),
      number("capacity", "Calls your team can answer a week", 120, 0, 10000),
      number("transfer", "After-hours calls that need a person (%)", 25, 0, 100),
      number("conversion", "Answered calls that book (%)", 25, 0, 100),
      number("duration", "Minutes your team spends per call", 6, 1, 90),
      choice("calendar", "Your booking calendar", { available: "Working", offline: "Offline" }),
    ],
    run(c) {
      const after = count(c.calls * c.hours / 100);
      const baseline = Math.min(c.calls - after, c.capacity);
      const selfServed = c.calendar === "available" ? after - count(after * c.transfer / 100) : 0;
      const callbacks = Math.min(c.capacity - baseline, after - selfServed);
      const handled = baseline + selfServed + callbacks;
      const trace = [
        step("Call received", "Sample caller asks to reserve a table after closing.", { intent: "reservation" }),
        step("Intent routing", "Select the reservation workflow.", { confidence: "sample high" }),
        step("Calendar check", c.calendar === "available" ? "Sample calendar confirms a selectable slot." : "Calendar is unavailable. Queue a callback.", { state: c.calendar }),
        step("Handoff", "Route exceptions to staff using spare call slots.", { callbacksHandled: callbacks, callbacksPending: after - selfServed - callbacks }),
      ];
      return {
        headline: c.calendar === "available" ? "Sample booking path available" : "Booking request queued for callback", trace,
        metrics: [
          metric("Calls answered", baseline, handled), metric("Calls missed", c.calls - baseline, c.calls - handled),
          metric("Estimated bookings", count(baseline * c.conversion / 100), count(handled * c.conversion / 100)),
          metric("Staff time spent", baseline * c.duration / 60, (baseline + callbacks) * c.duration / 60, "hours"),
        ],
        note: "Your team answers daytime calls first, then uses spare time to call people back. The AI answers after-hours calls that don't need a person, as long as the booking calendar works. The booking rate is your own estimate.",
      };
    },
  },
  knowledge: {
    title: "Business Knowledge Assistant",
    reference: { href: "/case-studies/#panel-rag", label: "Read the RAG evaluation case study" },
    contact: "assessment",
    fields: [
      number("volume", "Questions your team gets a week", 120, 0, 10000),
      number("minutes", "Minutes to find each answer", 5, 1, 90),
      number("covered", "Answers already written down (%)", 70, 0, 100),
      choice("question", "Sample question", questions),
      choice("corpus", "Documents the AI can read", { current: "Current handbook", mixed: "Current and archived policies", incomplete: "Service guide only" }),
      choice("policy", "If two pages disagree", { escalate: "Ask a person", current: "Use the current page" }),
    ],
    run(c) {
      const relevant = c.question === "hours" ? ["service"] : c.question === "group" && c.corpus !== "incomplete" ? ["groups"] : [];
      if (c.question === "group" && c.corpus === "mixed") relevant.push("legacy");
      const conflict = relevant.includes("legacy");
      const supported = relevant.length > 0 && (!conflict || c.policy === "current");
      const answered = count(c.volume * c.covered / 100);
      const citation = supported ? handbook[relevant[0]] : null;
      const trace = [
        step("Question", questions[c.question], { questionId: c.question }),
        step("Retrieval", relevant.length ? "Fixture returns these matching passages." : "The selected library has no supporting passage.", relevant.map(id => handbook[id])),
        step("Evidence gate", conflict ? "The archive and current policy disagree. Apply the selected conflict rule." : "Check that a matching passage supports the answer.", { conflict, mode: c.policy }),
        step("Response", citation ? citation.text : "Ask the events team to confirm the answer.", { citation: citation?.title ?? null }),
      ];
      return {
        headline: citation ? "Answer with a cited handbook passage" : "Refer the question for review", trace,
        metrics: [
          metric("Staff time finding answers", c.volume * c.minutes / 60, (c.volume - answered) * c.minutes / 60, "hours"),
          metric("Questions your team looks up", c.volume, c.volume - answered),
          metric("Answered with the page shown", 0, answered),
        ],
        sample: citation ? `${citation.text} Source: ${citation.title}.` : "I can't confirm that from the documents. I'll ask the team.",
        note: "The AI answers the questions your documents cover. Your team still looks up the rest. This assumes your documents are correct and leaves out time spent checking the AI's answers.",
      };
    },
  },
  automation: {
    title: "Multi-Agent Automation",
    reference: { href: "/services/#process", label: "Explore automation services" },
    contact: "automate",
    fields: [
      number("jobs", "Jobs that come in a day", 140, 0, 10000),
      number("capacity", "Jobs your team can do a day", 85, 0, 10000),
      number("approval", "Jobs that need a person's OK (%)", 20, 0, 100),
      number("duplicates", "Jobs that are repeats (%)", 10, 0, 100),
      choice("fault", "The system that receives the jobs", { healthy: "Working", transient: "Comes back after a retry", offline: "Stays down" }),
    ],
    run(c) {
      const duplicate = count(c.jobs * c.duplicates / 100);
      const unique = c.jobs - duplicate;
      const approval = count(unique * c.approval / 100);
      const baseline = Math.min(unique, Math.max(0, c.capacity - duplicate));
      const approved = Math.min(c.capacity, approval);
      const automated = c.fault === "offline" ? 0 : unique - approval;
      const assisted = automated + approved;
      return {
        headline: c.fault === "offline" ? "Unsent tasks queued for exception review" : "Tasks routed through workers and approvals",
        metrics: [metric("Jobs finished", baseline, assisted), metric("Jobs left over", unique - baseline, unique - assisted), metric("Jobs your team handles", Math.min(c.capacity, c.jobs), approved), metric("Repeats caught", 0, duplicate)],
        trace: [
          step("Queue ingress", "Receive work events and stamp a synthetic request ID.", { events: c.jobs }),
          step("Duplicate check", "Skip repeat IDs before scheduling work.", { skipped: duplicate }),
          step("Routing", "Send routine work to a worker and exceptions to approval.", { routine: unique - approval, approval }),
          step("Dispatch", c.fault === "transient" ? "Retry once after a temporary failure." : "Attempt the downstream action.", { service: c.fault }),
          step("Settlement", "Record completed requests and leave outstanding jobs visible.", { completed: assisted, backlog: unique - assisted }),
        ],
        note: "Today, each repeat uses up one of your team's jobs. With AI, repeats are skipped and your team only handles the jobs that need an OK. If the receiving system stays down, everyday jobs wait.",
      };
    },
  },
  inventory: {
    title: "Inventory Intelligence",
    reference: { href: "/hospitality/#hpanel-inventory", label: "Read the inventory demo" },
    contact: "hosp-inventory",
    fields: [
      number("items", "Different items you count", 150, 0, 10000),
      number("counts", "Full counts a month", 4, 0, 31),
      number("manual", "Minutes per item today", 2, 1, 60),
      number("assisted", "Minutes per item with AI", 1, 1, 60),
      number("spend", "Stock you buy a month ($)", 20000, 0, 10000000),
      number("loss", "Stock lost, wasted or missing (%)", 6, 0, 100),
      number("prevent", "Share of that loss you could stop (%)", 40, 0, 100),
      number("cost", "AI cost a month ($)", 250, 0, 100000),
      choice("sales", "Your sales system", { connected: "Connected", manual: "Not connected" }),
    ],
    run(c) {
      const connected = c.sales === "connected";
      const checks = c.items * c.counts;
      const minutes = connected ? c.assisted : c.manual;
      const lost = count(c.spend * c.loss / 100);
      const stopped = connected ? count(lost * c.prevent / 100) : 0;
      return {
        headline: connected ? "Counts compared with sales" : "Sales system not connected",
        metrics: [
          metric("Stock lost", lost, lost - stopped, "USD"),
          metric("Staff time counting", checks * c.manual / 60, checks * minutes / 60, "hours"),
          metric("Counts checked against sales", 0, connected ? checks : 0),
          metric("AI cost", 0, c.cost, "USD"),
        ],
        trace: [
          step("Sales import", connected ? "Load sample sales for the period." : "No sales data. Ask staff to connect the system.", { source: c.sales }),
          step("Expected stock", "Opening stock plus deliveries, minus what was sold.", { opening: 12, delivered: 0, sold: 5, expected: 7 }),
          step("Count check", connected ? "Compare the count with the expected number." : "Skip the check until sales data arrives.", connected ? { expected: 7, counted: 4, missing: 3 } : { skipped: true }),
          step("Reorder check", "Compare what is left with daily use and delivery time.", { left: 40, dailyUse: 30, deliveryDays: 2, suggestOrder: true }),
          step("Order approval", "Hold the suggested order for a manager.", { status: "waiting_for_manager" }),
        ],
        note: "Stock lost = what you buy times the share you lose. The share you could stop is your own estimate, because it depends on why stock goes missing. If your sales system isn't connected, nothing can be checked, so nothing improves.",
      };
    },
  },
  vision: {
    title: "Computer Vision Lab",
    reference: { href: "/case-studies/#panel-inspect", label: "Read the inspection case study" },
    contact: "assessment",
    fields: [
      choice("clip", "Which camera", { "Stockroom doorway": "Stockroom doorway", "Loading area at dusk": "Loading area at dusk" }),
      number("threshold", "Send an alert when the score is at least", 50, 0, 100, "slider"),
      number("review", "Ask a person when the score is below (%)", 80, 0, 100),
      choice("policy", "When it isn't sure", { review: "Ask a person first", threshold: "Send the alert anyway" }),
    ],
    run(c) {
      const frames = visionClips[c.clip];
      const evaluate = (threshold, review) => {
        const alerts = frames.filter(([, , score]) => score >= threshold);
        const reviewed = review ? alerts.filter(([, , score]) => score < c.review) : [];
        const passed = alerts.filter(frame => frame[1] || !reviewed.includes(frame));
        return { detected: passed.filter(([, target]) => target).length, falseAlerts: passed.filter(([, target]) => !target).length, reviewed: reviewed.length };
      };
      const baseline = evaluate(50, false);
      const assisted = evaluate(c.threshold, c.policy === "review");
      const positives = frames.filter(([, target]) => target).length;
      return {
        headline: "Sample clip evaluated", frames,
        metrics: [metric("People spotted", baseline.detected, assisted.detected), metric("People missed", positives - baseline.detected, positives - assisted.detected), metric("False alarms", baseline.falseAlerts, assisted.falseAlerts), metric("Pictures a person checks", 0, assisted.reviewed)],
        trace: frames.map(([frame, target, score]) => {
          const alert = score >= c.threshold;
          const review = alert && c.policy === "review" && score < c.review;
          return step(`Frame ${frame}`, review ? target ? "Review confirms the alert." : "Review clears a false alert." : alert ? "Detection rule issues an alert." : "Score is below the detection threshold.", { score, targetInFrame: target, review });
        }),
        note: "The basic rule sends an alert at 50% and never asks a person. The pictures and scores are made up. We assume the person who checks a picture always gets it right.",
      };
    },
  },
};

export function runDemo(demo, values) {
  for (const field of demo.fields) {
    const value = values[field.name];
    const valid = field.options
      ? Object.hasOwn(field.options, value)
      : Number.isInteger(value) && value >= field.min && value <= field.max;
    if (!valid) throw new RangeError(`Check the value for ${field.label}.`);
  }
  return demo.run(values);
}

export function formatMetric(value, unit) {
  if (unit === "USD") return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
  return [new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value), unit].filter(Boolean).join(" ");
}
