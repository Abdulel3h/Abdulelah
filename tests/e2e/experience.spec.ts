import { expect, test, type Page } from "@playwright/test";

/**
 * The current role and the work experience behind it (data/experience.ts):
 * named in the opening, on About and on Resume, in both languages, and
 * readable without JavaScript.
 */

const hero = (page: Page) => page.locator("section[aria-labelledby='hero-title']");

test.describe("work experience", () => {
  for (const [path, heading, currentLabel, title, pastTitle, period] of [
    ["/resume", "Experience", "Current role", "Applied AI Engineer", "AI Solutions Intern", "Jan 2026 – May 2026"],
    [
      "/ar/resume",
      "الخبرة العملية",
      "الوظيفة الحالية",
      "مهندس ذكاء اصطناعي تطبيقي",
      "متدرب في حلول الذكاء الاصطناعي",
      "يناير 2026 – مايو 2026"
    ]
  ] as const) {
    test(`Resume lists the current role first, without JavaScript: ${path}`, async ({ browser }) => {
      const context = await browser.newContext({ javaScriptEnabled: false });
      const page = await context.newPage();

      await page.goto(path);

      const section = page.getByRole("region", { name: heading });
      const roles = section.locator("[data-role]");

      await expect(roles).toHaveCount(2);

      const current = roles.first();

      await expect(current).toHaveAttribute("data-role", "esap-ai");
      await expect(current).toHaveAttribute("data-current", "true");
      await expect(current.getByRole("heading", { level: 3 })).toHaveText(title);
      await expect(current).toContainText("ESAP.AI");
      await expect(current).toContainText(currentLabel);

      const past = roles.nth(1);

      await expect(past).toHaveAttribute("data-current", "false");
      await expect(past.getByRole("heading", { level: 3 })).toHaveText(pastTitle);
      await expect(past).toContainText("BOOKIK");
      await expect(past).toContainText(period);
      await expect(past.getByRole("listitem")).toHaveCount(6);

      // Nothing waits on a script to appear.
      for (const role of [current, past]) {
        expect(await role.evaluate((element) => getComputedStyle(element).opacity)).toBe("1");
      }

      // The glance leads with the same role.
      await expect(page.locator("dl dd").first()).toContainText("ESAP.AI");
      await expect(page.locator("dl dd").first()).toContainText(title);

      await context.close();
    });
  }

  test("the experience comes before the CVs, and the shell's link lands on it", async ({ page }) => {
    await page.goto("/resume#experience");

    const experience = page.locator("#experience");

    await expect(experience).toBeInViewport();

    const [experienceBox, versionsBox] = await Promise.all([
      experience.boundingBox(),
      page.locator("#cv-versions").boundingBox()
    ]);

    expect(experienceBox!.y).toBeLessThan(versionsBox!.y);
  });

  for (const [path, now, role] of [
    ["/about", "Now", "Applied AI Engineer at ESAP.AI"],
    ["/ar/about", "الآن", "مهندس ذكاء اصطناعي تطبيقي في ESAP.AI"]
  ] as const) {
    test(`About names the role in the profile and ends the path on it: ${path}`, async ({ page }) => {
      await page.goto(path);

      const profile = page.locator(".sh-window dl").first();

      await expect(profile.locator("dt").first()).toHaveText(now);
      await expect(profile.locator("dd").first()).toHaveText(role);

      const stops = page.locator("section[aria-labelledby='path-title'] ol > li");

      await expect(stops).toHaveCount(4);
      await expect(stops.last()).toContainText(now);
      await expect(stops.last().getByRole("heading", { level: 3 })).toHaveText(role);
    });
  }

  test("the Arabic path sets «الآن» as Arabic, not as a Latin year", async ({ page }) => {
    await page.goto("/ar/about");

    const stamp = page.locator("section[aria-labelledby='path-title'] ol > li").last().locator("span[lang]").first();

    await expect(stamp).toHaveText("الآن");
    await expect(stamp).toHaveAttribute("lang", "ar");
    await expect(stamp).toHaveAttribute("dir", "rtl");
  });

  test("the opening's role line fits a 320px phone in both languages", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });

    for (const path of ["/", "/ar"]) {
      await page.goto(path);

      const role = hero(page).locator(".sh-role");
      const box = (await role.boundingBox())!;

      await expect(role).toContainText("ESAP.AI");
      expect(box.x, path).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width, path).toBeLessThanOrEqual(320);
    }
  });

  test("the shell lists the roles, current first", async ({ page }) => {
    await page.goto("/");

    const input = hero(page).getByRole("textbox", { name: "Type a command" });

    await expect(input).toBeEditable();
    await input.fill("experience");
    await input.press("Enter");

    const log = hero(page).getByRole("log", { name: "Terminal output" });

    await expect(log).toContainText("Applied AI Engineer — ESAP.AI");
    await expect(log).toContainText("AI Solutions Intern — BOOKIK");
    await expect(log.getByRole("link", { name: "More" })).toHaveAttribute("href", "/resume#experience");
  });

  test("the structured data names the employer", async ({ request }) => {
    const html = await (await request.get("/")).text();

    expect(html).toContain('"jobTitle":"Applied AI Engineer"');
    expect(html).toContain('"worksFor":{"@type":"Organization","name":"ESAP.AI"}');
  });
});
