// Content Security Policy. It limits where the page may load code, images and connections from: this site, Unsplash
// photos, Google Fonts (Japanese mode) and, for accounts, Firebase Auth / Firestore and Google sign-in. 'unsafe-inline'
// is needed for Next's inline hydration scripts and inline styles (a static export can't use per-request nonces);
// everything else is an allow-list. Connections are limited to the three Firebase APIs the site uses.
//
// It is used twice: as a <meta> in every page (app/layout.tsx, production only; dev needs eval for fast refresh), which
// works on any static host, and as a real response header on AWS Amplify (scripts/build-aws.mjs → customHttp.yml).
// Only the header can forbid framing (frame-ancestors); a <meta> policy ignores it.
// App Check's reCAPTCHA (only when a site key is configured, lib/account/firebase-backend.ts) needs Google's
// reCAPTCHA script, frame and token endpoint.
import { ANALYTICS_TOKEN } from "./analytics.ts";
import { AUTH_EMULATOR, FIRESTORE_EMULATOR } from "./emulators.ts";

const appCheck = Boolean(process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY);
const recaptchaScript = appCheck ? ["https://www.google.com/recaptcha/", "https://www.gstatic.com/recaptcha/"] : [];
const recaptchaConnect = appCheck ? ["https://content-firebaseappcheck.googleapis.com", "https://www.google.com/recaptcha/"] : [];
const recaptchaFrame = appCheck ? ["https://www.google.com/recaptcha/", "https://recaptcha.google.com/recaptcha/"] : [];
// Cloudflare Web Analytics (only when a token is configured, lib/analytics.ts): its beacon script and where it reports.
const analytics = Boolean(ANALYTICS_TOKEN);
const analyticsScript = analytics ? ["https://static.cloudflareinsights.com"] : [];
const analyticsConnect = analytics ? ["https://cloudflareinsights.com"] : [];

// The local container signs in against the Firebase emulators (lib/emulators.ts) instead of Google.
const emulators = process.env.NEXT_PUBLIC_FIREBASE_EMULATORS === "1";
const emulatorConnect = emulators ? [AUTH_EMULATOR, `http://${FIRESTORE_EMULATOR.host}:${FIRESTORE_EMULATOR.port}`] : [];
const emulatorFrame = emulators ? [AUTH_EMULATOR] : [];

const policy = (extraConnect: string[]) =>
  [
    "default-src 'self'",
    ["script-src 'self' 'unsafe-inline' https://apis.google.com", ...recaptchaScript, ...analyticsScript].join(" "),
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "img-src 'self' data: blob: https://images.unsplash.com https://lh3.googleusercontent.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    [
      "connect-src 'self'",
      "https://identitytoolkit.googleapis.com",
      "https://securetoken.googleapis.com",
      "https://firestore.googleapis.com",
      "https://www.googleapis.com",
      "https://*.firebaseapp.com",
      ...recaptchaConnect,
      ...analyticsConnect,
      ...emulatorConnect,
      ...extraConnect,
    ].join(" "),
    ["frame-src https://*.firebaseapp.com https://accounts.google.com https://apis.google.com", ...recaptchaFrame, ...emulatorFrame].join(" "),
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");

/** The <meta> version. The ws:// entries let VS Code Live Server's reload socket through when opened locally. */
export const CSP = policy(["ws://127.0.0.1:*", "ws://localhost:*"]);

/**
 * The header version (AWS Amplify, nginx): no local sockets, upgrade any stray http:// request, forbid framing.
 * The local container is plain http://localhost, where upgrading would break some browsers, so it leaves that part out.
 */
export const CSP_HEADER = `${policy([])}${emulators ? "" : "; upgrade-insecure-requests"}; frame-ancestors 'none'`;
