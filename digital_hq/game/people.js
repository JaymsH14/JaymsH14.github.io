/** Character sprites: shared body rows recolored per person, plus matching portraits. */
import { sprite, disc } from "./pixels.js";

const HAIR_TOP = ["...hhhhhhhh...", "..hhHHHHhhhh..", ".hhHHhhhhhhhh.", ".hhhhhhhhhhhh."];
const BODIES = {
  down: [...HAIR_TOP,
    ".hhhhshhshhhh.", ".hhsssssssshh.", ".hssessssessh.", ".sssessssesss.", "..kssssssssk..", "...SssssssS...",
    "....cwwwwc....", "...ccwwwwcc...", "..cccwwwwccc..", "..cCcCwwCcCc..", "..sCcCwwCcCs.."],
  up: [...HAIR_TOP,
    ".hhhhhhhhhhhh.", ".hhhhhhhhhhhh.", ".hhhhhhhhhhhh.", ".shhhhhhhhhhs.", "..hhhhhhhhhh..", "...gggggggg...",
    "....cccccc....", "...cccccccc...", "..cccccccccc..", "..cCccccccCc..", "..sCccccccCs.."],
  left: ["...hhhhhhhh...", "..hhHHHhhhhh..", ".hhHHhhhhhhhh.", ".hhhhhhhhhhhh.",
    ".hhshhhhhhhhh.", ".sssshshhhhhh.", ".sesssshhhhh..", ".sesssSShhhh..", "..ksssSshhh...", "...ssssSS.....",
    "....ccwccc....", "....cccccc....", "....ccCCcc....", "....ccCCcc....", "....ccssCc...."],
};
const LONG_HAIR = {
  down: { 7: ".hssessssessh.", 8: ".hksssssssskh.", 9: ".hhSssssssShh.", 10: ".hh.cwwwwc.hh.", 11: ".ghccwwwwcchg." },
  up: { 7: ".hhhhhhhhhhhh.", 8: ".hhhhhhhhhhhh.", 9: ".hhhhhhhhhhhh.", 10: ".hhhhhhhhhhhh.", 11: ".gghhhhhhhhgg." },
  left: { 8: "..ksssShhhhh..", 9: "...ssshhhhhh..", 10: "....ccchhhhh..", 11: "....ccccghg..." },
};
const FRONT_LEGS = [
  ["...pppppppp...", "...pppPPppp...", "...ppp..ppp...", "...bbb..bbb..."],
  ["...pppppppp...", "...pppPPppp...", "...ppp..bbb...", "...bbb........"],
  ["...pppppppp...", "...pppPPppp...", "...bbb..ppp...", "........bbb..."],
];
const SIDE_LEGS = [
  ["....pppppp....", "....pppPPp....", "....pppPPp....", "...bbbbbb....."],
  ["....pppppp....", "...ppppPPPP...", "..ppp...PPP...", "..bbb....bbb.."],
  ["....pppppp....", "...PPPPpppp...", "..PPP...ppp...", "..bbb....bbb.."],
];

/** Build every direction and step frame for a person: person[dir][frame]. */
export function person(colors, longHair = false) {
  const build = (rows, flip) => sprite(16, 21, r => rows.forEach((row, y) => {
    if (row.length !== 14) throw new Error(`Bad sprite row: ${row}`);
    Array.from(row).forEach((key, x) => { if (key !== ".") r(colors[key], (flip ? 13 - x : x) + 1, y + 1); });
  }));
  const frames = (view, legs, flip) => {
    const body = BODIES[view].map((row, y) => longHair && LONG_HAIR[view][y] || row);
    const all = legs.map(rows => build([...body, ...rows], flip));
    all.blink = build([...body.map(row => row.replaceAll("e", "S")), ...legs[0]], flip);
    return all;
  };
  return {
    down: frames("down", FRONT_LEGS), up: frames("up", FRONT_LEGS),
    left: frames("left", SIDE_LEGS), right: frames("left", SIDE_LEGS, true),
  };
}

const TONES = {
  light: { s: "#f7cfa8", S: "#dfa47f", k: "#f2a48c" },
  tan: { s: "#e2a679", S: "#bf7d58", k: "#e08a6c" },
  brown: { s: "#b97a50", S: "#935a3a", k: "#c87a58" },
  deep: { s: "#8a5638", S: "#6b3f29", k: "#a0604a" },
};
const look = (tone, h, H, g, c, C, p = "#3d4568", P = "#2f3553", b = "#2f2b45") =>
  ({ ...TONES[tone], e: "#2b2640", w: "#ffffff", h, H, g, c, C, p, P, b });

const CAST = {
  visitor: { colors: look("light", "#6b4632", "#94674a", "#4f3226", "#2f86dd", "#1f62ab", "#3d4568", "#2f3553", "#f4f4fa") },
  Maya: { colors: look("tan", "#3c2f4e", "#67527e", "#2f2440", "#e8685e", "#bb4a4c"), long: true },
  Sam: { colors: look("deep", "#2d2530", "#54445a", "#221b25", "#f0b43c", "#c48a22") },
  Nia: { colors: look("deep", "#33262f", "#5f4756", "#261b23", "#3f79c9", "#2f5ea6"), long: true },
  Jules: { colors: look("brown", "#2b2630", "#544a5e", "#201b25", "#e8685e", "#bb4a4c"), beard: true },
  Ren: { colors: look("light", "#c9713f", "#f0a066", "#a5562d", "#4bab66", "#2f7d54"), long: true, glasses: true },
  Theo: { colors: look("tan", "#7a5236", "#a87a52", "#5e3d28", "#f0923c", "#c46d22"), beard: true },
  Ari: { colors: look("light", "#4a4a68", "#77749a", "#3a3a55", "#8a6fd1", "#6a52ab"), glasses: true },
  Cleo: { colors: look("tan", "#8a4b2f", "#b8704a", "#6b3823", "#c2477f", "#8f2b59"), glasses: true, long: true },
  Iris: { colors: look("brown", "#3b2a24", "#6b4c3c", "#2b1e1a", "#26a3ad", "#1b7a86"), long: true },
};

function portrait({ colors: m, long, glasses, beard }) {
  return sprite(40, 40, r => {
    if (long) { disc(r, m.h, 20, 17, 15, 14); r(m.h, 5, 17, 30, 19); r(m.g, 5, 30, 4, 6); r(m.g, 31, 30, 4, 6); }
    else { disc(r, m.h, 20, 15, 13, 12); r(m.h, 7, 15, 26, 6); }
    r(m.c, 7, 34, 26, 6); r(m.c, 10, 32, 20, 2); r(m.C, 7, 38, 5, 2); r(m.C, 28, 38, 5, 2);
    r(m.w, 15, 32, 10, 8); r(m.S, 16, 29, 8, 5);
    disc(r, m.s, 20, 20, 11, 10);
    if (!long) { r(m.s, 7, 20, 3, 4); r(m.s, 30, 20, 3, 4); }
    r(m.h, 9, 9, 22, 5); r(m.h, 9, 13, 8, 3); r(m.h, 8, 14, 3, 6); r(m.h, 29, 13, 3, 7); r(m.h, 24, 13, 6, 2);
    r(m.H, 12, 6, 10, 2); r(m.H, 10, 8, 5, 2);
    for (const x of [13, 24]) { r(m.e, x, 18, 3, 5); r("#ffffff", x, 18, 1, 2); r(m.h, x - 1, 16, 5, 1); }
    if (glasses) {
      for (const x of [11, 22]) { r("#ffffff", x, 17, 7, 1); r("#ffffff", x, 23, 7, 1); r("#ffffff", x, 17, 1, 7); r("#ffffff", x + 6, 17, 1, 7); }
      r("#ffffff", 18, 19, 4, 1);
    }
    r(m.k, 11, 24, 4, 2); r(m.k, 25, 24, 4, 2);
    if (beard) { r(m.h, 11, 25, 18, 5); r(m.h, 14, 30, 12, 1); }
    r(m.S, 19, 23, 2, 1); r("#9b4343", 17, 26, 6, 1); r(beard ? "#ffffff" : "#9b4343", 18, 27, 4, 1);
  });
}

export const cast = Object.fromEntries(Object.entries(CAST).map(([name, entry]) =>
  [name, { ...person(entry.colors, entry.long), portrait: portrait(entry) }]));
