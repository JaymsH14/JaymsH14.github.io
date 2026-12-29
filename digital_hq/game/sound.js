/** Original retro music and sound effects, played by the browser from the notes below. No audio files. */

/** Tunes: one chord a bar, and a melody in eighth notes. "-" holds a note and "." is a rest. */
export const tunes = {
  lobby: {
    bpm: 126, lead: "pulse", drums: true,
    chords: "G Em C D G Em D G C D Bm Em C D G D",
    melody: `G4 B4 D5 . B4 . D5 - | E5 . D5 B4 - . G4 . | C5 . E5 G5 . E5 C5 . | D5 - - . A4 B4 C5 .
      | B4 . D5 G5 - . F#5 . | E5 . G5 . E5 D5 B4 . | A4 . D5 F#5 . E5 D5 . | G5 - . D5 G4 - . .
      | E5 - G5 . E5 - C5 . | F#5 - A5 . F#5 - D5 . | D5 . F#5 D5 . B4 . . | E5 - - . B4 D5 E5 .
      | G5 . E5 . C5 . E5 . | F#5 . D5 . A4 . D5 . | B4 D5 G5 . D5 . B4 . | A4 - D5 - F#5 - - .`,
  },
  calm: {
    bpm: 88, lead: "triangle", drums: false,
    chords: "F Am Dm Bb F Am Bb C",
    melody: `A4 - - C5 - - F5 - | E5 - - C5 - - . . | D5 - - F5 - - A5 - | F5 - - D5 - - . .
      | C5 - A4 - C5 - F5 - | E5 - - - C5 - A4 - | Bb4 - D5 - F5 - D5 - | E5 - - - G4 - - .`,
  },
  busy: {
    bpm: 138, lead: "pulse", drums: true,
    chords: "D D G A Bm G A D",
    melody: `D5 . F#5 A5 . F#5 D5 . | E5 F#5 . D5 . A4 . . | G5 . F#5 G5 . B5 G5 . | A5 . E5 . C#5 . A4 .
      | B4 . D5 F#5 . D5 B4 . | G5 . D5 . B4 D5 G5 . | E5 . A5 E5 . C#5 E5 . | D5 - . A4 D5 - . .`,
  },
  tech: {
    bpm: 108, lead: "pulse", drums: true,
    chords: "Em C G D Em C Am B",
    melody: `E4 . G4 B4 . E5 - . | C5 . E5 . G5 - E5 . | D5 . B4 . G4 . B4 . | A4 - - F#4 A4 - D5 -
      | E5 . B4 E5 . G5 - . | E5 . C5 . G4 - C5 . | A4 . C5 E5 . D5 C5 . | B4 - D#5 - F#5 - - .`,
  },
};
/** Which tune plays in each room. */
export const roomTunes = {
  lobby: "lobby", receptionist: "calm", "event-inquiry": "busy", knowledge: "calm",
  automation: "busy", inventory: "busy", vision: "tech", systems: "tech",
};

/** Effects: notes as [name, start, length], in seconds. */
export const effects = {
  talk: { wave: "square", level: 0.18, notes: [["A4", 0, 0.025]] },
  move: { wave: "square", level: 0.35, notes: [["E5", 0, 0.04]] },
  select: { wave: "square", level: 0.45, notes: [["B4", 0, 0.05], ["E5", 0.05, 0.08]] },
  job: { wave: "square", level: 0.4, notes: [["E5", 0, 0.06], ["E5", 0.1, 0.08]] },
  work: { wave: "square", level: 0.3, notes: [["C5", 0, 0.05], ["G4", 0.09, 0.05], ["C5", 0.18, 0.05]] },
  door: { wave: "triangle", level: 0.9, notes: [["C4", 0, 0.07], ["G4", 0.07, 0.07], ["D5", 0.14, 0.12]] },
  right: { wave: "square", level: 0.5, notes: [["G4", 0, 0.08], ["B4", 0.08, 0.08], ["D5", 0.16, 0.08], ["G5", 0.24, 0.2]] },
  wrong: { wave: "square", level: 0.4, notes: [["Eb4", 0, 0.14], ["C4", 0.16, 0.24]] },
  win: { wave: "square", level: 0.5, notes: [["C5", 0, 0.1], ["E5", 0.1, 0.1], ["G5", 0.2, 0.1], ["E5", 0.32, 0.1], ["G5", 0.42, 0.1], ["C6", 0.52, 0.4]] },
};

const MUSIC = 0.09;
const EFFECTS = 0.13;
const AHEAD = 0.4; // seconds of music queued up in advance
const SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** Pitch in hertz of a note such as "F#5". */
export function pitch(note) {
  const [, letter, bend, octave] = note.match(/^([A-G])([#b]?)(\d)$/);
  const semitone = SEMITONES[letter] + ({ "#": 1, b: -1 }[bend] ?? 0);
  return 440 * 2 ** ((semitone - 9) / 12 + Number(octave) - 4);
}
export const steps = tune => tune.melody.replaceAll("|", " ").trim().split(/\s+/);

/* ---------- Instruments ---------- */
function tone(audio, out, wave, hertz, start, length, level) {
  const voice = audio.createOscillator();
  const volume = audio.createGain();
  if (wave === "pulse") voice.setPeriodicWave(audio.pulse ??= thinPulse(audio)); else voice.type = wave;
  voice.frequency.value = hertz;
  volume.gain.setValueAtTime(0, start);
  volume.gain.linearRampToValueAtTime(level, start + 0.005);
  volume.gain.linearRampToValueAtTime(level * 0.6, start + length);
  volume.gain.linearRampToValueAtTime(0, start + length + 0.03);
  voice.connect(volume).connect(out);
  voice.start(start);
  voice.stop(start + length + 0.04);
}

/** The bright, hollow sound old consoles used for melodies. */
function thinPulse(audio) {
  const parts = Float32Array.from({ length: 24 }, (_, n) => n && Math.sin(n * Math.PI * 0.25) * 2 / (n * Math.PI));
  return audio.createPeriodicWave(parts, new Float32Array(24));
}

function drum(audio, out, start, length, level) {
  if (!audio.hiss) {
    audio.hiss = audio.createBuffer(1, audio.sampleRate / 5, audio.sampleRate);
    const samples = audio.hiss.getChannelData(0);
    for (let i = 0; i < samples.length; i += 1) samples[i] = Math.random() * 2 - 1;
  }
  const noise = audio.createBufferSource();
  const volume = audio.createGain();
  noise.buffer = audio.hiss;
  volume.gain.setValueAtTime(level, start);
  volume.gain.linearRampToValueAtTime(0, start + length);
  noise.connect(volume).connect(out);
  noise.start(start, 0, length);
}

/** Play one eighth note of a tune: melody, chord, bass and drums. */
export function playStep(audio, out, tune, index, start) {
  const melody = tune.steps ??= steps(tune);
  const eighth = 30 / tune.bpm;
  const at = index % melody.length;
  const beat = at % 8;
  if (/^[A-G]/.test(melody[at])) {
    let held = 1;
    while (melody[at + held] === "-") held += 1;
    tone(audio, out, tune.lead, pitch(melody[at]), start, eighth * held * 0.85, tune.lead === "triangle" ? 0.8 : 0.5);
  }
  const [, root, minor] = tune.chords.split(" ")[Math.floor(at / 8)].match(/^([A-G][#b]?)(m?)$/);
  const base = pitch(`${root}3`);
  const third = minor ? 3 : 4;
  tone(audio, out, "square", base * 2 ** ([0, third, 7, third][at % 4] / 12), start, eighth * 0.4, 0.09);
  if (tune.drums ? beat % 2 === 0 : beat % 4 === 0) tone(audio, out, "triangle", base / 2 * (beat === 4 ? 1.5 : 1), start, eighth * (tune.drums ? 0.8 : 3), 0.75);
  if (!tune.drums) return;
  if (beat % 4 === 2) drum(audio, out, start, 0.09, 0.22); else if (beat % 2) drum(audio, out, start, 0.03, 0.12);
}

export function playEffect(audio, out, name, start) {
  const { wave, level, notes } = effects[name];
  for (const [note, offset, length] of notes) tone(audio, out, wave, pitch(note), start + offset, length, level);
}

/* ---------- Player ---------- */
let audio;
let effectsOut;
let on = false;
let resting = false; // the page asked for quiet, for example while the preview is off screen
let wanted; // the tune that should be playing
let track; // the tune that is playing

const audible = () => on && !resting && !document.hidden;

function output(level) {
  const gain = audio.createGain();
  gain.gain.value = level;
  gain.connect(audio.destination);
  return gain;
}

/** Browsers only allow sound after a tap or key press, so this runs again on each one. */
function wake() {
  if (!audible()) { audio?.suspend(); return; }
  if (!window.AudioContext) return; // some locked-down phones have no sound
  if (!audio) {
    audio = new AudioContext();
    effectsOut = output(EFFECTS);
    setInterval(queue, 100);
  }
  audio.resume();
  queue();
}

function queue() {
  if (!audible()) return;
  if (track?.name !== wanted) {
    track?.out.gain.setTargetAtTime(0, audio.currentTime, 0.06);
    track = wanted && { name: wanted, out: output(MUSIC), step: 0, next: audio.currentTime + 0.25 };
  }
  while (track && track.next < audio.currentTime + AHEAD) {
    const tune = tunes[track.name];
    playStep(audio, track.out, tune, track.step, track.next);
    track.step += 1;
    track.next += 30 / tune.bpm;
  }
}

export const soundOn = () => on;
/** Takes effect with the tap that asked for it, or the visitor's next one. */
export function setSound(value) { on = value; }
export function rest(value) { resting = value; if (audio) wake(); }
export function music(room) { wanted = roomTunes[room]; }
export function effect(name) { if (audio?.state === "running" && audible()) playEffect(audio, effectsOut, name, audio.currentTime); }

if (typeof document !== "undefined") {
  for (const type of ["click", "keydown"]) addEventListener(type, wake);
  document.addEventListener("visibilitychange", wake);
}
