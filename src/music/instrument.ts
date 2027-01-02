import { noteName, octave } from "#/music/pitch.ts";

export const GUITAR = {
  id: "guitar",
  name: "Guitare",
  writtenOffset: 0,
  flats: false,
} as const;

export const ALTO = {
  id: "alto",
  name: "Saxophone alto",
  writtenOffset: 9,
  flats: true,
} as const;

export const INSTRUMENTS = [GUITAR, ALTO] as const;

export type Instrument = (typeof INSTRUMENTS)[number];

export const writtenPitch = (instrument: Instrument, concertMidi: number) =>
  concertMidi + instrument.writtenOffset;

export const pitchLabel = (instrument: Instrument, midi: number) =>
  `${noteName(midi, instrument.flats)}${octave(midi)}`;
