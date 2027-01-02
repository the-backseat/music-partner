import path from "node:path";

import { test } from "./session.ts";

export const configureMicrophone = (recording: "guitar-notes" | "alto-sax") => {
  test.skip(
    ({ browserName }) => browserName !== "chromium",
    "only Chromium plays a file as a mic"
  );
  test.use({
    launchOptions: {
      args: [
        "--use-fake-ui-for-media-stream",
        "--use-fake-device-for-media-stream",
        `--use-file-for-fake-audio-capture=${path.resolve("test/recordings", `${recording}.wav`)}`,
      ],
    },
  });
};
