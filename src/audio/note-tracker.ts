import type { Reading } from "#/audio/realtime/listener.ts";
import { midiFromFrequency } from "#/music/pitch.ts";

const SILENCE = 0.005;
const ATTACK_RATIO = 2;
const FAINTEST_PLUCK = 0.003;
const STEADY_READINGS = 8;
const LONGEST_HOLE = 0.05;

const DECAY_ACROSS_LOWEST_PERIOD = 0.85;

export interface HeardNote {
  midi: number;
  /** Seconds from the attack of the note to its recognition. */
  delay: number;
}

export interface NoteTracking {
  readonly attackedAt: number;
  readonly candidate: number | undefined;
  readonly current: number | undefined;
  readonly envelope: number;
  readonly inHole: boolean;
  readonly brightness: number;
  /** Recent peak brightness sustained across two readings. */
  readonly ringing: number;
  /** Brightness before the current rise began. */
  readonly brightnessBaseline: number;
  /** When the last sound came, however faint. */
  readonly soundAt: number;
  /** The note this reading made certain, if any. */
  readonly started: HeardNote | undefined;
  readonly steadyReadings: number;
}

export const SILENT: NoteTracking = {
  attackedAt: 0,
  candidate: undefined,
  current: undefined,
  envelope: 0,
  inHole: false,
  brightness: 0,
  ringing: 0,
  brightnessBaseline: 0,
  soundAt: 0,
  started: undefined,
  steadyReadings: 0,
};

const isAttack = (
  before: NoteTracking,
  level: number,
  sustainedBrightness: number
) => {
  const plucked =
    before.current !== undefined &&
    sustainedBrightness >
      Math.max(before.brightnessBaseline, FAINTEST_PLUCK) * ATTACK_RATIO;

  return plucked || level > Math.max(before.envelope, SILENCE) * ATTACK_RATIO;
};

const baselineAfter = (
  before: NoteTracking,
  sustainedBrightness: number,
  attacked: boolean
) =>
  before.current !== undefined &&
  !attacked &&
  sustainedBrightness >= before.ringing
    ? Math.min(before.ringing, before.brightnessBaseline)
    : before.ringing;

/** Follows the notes played, one reading after the other. */
export const trackNote = (
  before: NoteTracking,
  { brightness, frequency, level, time }: Reading
): NoteTracking => {
  const sustainedBrightness = Math.min(before.brightness, brightness);

  const attacked = isAttack(before, level, sustainedBrightness);

  // WARNING: a microphone is never at zero: the browser ran out of sound. Let the envelope fall and a string that rings on seems struck again.
  const hole = level === 0 && time - before.soundAt < LONGEST_HOLE;

  const envelope = hole
    ? before.envelope
    : Math.max(level, before.envelope * DECAY_ACROSS_LOWEST_PERIOD);

  const silent = envelope < SILENCE;
  const fresh = attacked || silent;
  const attackedAt = attacked ? time : before.attackedAt;
  const released = envelope < SILENCE / 2;
  const current = attacked || released ? undefined : before.current;

  const candidate = frequency === 0 ? undefined : midiFromFrequency(frequency);

  const steadyReadings =
    !fresh && candidate === before.candidate ? before.steadyReadings + 1 : 1;

  const started =
    candidate !== undefined &&
    candidate !== current &&
    steadyReadings >= STEADY_READINGS &&
    !silent
      ? { delay: time - attackedAt, midi: candidate }
      : undefined;

  return {
    attackedAt,
    candidate,
    current: started?.midi ?? current,
    envelope,
    inHole: hole,
    brightness: before.inHole ? 0 : brightness,
    brightnessBaseline: baselineAfter(before, sustainedBrightness, attacked),
    ringing: hole
      ? before.ringing
      : Math.max(
          sustainedBrightness,
          before.ringing * DECAY_ACROSS_LOWEST_PERIOD
        ),
    soundAt: level === 0 ? before.soundAt : time,
    started,
    steadyReadings,
  };
};
