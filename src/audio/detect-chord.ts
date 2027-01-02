import type { Strum } from "#/audio/realtime/listener.ts";
import { chordOfMidis } from "#/music/guitar/chords.ts";
import { frequencyOf } from "#/music/pitch.ts";

const LOWEST_MIDI = 38;
const HIGHEST_MIDI = 79;
const MIN_RELATIVE_LEVEL = 0.23;

const amplitude = (samples: Float32Array, angle: number) => {
  const component = (wave: (phase: number) => number) =>
    samples.reduce(
      (sum, sample, index) => sum + sample * wave(angle * index),
      0
    );

  return Math.hypot(component(Math.cos), component(Math.sin));
};

/** Matches the prominent pitches in a Hann-windowed attack on the main thread. */
export const detectChord = ({ samples, rate }: Strum) => {
  const windowed = samples.map(
    (sample, index) =>
      sample * (1 - Math.cos((2 * Math.PI * index) / samples.length))
  );

  const levels = Array.from(
    { length: HIGHEST_MIDI - LOWEST_MIDI + 1 },
    (_, index) =>
      amplitude(
        windowed,
        (2 * Math.PI * frequencyOf(index + LOWEST_MIDI)) / rate
      )
  );

  const threshold = Math.max(...levels) * MIN_RELATIVE_LEVEL;

  const peaks = levels.flatMap((level, index) =>
    level > threshold &&
    level > (levels[index - 1] ?? 0) &&
    level > (levels[index + 1] ?? 0)
      ? [index + LOWEST_MIDI]
      : []
  );

  return peaks.length < 3 ? undefined : chordOfMidis(peaks);
};
