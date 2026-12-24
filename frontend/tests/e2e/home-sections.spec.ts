import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("wp-intro-skip", "1"));
});

test("the trending table turns with the scroll, and Tab brings a dish to the middle", async ({ page }) => {
  await page.goto("/");
  const dishes = page.locator(".turntable__dish");
  await expect(dishes).toHaveCount(8);
  await page.locator("main > .tonight[data-rest]").waitFor({ state: "attached" });
  const middleGap = (i: number) =>
    dishes.nth(i).evaluate((el) => {
      const r = el.querySelector(".turntable__plate")!.getBoundingClientRect();
      return Math.abs(r.left + r.width / 2 - document.documentElement.clientWidth / 2);
    });
  await dishes.nth(0).focus();
  await page.keyboard.press("Tab");
  await expect(dishes.nth(1)).toBeFocused();
  await expect.poll(() => middleGap(1)).toBeLessThan(12);
  for (let i = 0; i < 6; i++) await page.keyboard.press("Tab");
  await expect(dishes.nth(7)).toBeFocused();
  await expect.poll(() => middleGap(7)).toBeLessThan(12);
});

test("resting sections keep their exact height, so the page never jumps", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(600); // a late font is measured again after 250 ms
  await page.locator("main > .tonight[data-rest]").waitFor({ state: "attached" });
  const wrong = await page.evaluate(() => {
    const all = [...document.querySelectorAll<HTMLElement>("main > *")];
    const heights = () => all.map((el) => el.getBoundingClientRect().height);
    const resting = heights();
    all.forEach((el) => el.removeAttribute("data-rest"));
    const awake = heights();
    return all.map((el, i) => `${el.getAttribute("aria-labelledby") ?? el.tagName}: ${resting[i]} / ${awake[i]}`).filter((_, i) => Math.abs(resting[i] - awake[i]) > 1);
  });
  expect(wrong).toEqual([]);
});

test("reduced motion shows every section finished", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator(".postcard a")).toHaveCount(12);
  await expect(page.locator(".postcard__back").first()).toBeHidden();
  await page.locator(".timer").scrollIntoViewIfNeeded();
  for (const tile of await page.locator(".timer__tile").all()) expect(await tile.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
  await context.close();
});

// Chromium crashes the tab if a view transition captures resting sections; lib/rest.ts wakes them first.
for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test(`leaving the home page and switching language with resting sections works (${reducedMotion})`, async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion });
    const page = await context.newPage();
    await page.addInitScript(() => localStorage.setItem("wp-intro-skip", "1"));
    await page.goto("/");
    const resting = page.locator("main > .tonight[data-rest]");
    await resting.waitFor({ state: "attached" });
    await page.getByRole("button", { name: /日本語|Japanese/ }).first().click();
    await expect(page.locator("html")).toHaveAttribute("data-lang", "ja");
    await resting.waitFor({ state: "attached" });
    await page.getByRole("link", { name: "レシピを見る" }).first().click();
    await expect(page).toHaveURL(/\/recipes\/?$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await context.close();
  });
}
