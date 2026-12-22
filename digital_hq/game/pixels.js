/** Canvas helpers and the bitmap font shared by every sprite and panel. */
export const INK = "#2b2640";

export function surface(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return [canvas, canvas.getContext("2d")];
}

/** Paint a sprite with r(color, x, y, w, h), then trace its silhouette in ink. */
export function sprite(width, height, paint) {
  const [canvas, g] = surface(width, height);
  paint((color, x, y, w = 1, h = 1) => { g.fillStyle = color; g.fillRect(x, y, w, h); }, g);
  const { data } = g.getImageData(0, 0, width, height);
  const solid = (x, y) => x >= 0 && y >= 0 && x < width && y < height && data[(y * width + x) * 4 + 3] > 0;
  g.fillStyle = INK;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) g.fillRect(x, y, 1, 1);
    }
  }
  return canvas;
}

export function disc(r, color, cx, cy, rx, ry = rx) {
  for (let y = -ry; y <= ry; y += 1) {
    const half = Math.round(rx * Math.sqrt(1 - (y / (ry + 0.5)) ** 2));
    r(color, cx - half, cy + y, half * 2, 1);
  }
}

/** 5x7 bitmap font: five column bytes per character from ASCII 32, lowest bit on top. */
const FONT = ("0000000000 00005F0000 0007000700 147F147F14 242A7F2A12 2313086462 3649562050 0000070000 001C224100 0041221C00 " +
  "2A1C7F1C2A 08083E0808 0080703000 0808080808 0000606000 2010080402 3E5149453E 00427F4000 7249494946 2141494D33 " +
  "1814127F10 2745454539 3C4A494931 4121110907 3649494936 464949291E 0000140000 0040340000 0008142241 1414141414 " +
  "0041221408 0201590906 3E415D594E 7C1211127C 7F49494936 3E41414122 7F4141413E 7F49494941 7F09090901 3E41415173 " +
  "7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F021C027F 7F0408107F 3E4141413E 7F09090906 3E4151215E " +
  "7F09192946 2649494932 03017F0103 3F4040403F 1F2040201F 3F4038403F 6314081463 0304780403 6159494D43 007F414141 " +
  "0204081020 004141417F 0402010204 4040404040 0003070800 2054547840 7F28444438 3844444428 384444287F 3854545418 " +
  "00087E0902 18A4A49C78 7F08040478 00447D4000 2040403D00 7F10284400 00417F4000 7C04780478 7C08040478 3844444438 " +
  "FC18242418 18242418FC 7C08040408 4854545424 04043F4424 3C4040207C 1C2040201C 3C4030403C 4428102844 4C9090907C 4464544C44").split(" ");

const glyphs = FONT.map(hex => {
  const columns = hex.match(/../g).map(byte => parseInt(byte, 16));
  while (columns.length > 1 && !columns[0]) columns.shift();
  while (columns.length > 1 && !columns.at(-1)) columns.pop();
  return columns;
});
glyphs[0] = [0, 0, 0];
const glyphCache = new Map();

const glyphFor = char => glyphs[char.charCodeAt(0) - 32] ?? glyphs[31];
export const textWidth = text => Array.from(text).reduce((sum, char) => sum + glyphFor(char).length + 1, -1);

export function drawText(context, text, x, y, color) {
  for (const char of text) {
    const columns = glyphFor(char);
    const key = color + char;
    if (!glyphCache.has(key)) {
      const [canvas, g] = surface(columns.length, 8);
      g.fillStyle = color;
      columns.forEach((bits, col) => {
        for (let row = 0; row < 8; row += 1) if (bits >> row & 1) g.fillRect(col, row, 1, 1);
      });
      glyphCache.set(key, canvas);
    }
    context.drawImage(glyphCache.get(key), x, y);
    x += columns.length + 1;
  }
}

export function wrapText(text, width) {
  const lines = [""];
  for (const word of text.split(" ")) {
    const joined = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;
    if (textWidth(joined) <= width) lines[lines.length - 1] = joined;
    else lines.push(word);
  }
  return lines;
}
