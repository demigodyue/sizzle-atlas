"use client";

import Link from "next/link";
import { useRef, type CSSProperties } from "react";
import { Minutes, T } from "@/components/i18n";
import { LImage } from "@/components/i18n-image";
import type { RecipeCard } from "@/db/queries/recipes";

/**
 * Trending dishes on a turning table (a lazy Susan): the section pins, and scrolling turns one big round table so each
 * dish comes to the middle in turn, its name under the plate. The whole table is one element turned by a CSS scroll
 * timeline (see "Trending" in globals.css), so the graphics card does the work. Tabbing to a dish turns the table to it.
 * Reduced motion, or a browser without scroll timelines: the same dishes in a row you can swipe.
 */
export function TrendingPanel({ recipes }: { recipes: RecipeCard[] }) {
  const section = useRef<HTMLElement>(null);

  const turnTo = (i: number) => {
    const el = section.current;
    if (!el || el.offsetHeight < window.innerHeight * 1.5) return; // the plain row
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (el.offsetHeight - window.innerHeight) * (i / Math.max(recipes.length - 1, 1)), behavior: "instant" });
  };

  return (
    <section
      ref={section}
      aria-labelledby="trending-title"
      className="turntable relative"
      style={{ "--n": recipes.length } as CSSProperties}
    >
      <div className="turntable__stage">
        <h2 id="trending-title" className="home-title turntable__title">
          <T en="Trending this week" ja="今週の人気" />
        </h2>
        <span aria-hidden className="turntable__top" />
        <ol className="turntable__wheel">
          {recipes.map((r, i) => (
            <li key={r.slug} style={{ "--k": i } as CSSProperties}>
              <Link
                href={`/recipes/${r.slug}`}
                data-cursor="View recipe"
                onFocus={(e) => e.currentTarget.matches(":focus-visible") && turnTo(i)}
                className="turntable__dish"
              >
                <span className="turntable__plate">
                  <LImage src={r.image} alt={r.imageAlt} altJa={r.ja.imageAlt} fill sizes="(min-width: 1024px) 28vw, 78vw" className="object-cover" />
                </span>
                <span className="turntable__name font-display">
                  <T en={r.title} ja={r.ja.title} />
                </span>
                <span className="text-sm">
                  <T en={r.cuisineName} ja={r.ja.cuisineName} />, <Minutes m={r.totalMinutes} />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
