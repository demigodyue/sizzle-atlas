// Writes the security headers as an nginx file: node scripts/nginx-headers.mjs <file>  (used by the Dockerfile)
import { writeFileSync } from "node:fs";
import { CSP_HEADER } from "../lib/csp.ts";
import { securityHeaders } from "./security-headers.mjs";

const lines = securityHeaders(CSP_HEADER).map(({ key, value }) => {
  if (/["$\\\n]/.test(value)) throw new Error(`${key} has a character nginx would misread`);
  return `add_header ${key} "${value}" always;`;
});
writeFileSync(process.argv[2], lines.join("\n") + "\n");
console.log(`${lines.length} security headers written`);
