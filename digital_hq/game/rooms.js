/** Every map: layout, painted background, ambient motion and what can be used where.
 *  Tiles are 16px. The top four rows are wall and floor starts at row 4. */
import { INK, disc, drawText, textWidth } from "./pixels.js";

export const T = 16;

const cells = (col, row, width = 1, height = 1) =>
  Array.from({ length: width * height }, (_, i) => `${col + i % width},${row + Math.floor(i / width)}`);

/** Furniture: base is its floor line, which decides what it hides. */
const prop = (art, x, base, solid) => ({ art, x, base, solid: solid ?? [] });

/* ---------- Shared painting ---------- */
function shell(room, r, theme) {
  const w = room.cols * T;
  const bottom = (room.rows - 1) * T;
  r(INK, 7, 0, w - 14, bottom + 9);
  r("#ffffff", 8, 1, w - 16, bottom + 7);
  r(INK, 15, 7, w - 30, bottom - 6);
  r(theme.wall, 16, 8, w - 32, 56);
  r(theme.wallShade, 16, 8, w - 32, 3);
  r(theme.trim, 16, 53, w - 32, 10); r(theme.trimLight, 16, 53, w - 32, 1); r(theme.trimDark, 16, 60, w - 32, 3);
  r(INK, 16, 63, w - 32, 1);
  for (let row = 4; row < room.rows - 1; row += 1) {
    for (let col = 1; col < room.cols - 1; col += 1) theme.floor(r, col * T, row * T, col, row);
  }
  r("#2b264026", 16, 64, w - 32, 5); r("#2b26401a", 16, 69, 5, bottom - 69);
  const [left, right] = [room.gap[0] * T, (room.gap.at(-1) + 1) * T];
  r(theme.mat, left, bottom - 12, right - left, 21);
  r("#ffffff55", left, bottom - 10, right - left, 1); r("#ffffff55", left, bottom + 6, right - left, 1);
  r(INK, left - 1, bottom, 1, 9); r(INK, right, bottom, 1, 9);
}

const checker = (a, b, line, fleck) => (r, x, y, col, row) => {
  r((col + row) % 2 ? a : b, x, y, T, T);
  r(line, x + 15, y, 1, T); r(line, x, y + 15, T, 1);
  if ((col * 7 + row * 3) % 5 === 0) for (let i = 0; i < 6; i += 1) r(fleck, x + 3 + i, y + 9 - i, 2, 1);
};
const carpet = (a, b, light, dark) => (r, x, y, col, row) => {
  r((col + row) % 2 ? a : b, x, y, T, T);
  r(light, x + 3, y + 4, 2, 1); r(dark, x + 10, y + 11, 2, 1); r(light, x + 12, y + 3, 1, 1);
};
const planks = (a, b, line) => (r, x, y, col, row) => {
  for (const half of [0, 8]) { r((col + row + half / 8) % 3 ? a : b, x, y + half, T, 8); r(line, x, y + half + 7, T, 1); }
  r(line, x + (row % 2 ? 4 : 12), y, 1, 7); r(line, x + (row % 2 ? 12 : 4), y + 8, 1, 7);
};

function frame(r, x, y, w, h, fill) {
  r(INK, x, y, w, h); r("#ffffff", x + 1, y + 1, w - 2, h - 2); r(INK, x + 3, y + 3, w - 6, h - 6); r(fill, x + 4, y + 4, w - 8, h - 8);
}

function skyline(r, x, y, w, night) {
  frame(r, x, y, w, 30, night ? "#262f63" : "#8ed8fb");
  if (night) {
    r("#fff6c9", x + w - 16, y + 6, 6, 6); r("#262f63", x + w - 17, y + 6, 3, 4);
    for (let i = 0; i < w / 9; i += 1) r("#dfe8ff", x + 7 + i * 7 % (w - 14), y + 5 + i * 5 % 9, 1, 1);
  } else { r("#c9f0ff", x + 4, y + 14, w - 8, 12); r("#ffffff", x + 7, y + 7, 8, 2); r("#ffffff", x + 9, y + 6, 4, 1); }
  for (let i = 0; i < (w - 8) / 5; i += 1) {
    const h = [8, 12, 6, 10, 14, 7, 11, 5][i % 8];
    r(night ? "#161b40" : i % 2 ? "#7fa9d6" : "#9bc0e6", x + 4 + i * 5, y + 26 - h, Math.min(5, w - 8 - i * 5), h);
    if (night && i % 3) r("#ffd66e", x + 6 + i * 5, y + 28 - h, 1, 1);
  }
  r("#ffffff", x + Math.floor(w / 2) - 1, y + 4, 2, 22);
}

const sunlight = (r, x, w) => { for (let i = 0; i < 20; i += 1) r("#ffffff50", x - i, 66 + i, w, 1); };

/** Small caption plate with one or more centered lines. Returns its right edge. */
export function plate(r, g, text, x, y, color, light) {
  const lines = [text].flat();
  const w = Math.max(...lines.map(textWidth)) + 10;
  const h = 4 + lines.length * 9;
  const left = Math.round(x - w / 2);
  r(INK, left, y, w, h); r(color, left + 1, y + 1, w - 2, h - 2); r(light, left + 1, y + 1, w - 2, 1);
  lines.forEach((line, i) => drawText(g, line, Math.round(x - textWidth(line) / 2), y + 3 + i * 9, "#ffffff"));
  return left + w;
}

/* ---------- Offices ---------- */
export const themes = {
  receptionist: { sign: ["ANSWER", "CALLS"], name: "AI Receptionist", accent: "#2f86dd", shade: "#1f62ab", light: "#8fd0ff", host: "Nia" },
  "event-inquiry": { sign: ["SORT EVENT", "REQUESTS"], name: "Event Inquiries", accent: "#d9534f", shade: "#a8353d", light: "#ff9d8e", host: "Jules" },
  knowledge: { sign: ["FIND", "ANSWERS"], name: "Business Knowledge", accent: "#35915a", shade: "#1f6349", light: "#8ddb7d", host: "Ren" },
  automation: { sign: ["AUTOMATE", "TASKS"], name: "Task Automation", accent: "#c9761f", shade: "#94530f", light: "#ffcb7a", host: "Theo" },
  inventory: { sign: ["TRACK", "STOCK"], name: "Inventory and Stock", accent: "#c2477f", shade: "#8f2b59", light: "#ffa9cd", host: "Cleo" },
  vision: { sign: ["WATCH", "CAMERAS"], name: "Computer Vision", accent: "#1b8a96", shade: "#12616b", light: "#7fdde6", host: "Iris" },
  systems: { sign: ["HOW WE", "BUILD AI"], name: "Systems Room", accent: "#7a5fc7", shade: "#543f96", light: "#c3aff5", host: "Ari" },
};
export const officeIds = Object.keys(themes);
const doorCols = [2, 6, 10, 20, 24, 28, 32];

/** Build an office. Each has the same three stations, so visitors only learn the layout once. */
function office(id, { cols, rows, console: at, numbers, blueprint, host, props, labels = ["PLAY", "YOUR NUMBERS", "HOW IT WORKS"], ...rest }) {
  const gap = [cols / 2 - 1, cols / 2];
  const index = officeIds.indexOf(id);
  const station = (kind, label, [col, row], width) => {
    const x = (col + width / 2) * T;
    return { kind, label, at: cells(col, row, width, 2), mark: [x, (row + 2) * T - (kind === "play" ? 60 : 54)] };
  };
  return {
    id, cols, rows, gap, name: themes[id].name, theme: themes[id],
    exit: { tiles: cells(gap[0], rows - 1, 2), to: "lobby", spawn: { col: doorCols[index], row: 4, dir: "down" } },
    entry: { col: gap[0], row: rows - 2, dir: "up" },
    props: [
      prop(`console:${id}`, at[0] * T - 1, (at[1] + 2) * T - 1, cells(...at, 4, 2)),
      prop("numbers", numbers[0] * T - 1, (numbers[1] + 2) * T - 1, cells(...numbers, 3, 2)),
      prop("blueprint", blueprint[0] * T - 1, (blueprint[1] + 2) * T - 1, cells(...blueprint, 3, 2)),
      ...props,
    ],
    people: [{ name: themes[id].host, col: host[0], row: host[1] }],
    uses: [station("play", labels[0], at, 4), station("numbers", labels[1], numbers, 3), station("blueprint", labels[2], blueprint, 3)],
    ...rest,
  };
}

const walker = (r, x, y, clock) => {
  const step = Math.floor(clock * 5) % 2;
  r("#ffd9b0", x + 1, y, 3, 3); r("#e8685e", x, y + 3, 5, 5); r("#20233f", x, y + 8, 2, 3 - step); r("#20233f", x + 3, y + 8, 2, 2 + step);
};

export const rooms = {
  lobby: {
    id: "lobby", name: "DigitalStone HQ", cols: 36, rows: 17, gap: [15, 16],
    entry: { col: 15, row: 14, dir: "up" },
    paint(r, g, { logo, image }) {
      shell(this, r, {
        wall: "#f2f0f9", wallShade: "#d9d6e8", trim: "#d8a56f", trimLight: "#f8dcae", trimDark: "#b57f52", mat: "#4d6fa8",
        floor: checker("#e3e6ef", "#eceef5", "#cdd2e0", "#fafbff"),
      });
      skyline(r, 205, 14, 22); skyline(r, 285, 14, 22);
      r(INK, 230, 11, 52, 39); r("#ffffff", 231, 12, 50, 37); r("#dfeeff", 233, 14, 46, 33); g.drawImage(logo, 240, 14);
      sunlight(r, 214, 22); sunlight(r, 298, 22);
      for (const [x, color] of [[136, "#ffd66e"], [360, "#8ddb7d"]]) { frame(r, x, 31, 16, 20, color); disc(r, "#ffffff", x + 8, 39, 2); r("#ffffff", x + 5, 44, 6, 1); }
      r("#1f5a9e", 224, 144, 64, 100); r("#2f7fd0", 226, 144, 60, 100); r("#8fd0ff", 229, 144, 1, 100); r("#8fd0ff", 282, 144, 1, 100);
      for (let y = 152; y < 240; y += 12) for (let x = 236; x < 276; x += 12) r("#4a97e4", x + (y / 12 % 2 ? 4 : 0), y, 2, 2);
      for (const x of [32, 496]) {
        g.drawImage(image("planter"), x, 160);
        for (let i = 0; i < 16; i += 1) r(i % 3 ? "#8ddb7d" : "#ff9fc0", x + 7 + i * 13 % 34, 169 + i * 7 % 30, 2, 1);
        r("#3d9a58", x + 13, 189, 22, 5);
      }
    },
    doors: officeIds.map((id, i) => ({ id, x: doorCols[i] * T, col: doorCols[i], tiles: cells(doorCols[i], 3, 2), open: 0,
      info: { kind: "info", id, at: cells(doorCols[i], 4, 2), mark: [doorCols[i] * T + 16, 48] } })),
    props: [
      prop("reception", 207, 144, cells(13, 6, 6, 3)), prop("kiosk", 311, 143, cells(19, 8, 2)),
      prop("plant", 206, 80, cells(13, 4)), prop("plant", 286, 80, cells(18, 4)),
      prop("cooler", 17, 140, cells(1, 7, 1, 2)), prop("vending", 529, 140, cells(33, 7, 2, 2)),
      prop("tree", 39, 192, cells(2, 10, 3, 3)), prop("tree", 503, 192, cells(31, 10, 3, 3)),
      prop("sofa", 107, 176, cells(7, 10, 2)), prop("sofa", 395, 176, cells(25, 10, 2)),
      prop("table", 113, 208, cells(7, 12, 2)), prop("table", 401, 208, cells(25, 12, 2)),
      prop("plant", 206, 239, cells(13, 14)), prop("plant", 286, 239, cells(18, 14)),
    ],
    people: [
      { name: "Maya", col: 15, row: 6, x: 248, base: 119, reach: cells(13, 6, 6, 3) },
      { name: "Sam", col: 9, row: 9, route: [[9, 9], [12, 9], [12, 11], [10, 11], [10, 14], [6, 14], [6, 9]] },
    ],
    uses: [
      { kind: "map", at: cells(19, 8, 2), mark: [323, 104] },
      { kind: "leave", at: cells(15, 16, 2), mark: [256, 236] },
      { kind: "line", who: "Vending machine", text: "Snacks for the humans. The agents run on tokens.", at: cells(33, 7, 2, 2), mark: [544, 92] },
      { kind: "line", who: "Water cooler", text: "Glug, glug. Nice and cold.", at: cells(1, 7, 1, 2), mark: [26, 104] },
    ],
  },

  /** After hours: dark windows and a phone nobody is there to answer. */
  receptionist: office("receptionist", {
    cols: 16, rows: 12, console: [6, 5], numbers: [2, 5], blueprint: [11, 5], host: [10, 7],
    paint(r, g) {
      shell(this, r, {
        wall: "#c9cdec", wallShade: "#a9aed6", trim: "#8f7ab5", trimLight: "#b7a3da", trimDark: "#6f5c97", mat: "#e0b25c",
        floor: carpet("#54648f", "#5b6c99", "#6d7fae", "#4a5982"),
      });
      skyline(r, 26, 12, 58, true); skyline(r, 172, 12, 58, true);
      r(INK, 98, 11, 60, 37); r("#2c3f73", 99, 12, 58, 35); r("#2f86dd", 99, 12, 58, 11);
      drawText(g, "9:42 PM", 109, 14, "#ffffff");
      disc(r, "#ffe9a61c", 213, 152, 25, 14); disc(r, "#ffe9a626", 213, 152, 17, 9);
      r("#3f4d78", 88, 126, 80, 28); r("#8a9bd0", 90, 128, 76, 24); r("#6d7fae", 92, 130, 72, 20);
    },
    props: [prop("callDesk", 15, 159, cells(1, 8, 3, 2)), prop("lamp", 204, 159, cells(13, 9)), prop("plant", 222, 174, cells(14, 10)), prop("plant", 14, 174, cells(1, 10))],
    back(r, clock, calm, g) {
      const { step } = this.run;
      drawText(g, `MISSED ${3 - step}`, 105, 26, step < 3 ? "#ff9d8e" : "#8a93b8");
      drawText(g, `HELPED ${step}`, 105, 36, step ? "#8ddb7d" : "#8a93b8");
    },
    front(r, clock, calm) {
      if (calm || clock % 1.6 > 0.8) return;
      const wide = Math.floor(clock * 10) % 2;
      for (const side of [-1, 1]) { r("#ffd66e", 50 + side * (9 + wide), 127, 1, 4); r("#ffd66e", 50 + side * (12 + wide), 125, 1, 8); }
    },
  }),

  /** A venue set up for a party. */
  "event-inquiry": office("event-inquiry", {
    cols: 18, rows: 13, console: [7, 5], numbers: [2, 6], blueprint: [13, 6], host: [11, 7],
    paint(r, g) {
      shell(this, r, {
        wall: "#fbeedd", wallShade: "#ecd3b8", trim: "#c98f5d", trimLight: "#f0c390", trimDark: "#a56f49", mat: "#d9534f",
        floor: planks("#dba978", "#d39f6c", "#bd8757"),
      });
      skyline(r, 44, 14, 54); skyline(r, 190, 14, 54); sunlight(r, 62, 44); sunlight(r, 208, 44);
      r(INK, 110, 11, 68, 37); r("#ffffff", 111, 12, 66, 35); r("#d9534f", 111, 12, 66, 10); drawText(g, "JUNE", 133, 14, "#ffffff");
      for (let i = 0; i < 21; i += 1) r([4, 11, 12, 18].includes(i) ? "#ffcb52" : "#e4dfee", 115 + i % 7 * 9, 25 + Math.floor(i / 7) * 7, 7, 5);
      r("#a8353d", 128, 112, 32, 86); r("#d9534f", 130, 112, 28, 86); r("#ff9d8e", 132, 112, 1, 86); r("#ff9d8e", 155, 112, 1, 86);
    },
    props: [
      prop("roundTable", 31, 175, cells(2, 9, 3, 2)), prop("roundTable", 207, 175, cells(13, 9, 3, 2)),
      prop("curtain", 15, 70), prop("curtain", 247, 70), prop("plant", 14, 190, cells(1, 11)), prop("plant", 254, 190, cells(16, 11)),
    ],
    back(r, clock) {
      for (let x = 42; x < 246; x += 12) {
        const dip = Math.round(Math.sin((x - 42) / 204 * Math.PI * 4) ** 2 * 3);
        r("#a56f49", x, 9 + dip, 12, 1);
        r(Math.floor(clock * 1.5 + x / 12) % 3 ? "#ffcb52" : "#fff3c4", x + 5, 10 + dip, 2, 3);
      }
    },
  }),

  /** A library, because answers should come from a source. */
  knowledge: office("knowledge", {
    cols: 16, rows: 13, console: [6, 6], numbers: [2, 7], blueprint: [11, 7], host: [10, 8],
    paint(r, g) {
      shell(this, r, {
        wall: "#e6eddc", wallShade: "#c6d3b8", trim: "#a56f49", trimLight: "#d9a066", trimDark: "#7d5236", mat: "#d8a56f",
        floor: carpet("#4f8768", "#568f70", "#6ba583", "#457a5d"),
      });
      skyline(r, 96, 13, 64); sunlight(r, 116, 56);
      r("#d8b06a", 74, 136, 108, 42); r("#a8443f", 76, 138, 104, 38); r("#c25f55", 80, 142, 96, 30); r("#d8b06a", 84, 146, 88, 1); r("#d8b06a", 84, 167, 88, 1);
    },
    props: [
      prop("shelf", 15, 79, cells(1, 4, 2)), prop("shelf", 48, 79, cells(3, 4, 2)), prop("shelf", 174, 79, cells(11, 4, 2)), prop("shelf", 207, 79, cells(13, 4, 2)),
      prop("table", 17, 190, cells(1, 11, 2)), prop("lamp", 48, 190, cells(3, 11)), prop("plant", 222, 190, cells(14, 11)),
    ],
    front(r, clock, calm) {
      for (let i = 0; i < 5; i += 1) {
        const t = calm ? 0.4 : (clock * 0.12 + i * 0.21) % 1;
        r("#fff6c988", 100 + i * 13 + Math.round(Math.sin(t * 9 + i) * 3), 118 - Math.round(t * 44), 1, 1);
      }
    },
  }),

  /** A sorting floor with work moving along a belt. */
  automation: office("automation", {
    cols: 18, rows: 13, console: [7, 7], numbers: [2, 8], blueprint: [13, 8], host: [11, 9],
    paint(r, g) {
      shell(this, r, {
        wall: "#e9e4da", wallShade: "#cdc6b8", trim: "#f0b43c", trimLight: "#ffd98a", trimDark: "#c48a22", mat: "#5e5b7c",
        floor: checker("#b9bccb", "#c1c4d2", "#a6a9bb", "#cfd2de"),
      });
      for (let x = 18; x < 268; x += 12) r(INK, x, 54, 6, 6);
      for (const [x, label] of [[40, "IN"], [220, "OUT"]]) { r(INK, x - 4, 16, 36, 32); r("#5e5b7c", x - 3, 17, 34, 30); r("#20233f", x, 28, 28, 19); drawText(g, label, x + 14 - Math.round(textWidth(label) / 2), 19, "#ffffff"); }
      frame(r, 92, 13, 104, 33, "#3a3753");
      for (const x of [18, 262]) for (let y = 128; y < 184; y += 8) { r("#f0b43c", x, y, 6, 4); r("#3a3753", x, y + 4, 6, 4); }
      r(INK, 16, 79, 256, 18); r("#5e5b7c", 16, 80, 256, 16); r("#77749a", 16, 80, 256, 2); r("#4d4a68", 16, 92, 256, 4);
    },
    props: [
      prop("robot", 74, 104, cells(4, 6, 2)), prop("robot", 202, 104, cells(12, 6, 2)), prop("belt", 0, 0, cells(1, 5, 16)),
      prop("boxes", 15, 190, cells(1, 11, 2)), prop("boxes", 239, 190, cells(15, 11, 2)),
    ],
    back(r, clock, calm, g) {
      [["done", "#8ddb7d"], ["skipped", "#5cc9f2"], ["asked", "#ffd66e"]].forEach(([bin, color], i) => {
        const total = this.run.counts[bin] ?? 0;
        drawText(g, bin.toUpperCase(), 100, 17 + i * 9, "#d7d8ea");
        for (let n = 0; n < 3; n += 1) r(n < total ? color : "#5e5b7c", 148 + n * 13, 18 + i * 9, 10, 5);
      });
      const t = calm ? 0 : clock * 14;
      for (let x = 0; x < 32; x += 1) r("#4d4a68", 16 + (x * 8 + Math.floor(t) % 8), 83, 1, 8);
      for (let i = 0; i < 7; i += 1) {
        const x = 18 + (t + i * 36) % 240;
        const [color, light] = [["#d9a066", "#f8e2b8"], ["#5a97e2", "#a7d0fb"], ["#e8685e", "#ff9d8e"], ["#d9a066", "#f8e2b8"]][i % 4];
        r(INK, x, 74, 13, 13); r(color, x + 1, 75, 11, 11); r(light, x + 1, 75, 11, 2); r("#ffffff", x + 4, 80, 5, 3);
      }
    },
  }),

  /** A stockroom, with a tally of what the player has checked. */
  inventory: office("inventory", {
    cols: 18, rows: 13, console: [7, 6], numbers: [2, 7], blueprint: [13, 7], host: [11, 8],
    paint(r, g) {
      shell(this, r, {
        wall: "#f3e3ea", wallShade: "#dcc3cf", trim: "#a5688a", trimLight: "#d79dba", trimDark: "#7e4a67", mat: "#c2477f",
        floor: checker("#d9cfd6", "#e1d8de", "#c4b8c1", "#efe8ed"),
      });
      r(INK, 104, 11, 80, 38); r("#c98f5d", 105, 12, 78, 36); r("#fdfcff", 109, 15, 70, 30);
      r("#c2477f", 92, 134, 104, 1); r("#c2477f", 92, 166, 104, 1); r("#c2477f", 92, 134, 1, 32); r("#c2477f", 195, 134, 1, 33);
    },
    props: [
      prop("stock", 15, 79, cells(1, 4, 3)), prop("stock", 63, 79, cells(4, 4, 2)), prop("stock", 175, 79, cells(11, 4, 3)), prop("stock", 223, 79, cells(14, 4, 3)),
      prop("boxes", 15, 190, cells(1, 11, 2)), prop("boxes", 239, 190, cells(15, 11, 2)), prop("plant", 52, 190, cells(3, 11)),
    ],
    back(r, clock, calm, g) {
      [["ok", "ADDS UP", "#35915a"], ["gap", "MISSING", "#d9534f"], ["order", "TO ORDER", "#2f86dd"]].forEach(([bin, label, color], i) => {
        drawText(g, label, 112, 17 + i * 9, "#4d4a68");
        for (let n = 0; n < 2; n += 1) r(n < (this.run.counts[bin] ?? 0) ? color : "#dcd7e6", 160 + n * 9, 18 + i * 9, 7, 5);
      });
    },
  }),

  /** Cloud on the left of the wall, an office on the right, and data moving between them. */
  systems: office("systems", {
    cols: 16, rows: 12, console: [6, 5], numbers: [2, 6], blueprint: [11, 6], host: [10, 7], labels: ["PLAY", "FIND MY FIT", "WHAT WE BUILT"],
    paint(r) {
      shell(this, r, {
        wall: "#4a4f80", wallShade: "#3a3e69", trim: "#343761", trimLight: "#6f78ac", trimDark: "#272a4c", mat: "#7a5fc7",
        floor: checker("#4a5079", "#525883", "#3f4469", "#6a71a0"),
      });
      r(INK, 84, 11, 88, 38); r("#5e5b7c", 85, 12, 86, 36); r("#181b36", 87, 14, 82, 32);
      disc(r, "#8fe3ff", 100, 24, 8, 4); disc(r, "#8fe3ff", 108, 22, 7, 5); r("#8fe3ff", 94, 24, 22, 5); r("#e3f8ff", 97, 21, 6, 1);
      r("#ffd66e", 143, 19, 20, 14); r("#fff0b8", 143, 19, 20, 2); for (const x of [146, 152, 158]) r("#4d4a68", x, 23, 3, 3); r("#8a5a3e", 151, 28, 4, 5);
      r("#7a5fc7", 60, 118, 136, 2); r("#7a5fc7", 60, 150, 136, 2);
    },
    props: [
      ...[1, 2, 3, 12, 13, 14].map(col => prop("rack", col * T - 2, 73, cells(col, 4))),
      ...[1, 14].map(col => prop("rack", col * T - 2, 174, cells(col, 10))), prop("rack", 30, 174, cells(2, 10)), prop("rack", 206, 174, cells(13, 10)),
    ],
    back(r, clock, calm, g) {
      const t = calm ? 0 : Math.floor(clock * 6) % 6;
      for (let x = 119 + t; x < 141; x += 6) r("#8ddb7d", x, 25, 3, 2);
      drawText(g, "CLOUD", 93, 36, "#8fe3ff"); drawText(g, "LOCAL", 136, 36, "#ffd66e");
    },
    front(r, clock, calm) {
      const blink = calm ? 0 : Math.floor(clock * 4);
      for (const [cols, top] of [[[1, 2, 3, 12, 13, 14], 29], [[1, 2, 13, 14], 130]]) {
        for (const col of cols) for (let i = 0; i < 6; i += 1) r((col * 3 + i * 5 + blink) % 7 < 2 ? "#ffd66e" : "#5fe0b0", col * T + 3 + (i + col) % 3 * 3, top + i * 6, 2, 1);
      }
    },
  }),

  /** A camera lab with live feeds on the wall. */
  vision: office("vision", {
    cols: 16, rows: 12, console: [6, 5], numbers: [2, 5], blueprint: [11, 5], host: [10, 7],
    paint(r) {
      shell(this, r, {
        wall: "#cfe6e8", wallShade: "#aecfd3", trim: "#4f8f99", trimLight: "#8cc6cd", trimDark: "#386c75", mat: "#26a3ad",
        floor: checker("#dfe9ea", "#e8f0f1", "#c5d6d8", "#f8fcfc"),
      });
      for (const x of [34, 97, 160]) { r(INK, x, 11, 62, 38); r("#4d4a68", x + 1, 12, 60, 36); r("#2c4a57", x + 3, 14, 56, 32); r("#47707c", x + 3, 34, 56, 12); }
      r("#c9a676", 42, 22, 9, 9); r("#e0bd8c", 42, 22, 9, 2); r("#c9a676", 72, 25, 10, 9);
      r("#7fa3ad", 118, 19, 20, 17); r("#2c4a57", 120, 21, 16, 15); r("#6d929c", 168, 27, 44, 2);
      r("#1b8a96", 88, 128, 80, 1); r("#1b8a96", 88, 156, 80, 1); r("#1b8a96", 88, 128, 1, 28); r("#1b8a96", 167, 128, 1, 29);
      for (const x of [88, 160]) r("#1b8a9630", x, 128, 8, 28);
    },
    props: [
      prop("camera", 62, 158, cells(4, 9)), prop("camera", 172, 158, cells(11, 9)),
      prop("boxes", 15, 174, cells(1, 9, 2, 2)), prop("plant", 222, 174, cells(14, 10)),
    ],
    back(r, clock, calm) {
      const t = calm ? 0.5 : clock * 0.16 % 1;
      [[37, 0], [100, 0.37], [163, 0.7]].forEach(([x, offset], i) => {
        const at = x + 3 + Math.round((t + offset) % 1 * 46);
        walker(r, at, 30, calm ? 0 : clock + i);
        for (const [dx, dy, w, h] of [[-3, -3, 11, 1], [-3, 13, 11, 1], [-3, -3, 1, 17], [7, -3, 1, 17]]) r("#ffd66e", at + dx, 30 + dy, w, h);
        if (Math.floor(clock * 2) % 2 || calm) r("#ff6b61", x + 51, 17, 3, 3);
      });
    },
  }),
};

/** Index each room so movement and interaction are simple lookups. */
for (const room of Object.values(rooms)) {
  room.run = { step: 0, counts: {} }; // progress through the challenge, shown on the wall
  room.solid = new Set([...room.props.flatMap(item => item.solid), ...room.people.filter(person => !person.route).flatMap(({ col, row }) => cells(col, row))]);
  room.exits = new Map(room.doors
    ? room.doors.flatMap(door => door.tiles.map(tile => [tile, { to: door.id, spawn: rooms[door.id].entry }]))
    : room.exit.tiles.map(tile => [tile, room.exit]));
  room.useAt = new Map(room.uses.flatMap(use => use.at.map(tile => [tile, use])));
  for (const person of room.people) {
    person.use = { kind: "person", who: person.name };
    if (!person.route) for (const tile of person.reach ?? cells(person.col, person.row)) room.useAt.set(tile, person.use);
  }
}

export function openTile(room, col, row) {
  if (room.exits.has(`${col},${row}`)) return true;
  return col > 0 && col < room.cols - 1 && row > 3 && row < room.rows - 1 && !room.solid.has(`${col},${row}`);
}
