import { describe, expect, it } from "vite-plus/test";

import { appendStrike, trackPlaying, QUIET } from "#/audio/playing.ts";
import { readingsOf } from "#/audio/testing/listen-to.ts";
import { RATE, readRecording } from "#/audio/testing/recording.ts";
import type { Strike } from "#/audio/transcribe.ts";
import { transcribe } from "#/audio/transcribe.ts";
import { STANDARD_TUNING } from "#/music/guitar/tuning.ts";

const notes = readRecording();

const strum = (frets: string) => {
  const mix = new Float32Array(RATE);

  for (const [string, fret] of Object.entries(frets)) {
    if (fret === "x") {
      continue;
    }

    const start = Math.round((0.1 + Number(string) * 0.015) * RATE);
    const speed = 2 ** (Number(fret) / 12);

    for (const i of mix.keys()) {
      const offset = (i - start) * speed;

      if (offset < 0 || offset >= RATE * 0.8) {
        continue;
      }

      const at = Number(string) * RATE + Math.floor(offset);
      const share = offset % 1;
      mix[i] =
        (mix[i] ?? 0) +
        ((notes[at] ?? 0) * (1 - share) + (notes[at + 1] ?? 0) * share) / 4;
    }
  }

  return mix;
};

const heard = (samples: Float32Array) => {
  const initial: Strike[] = [];

  const { events } = readingsOf(samples, RATE)
    // oxlint-disable-next-line unicorn/no-array-reduce -- each reading follows the preceding state
    .reduce(
      (previous, reading) => {
        const next = trackPlaying(previous.state, reading);

        return {
          state: next,
          events: next.started
            ? appendStrike(previous.events, next.started)
            : previous.events,
        };
      },
      { state: QUIET, events: initial }
    );

  return transcribe(events, 100, STANDARD_TUNING).map((event) =>
    event.kind === "chord" ? event.name : event.kind
  );
};

describe("strums mixed from recorded guitar strings", () => {
  it.each([
    ["022000", "Em"],
    ["022100", "E"],
    ["x02210", "Am"],
    ["x02220", "A"],
    ["xx0232", "D"],
    ["xx0231", "Dm"],
    ["x32010", "C"],
    ["320003", "G"],
    ["133211", "F"],
  ])("writes %s as one %s chord", (frets, name) => {
    expect(heard(strum(frets))).toStrictEqual([name]);
  });

  it("separates a quieter strum from the note that follows", () => {
    const samples = new Float32Array(2 * RATE);

    samples.set(strum("x32010").map((sample) => sample / 12));
    samples.set(notes.subarray(0, RATE), RATE);

    expect(heard(samples)).toStrictEqual(["C", "note"]);
  });

  it("keeps all ten individual guitar attacks as notes", () => {
    expect(heard(notes)).toStrictEqual(
      Array.from({ length: 10 }, () => "note")
    );
  });
});
