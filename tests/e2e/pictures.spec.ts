import { expect, test, type Page } from "@playwright/test";

/** The real pictures in the openings: when they are fetched, when the clip runs, and when it must not. */

type Watched = Window & { clips: HTMLVideoElement[] };

/** The clip never enters the page, so what makes it is watched. */
async function watch(page: Page) {
  const asked: string[] = [];

  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;

    if (path.startsWith("/images/real/")) asked.push(path);
  });
  await page.addInitScript(() => {
    const make = document.createElement.bind(document);

    (window as unknown as Watched).clips = [];
    document.createElement = ((name: string, options?: ElementCreationOptions) => {
      const made = make(name, options);

      if (name === "video") (window as unknown as Watched).clips.push(made as HTMLVideoElement);

      return made;
    }) as typeof document.createElement;
  });

  return asked;
}

const running = (page: Page) => page.evaluate(() => (window as unknown as Watched).clips.map((clip) => !clip.paused && clip.currentTime > 0));
const lens = (page: Page) => page.waitForFunction(() => document.documentElement.hasAttribute("data-lens"), null, { timeout: 15_000 });

test.describe("real pictures", () => {
  test("the clip is fetched when its chapter comes, and runs only while it is seen", async ({ page }) => {
    const asked = await watch(page);

    await page.goto("/ar");
    await lens(page);
    await expect.poll(() => asked).toContain("/images/real/najd.avif");
    expect(asked).not.toContain("/images/real/gates.avif");

    await page.goto("/ar#stadium");
    await lens(page);
    await expect.poll(() => running(page), { timeout: 10_000 }).toEqual([true]);
    await expect(page.locator('#stadium [data-label="gates"]')).toHaveCSS("opacity", "1");

    // The page's own switch stops it, and starts it again.
    await page.getByRole("button", { name: "أوقف الحركة" }).click();
    await expect.poll(() => running(page)).toEqual([false]);
    await page.getByRole("button", { name: "أوقف الحركة", pressed: true }).click();
    await expect.poll(() => running(page)).toEqual([true]);

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect.poll(() => running(page)).toEqual([false]);
  });

  test("with less motion nothing plays, and the project page still shows its capture", async ({ page }) => {
    const asked = await watch(page);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/ar");
    await page.locator("#stadium").scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    expect(asked).toEqual([]);

    await page.goto("/ar/projects/stadium");
    const capture = page.getByRole("img", { name: /أربع بوابات/ });

    await capture.scrollIntoViewIfNeeded();
    await expect.poll(() => capture.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(1280);
    expect(asked).toEqual([]);
  });

  test("a picture that cannot be fetched leaves the page whole", async ({ page }) => {
    const errors: string[] = [];

    page.on("pageerror", (error) => errors.push(error.message));
    await page.route("**/images/real/**", (route) => route.abort());
    await page.goto("/projects/stadium");
    await lens(page);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator('[data-label="gates"]')).toHaveCSS("opacity", "0");
    expect(errors).toEqual([]);
  });

  test("the photograph is credited where it can be read", async ({ page }) => {
    await page.goto("/privacy");
    await expect(page.getByRole("link", { name: /Najd desert landscape/ })).toHaveAttribute("href", /commons\.wikimedia\.org/);
    await expect(page.getByRole("link", { name: /The licence/ })).toHaveAttribute("href", /creativecommons\.org\/licenses\/by\/2\.0/);
  });
});
