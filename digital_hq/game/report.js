/** The two-page PDF: the pain point, the numbers used, the results, the system flow and the next step. */
import { briefs } from "./briefs.js";
import { formatMetric } from "./models.js";
import { offices, problems } from "./offices.js";
import { themes } from "./rooms.js";

const site = "https://www.digitalstoneai.com";
const { email } = document.body.dataset;
let library;
let logo;

function loadLibrary() {
  if (window.PDFLib) return Promise.resolve(window.PDFLib);
  library ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = new URL("./vendor/pdf-lib.min.js", import.meta.url).href;
    script.onload = () => resolve(window.PDFLib);
    script.onerror = () => {
      script.remove();
      reject(new Error("The PDF library could not load."));
    };
    document.head.append(script);
  }).catch(error => {
    library = null;
    throw error;
  });
  return library;
}

function loadLogo() {
  logo ??= fetch(new URL("./report-logo.png", import.meta.url)).then(response => {
    if (!response.ok) throw new Error("The report logo could not load.");
    return response.arrayBuffer();
  }).catch(error => {
    logo = null;
    throw error;
  });
  return logo;
}

const plain = text => text.replace(/·/g, "-");
const PAGE = { width: 612, height: 792, left: 48, right: 564 };
const WIDE = PAGE.right - PAGE.left;

/** Drawing helpers for one page. y is the text baseline, measured from the bottom as PDFs do. */
function pen(doc, page, { text, bold }, { ink, muted, blue }, PDFString) {
  const draw = (value, x, y, size, font = text, color = ink) => page.drawText(plain(value), { x, y, size, font, color });
  const box = (x, y, width, height, color) => page.drawRectangle({ x, y, width, height, color });
  const lines = (value, width, size, font = text) => {
    const rows = [""];
    for (const word of plain(value).split(/\s+/)) {
      const joined = rows.at(-1) ? `${rows.at(-1)} ${word}` : word;
      if (rows.at(-1) && font.widthOfTextAtSize(joined, size) > width) rows.push(word);
      else rows[rows.length - 1] = joined;
    }
    return rows;
  };
  /** Draw wrapped text and return the baseline for whatever comes next. */
  const paragraph = (value, x, y, width, size = 10, font = text, color = ink) => {
    const rows = lines(value, width, size, font);
    rows.forEach((row, index) => draw(row, x, y - index * size * 1.38, size, font, color));
    return y - rows.length * size * 1.38;
  };
  const right = (value, x, y, size, font = text, color = ink) => draw(value, x - font.widthOfTextAtSize(plain(value), size), y, size, font, color);
  const area = (url, x, y, width, height) => page.node.addAnnot(doc.context.register(doc.context.obj({
    Type: "Annot", Subtype: "Link", Border: [0, 0, 0], Rect: [x, y, x + width, y + height], A: { S: "URI", URI: PDFString.of(url) },
  })));
  const link = (url, label, x, y, size, color = blue) => {
    draw(label, x, y, size, text, color);
    area(url, x, y - 2, text.widthOfTextAtSize(label, size), size + 2);
  };
  const heading = (value, y) => { box(PAGE.left, y - 3, 4, 14, blue); draw(value, PAGE.left + 12, y, 13, bold); return y - 20; };
  const rule = y => box(PAGE.left, y, WIDE, 0.6, muted);
  return { draw, box, lines, paragraph, right, area, link, heading, rule };
}

/** Each number in two columns, so the reader can check every assumption. */
function numbers({ draw, right, box }, y, fields, values, bold, line) {
  fields.forEach((field, index) => {
    const x = index % 2 ? 314 : PAGE.left;
    const top = y - Math.floor(index / 2) * 18;
    const value = values[field.name];
    draw(field.label, x, top, 9);
    right(field.options ? field.options[value] : value.toLocaleString("en-US"), x + 250, top, 9, bold);
    box(x, top - 5, 250, 0.5, line);
  });
  return y - Math.ceil(fields.length / 2) * 18;
}

/** One row for each result: the figures, and a pair of bars to compare them at a glance. */
function results({ draw, right, box }, y, metrics, columns, bold, colors) {
  right(columns[0], 300, y, 9, bold, colors.muted);
  right(columns[1], 384, y, 9, bold, colors.blue);
  box(PAGE.left, y - 6, WIDE, 0.6, colors.line);
  metrics.forEach((item, index) => {
    const top = y - 21 - index * 23;
    const most = Math.max(item.baseline, item.assisted, 1);
    draw(item.label, PAGE.left, top, 10);
    right(formatMetric(item.baseline, item.unit), 300, top, 10, undefined, colors.muted);
    right(formatMetric(item.assisted, item.unit), 384, top, 10, bold);
    [[item.baseline, 4, colors.grey], [item.assisted, -3, colors.blue]].forEach(([value, offset, color]) => {
      box(404, top + offset, 160, 5, colors.paper);
      if (value > 0) box(404, top + offset, 160 * value / most, 5, color);
    });
    box(PAGE.left, top - 8, WIDE, 0.5, colors.line);
  });
  return y - 21 - metrics.length * 23;
}

/** The system from start to finish, with who is responsible for each step. */
function flowSteps({ draw, box, paragraph, right }, page, y, steps, bold, colors) {
  steps.forEach(({ who, title, text }, index) => {
    const next = Math.min(paragraph(text, 84, y - 14, 372, 9.5, undefined, colors.muted), y - 32) - 11;
    if (index < steps.length - 1) box(60.5, next + 12, 1.5, y - next - 20, colors.grey);
    page.drawCircle({ x: 61, y: y + 1, size: 11, color: colors.blue });
    const number = String(index + 1);
    draw(number, 61 - bold.widthOfTextAtSize(number, 10) / 2, y - 2.5, 10, bold, colors.white);
    draw(title, 84, y, 11, bold);
    const width = bold.widthOfTextAtSize(who, 8) + 14;
    box(PAGE.right - width, y - 4, width, 15, who === "Your team" ? colors.warm : colors.pale);
    right(who, PAGE.right - 7, y, 8, bold, who === "Your team" ? colors.brown : colors.blue);
    y = next;
  });
  return y;
}

export async function makeReport({ id, demo, values, result, columns }) {
  const [{ PDFDocument, PDFString, StandardFonts, rgb }, logoBytes] = await Promise.all([loadLibrary(), loadLogo()]);
  const doc = await PDFDocument.create();
  const fonts = { text: await doc.embedFont(StandardFonts.Helvetica), bold: await doc.embedFont(StandardFonts.HelveticaBold) };
  const mark = await doc.embedPng(logoBytes);
  const colors = {
    ink: rgb(0.114, 0.114, 0.122), muted: rgb(0.28, 0.31, 0.36), blue: rgb(0, 0.32, 0.66), white: rgb(1, 1, 1), black: rgb(0, 0, 0),
    paper: rgb(0.95, 0.96, 0.98), pale: rgb(0.9, 0.95, 1), line: rgb(0.85, 0.87, 0.9), grey: rgb(0.66, 0.69, 0.75), warm: rgb(1, 0.94, 0.86), brown: rgb(0.52, 0.29, 0.02),
  };
  const { bold } = fonts;
  const office = offices[id];
  const brief = briefs[id];
  const get = label => result.metrics.find(item => item.label === label);
  const contact = starter => `${site}/contact/?starter=${starter}`;
  const demoUrl = `${site}/digital-hq/${id}/`;
  const date = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

  doc.setTitle(`${themes[id].name}: your AI opportunity report`);
  doc.setAuthor("DigitalStone AI");
  doc.setSubject("Estimates from a Digital HQ simulation");

  const newPage = number => {
    const page = doc.addPage([PAGE.width, PAGE.height]);
    const tools = pen(doc, page, fonts, colors, PDFString);
    tools.box(PAGE.left, 46, WIDE, 0.6, colors.line);
    tools.draw("DigitalStone AI", PAGE.left, 31, 8, bold, colors.muted);
    tools.link(site, "www.digitalstoneai.com", 122, 31, 8);
    tools.link(`mailto:${email}`, email, 230, 31, 8);
    tools.right(`Page ${number} of 2`, PAGE.right, 31, 8, undefined, colors.muted);
    return { page, ...tools };
  };

  /* Page 1: the problem, the numbers and the results */
  const one = newPage(1);
  one.box(0, 712, PAGE.width, 80, colors.black);
  one.box(0, 710, PAGE.width, 2, rgb(0, 0.44, 0.89));
  one.page.drawImage(mark, { x: 40, y: 728, width: 48, height: 48 });
  one.draw("DigitalStone AI", 98, 755, 20, bold, colors.white);
  one.draw("Your AI opportunity report", 99, 737, 11, undefined, colors.white);
  one.right(date, PAGE.right, 737, 9, undefined, colors.white);

  one.draw(themes[id].name, PAGE.left, 680, 22, bold);
  one.draw(`For teams who say: "${problems[id]}."`, PAGE.left, 662, 11, undefined, colors.muted);
  const headline = one.lines(office.means(get), WIDE - 28, 12, bold);
  const tall = headline.length * 16.6 + 16;
  one.box(PAGE.left, 648 - tall, WIDE, tall, colors.pale);
  one.box(PAGE.left, 648 - tall, 4, tall, colors.blue);
  one.paragraph(office.means(get), PAGE.left + 16, 628, WIDE - 28, 12, bold, colors.blue);

  let y = one.heading("The pain point", 648 - tall - 26);
  y = one.paragraph(brief.story(values, get), PAGE.left, y, WIDE);
  y = one.paragraph(brief.stakes, PAGE.left, y - 5, WIDE, 10, undefined, colors.muted);

  y = one.heading("The numbers used", y - 14);
  y = numbers(one, y, demo.fields.filter(field => !brief.sample?.includes(field.name)), values, bold, colors.line);

  y = one.heading("The results", y - 14);
  y = results(one, y, result.metrics, columns, bold, colors);
  const { amount, text } = brief.gain(get, values);
  one.paragraph(amount <= 0 ? "With these settings, there is little to gain here. That is worth knowing before you spend anything, and there may be a better place to start." : text, PAGE.left, y - 1, WIDE, 10, bold);

  /* Page 2: how it works, what it takes, and what to do next */
  const two = newPage(2);
  y = two.heading("How the system works", 742);
  y = two.paragraph(office.solution, PAGE.left, y, WIDE, 10, undefined, colors.muted);
  y = flowSteps(two, two.page, y - 14, brief.flow(values), bold, colors);

  y -= 10;
  const list = (title, items, x) => {
    two.draw(title, x, y, 11, bold);
    return items.reduce((top, item) => { two.box(x, top + 2, 4, 4, colors.blue); return two.paragraph(item, x + 12, top, 236, 9.5) - 2; }, y - 17);
  };
  y = Math.min(list("What stays with your people", brief.people, PAGE.left), list("What it takes to get started", brief.needs, 314));

  y = two.heading("A sensible first step", y - 14);
  y = two.paragraph(brief.first, PAGE.left, y, WIDE);

  two.draw("How the numbers were worked out", PAGE.left, y - 12, 9, bold);
  two.paragraph(`${result.note} These are estimates from a simulation, not a promise. Real results depend on your business and how the system is set up.`, PAGE.left, y - 25, WIDE, 8.5, undefined, colors.muted);

  /* The call to action sits at the bottom of the page */
  two.box(PAGE.left, 62, WIDE, 128, colors.black);
  two.box(PAGE.left, 62, 5, 128, rgb(0, 0.44, 0.89));
  two.draw("Want to see what this could do for your business?", 70, 163, 15, bold, colors.white);
  two.paragraph("The first conversation is free. It takes 45 minutes, and there is no sales deck. You talk directly with Jayms, the engineer who builds the system. If AI isn't the right fit, you'll hear that too.", 70, 144, 472, 10, undefined, rgb(0.85, 0.88, 0.93));
  two.box(70, 92, 168, 24, rgb(0, 0.44, 0.89));
  two.draw("Start your free conversation", 84, 100, 10.5, bold, colors.white);
  two.area(contact(demo.contact), 70, 92, 168, 24);
  const sky = rgb(0.55, 0.8, 1);
  two.draw("or email", 250, 100, 10, undefined, colors.white);
  two.link(`mailto:${email}?subject=${encodeURIComponent(`My Digital HQ report: ${themes[id].name}`)}`, email, 292, 100, 10, sky);
  two.draw("Different problem? We like a challenge.", 70, 74, 9.5, undefined, colors.white);
  two.link(contact("challenge"), "Tell us about it", 246, 74, 9.5, sky);
  two.link(demoUrl, "Play this demo again", 330, 74, 9.5, sky);

  return new Blob([await doc.save()], { type: "application/pdf" });
}
