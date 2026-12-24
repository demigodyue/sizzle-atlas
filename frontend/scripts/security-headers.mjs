// The security headers every page is sent with, in one place: build-aws.mjs writes them for AWS Amplify (the live site)
// and nginx-headers.mjs for the nginx container. The Content Security Policy itself is in lib/csp.ts.
export const HASHED_FILES_CACHE = "public, max-age=31536000, immutable";

export const securityHeaders = (csp) => [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
  {
    key: "Cross-Origin-Opener-Policy",
    value: "same-origin-allow-popups",
    note: "Keeps other sites from scripting this window, but lets the Google sign-in popup report back.",
  },
  { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
];
