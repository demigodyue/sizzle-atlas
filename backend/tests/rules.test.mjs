// Tests firestore.rules in the Firestore emulator (never the real database): npm run test:rules in the top folder.
import { assertFails, assertSucceeds, initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { collection, deleteDoc, deleteField, doc, getDoc, getDocs, serverTimestamp, setDoc, Timestamp, updateDoc } from "firebase/firestore";
import { readFileSync } from "node:fs";
import { after, before, beforeEach, describe, it } from "node:test";

const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST ?? "").split(":");
if (!port) throw new Error("No emulator: these tests only run inside `firebase emulators:exec`.");

let env;
let aiko, ben, visitor;
const mine = (db = aiko, uid = "aiko") => doc(db, "users", uid);

before(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-sizzle-atlas",
    firestore: { host, port: Number(port), rules: readFileSync(new URL("../firestore.rules", import.meta.url), "utf8") },
  });
  aiko = env.authenticatedContext("aiko").firestore();
  ben = env.authenticatedContext("ben").firestore();
  visitor = env.unauthenticatedContext().firestore();
});
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled((c) => setDoc(doc(c.firestore(), "users", "aiko"), { name: "Aiko", favorites: ["pho-bo"], createdAt: Timestamp.fromMillis(1000) }));
});
after(() => env?.cleanup());

describe("whose data it is", () => {
  it("you can read, change and delete your own", async () => {
    await assertSucceeds(getDoc(mine()));
    await assertSucceeds(setDoc(mine(), { ratings: { "pho-bo": 5 }, updatedAt: serverTimestamp() }, { merge: true }));
    await assertSucceeds(deleteDoc(mine()));
  });
  it("you can create your own", () => assertSucceeds(setDoc(mine(ben, "ben"), { name: "Ben", createdAt: serverTimestamp() })));
  for (const [who, db] of [["another person", () => ben], ["someone not signed in", () => visitor]]) {
    it(`${who} can't read, change, create or delete it`, async () => {
      await assertFails(getDoc(mine(db())));
      await assertFails(setDoc(mine(db()), { name: "Hacked" }, { merge: true }));
      await assertFails(setDoc(mine(db(), "carla"), { name: "Fake" }));
      await assertFails(deleteDoc(mine(db())));
    });
  }
  it("nobody can list the accounts", async () => {
    await assertFails(getDocs(collection(aiko, "users")));
    await assertFails(getDocs(collection(visitor, "users")));
  });
  it("nothing else in the database can be reached", async () => {
    await assertFails(getDoc(doc(aiko, "settings", "site")));
    await assertFails(setDoc(doc(aiko, "settings", "site"), { a: 1 }));
    await assertFails(setDoc(doc(aiko, "users", "aiko", "more", "x"), { a: 1 }));
  });
});

describe("good data is accepted", () => {
  const good = {
    "a name of 60 letters": { name: "x".repeat(60) },
    "several saved recipes": { favorites: ["pho-bo", "churros", "pad-thai"] },
    "nothing saved": { favorites: [], ratings: {} },
    "1 to 5 stars": { ratings: { "pho-bo": 1, churros: 2, "pad-thai": 3, hummus: 4, falafel: 5 } },
    "the Google picture": { avatar: "google" },
    "a food picture": { avatar: "preset:ramen" },
    "a small photo": { avatar: "data:image/webp;base64,AAAA" },
  };
  for (const [what, data] of Object.entries(good)) it(what, () => assertSucceeds(setDoc(mine(), data, { merge: true })));
});

describe("bad data is refused", () => {
  const bad = {
    "an unknown field": { admin: true },
    "a name that is too long": { name: "x".repeat(61) },
    "a name that isn't text": { name: 5 },
    "an unknown recipe": { favorites: ["not-a-recipe"] },
    "the same recipe twice": { favorites: ["pho-bo", "pho-bo"] },
    "saved recipes that aren't a list": { favorites: "pho-bo" },
    "0 stars": { ratings: { "pho-bo": 0 } },
    "6 stars": { ratings: { "pho-bo": 6 } },
    "half a star": { ratings: { "pho-bo": 4.5 } },
    "stars as text": { ratings: { "pho-bo": "5" } },
    "stars for an unknown recipe": { ratings: { "not-a-recipe": 5 } },
    "an unknown food picture": { avatar: "preset:burger" },
    "a picture from another website": { avatar: "https://example.com/me.png" },
    "a picture that could hold a script": { avatar: "data:image/svg+xml;base64,AAAA" },
    "a photo that is too big": { avatar: `data:image/webp;base64,${"A".repeat(60_000)}` },
    "a made-up creation date": { createdAt: Timestamp.fromMillis(5000) },
    "a made-up change date": { updatedAt: Timestamp.fromMillis(5000) },
  };
  for (const [what, data] of Object.entries(bad)) {
    it(`${what}, when changing`, () => assertFails(setDoc(mine(), data, { merge: true })));
    it(`${what}, when creating`, () => assertFails(setDoc(mine(ben, "ben"), data)));
  }
  it("removing a field is still fine", () => assertSucceeds(updateDoc(mine(), { favorites: deleteField() })));
});
