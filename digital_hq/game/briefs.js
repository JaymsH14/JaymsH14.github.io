/** What the PDF report says about each office, written around the visitor's own numbers.
 *  story: the pain point. stakes: why it matters. gain: what the change adds up to, with an amount when zero means no benefit.
 *  flow: who does what, in order. people: what stays with staff. needs: what it takes to start.
 *  first: a small, low-risk way to begin.
 *  sample: settings that only change the example, so the report leaves them out. */

const say = value => value.toLocaleString("en-US", { maximumFractionDigits: 1 });
const change = (get, label) => get(label).assisted - get(label).baseline;
const flow = (...steps) => steps.map(([who, title, text]) => ({ who, title, text }));

export const briefs = {
  receptionist: {
    story: (v, get) => `You get ${say(v.calls)} calls a week, and ${v.hours}% of them come in after closing. Your team can answer up to ${say(v.capacity)}. That leaves ${say(get("Calls missed").baseline)} calls a week with nobody picking up.`,
    stakes: "People who can't get through rarely leave a message. Some simply call the next place on the list, so you never find out what you lost.",
    gain: get => ({ amount: change(get, "Calls answered"), text: `Over a year, that is about ${say(change(get, "Calls answered") * 52)} more calls answered, and about ${say(change(get, "Estimated bookings") * 52)} more bookings at your booking rate.` }),
    flow: v => flow(
      ["AI", "Pick up the call", "The AI answers right away, day or night, and asks what the caller needs."],
      ["AI", "Work out the request", "It sorts the call: a booking, a simple question, a message for staff, or something a person should handle."],
      ["Your systems", "Check the real calendar", v.calendar === "available" ? "It looks at live availability before offering a time, so it never promises a table you don't have." : "In your example the calendar is offline, so the AI takes the details for a call back and promises nothing."],
      ["AI", "Book it or take a message", "It confirms the booking or writes down the details, then sends the caller a summary."],
      ["Your team", "Handle the rest", `You estimated that ${v.transfer}% of after-hours calls need a person. Those reach your team with the details already written down.`]),
    people: ["Allergy and safety questions", "Complaints and refunds", "Large or unusual bookings"],
    needs: ["Your phone number and opening hours", "Access to your booking calendar", "The questions callers ask most"],
    first: "Start with after-hours calls only, for two weeks. Count the calls answered, the bookings made, and how often your team had to step in. If the numbers hold up, add your busiest daytime hours.",
  },

  "event-inquiry": {
    sample: ["scenario"],
    story: (v, get) => `You get ${say(v.volume)} event requests a month, and each one takes about ${v.manual} minutes to read, check and answer. With ${say(v.minutes)} staff hours a month, your team can answer ${say(get("Requests answered").baseline)}. The other ${say(get("Requests left waiting").baseline)} are left waiting.`,
    stakes: "People planning an event usually ask several venues at once. A slow reply often loses the booking before anyone has talked about price.",
    gain: (get, v) => {
      const extra = change(get, "Estimated booking value") - v.cost;
      return { amount: extra, text: `After the $${say(v.cost)} monthly AI cost, that is about $${say(extra)} more in estimated booking value a month, or $${say(extra * 12)} a year. This is booking value, not profit.` };
    },
    flow: v => flow(
      ["AI", "Collect every request", "Requests from your website, email, phone and social media land in one list. Repeats are joined together."],
      ["AI", "Pull out the details", "It finds the date, group size and type of event. If something is missing, it asks one short question."],
      ["Your rules", "Check your limits", `Your room holds ${say(v.capacity)}. Your rules make this decision, not the AI, so the answer is the same every time.`],
      ["AI", "Write the reply", "It drafts the package, the question, or an honest no, ready to send."],
      ["Your team", "Approve and send", `Groups of ${say(v.reviewAt)} or more go to a manager first. For the rest, your team looks over the reply in about ${v.assisted} minutes.`]),
    people: ["Final prices and discounts", "Groups above your review limit", "Anything outside your normal packages"],
    needs: ["Your packages, prices and room limits", "Where requests arrive today", "A few good replies you have sent before"],
    first: "Start with one type of request, such as group dinners, and have your team approve every reply. After a month, compare how fast people heard back and how many booked with the month before.",
  },

  knowledge: {
    sample: ["question", "corpus", "policy"],
    story: (v, get) => `Your team gets ${say(v.volume)} questions a week, and finding each answer takes about ${v.minutes} minutes. That is ${say(get("Staff time finding answers").baseline)} hours a week spent looking things up, often the same things.`,
    stakes: "Every search interrupts someone's work. And when people can't find the answer, they guess, so customers hear different things from different staff.",
    gain: get => ({ amount: -change(get, "Staff time finding answers"), text: `Over a year, that is about ${say(-change(get, "Staff time finding answers") * 52)} hours your team gets back.` }),
    flow: v => flow(
      ["AI", "Read the question", "Someone asks in their own words, by chat, by email or inside a tool your team already uses."],
      ["Your documents", "Find the right pages", `It searches only the documents you approve. You estimated that ${v.covered}% of answers are already written down.`],
      ["Your rules", "Check the evidence", "If pages disagree, or none fits, it stops here instead of guessing."],
      ["AI", "Answer and show the page", "The reply includes the page it came from, so anyone can check it in seconds."],
      ["Your team", "Fill in the gaps", "Questions with no page go to a person. Their answer can be added to your documents, so the next one is covered."]),
    people: ["Questions your documents don't cover", "Keeping policies up to date", "Legal, medical or safety advice"],
    needs: ["Your handbooks, policies or guides", "Someone who knows which version is current", "A list of common questions to test with"],
    first: "Start with one set of documents and 20 real questions your team was asked last month. Check every answer against the page it shows. Open it to more people once your team trusts it.",
  },

  automation: {
    story: (v, get) => `About ${say(v.jobs)} jobs come in each day, and your team can do ${say(v.capacity)}. Around ${v.duplicates}% are repeats that still take someone's time. By the end of the day, ${say(get("Jobs left over").baseline)} jobs are left for tomorrow.`,
    stakes: "A backlog grows quietly. Orders ship late, repeats slip through, and your best people spend their day copying things from one screen to another.",
    gain: get => ({ amount: change(get, "Jobs finished"), text: `Over 250 working days, that is about ${say(change(get, "Jobs finished") * 250)} more jobs finished in a year, with ${say(get("Jobs your team handles").assisted)} a day for your team to handle instead of ${say(get("Jobs your team handles").baseline)}.` }),
    flow: v => flow(
      ["Your systems", "Collect the work", "Orders, refunds and forms go into one queue, and each gets its own number so nothing is lost."],
      ["AI", "Catch the repeats", "If the same job arrives twice, the second one is skipped, so nothing ships or gets paid twice."],
      ["Your rules", "Sort normal from risky", `You estimated that ${v.approval}% of jobs need a person's OK. Your limits decide which ones, such as refunds over a set amount.`],
      ["AI", "Do the everyday jobs", "It completes the routine work in the tools you already use, and tries again if a system is busy."],
      ["Your team", "Approve the exceptions", "People see only the jobs that need a decision, with the details ready. Every action is logged."]),
    people: ["Refunds and payments over your limit", "Unusual orders and customer disputes", "Changing the rules"],
    needs: ["One process that repeats every day", "Access to the tools it uses", "The rule for when to stop and ask"],
    first: "Start with one job, such as standard orders, and have a person approve everything for the first week. Compare the results with work done by hand, then let the safe jobs run by themselves.",
  },

  inventory: {
    story: (v, get) => `You buy about $${say(v.spend)} of stock a month, and around ${v.loss}% of it is lost, wasted or missing. That is $${say(get("Stock lost").baseline)} a month. Counting ${say(v.items)} items ${v.counts} times a month also takes ${say(get("Staff time counting").baseline)} hours.`,
    stakes: "Small losses hide in a busy month. By the time a count looks wrong, nobody remembers what happened, and the same gap comes back next month.",
    gain: (get, v) => {
      const saved = -change(get, "Stock lost");
      const hours = -change(get, "Staff time counting");
      const net = saved - v.cost;
      return { amount: net > 0 ? net : hours, text: net > 0
        ? `After the $${say(v.cost)} monthly AI cost, that is about $${say(net)} saved a month, or $${say(net * 12)} a year, plus ${say(hours)} staff hours a month.`
        : `The stock saved doesn't cover the $${say(v.cost)} monthly AI cost. The gain here is ${say(hours)} staff hours a month, so check what those are worth to you.` };
    },
    flow: v => flow(
      ["Your systems", "Bring in sales and deliveries", v.sales === "connected" ? "Sales, deliveries and recipes or parts lists come in from the tools you already use." : "In your example the sales system isn't connected. That has to come first, because the checks depend on it."],
      ["Your rules", "Work out what should be left", "Exact math, not AI: what you had, plus what arrived, minus what was sold."],
      ["Your team", "Count what is there", `Staff count on a phone or tablet. You estimated ${v.assisted} ${v.assisted === 1 ? "minute" : "minutes"} per item instead of ${v.manual}.`],
      ["AI", "Explain what looks wrong", "It ranks the biggest gaps, suggests likely reasons, and drafts the next order."],
      ["Your team", "Investigate and approve", "A manager looks into the gaps and approves every order before any money is spent."]),
    people: ["Finding out why stock is missing", "Approving every order", "Choosing suppliers and prices"],
    needs: ["Sales and delivery records", "Your item list, with units and sizes", "One recent full count"],
    first: "Start with your 20 most expensive items for one month. Compare each count with what sales say should be left. If the gaps are real and you can explain them, add the rest.",
  },

  vision: {
    story: (v, get) => `Cameras record all day, but nobody has time to watch. In this example, a camera on the ${v.clip.toLowerCase()} takes 8 pictures. With a basic alert rule, people missed: ${say(get("People missed").baseline)}. False alarms: ${say(get("False alarms").baseline)}.`,
    stakes: "Without a good rule you lose either way. Miss too much, and you find out too late. Raise too many false alarms, and people stop reading the alerts.",
    gain: get => ({ text: `Basic rule compared with yours. People missed: ${say(get("People missed").baseline)} before, ${say(get("People missed").assisted)} after. False alarms: ${say(get("False alarms").baseline)} before, ${say(get("False alarms").assisted)} after. The cost is a quick look by a person at ${say(get("Pictures a person checks").assisted)} of the 8 pictures.` }),
    flow: v => flow(
      ["Your cameras", "Take the pictures", "The cameras you already have may be enough. The system looks only at the areas you choose."],
      ["AI", "Score each picture", "It gives a score for how sure it is that someone is there."],
      ["Your rules", "Apply your alert rule", `Your rule sends an alert when the score is ${v.threshold}% or higher. Anything lower stays quiet.`],
      v.policy === "review" ? ["Your team", "Check the maybes", `Alerts that score below ${v.review}% go to a person first, so an unsure guess doesn't wake anyone up.`]
        : ["AI", "Send every alert", "In your example, unsure pictures are sent too. That is faster, but expect more false alarms."],
      ["AI", "Send and save", "The right person gets the picture and the time. Results are kept, so the rule can be tuned with real examples."]),
    people: ["Deciding what to do about an alert", "Checking pictures the AI isn't sure about", "Privacy rules, signs and consent"],
    needs: ["Sample pictures from your own cameras", "What you want to catch, and what to ignore", "Who should get the alert"],
    first: "Start with one camera and a week of saved pictures. Let the AI score them without sending alerts, compare that with what really happened, and set the rule from there.",
  },
};
