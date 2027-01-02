import { Result } from "better-result";

const KEY = "music-partner.install-offered";

export const wasOffered = () => {
  const stored = Result.try(() => localStorage.getItem(KEY));

  // WARNING: a browser set to block site data refuses here; without a memory, the offer would come after every song.
  return stored.isErr() || stored.value !== null;
};

export const rememberOffer = () => {
  Result.try(() => {
    localStorage.setItem(KEY, "true");
  });
};
