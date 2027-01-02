import { expect } from "@playwright/test";

import { configureMicrophone } from "./microphone.ts";
import { test } from "./session.ts";

configureMicrophone("alto-sax");

test("shows the written alto note and its concert pitch", async ({ page }) => {
  await page.goto("/tuner");
  await page.getByRole("radio", { name: "Saxophone alto" }).click();
  await page.getByRole("button", { name: "Écouter" }).click();
  await expect(page.getByTestId("note")).toHaveText("Do5", { timeout: 12_000 });
  await expect(page.getByText("Son réel : Mi♭4")).toBeVisible();
});
