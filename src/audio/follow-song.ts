import { QUIET, trackPlaying } from "#/audio/playing.ts";
import type { Playing } from "#/audio/playing.ts";
import type { Reading } from "#/audio/realtime/listener.ts";
import { midiAt } from "#/music/guitar/tuning.ts";
import type { Song } from "#/music/song/song.ts";

export type Heard = {
  readonly index: number;
  readonly result: "right" | "wrong";
} & ({ readonly midi: number } | { readonly chord: string });

export interface Following {
  readonly heard: Heard | undefined;
  readonly index: number | undefined;
  readonly tracking: Playing;
  readonly waiting: boolean;
}

const playableFrom = (song: Song, index: number) => {
  const found = song.events.findIndex(
    (event, at) => at >= index && event.kind !== "rest"
  );

  return found === -1 ? undefined : found;
};

export const followFrom = (
  song: Song,
  index: number,
  before?: Following
): Following => ({
  heard: undefined,
  index: playableFrom(song, index),
  tracking: before?.tracking ?? QUIET,
  waiting: false,
});

export const followSong = (
  song: Song,
  before: Following,
  reading: Reading
): Following => {
  const tracking = trackPlaying(before.tracking, reading);
  const { index } = before;
  const event = index === undefined ? undefined : song.events[index];
  const waiting = reading.attack === true || (before.waiting && !reading.strum);
  const next = { tracking, index, heard: undefined, waiting };

  if (index === undefined || !event || event.kind === "rest") {
    return next;
  }

  const verdict = (heard: Heard) => ({
    ...next,
    heard,
    index: heard.result === "right" ? playableFrom(song, index + 1) : index,
    waiting: false,
  });

  const { started } = tracking;

  if (event.kind === "chord") {
    const chord =
      before.waiting && started && "chord" in started
        ? started.chord.name
        : undefined;

    return chord === undefined
      ? next
      : verdict({
          index,
          chord,
          result: chord === event.name ? "right" : "wrong",
        });
  }

  const midi = started && "midi" in started ? started.midi : undefined;

  return midi === undefined
    ? next
    : verdict({
        index,
        midi,
        result:
          midi === midiAt(song.tuning, event.position) ? "right" : "wrong",
      });
};
