import { expect, test, type Page } from "@playwright/test";

// Only against the running containers (SITE=http://localhost:8080): real Firebase code, talking to the emulators.
test.skip(!process.env.SITE, "needs the containers");

const PROJECT = "demo-sizzle-atlas";
const password = (page: Page) => page.getByRole("textbox", { name: "Password", exact: true });

test("an account made in the browser is saved in the emulators, and never reaches the real Firebase", async ({ page, request }, info) => {
  const real: string[] = [];
  page.on("request", (r) => {
    if (/(identitytoolkit|securetoken|firestore|firebaseinstallations)\.googleapis\.com|firebaseapp\.com/.test(new URL(r.url()).host)) real.push(r.url());
  });
  const problems: string[] = [];
  page.on("console", (m) => m.type() === "error" && /Content.Security.Policy/i.test(m.text()) && problems.push(m.text()));

  const email = `aiko-${info.project.name}-${Date.now()}@example.com`;
  await page.goto("/account/");
  await page.getByRole("radio", { name: "Create account" }).click();
  await page.getByLabel("Your name").fill("Aiko");
  await page.getByLabel("Email").fill(email);
  await password(page).fill("dumplings");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("heading", { name: "Hello, Aiko" })).toBeVisible();

  await page.goto("/recipes/pho-bo/");
  const save = page.getByRole("button", { name: "Save recipe" });
  await expect(save).toBeEnabled();
  await save.click();
  await expect(page.getByRole("button", { name: "Saved" })).toBeVisible();

  // Look inside the emulators as an administrator ("Bearer owner" only works there).
  const owner = { Authorization: "Bearer owner" };
  const found = await request.post(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts:lookup`, { headers: owner, data: { email: [email] } });
  const uid = (await found.json()).users[0].localId as string;
  const document = `http://127.0.0.1:8085/v1/projects/${PROJECT}/databases/(default)/documents/users/${uid}`;
  await expect
    .poll(async () => JSON.stringify((await (await request.get(document, { headers: owner })).json()).fields?.favorites ?? null))
    .toContain("pho-bo");
  // The rules are on: without signing in, nobody can read it.
  expect((await request.get(document)).status()).toBe(403);

  await page.goto("/account/");
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("radio", { name: "Sign in" })).toBeVisible();
  await page.getByLabel("Email").fill(email);
  await password(page).fill("dumplings");
  await page.getByRole("button", { name: "Sign in" }).last().click();
  await expect(page.getByRole("heading", { name: "Hello, Aiko" })).toBeVisible();
  await page.goto("/favorites/");
  await expect(page.getByRole("link", { name: "Phở Bò" })).toBeVisible();

  expect(real).toEqual([]);
  expect(problems).toEqual([]);
});
