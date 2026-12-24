import { expect, test } from "@playwright/test";

test("the first screen says what the site is and nothing blocks it", async ({ page, isMobile }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: /Cook \d+ famous dishes from \d+ cuisines/ })).toBeInViewport();
  await expect(page.locator(".hero-content p")).toBeInViewport();
  await expect(page.getByRole("main").getByRole("searchbox")).toBeInViewport();
  await expect(page.getByRole("link", { name: "Browse recipes" }).first()).toBeInViewport();
  if (isMobile) await expect(page.getByRole("button", { name: "Open menu" })).toContainText("Menu");

  // It scrolls straight away, and stays a short page.
  await page.evaluate(() => window.scrollTo(0, 600));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(300);
  expect(await page.evaluate(() => document.documentElement.scrollHeight / window.innerHeight)).toBeLessThan(8);
});

test("the home page search opens the matching recipes", async ({ page }) => {
  await page.goto("/");
  const main = page.getByRole("main");
  await main.getByRole("searchbox").fill("ramen");
  await main.getByRole("button", { name: "Search" }).click();
  await expect(page).toHaveURL(/\/recipes\/?\?q=ramen$/);
  await expect(page.getByRole("link", { name: /ramen/i }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: /margherita/i })).toHaveCount(0);
});

for (const width of [320, 360, 375]) {
  for (const locale of ["en-US", "ja-JP"]) {
    test(`the phone bar stays on one line and the text inside its panel at ${width}px (${locale})`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width, height: 740 }, locale });
      const page = await context.newPage();
      await page.goto("/");
      const got = await page.evaluate(() => {
        const circles = [...document.querySelectorAll<HTMLElement>("header .nav-circle")].filter((e) => e.offsetWidth > 0);
        const panel = document.querySelector("#hero-title")!.closest(".isolate")!.getBoundingClientRect();
        const inside = [...document.querySelectorAll(".hero-content > *")].every((e) => e.getBoundingClientRect().right <= panel.right);
        return { rows: new Set(circles.map((e) => Math.round(e.offsetTop))).size, inside, over: document.documentElement.scrollWidth - window.innerWidth };
      });
      expect(got).toEqual({ rows: 1, inside: true, over: 0 });
      await context.close();
    });
  }
}
