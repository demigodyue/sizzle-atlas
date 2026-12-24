/**
 * Lets page transitions keep every section awake. Chromium crashes the tab when a view transition captures a page with
 * resting (content-visibility: auto) sections, so whoever starts one calls `keepAwake()` first and the returned
 * function once it has finished. OffscreenRest does the waking and resting.
 */
type Sleeper = { wake: () => void; rest: () => void };
let sleeper: Sleeper | undefined;
let holds = 0;

export const isKeptAwake = () => holds > 0;

export function setSleeper(next: Sleeper | undefined) {
  sleeper = next;
}

export function keepAwake() {
  holds++;
  sleeper?.wake();
  let held = true;
  return () => {
    if (!held) return;
    held = false;
    holds--;
    if (!holds) sleeper?.rest();
  };
}
