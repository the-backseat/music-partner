import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";

import { test } from "./session.ts";

const LOW_E = {
  events: [{ duration: 24, kind: "note", position: { fret: 0, string: 6 } }],
  id: "a-moi",
  signature: { beats: 4, unit: 4 },
  tempo: 100,
  title: "À moi",
  tuning: { 1: 64, 2: 59, 3: 55, 4: 50, 5: 45, 6: 40 },
};

const offerOn = (page: Page) => page.getByRole("region", { name: "Messages" });

const letInstall = async (page: Page) => {
  await page.evaluate(() => {
    dispatchEvent(
      Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
        prompt: async () => {
          await Promise.resolve();
          document.documentElement.dataset.asked = "true";
        },
      })
    );
  });
};

const finishSong = async (page: Page) => {
  await page.getByRole("button", { name: "Jouer" }).click();
  await expect(page.getByRole("button", { name: "Arrêter" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Jouer" })).toBeVisible({
    timeout: 20_000,
  });
};

test("can be installed from any page", async ({
  browserName,
  context,
  page,
}) => {
  test.skip(
    browserName !== "chromium",
    "only Chromium says what keeps an app from being installed"
  );

  await page.goto("/songs/hymne-a-la-joie");

  const devtools = await context.newCDPSession(page);
  const { errors, url } = await devtools.send("Page.getAppManifest");

  const { installabilityErrors } = await devtools.send(
    "Page.getInstallabilityErrors"
  );

  expect(url).toContain("/manifest.webmanifest");
  expect(errors).toEqual([]);
  expect(installabilityErrors).toEqual([]);
});

test.describe("offer to install", () => {
  test.skip(
    ({ browserName }) => browserName !== "chromium",
    "only Chromium plays a file as a mic"
  );

  test.beforeEach(async ({ page }) => {
    await page.addInitScript((song) => {
      localStorage.setItem("music-partner.songs", JSON.stringify([song]));
    }, LOW_E);
  });

  test("comes once, after a finished song", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("navigation")).toHaveAttribute(
      "data-hydrated",
      "true"
    );
    await letInstall(page);
    await page.getByRole("link", { exact: true, name: "À moi" }).click();
    await expect(page.getByRole("button", { name: "Jouer" })).toBeEnabled();
    await expect(offerOn(page)).toHaveCount(0);

    await finishSong(page);
    await expect(offerOn(page)).toContainText("Installe Music Partner");
    await offerOn(page).getByRole("button", { name: "Installer" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-asked", "true");
    await expect(offerOn(page)).toHaveCount(0);

    await page.reload();
    await expect(page.getByRole("button", { name: "Jouer" })).toBeEnabled();
    await letInstall(page);
    await finishSong(page);
    await expect(page.getByRole("radio")).toHaveAccessibleName("Mi juste");
    await expect(offerOn(page)).toHaveCount(0);
  });

  test("says on an iPhone what to tap and what stays behind", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "standalone", { value: false });
    });

    await page.goto("/songs/a-moi");
    await finishSong(page);
    await expect(offerOn(page)).toContainText("Sur l’écran d’accueil");
    await expect(offerOn(page)).toContainText("Le micro");
    await expect(offerOn(page)).toContainText("tes morceaux");

    await offerOn(page).getByRole("button", { name: "Compris" }).click();
    await expect(offerOn(page)).toHaveCount(0);
  });
});
