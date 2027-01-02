import { expect } from "@playwright/test";

import { microphoneRecording } from "./microphone.ts";
import { test } from "./session.ts";

test.use(microphoneRecording("guitar-notes"));

const PLAYED = [
  "Mi2",
  "La2",
  "Ré3",
  "Sol3",
  "Si3",
  "Mi4",
  "Sol♯2",
  "Do♯3",
  "La4",
  "Ré5",
];

test("shows each guitar note played into the microphone", async ({
  browserName,
  page,
}) => {
  test.skip(browserName !== "chromium", "only Chromium plays a file as a mic");

  await page.goto("/tuner");
  await expect(page.getByRole("radio", { name: "Guitare" })).toBeChecked();
  await page.getByRole("button", { name: "Écouter" }).click();

  const shown = new Set<string>();

  await expect
    .poll(
      async () => {
        shown.add((await page.getByTestId("note").textContent()) ?? "");

        return PLAYED.every((note) => shown.has(note));
      },
      { intervals: [50], timeout: 25_000 }
    )
    .toBe(true);
  await expect(page.getByTestId("delay")).toHaveText(/^\d+\u00A0ms$/u);
});
