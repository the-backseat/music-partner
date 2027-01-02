const A4_FREQUENCY = 440;
const A4_MIDI = 69;
const SEMITONES = 12;

const NAMES = [
  "Do",
  "Do♯",
  "Ré",
  "Ré♯",
  "Mi",
  "Fa",
  "Fa♯",
  "Sol",
  "Sol♯",
  "La",
  "La♯",
  "Si",
] as const;

export const midiFromFrequency = (frequency: number) =>
  Math.round(A4_MIDI + SEMITONES * Math.log2(frequency / A4_FREQUENCY));

export const frequencyOf = (midi: number) =>
  A4_FREQUENCY * 2 ** ((midi - A4_MIDI) / SEMITONES);

const FLATS = new Map([
  [1, "Ré♭"],
  [3, "Mi♭"],
  [8, "La♭"],
  [10, "Si♭"],
]);

export const noteName = (midi: number, flats = false) => {
  const pitch = midi % SEMITONES;
  const name = NAMES[pitch] ?? "";

  return flats ? (FLATS.get(pitch) ?? name) : name;
};

/** The octave in scientific notation: the low E string of a guitar is 2. */
export const octave = (midi: number) => Math.floor(midi / SEMITONES) - 1;

/** The other way round: `pitch` counts semitones from C. */
export const midiOf = (pitch: number, number: number) =>
  (number + 1) * SEMITONES + pitch;
