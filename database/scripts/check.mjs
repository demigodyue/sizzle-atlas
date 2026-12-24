// npm run db:check: builds the database from nothing, in a temporary folder, the way a build does. It checks that
// - the migrations match schema.ts (nobody changed one and forgot the other)
// - the migrations and the recipe data go into an empty database, twice, without doubling anything
import { createClient } from "@libsql/client";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { cpSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const dir = mkdtempSync(join(tmpdir(), "sizzle-db-"));
const url = `file:${join(dir, "empty.db").replaceAll("\\", "/")}`;
const run = (command) => execSync(command, { encoding: "utf8", env: { ...process.env, DATABASE_URL: url, DATABASE_AUTH_TOKEN: "" } });
const kit = "node ../node_modules/drizzle-kit/bin.cjs";
let client;
try {
  // A copy of the migrations: drizzle-kit adds a file there when schema.ts has something new.
  const copy = `.check-${process.pid}`;
  cpSync("migrations", copy, { recursive: true });
  try {
    const before = readdirSync(copy).length;
    run(`${kit} generate --dialect turso --schema ./schema.ts --out ./${copy}`);
    assert.equal(readdirSync(copy).length, before, "schema.ts changed without a migration: run `npm run db:generate`");
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }

  const tables = ["cuisines", "recipes", "ingredients", "steps", "recipe_tags"];
  const count = async () => {
    client = createClient({ url });
    const rows = await Promise.all(tables.map((t) => client.execute(`select count(*) n from ${t}`)));
    client.close();
    return Object.fromEntries(tables.map((t, i) => [t, Number(rows[i].rows[0].n)]));
  };
  run("npm run setup");
  const first = await count();
  for (const t of tables) assert.ok(first[t] > 0, `${t} is empty`);
  run("npm run setup");
  assert.deepEqual(await count(), first, "adding the recipes a second time changed the numbers");
  const { recipesSeed } = await import(pathToFileURL(join(process.cwd(), "data", "recipes.seed.ts")).href);
  assert.equal(first.recipes, recipesSeed.length);
  console.log("Database OK:", Object.entries(first).map(([t, n]) => `${n} ${t}`).join(", "));
} finally {
  // Windows can keep the closed database locked until this process ends. A leftover temporary file isn't a failed check.
  try {
    rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  } catch (error) {
    console.warn(`Couldn't delete ${dir} (${error.code})`);
  }
}
