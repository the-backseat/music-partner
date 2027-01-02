import { describe, expect, it } from "vite-plus/test";

import { listenTo } from "#/audio/testing/listen-to.ts";
import { RATE, readRecording } from "#/audio/testing/recording.ts";
import { odeToJoy } from "#/music/examples/ode-to-joy.ts";
import { LAST_FRET, STANDARD_TUNING } from "#/music/guitar/tuning.ts";
import { secondsOf } from "#/music/song/duration.ts";
import { midisOf } from "#/music/song/song.ts";

const PLAYED_IN_RECORDING = [40, 45, 50, 55, 59, 64, 44, 49, 69, 74];

const FRETBOARD = Array.from(
  { length: STANDARD_TUNING[1] + LAST_FRET - STANDARD_TUNING[6] + 1 },
  (_, index) => STANDARD_TUNING[6] + index
);

const NOTE_SECONDS = 0.8;
const ODE_TO_JOY_OPENING = odeToJoy.events.slice(0, 15);

const resample = (samples: Float32Array, speed: number) =>
  Float32Array.from(
    { length: Math.floor((samples.length - 1) / speed) },
    (_, index) => {
      const at = Math.floor(index * speed);
      const share = index * speed - at;

      return (samples[at] ?? 0) * (1 - share) + (samples[at + 1] ?? 0) * share;
    }
  );

const spedUp = (samples: Float32Array, semitones: number) =>
  resample(samples, 2 ** (semitones / 12));

const recorded = (second: number) =>
  readRecording().subarray(second * RATE, (second + 1) * RATE);

const sampleFor = (midi: number) => {
  const source = Math.max(
    ...PLAYED_IN_RECORDING.filter((pitch) => pitch <= midi)
  );

  const note = recorded(PLAYED_IN_RECORDING.indexOf(source));

  return source === midi ? note : spedUp(note, midi - source);
};

const withHoles = (
  notes: readonly Float32Array[],
  { at, seconds }: { readonly at: number; readonly seconds: number }
) =>
  // WARNING: a browser holds the sound back during a hole, it loses none of it.
  Float32Array.from(
    notes.flatMap((note) => [
      ...note.subarray(0, at * RATE),
      ...new Float32Array(seconds * RATE),
      ...note.subarray(at * RATE),
    ])
  );

const playOdeToJoy = () =>
  ODE_TO_JOY_OPENING.map((event) => {
    const [midi = 0] = midisOf(odeToJoy.tuning, event);
    const string = [55, 59, 64].findLast((open) => open <= midi) ?? midi;
    const second = PLAYED_IN_RECORDING.indexOf(string);

    const note = new Float32Array(
      secondsOf(event.duration, odeToJoy.tempo) * RATE
    );

    note.set(
      spedUp(
        recorded(second).subarray(0, NOTE_SECONDS * RATE),
        midi - string
      ).subarray(0, note.length)
    );

    return note;
  });

describe("notes heard in a real guitar recording", () => {
  it("hears each note of a real guitar once, with none missed or invented", () => {
    const heard = listenTo(readRecording(), RATE);

    expect(heard.map(({ midi }) => midi)).toStrictEqual(PLAYED_IN_RECORDING);
  });

  it("hears a fading note held beyond a whole note only once", () => {
    const recordedE4 = recorded(5);

    const fadingE2 = spedUp(recordedE4, -24).map(
      (sample, index) => sample * Math.exp(-index / RATE)
    );

    expect(listenTo(fadingE2, RATE).map(({ midi }) => midi)).toStrictEqual([
      40,
    ]);
  });

  it.each(
    FRETBOARD.flatMap((midi) =>
      [
        { count: 8, seconds: 0.11 },
        { count: 8, seconds: 0.125 },
        { count: 3, seconds: 0.25 },
        { count: 3, seconds: 0.3 },
      ].flatMap(({ count, seconds }) =>
        [RATE, 48_000].map((rate) => ({ count, midi, rate, seconds }))
      )
    )
  )(
    "hears repeated plucks of $midi $seconds s apart while the string still rings at a sample rate of $rate Hz",
    ({ count, midi, rate, seconds }) => {
      const note = sampleFor(midi);
      const gap = Math.round(RATE * seconds);

      const lastPluck = (count - 1) * gap;
      const length = lastPluck + Math.max(gap, Math.round(RATE * 0.2));

      const samples = Float32Array.from({ length }, (_, index) => {
        const offset = index < lastPluck ? index % gap : index - lastPluck;
        const previous = index < gap ? 0 : (note[gap + offset] ?? 0);
        const fade = Math.max(0, 1 - offset / (RATE * 0.04));

        return (note[offset] ?? 0) + previous * fade;
      });

      const input = rate === RATE ? samples : resample(samples, RATE / rate);

      expect(
        listenTo(input, rate).map(({ midi: heard }) => heard)
      ).toStrictEqual(Array.from({ length: count }, () => midi));
    }
  );

  it.each([
    { at: 0.1, seconds: 0.02 },
    { at: 0.15, seconds: 0.02 },
    { at: 0.3, seconds: 0.05 },
  ])(
    "hears each note once when its sound stops for $seconds s, $at s in",
    (hole) => {
      const notes = PLAYED_IN_RECORDING.map((_, second) => recorded(second));
      const heard = listenTo(withHoles(notes, hole), RATE);

      expect(heard.map(({ midi }) => midi)).toStrictEqual(PLAYED_IN_RECORDING);
    }
  );

  it("hears a note struck twice, twice, when its sound stops for a moment", () => {
    const samples = withHoles(playOdeToJoy(), { at: 0.2, seconds: 0.05 });

    expect(listenTo(samples, RATE).map(({ midi }) => midi)).toStrictEqual(
      ODE_TO_JOY_OPENING.flatMap((event) => midisOf(odeToJoy.tuning, event))
    );
  });

  it.each(FRETBOARD)("hears one pluck of MIDI %i exactly once", (midi) => {
    const heard = listenTo(sampleFor(midi), RATE);

    expect(heard.map((note) => note.midi)).toStrictEqual([midi]);
  });

  it("recognises each note within 120 ms of its attack", () => {
    const slowest = Math.max(
      ...listenTo(readRecording(), RATE).map(({ delay }) => delay)
    );

    expect(slowest).toBeLessThan(0.12);
  });
});
