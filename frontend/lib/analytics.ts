// Cloudflare Web Analytics: cookieless visitor counts (pages, referrers, countries, devices, Core Web Vitals), so no
// consent banner is needed. Off unless NEXT_PUBLIC_CF_ANALYTICS_TOKEN is set at build time (Cloudflare dashboard →
// Analytics & Logs → Web Analytics → Add a site → the token in the snippet). lib/csp.ts allows its script and endpoint
// only when this is on; app/layout.tsx adds the beacon; app/privacy/page.tsx mentions it.
//
// The token is public (it's in every page) but must look like one: anything else is ignored rather than injected.
const raw = (process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN ?? "").trim();
export const ANALYTICS_TOKEN = /^[a-f0-9]{32}$/i.test(raw) ? raw : "";

/** The beacon's settings. `spa` makes it count client-side page changes (the page swing), not only full loads. */
export const analyticsBeacon = () => JSON.stringify({ token: ANALYTICS_TOKEN, spa: true });
