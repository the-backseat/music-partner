import { expect } from "@playwright/test";

import { test } from "./session.ts";

test("says so when the microphone is refused", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      await Promise.resolve();

      throw new DOMException("refused", "NotAllowedError");
    };
  });
  await page.goto("/tuner");
  await page.getByRole("button", { name: "Écouter" }).click();

  await expect(page.getByRole("status")).toContainText("pas accessible");
});

test("remembers the instrument from settings across pages and reloads", async ({
  page,
}) => {
  await page.goto("/settings");
  const guitar = page.getByRole("radio", { name: "Guitare" });
  await expect(guitar).toBeChecked();
  await page.getByRole("radio", { name: "Saxophone alto" }).click();
  await page.getByRole("link", { name: "Micro" }).click();
  await expect(page.getByText(/Note écrite/u)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/Note écrite/u)).toBeVisible();
  await page.getByRole("link", { name: "Réglages" }).click();
  await guitar.click();
  await page.getByRole("link", { name: "Micro" }).click();
  await expect(guitar).toBeChecked();
  await expect(page.getByText(/Note écrite/u)).toHaveCount(0);
});
