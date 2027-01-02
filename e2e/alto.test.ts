import { expect } from "@playwright/test";

import { microphoneRecording } from "./microphone.ts";
import { test } from "./session.ts";

test.use(microphoneRecording("alto-sax"));

test("shows the written alto note and its concert pitch", async ({
  browserName,
  page,
}) => {
  test.skip(browserName !== "chromium", "only Chromium plays a file as a mic");

  await page.goto("/tuner");
  await page.getByRole("radio", { name: "Saxophone alto" }).click();
  await page.getByRole("button", { name: "Écouter" }).click();
  await expect(page.getByTestId("note")).toHaveText("Do5", { timeout: 12_000 });
  await expect(page.getByText("Son réel : Mi♭4")).toBeVisible();
});
