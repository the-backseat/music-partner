import { useEffect, useRef, useState } from "react";

import { openMicrophone } from "#/audio/microphone.ts";
import { appendStrike, QUIET, trackPlaying } from "#/audio/playing.ts";
import type { Strike } from "#/audio/transcribe.ts";

type Status = "off" | "opening" | "recording" | "refused";

/** Keeps the notes heard by the microphone, never the sound itself. */
export const useRecorder = () => {
  const session = useRef<AbortController>(undefined);
  const tracking = useRef(QUIET);
  const [status, setStatus] = useState<Status>("off");
  const [struck, setStruck] = useState<readonly Strike[]>([]);

  useEffect(
    () => () => {
      session.current?.abort();
    },
    []
  );

  const start = async () => {
    const controller = new AbortController();
    const { signal } = controller;

    session.current = controller;
    tracking.current = QUIET;
    setStruck([]);
    setStatus("opening");

    const microphone = await openMicrophone((reading) => {
      tracking.current = trackPlaying(tracking.current, reading);

      const note = tracking.current.started;

      if (note !== undefined && !signal.aborted) {
        setStruck((notes) => appendStrike(notes, note));
      }
    });

    if (microphone.isErr()) {
      if (!signal.aborted) {
        setStatus("refused");
      }

      return;
    }

    const close = () => {
      void microphone.value.close();
    };

    if (signal.aborted) {
      close();
    } else {
      signal.addEventListener("abort", close, { once: true });
      setStatus("recording");
    }
  };

  const stop = () => {
    session.current?.abort();
    setStruck([]);
    setStatus("off");
  };

  return { start, status, stop, struck };
};
