"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { isKeptAwake, setSleeper } from "@/lib/rest";

/**
 * Lets every tall section rest while it is off the screen (content-visibility: auto): the browser then neither styles,
 * animates nor draws it, which is what keeps scrolling at the screen's full speed on a page this long. Each section's
 * real height is measured first and kept as its placeholder size, so nothing moves and the scrollbar stays true.
 * Search, screen readers and Tab still reach the resting content. Page transitions wake everything first (lib/rest.ts).
 * The footer stays awake: it is cheap, and its theme switch changes its height once it has started.
 */
export function OffscreenRest() {
  const pathname = usePathname();

  useEffect(() => {
    let timer = 0;
    let width = 0;
    let resting: HTMLElement[] = [];
    const wake = () => {
      resting.forEach((el) => {
        el.removeAttribute("data-rest");
        el.style.containIntrinsicBlockSize = "";
      });
      resting = [];
    };
    const rest = () => {
      if (isKeptAwake()) return; // asked again when the transition ends
      wake();
      width = window.innerWidth;
      const all = Array.from(document.querySelectorAll<HTMLElement>("main > *"));
      // The placeholder is the size of the content box, so the section's own padding and border come off.
      const sized = all
        .map((el) => {
          const c = getComputedStyle(el);
          const edges = [c.paddingTop, c.paddingBottom, c.borderTopWidth, c.borderBottomWidth].reduce((sum, v) => sum + parseFloat(v), 0);
          return [el, el.getBoundingClientRect().height - edges] as const;
        })
        .filter(([, h]) => h > 150);
      if (sized.length < 3) return;
      for (const [el, h] of sized) {
        el.style.containIntrinsicBlockSize = `auto ${h.toFixed(2)}px`;
        el.dataset.rest = "";
      }
      resting = sized.map(([el]) => el);
    };
    const later = (ms: number) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(rest, ms);
    };
    // Phones fire resize whenever the address bar hides; only a new width changes the layout.
    const onResize = () => {
      if (window.innerWidth !== width) later(250);
    };
    const onLang = () => later(250);
    const onFonts = () => later(250);
    void document.fonts.ready.then(() => later(300));
    // A font that arrives late changes the height of text that was already measured.
    document.fonts.addEventListener("loadingdone", onFonts);
    setSleeper({ wake, rest: () => later(250) });
    window.addEventListener("resize", onResize);
    window.addEventListener("wp:lang", onLang);
    return () => {
      setSleeper(undefined);
      window.clearTimeout(timer);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("wp:lang", onLang);
      document.fonts.removeEventListener("loadingdone", onFonts);
      wake();
    };
  }, [pathname]);

  return null;
}
