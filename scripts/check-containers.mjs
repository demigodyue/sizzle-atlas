// npm run test:containers: with the containers running, checks the headers, addresses, speed limit and locks.
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { securityHeaders } from "../frontend/scripts/security-headers.mjs";

const site = process.env.SITE ?? "http://localhost:8080";
const docker = process.env.DOCKER ?? "docker"; // DOCKER="wsl -d Ubuntu -u root -- docker" on Windows without Docker Desktop
const sh = (command) => execSync(command, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const get = (path) => fetch(site + path, { redirect: "manual" });
const check = async (name, run) => {
  await run();
  console.log("ok  " + name);
};

const LOCAL = / http:\/\/127\.0\.0\.1:(9099|8085)/g;
await check("same security headers as the live site, on pages, files and errors", async () => {
  // The live policy, from the module that writes it for Amplify (with no optional services switched on).
  const { CSP_HEADER } = await import("../frontend/lib/csp.ts");
  const live = CSP_HEADER.replace("; upgrade-insecure-requests", "");
  const script = /\/_next\/static\/[^"]+\.js/.exec(await (await get("/")).text())[0];
  for (const [path, status] of [["/", 200], ["/recipes/pho-bo/", 200], [script, 200], ["/nope/", 404]]) {
    const r = await get(path);
    assert.equal(r.status, status, path);
    for (const { key, value } of securityHeaders(live)) assert.equal(r.headers.get(key)?.replace(LOCAL, ""), value, `${key} on ${path}`);
    assert.ok(!/\d/.test(r.headers.get("server") ?? ""), "the nginx version shows");
  }
});
await check("addresses work as on the live site", async () => {
  const r = await get("/recipes");
  assert.equal(r.status, 301);
  assert.equal(r.headers.get("location"), "/recipes/");
  assert.match(await (await get("/nope/")).text(), /<html/);
  for (const path of ["/.env", "/.env.local", "/.git/config", "/package.json", "/world-plate.db", "/firestore.rules"]) assert.equal((await get(path)).status, 404, path);
});
await check("containers are locked down", () => {
  const project = sh(`${docker} compose ps --format json`).split("\n").map((line) => JSON.parse(line));
  assert.equal(project.length, 2);
  for (const { Name, Service } of project) {
    const [c] = JSON.parse(sh(`${docker} inspect ${Name}`));
    assert.equal(c.HostConfig.ReadonlyRootfs, true, `${Service} can be written to`);
    assert.deepEqual(c.HostConfig.CapDrop, ["ALL"]);
    assert.ok(!c.HostConfig.CapAdd?.length && !c.HostConfig.Privileged);
    assert.ok(c.HostConfig.SecurityOpt.includes("no-new-privileges:true"));
    assert.ok(!["", "0", "root"].includes(c.Config.User), `${Service} runs as root`);
    for (const ports of Object.values(c.HostConfig.PortBindings)) for (const p of ports) assert.equal(p.HostIp, "127.0.0.1", `${Service} is open to other computers`);
  }
});
await check("containers can't reach the internet", () => {
  const code = "fetch('https://1.1.1.1',{signal:AbortSignal.timeout(4000)}).then(()=>console.log('open'),()=>console.log('closed'))";
  assert.equal(sh(`${docker} compose exec -T backend node -e "${code}"`), "closed");
});
await check("one visitor can't send too many requests", async () => {
  const codes = (await Promise.all(Array.from({ length: 1500 }, () => get("/robots.txt").then((r) => r.status)))).reduce((n, s) => ({ ...n, [s]: (n[s] ?? 0) + 1 }), {});
  assert.ok(codes[429] > 0 && codes[200] >= 100, JSON.stringify(codes));
  await new Promise((r) => setTimeout(r, 1500));
  assert.equal((await get("/robots.txt")).status, 200, "still blocked after a pause");
});
console.log("All container checks passed");
