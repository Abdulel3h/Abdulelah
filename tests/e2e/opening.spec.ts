import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const homes = [
  { path: "/", other: "Someone else’s", own: "Yours", denied: "Denied", allowed: "Allowed" },
  { path: "/ar", other: "طلب عميل آخر", own: "طلبك", denied: "رُفض", allowed: "سُمح" }
];

const trial = (page: Page) => page.locator(".trial");

for (const { path, other, own, denied, allowed } of homes) {
  test.describe(`the opening: ${path}`, () => {
    test("the first screen shows proof and the code, and the proof leads to the trial", async ({ page }) => {
      await page.goto(path);

      const proof = page.locator(".hello-proof");

      await expect(proof).toBeInViewport({ ratio: 1 });
      await expect(proof).toContainText("51");
      await expect(page.locator(".hello").getByRole("link", { name: /GitHub/ })).toHaveAttribute("href", "https://github.com/Abdulel3h");
      await proof.click();
      await expect(trial(page)).toBeInViewport({ ratio: 1 });
      await expect(trial(page).getByText(denied, { exact: true })).toBeVisible();
    });

    test("the reader picks whose order to ask about, by keyboard", async ({ page }) => {
      await page.goto(`${path}#raqmi`);

      const theirs = trial(page).getByRole("radio", { name: new RegExp(other) });
      const mine = trial(page).getByRole("radio", { name: new RegExp(own) });

      await expect(theirs).toBeChecked();
      await expect(trial(page).getByText(allowed, { exact: true })).toBeHidden();
      await theirs.focus();
      await page.keyboard.press("ArrowDown");
      await expect(mine).toBeChecked();
      await expect(mine).toBeFocused();
      await expect(trial(page).getByText(allowed, { exact: true })).toBeVisible();
      await expect(trial(page).getByText('lookup_order({"order_id": "1024"})')).toBeVisible();
      await expect(trial(page).getByText(denied, { exact: true })).toBeHidden();
      await expect(page.locator("#raqmi")).toHaveAttribute("data-cue", /^allowed:/);
    });

    test("axe passes on the trial, with either answer", async ({ page }) => {
      await page.goto(`${path}#raqmi`);
      await page.waitForTimeout(1500);

      for (const name of [other, own]) {
        await trial(page).getByRole("radio", { name: new RegExp(name) }).check({ force: true });
        await page.waitForTimeout(1100);

        const { violations } = await new AxeBuilder({ page }).include("#raqmi").analyze();

        expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
      }
    });

    test("nothing covers anything on small and short screens", async ({ page }) => {
      for (const [width, height] of [[1440, 900], [1280, 720], [412, 839], [390, 750], [390, 664], [360, 640]]) {
        // A page of its own for each size: the same address again would not load anew.
        await page.goto("about:blank");
        await page.setViewportSize({ width, height });
        await page.goto(`${path}#raqmi`);
        await expect(trial(page)).toBeInViewport({ ratio: 1 });

        // The sheet rises into place: measure it where it settles.
        await expect(async () => {
          const boxes = await page.evaluate(() => {
            const top = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();

            return {
              statement: top("#raqmi .statement").bottom - top("#raqmi .trial").top,
              nav: innerWidth < 641 ? top("#raqmi .say").bottom - (innerHeight - 78) : 0,
              wide: document.documentElement.scrollWidth - innerWidth
            };
          });

          expect(boxes.statement, `${width}x${height}`).toBeLessThanOrEqual(0);
          expect(boxes.nav, `${width}x${height}`).toBeLessThanOrEqual(0);
          expect(boxes.wide, `${width}x${height}`).toBeLessThanOrEqual(0);
        }).toPass({ timeout: 5000 });
      }
    });
  });

  test.describe(`the trial without help: ${path}`, () => {
    test.use({ javaScriptEnabled: false });

    test("answers with CSS alone", async ({ page }) => {
      await page.goto(path);
      await trial(page).getByRole("radio", { name: new RegExp(own) }).check();
      await expect(trial(page).getByText(allowed, { exact: true })).toBeVisible();
      await expect(trial(page).getByText(denied, { exact: true })).toBeHidden();
    });
  });

  test(`the trial answers with motion reduced: ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await expect(page.locator("html")).not.toHaveAttribute("data-lens");
    await trial(page).getByRole("radio", { name: new RegExp(own) }).check({ force: true });
    await expect(trial(page).getByText(allowed, { exact: true })).toBeVisible();
  });
}
