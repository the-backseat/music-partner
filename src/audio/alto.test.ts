import { describe, expect, it } from "vite-plus/test";

import { listenTo } from "#/audio/testing/listen-to.ts";
import { RATE, readRecording } from "#/audio/testing/recording.ts";
import { ALTO, writtenPitch } from "#/music/instrument.ts";

describe("alto saxophone", () => {
  it("hears each alto sax note once and shows its written octave", () => {
    const heard = listenTo(readRecording("alto-sax"), RATE);
    expect(heard.map(({ midi }) => midi)).toStrictEqual([
      49, 51, 60, 63, 69, 80,
    ]);
    expect(heard.map(({ midi }) => writtenPitch(ALTO, midi))).toStrictEqual([
      58, 60, 69, 72, 78, 89,
    ]);
  });
});
