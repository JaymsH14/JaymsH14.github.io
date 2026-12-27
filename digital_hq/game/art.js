/** Original furniture and props, drawn 1:1 on a 16px grid. */
import { sprite, disc, INK } from "./pixels.js";

const WOOD = { top: "#eac08a", light: "#f8dcae", front: "#c98f5d", dark: "#a56f49" };

function monitor(r, x, y, screen = "#5cc9f2") {
  r("#4d4a68", x, y, 14, 10); r(screen, x + 1, y + 1, 12, 7);
  r("#c9f2ff", x + 2, y + 2, 6, 1); r("#c9f2ff", x + 2, y + 4, 8, 1); r("#c9f2ff", x + 2, y + 6, 4, 1);
  r("#77749a", x + 5, y + 10, 4, 2);
}

function phone(r, x, y) {
  r("#4d4a68", x, y + 3, 11, 6); r("#3a3753", x, y + 7, 11, 2);
  r("#e8685e", x, y, 11, 3); r("#e8685e", x, y + 2, 3, 2); r("#e8685e", x + 8, y + 2, 3, 2); r("#ff9d8e", x + 1, y, 8, 1);
  r("#d7d8ea", x + 4, y + 5, 3, 1); r("#d7d8ea", x + 4, y + 7, 3, 1);
}

export const art = {
  reception: sprite(98, 46, r => {
    r("#5e5b7c", 60, 5, 17, 12); r("#77749a", 61, 6, 15, 9); r("#5e5b7c", 66, 17, 5, 3);
    r("#5a9e5c", 13, 5, 3, 9); r("#ff8fa0", 10, 3, 4, 4); r("#ffd66e", 15, 1, 4, 4); r("#ff8fa0", 17, 6, 4, 4); r("#e8f4ff", 12, 12, 6, 8);
    r(WOOD.top, 8, 18, 82, 11); r(WOOD.top, 3, 21, 92, 8); r(WOOD.top, 1, 24, 96, 5);
    r(WOOD.light, 9, 18, 80, 1); r(WOOD.light, 4, 21, 5, 1); r(WOOD.light, 89, 21, 5, 1);
    r(WOOD.front, 1, 28, 96, 2);
    r("#fdfcff", 1, 30, 96, 12); r("#fdfcff", 4, 42, 90, 2); r("#d5d3e6", 1, 38, 96, 4); r("#b9b6d0", 4, 42, 90, 2);
    r("#2f86dd", 1, 33, 96, 3); r("#8fd0ff", 1, 33, 96, 1);
    for (const x of [24, 48, 73]) r("#d5d3e6", x, 30, 1, 3);
    r("#ffffff", 26, 22, 9, 5); r("#a9a6c4", 27, 23, 6, 1); r("#a9a6c4", 27, 25, 5, 1);
    r("#ffcb52", 80, 22, 6, 3); r("#ffcb52", 82, 20, 2, 2); r("#c98a2e", 79, 25, 8, 1);
  }),

  plant: sprite(20, 30, r => {
    r("#d9d7e8", 5, 20, 10, 8); r("#f6f5fc", 5, 20, 10, 2); r("#b3b0cc", 12, 22, 3, 6); r("#5b4238", 6, 19, 8, 1);
    disc(r, "#2f7d54", 10, 11, 8, 8);
    for (const [x, y] of [[4, 6], [9, 3], [13, 8], [5, 12], [11, 13], [8, 9]]) {
      r("#4bab66", x, y, 4, 4); r("#8ddb7d", x, y, 3, 1); r("#8ddb7d", x, y, 1, 3);
    }
    r("#1f5c48", 8, 17, 5, 2); r("#1f5c48", 3, 11, 1, 3); r("#1f5c48", 15, 13, 2, 3);
  }),

  tree: sprite(34, 58, r => {
    r("#8a5a3e", 14, 49, 6, 8); r("#6d4430", 18, 49, 2, 8);
    for (const [top, half, height] of [[28, 15, 23], [15, 12, 23], [2, 9, 22]]) {
      for (let y = 0; y < height; y += 1) {
        const w = Math.max(1, Math.round(half * Math.min(1, (y + 1) / (height - 3))));
        r("#2f8a57", 17 - w, top + y, w * 2, 1);
        r("#55b765", 17 - w + 1, top + y, Math.ceil(w * 0.7), 1);
        r("#1f6349", 17 + Math.floor(w * 0.45), top + y, Math.ceil(w * 0.55), 1);
      }
      for (let i = -half + 2; i < half - 2; i += 5) r("#9be07f", 17 + i, top + height - 7 - Math.abs(i) % 3, 2, 1);
      r("#1f6349", 17 - half + 1, top + height - 1, half * 2 - 2, 1);
    }
  }),

  sofa: sprite(42, 27, r => {
    r("#3f79c9", 3, 1, 36, 14); r("#7fb4f2", 4, 1, 34, 2); r("#2f5ea6", 20, 3, 2, 11);
    r("#5a97e2", 5, 13, 32, 7); r("#8dc0f7", 5, 13, 32, 1); r("#2f5ea6", 20, 13, 2, 7);
    r("#2f5ea6", 3, 20, 36, 4); r("#3f79c9", 1, 9, 5, 15); r("#3f79c9", 36, 9, 5, 15); r("#7fb4f2", 1, 9, 5, 2); r("#7fb4f2", 36, 9, 5, 2);
    r("#5b4238", 3, 24, 3, 2); r("#5b4238", 36, 24, 3, 2);
    r("#ffd66e", 8, 8, 7, 7); r("#fff0b8", 8, 8, 6, 1);
  }),

  table: sprite(30, 18, r => {
    r(WOOD.top, 1, 3, 28, 8); r(WOOD.light, 1, 3, 28, 1); r(WOOD.front, 1, 11, 28, 2); r(WOOD.dark, 3, 13, 3, 4); r(WOOD.dark, 24, 13, 3, 4);
    r("#e8685e", 5, 5, 8, 4); r("#ffffff", 6, 6, 4, 1); r("#ffffff", 20, 3, 5, 5); r("#8a5a3e", 21, 4, 3, 1);
  }),

  cooler: sprite(16, 34, r => {
    r("#a7e3fb", 3, 1, 10, 12); r("#e3f8ff", 4, 2, 2, 9); r("#6bc0ea", 11, 2, 2, 11);
    r("#f1f0f9", 1, 13, 14, 19); r("#d0cee2", 11, 14, 4, 18); r("#4d4a68", 3, 17, 8, 5); r("#e8685e", 4, 18, 2, 2); r("#5cc9f2", 8, 18, 2, 2); r("#b3b0cc", 1, 30, 14, 2);
  }),

  vending: sprite(30, 46, r => {
    r("#e05555", 1, 1, 28, 42); r("#ff8d7d", 1, 1, 28, 2); r("#a83c49", 26, 3, 3, 40);
    r("#3a3753", 3, 5, 17, 25);
    ["#ffd66e", "#5cc9f2", "#8ddb7d", "#ff9fc0"].forEach((color, row) => {
      for (let col = 0; col < 4; col += 1) { r(color, 4 + col * 4, 7 + row * 6, 3, 4); r("#ffffff", 4 + col * 4, 7 + row * 6, 1, 1); }
      r("#77749a", 3, 11 + row * 6, 17, 1);
    });
    r("#f1f0f9", 22, 8, 4, 7); r("#5cc9f2", 22, 8, 4, 2); r("#3a3753", 23, 18, 2, 4);
    r("#3a3753", 4, 34, 15, 5); r("#4d4a68", 2, 43, 5, 2); r("#4d4a68", 23, 43, 5, 2);
  }),

  kiosk: sprite(24, 34, r => {
    r("#77749a", 10, 20, 4, 10); r("#4d4a68", 5, 29, 14, 4); r("#77749a", 5, 29, 14, 1);
    r("#4d4a68", 1, 1, 22, 20); r("#2f86dd", 3, 3, 18, 15); r("#ffffff", 4, 4, 9, 2);
    [["#ffd66e", 8], ["#8ddb7d", 11], ["#ff9fc0", 14]].forEach(([color, y]) => { r(color, 5, y, 2, 2); r("#bfe4ff", 9, y, 10, 1); });
  }),

  callDesk: sprite(50, 38, r => {
    monitor(r, 4, 1); phone(r, 30, 7);
    r(WOOD.top, 1, 14, 48, 9); r(WOOD.light, 1, 14, 48, 1); phone(r, 30, 8);
    r("#f1f0f9", 5, 16, 14, 4); r("#b3b0cc", 6, 18, 12, 1); r("#ffffff", 21, 16, 6, 5); r("#a9a6c4", 22, 17, 4, 1);
    r(WOOD.front, 1, 23, 48, 13); r(WOOD.dark, 1, 34, 48, 2); r(WOOD.dark, 16, 24, 1, 11); r(WOOD.dark, 33, 24, 1, 11);
    for (const x of [7, 23, 39]) r("#f8dcae", x, 27, 4, 1);
  }),

  planter: sprite(48, 48, r => {
    r("#ffffff", 4, 1, 40, 46); r("#ffffff", 1, 4, 46, 40); r("#b9b6d0", 1, 41, 46, 3); r("#b9b6d0", 4, 44, 40, 3);
    r(INK, 5, 4, 38, 37); r(INK, 4, 5, 40, 35); r("#58bd68", 5, 5, 38, 35); r("#3d9a58", 5, 5, 38, 3);
  }),

  lamp: sprite(18, 42, r => {
    r("#ffe9a6", 3, 2, 12, 10); r("#ffe9a6", 1, 8, 16, 5); r("#fff8dc", 5, 3, 4, 8); r("#e0b25c", 1, 12, 16, 1);
    r("#77749a", 8, 13, 2, 24); r("#4d4a68", 4, 37, 10, 3);
  }),

  shelf: sprite(34, 42, r => {
    r(WOOD.front, 1, 1, 32, 39); r(WOOD.light, 1, 1, 32, 2); r("#6d4430", 3, 5, 28, 32);
    const books = ["#e8685e", "#2f86dd", "#ffd66e", "#4bab66", "#a77bd1", "#f1f0f9"];
    for (let row = 0; row < 3; row += 1) {
      for (let i = 0; i < 9; i += 1) {
        if ((i + row * 4) % 7 === 5) continue;
        r(books[(i * 5 + row * 2) % 6], 3 + i * 3, 6 + row * 11 + i % 2, 3, 8 - i % 2);
        r("#0003", 5 + i * 3, 6 + row * 11 + i % 2, 1, 8 - i % 2);
      }
      r(WOOD.top, 3, 14 + row * 11, 28, 2);
    }
  }),

  /** Calculator, chart and notes: marks the "your numbers" desk in every office. */
  numbers: sprite(50, 38, r => {
    r("#4d4a68", 3, 1, 22, 13); r("#ffffff", 4, 2, 20, 10);
    [[3, "#b3b0cc"], [8, "#2f86dd"], [5, "#b3b0cc"], [9, "#4bab66"]].forEach(([h, color], i) => r(color, 6 + i * 4, 12 - h, 3, h));
    r("#77749a", 12, 14, 4, 2);
    r(WOOD.top, 1, 15, 48, 9); r(WOOD.light, 1, 15, 48, 1);
    r("#3a3753", 31, 12, 12, 11); r("#a7f0c0", 32, 13, 10, 3);
    for (let i = 0; i < 9; i += 1) r(i === 8 ? "#e8685e" : "#d7d8ea", 32 + i % 3 * 4, 17 + Math.floor(i / 3) * 2, 2, 1);
    r("#ffffff", 7, 17, 12, 5); r("#a9a6c4", 8, 18, 9, 1); r("#a9a6c4", 8, 20, 7, 1);
    r(WOOD.front, 1, 24, 48, 12); r(WOOD.dark, 1, 34, 48, 2); r(WOOD.dark, 16, 25, 1, 10); r(WOOD.dark, 33, 25, 1, 10);
    for (const x of [7, 23, 39]) r(WOOD.light, x, 28, 4, 1);
  }),

  /** Flow diagram on a stand: marks the "how it works" spot in every office. */
  blueprint: sprite(50, 42, r => {
    r("#77749a", 7, 30, 3, 11); r("#77749a", 40, 30, 3, 11); r("#4d4a68", 4, 39, 9, 2); r("#4d4a68", 37, 39, 9, 2);
    r("#d7d8ea", 1, 1, 48, 31); r("#1f5a9e", 3, 3, 44, 26); r("#3f7fc8", 3, 3, 44, 1);
    for (let x = 7; x < 47; x += 6) r("#2a68b0", x, 4, 1, 25);
    for (const [x, y] of [[6, 7], [20, 7], [34, 7], [20, 19]]) { r("#ffffff", x, y, 10, 7); r("#1f5a9e", x + 1, y + 1, 8, 5); r("#8fd0ff", x + 2, y + 3, 6, 1); }
    r("#ffffff", 16, 10, 4, 1); r("#ffffff", 30, 10, 4, 1); r("#ffffff", 25, 14, 1, 5); r("#ffd66e", 34, 21, 9, 4);
  }),

  roundTable: sprite(50, 40, r => {
    disc(r, "#ffffff", 25, 17, 21, 9); r("#ffffff", 5, 17, 40, 14); disc(r, "#e6dfee", 25, 30, 20, 6); r("#e6dfee", 5, 24, 40, 7);
    disc(r, "#ffffff", 25, 16, 21, 9); for (const x of [11, 20, 29, 38]) r("#cfc6dc", x, 26, 1, 9);
    for (const [x, y] of [[9, 13], [20, 20], [33, 14]]) { disc(r, "#d9d7e8", x + 3, y + 1, 4, 2); disc(r, "#ffffff", x + 3, y + 1, 3, 1); }
    r("#ffcb52", 24, 9, 3, 6); r("#ff8fa0", 21, 5, 4, 5); r("#ffffff", 26, 4, 4, 5); r("#ff8fa0", 24, 2, 4, 4); r("#5a9e5c", 23, 9, 5, 2);
  }),

  rack: sprite(20, 50, r => {
    r("#3a3f63", 1, 1, 18, 46); r("#5c638f", 1, 1, 18, 2); r("#20233f", 3, 5, 14, 40);
    for (let i = 0; i < 7; i += 1) { r("#4b5280", 3, 6 + i * 6, 14, 4); r("#6f78ac", 3, 6 + i * 6, 14, 1); }
    r("#20233f", 2, 47, 4, 2); r("#20233f", 14, 47, 4, 2);
  }),

  /** Stockroom shelving with bottles, tins and a gap or two. */
  stock: sprite(50, 48, r => {
    r("#77749a", 1, 1, 3, 46); r("#77749a", 46, 1, 3, 46); r("#5e5b7c", 4, 2, 42, 43);
    const goods = ["#5a9e5c", "#c9713f", "#e8e4f5", "#e8685e", "#5cc9f2", "#ffd66e"];
    for (let row = 0; row < 3; row += 1) {
      for (let i = 0; i < 7; i += 1) {
        if ((i + row * 3) % 6 === 4) continue;
        const [x, y] = [5 + i * 6, 5 + row * 14];
        r(goods[(i + row * 2) % 6], x, y + 3, 4, 7); if (row !== 1) r(goods[(i + row * 2) % 6], x + 1, y, 2, 3); r("#ffffff99", x, y + 5, 4, 2);
      }
      r("#c9c7dd", 2, 15 + row * 14, 46, 2);
    }
  }),

  camera: sprite(24, 38, r => {
    r("#5e5b7c", 10, 14, 3, 12); r("#77749a", 4, 33, 3, 4); r("#77749a", 6, 28, 3, 6); r("#77749a", 9, 24, 5, 5); r("#77749a", 14, 28, 3, 6); r("#77749a", 16, 33, 3, 4);
    r("#f1f0f9", 4, 3, 15, 11); r("#c9c7dd", 4, 10, 15, 4); r("#3a3753", 1, 5, 4, 7); r("#5cc9f2", 1, 6, 2, 4); r("#e8685e", 15, 5, 2, 2); r("#4d4a68", 8, 1, 7, 2);
  }),

  boxes: sprite(34, 34, r => {
    for (const [x, y] of [[1, 17], [17, 17], [9, 2]]) {
      r("#d9a066", x, y, 16, 15); r("#efc18d", x, y, 16, 3); r("#b57f4d", x, y + 13, 16, 2); r("#f8e2b8", x + 6, y, 4, 7); r("#a56f49", x + 15, y + 3, 1, 12);
    }
  }),

  robot: sprite(26, 40, r => {
    r("#4d4a68", 4, 32, 18, 7); r("#77749a", 4, 32, 18, 2); r("#f0b43c", 9, 16, 7, 17); r("#ffd98a", 9, 16, 2, 17); r("#f0b43c", 11, 8, 12, 6); r("#ffd98a", 11, 8, 12, 2);
    disc(r, "#5e5b7c", 13, 14, 4, 3); r("#5e5b7c", 20, 12, 4, 5); r("#c9c7dd", 18, 16, 2, 5); r("#c9c7dd", 23, 16, 2, 5); r("#8fe3ff", 12, 13, 2, 2);
  }),

  curtain: sprite(26, 60, r => {
    for (let x = 1; x < 25; x += 1) r(["#d9534f", "#c24347", "#a8353d", "#c24347"][x % 4], x, 1, 1, 56 + x % 4 % 2);
    r("#ffcb52", 1, 1, 24, 3); r("#ffcb52", 1, 36, 24, 2);
  }),
};

/** The central "play" console. Every office supplies its own accent and screen. */
export function buildConsole(accent, shade, paintScreen) {
  return sprite(66, 46, r => {
    r("#4d4a68", 9, 1, 48, 27); r("#20233f", 11, 3, 44, 21); r(accent, 11, 3, 44, 3);
    paintScreen((color, x, y, w, h) => r(color, x + 11, y + 6, w, h));
    r("#77749a", 9, 1, 48, 1);
    r("#eef0f9", 1, 27, 64, 8); r("#ffffff", 1, 27, 64, 1); r("#ffffff", 20, 29, 26, 4); r("#a9a6c4", 21, 31, 24, 1);
    r("#e8685e", 51, 29, 4, 3); r("#ffd66e", 57, 29, 4, 3); r("#8ddb7d", 7, 29, 4, 3);
    r(accent, 1, 35, 64, 9); r(shade, 1, 41, 64, 3); r("#ffffff66", 5, 37, 56, 1);
  });
}

/** 44 x 18 screen drawings, one per office. */
export const screens = {
  receptionist: r => [4, 9, 6, 13, 8, 15, 5, 11, 7, 12, 4].forEach((h, i) => r(i % 2 ? "#5cc9f2" : "#8fe3ff", 6 + i * 3, 9 - Math.floor(h / 2), 2, h)),
  "event-inquiry": r => { for (let i = 0; i < 18; i += 1) r([3, 9, 13].includes(i) ? "#ffd66e" : i % 5 === 1 ? "#ff8d7d" : "#5c638f", 5 + i % 6 * 6, 2 + Math.floor(i / 6) * 5, 5, 4); },
  knowledge: r => { r("#ffffff", 8, 3, 13, 12); r("#ffffff", 23, 3, 13, 12); for (const y of [5, 8, 11]) { r("#8f9cc4", 10, y, 9, 1); r(y === 8 ? "#4bab66" : "#8f9cc4", 25, y, 9, 1); } },
  automation: r => { for (const [x, color] of [[4, "#ffd66e"], [18, "#8ddb7d"], [32, "#ff8d7d"]]) { r(color, x, 6, 8, 7); r("#ffffff88", x, 6, 8, 2); } r("#8f9cc4", 13, 9, 4, 1); r("#8f9cc4", 27, 9, 4, 1); },
  inventory: r => { for (const y of [7, 15]) r("#c9c7dd", 5, y, 34, 1); [["#8ddb7d", 7, 2], ["#ffd66e", 14, 2], ["#ff8d7d", 21, 2], ["#5cc9f2", 28, 2], ["#ffd66e", 7, 10], ["#8ddb7d", 21, 10], ["#5cc9f2", 28, 10]].forEach(([color, x, y]) => { r(color, x, y + 1, 5, 4); r("#ffffff88", x, y + 1, 5, 1); }); },
  systems: r => { disc(r, "#8fe3ff", 9, 9, 5, 3); r("#8fe3ff", 5, 9, 12, 4); r("#ffffff", 6, 8, 4, 1); for (const x of [19, 22, 25]) r("#8ddb7d", x, 10, 2, 1); r("#ffd66e", 29, 5, 10, 9); for (const [x, y] of [[31, 7], [35, 7], [31, 10], [35, 10]]) r("#4d4a68", x, y, 2, 2); },
  vision: r => { r("#ffffff", 12, 6, 20, 7); r("#ffffff", 15, 4, 14, 11); r("#26a3ad", 18, 5, 8, 9); r("#20233f", 20, 7, 4, 5); r("#ffffff", 21, 7, 1, 2); },
};
