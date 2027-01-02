import { detectChord } from "#/audio/detect-chord.ts";
import { SILENT, trackNote } from "#/audio/note-tracker.ts";
import type { Reading } from "#/audio/realtime/listener.ts";
import { struckNote } from "#/audio/transcribe.ts";
import type { Strike } from "#/audio/transcribe.ts";

export interface Playing {
  readonly tracking: typeof SILENT;
  readonly started: Strike | undefined;
  readonly last: Strike | undefined;
  readonly holdingChord: boolean;
}

export const QUIET: Playing = {
  tracking: SILENT,
  started: undefined,
  last: undefined,
  holdingChord: false,
};

export const trackPlaying = (before: Playing, reading: Reading): Playing => {
  const tracking = trackNote(before.tracking, reading);
  const chord = reading.strum && detectChord(reading.strum);

  const holdingChord =
    chord !== undefined || (before.holdingChord && reading.attack !== true);

  const note = holdingChord ? undefined : struckNote(tracking, before.last);

  const started =
    chord && reading.strum ? { at: reading.strum.at, chord } : note;

  return { tracking, started, last: started ?? before.last, holdingChord };
};

/** A strum supersedes individual pitches identified while its strings were still being struck. */
export const appendStrike = (events: readonly Strike[], strike: Strike) => [
  ...("chord" in strike
    ? events.filter((event) => event.at < strike.at)
    : events),
  strike,
];
