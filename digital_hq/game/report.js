import { formatMetric } from "./models.js";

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

function wrap(text, font, size, maxWidth) {
  const lines = [""];
  for (const word of text.replace(/[·—–−]/g, "-").split(/\s+/)) {
    const line = lines.at(-1);
    const joined = line ? `${line} ${word}` : word;
    if (line && font.widthOfTextAtSize(joined, size) > maxWidth) lines.push(word);
    else lines[lines.length - 1] = joined;
  }
  return lines;
}

export async function makeReport({ id, demo, values, result, columns }) {
  const [{ PDFDocument, PDFString, StandardFonts, rgb }, logoBytes] = await Promise.all([loadLibrary(), loadLogo()]);
  const doc = await PDFDocument.create();
  const page = doc.addPage([612, 792]);
  const text = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const mark = await doc.embedPng(logoBytes);
  const ink = rgb(0.114, 0.114, 0.122);
  const muted = rgb(0.28, 0.31, 0.36);
  const blue = rgb(0, 0.32, 0.66);
  const paper = rgb(0.95, 0.96, 0.98);
  const white = rgb(1, 1, 1);
  const draw = (value, x, y, size, font = text, color = ink) => page.drawText(value, { x, y, size, font, color });
  const link = (url, label, x, y, size) => {
    draw(label, x, y, size, text, blue);
    const annotation = doc.context.obj({
      Type: "Annot", Subtype: "Link", Border: [0, 0, 0],
      Rect: [x, y - 2, x + text.widthOfTextAtSize(label, size), y + size],
      A: { S: "URI", URI: PDFString.of(url) },
    });
    page.node.addAnnot(doc.context.register(annotation));
  };
  const rule = y => page.drawLine({ start: { x: 48, y }, end: { x: 564, y }, thickness: 0.65, color: rgb(0.81, 0.84, 0.88) });
  const paragraph = (value, x, y, width, size = 9, font = text, color = muted) => {
    const lines = wrap(value, font, size, width);
    lines.forEach((line, index) => draw(line, x, y - index * (size + 3), size, font, color));
    return y - lines.length * (size + 3);
  };

  doc.setTitle(`${demo.title} | Digital HQ scenario report`);
  doc.setAuthor("DigitalStone AI");
  doc.setSubject("Illustrative browser simulation");
  page.drawRectangle({ x: 0, y: 687, width: 612, height: 105, color: rgb(0, 0, 0) });
  page.drawRectangle({ x: 0, y: 685, width: 612, height: 2, color: rgb(0, 0.44, 0.89) });
  page.drawImage(mark, { x: 38, y: 707, width: 60, height: 60 });
  draw("DigitalStone AI", 108, 741, 23, bold, white);
  draw("Digital HQ  /  Scenario report", 109, 719, 11, text, white);
  draw(demo.title, 48, 649, 23, bold);
  draw(result.headline, 48, 626, 11, bold, blue);
  draw("ILLUSTRATIVE ESTIMATES", 48, 602, 9, bold, muted);
  rule(590);

  draw("Run assumptions", 48, 569, 13, bold);
  let y = 548;
  for (let i = 0; i < demo.fields.length; i += 2) {
    let lowest = y;
    for (const [position, field] of demo.fields.slice(i, i + 2).entries()) {
      const x = position ? 318 : 48;
      const value = field.options ? field.options[values[field.name]] : String(values[field.name]);
      const next = paragraph(`${field.label}: ${value}`, x, y, 245, 9, text, ink);
      lowest = Math.min(lowest, next);
    }
    y = lowest - 4;
  }

  y -= 13;
  draw("Results compared", 48, y, 13, bold);
  y -= 24;
  page.drawRectangle({ x: 48, y: y - 7, width: 516, height: 21, color: paper });
  draw("Metric", 58, y, 9, bold);
  draw(columns[0], 312, y, 9, bold);
  draw(columns[1], 398, y, 9, bold);
  draw("Change", 485, y, 9, bold);
  for (const item of result.metrics) {
    y -= 21;
    const difference = item.assisted - item.baseline;
    draw(item.label, 58, y, 9);
    draw(formatMetric(item.baseline, item.unit), 312, y, 9);
    draw(formatMetric(item.assisted, item.unit), 398, y, 9, bold);
    draw((difference > 0 ? "+" : "") + formatMetric(difference, item.unit), 485, y, 9, text, blue);
    rule(y - 7);
  }
  y -= 28;
  y = paragraph(result.note, 48, y, 515);
  paragraph("Results are illustrative and depend on the assumptions shown. Actual performance, costs, and outcomes vary with implementation and operating conditions.", 48, y - 8, 515);

  rule(72);
  draw("DigitalStone AI  /  Contact", 48, 54, 9, bold);
  link(`${site}/contact/`, `${site}/contact/`, 48, 38, 9);
  link(`mailto:${email}`, email, 318, 38, 9);
  const demoUrl = `${site}/digital-hq/${id}/`;
  link(demoUrl, `Demo: ${demoUrl}`, 48, 25, 8);

  return new Blob([await doc.save()], { type: "application/pdf" });
}
