import path from "node:path";

export const microphoneRecording = (
  recording: "guitar-notes" | "alto-sax"
) => ({
  launchOptions: {
    args: [
      "--use-fake-ui-for-media-stream",
      "--use-fake-device-for-media-stream",
      `--use-file-for-fake-audio-capture=${path.resolve("test/recordings", `${recording}.wav`)}`,
    ],
  },
});
