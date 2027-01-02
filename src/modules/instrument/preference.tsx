import { useHydrated } from "@tanstack/react-router";
import { Result } from "better-result";
import { createContext, use, useMemo, useState } from "react";
import type { ReactNode } from "react";

import {
  SegmentedControl,
  SegmentedControlItem,
} from "#/components/ui/segmented-control.tsx";
import { GUITAR, INSTRUMENTS } from "#/music/instrument.ts";
import type { Instrument } from "#/music/instrument.ts";

const KEY = "music-partner.instrument";

const read = () => {
  const saved = Result.try(() => localStorage.getItem(KEY));

  return saved.isOk()
    ? (INSTRUMENTS.find(({ id }) => id === saved.value) ?? GUITAR)
    : GUITAR;
};

const Preference = createContext<{
  readonly instrument: Instrument;
  readonly choose: (instrument: Instrument) => void;
} | null>(null);

export const InstrumentProvider = ({
  children,
}: {
  readonly children: ReactNode;
}) => {
  const [selected, setSelected] = useState(read);
  const instrument = useHydrated() ? selected : GUITAR;

  const preference = useMemo(
    () => ({
      instrument,
      choose: (next: Instrument) => {
        setSelected(next);
        Result.try(() => {
          localStorage.setItem(KEY, next.id);
        });
      },
    }),
    [instrument]
  );

  return <Preference value={preference}>{children}</Preference>;
};

export const useInstrument = () => {
  const preference = use(Preference);

  if (!preference) {
    throw new Error("Missing instrument provider");
  }

  return preference;
};

export const InstrumentPicker = () => {
  const { instrument, choose } = useInstrument();

  return (
    <SegmentedControl
      aria-label="Instrument"
      disabled={!useHydrated()}
      className="w-full max-w-xs"
      value={instrument.id}
      onValueChange={(value) => {
        const next = INSTRUMENTS.find(({ id }) => id === value);

        if (next) {
          choose(next);
        }
      }}
    >
      {INSTRUMENTS.map(({ id, name }) => (
        <SegmentedControlItem key={id} value={id}>
          {name}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
};
