import Link from "next/link";
import type { CSSProperties } from "react";
import { Minutes, T } from "@/components/i18n";
import { LImage } from "@/components/i18n-image";
import { TextLinkLine } from "@/components/motion/flip-face";
import { SectionArt } from "@/components/section-art";
import type { RecipeCard } from "@/db/queries/recipes";

const LIMIT = 30;

/** A kitchen timer. The coloured sector and the hand are plain elements turned by the scroll; the face is a drawing. */
function Dial() {
  return (
    <div aria-hidden className="dial">
      <span className="dial__window">
        <span className="dial__sector" />
      </span>
      <svg viewBox="0 0 200 200" className="dial__face">
        {Array.from({ length: 60 }, (_, i) => (
          <line key={i} x1="100" x2="100" y1="8" y2={i % 5 ? 13 : 20} strokeWidth={i % 5 ? 1.2 : 3} transform={`rotate(${i * 6} 100 100)`} />
        ))}
        {[0, 15, 30, 45].map((m) => {
          const a = (m / 60) * Math.PI * 2;
          return (
            <text key={m} x={(100 + Math.sin(a) * 64).toFixed(1)} y={(100 - Math.cos(a) * 64 + 7).toFixed(1)}>
              {m}
            </text>
          );
        })}
      </svg>
      <span className="dial__hand" />
      <span className="dial__knob" />
    </div>
  );
}

/**
 * Quick meals against the clock: the section pins, scrolling runs a kitchen timer from 0 to 30 minutes, and each dish
 * lands in its place at the minute it would be ready. CSS scroll timelines only ("Quick meals" in globals.css).
 * Reduced motion, or no scroll timelines: the timer at 30 and all dishes in place.
 */
export function QuickPanel({ recipes }: { recipes: RecipeCard[] }) {
  const tiles = recipes.slice(0, 4);
  // When each dish lands, in % of the pinned scroll: the timer runs from 5% to 85%; dishes of equal time follow each other.
  const landsAt = (i: number) => {
    const ties = tiles.slice(0, i).filter((r) => r.totalMinutes === tiles[i].totalMinutes).length;
    return Math.round(5 + (tiles[i].totalMinutes / LIMIT) * 80 + ties * 5);
  };

  return (
    <section aria-labelledby="quick-title" className="timer bg-card text-card-foreground relative isolate">
      <SectionArt offset={2400} />
      <div className="timer__stage container-page">
        <div className="timer__head">
          <h2 id="quick-title" className="home-title">
            <T en="Dinner in 30 minutes" ja="30分で晩ごはん" />
          </h2>
          <Dial />
          <div className="timer__text">
            <p className="text-muted-foreground max-w-sm text-[0.9375rem] leading-relaxed">
              <T
                en="Weeknight dinners under 30 minutes, start to finish, prep included."
                ja="下ごしらえも含めて、最初から最後まで30分以内の平日ディナー。"
              />
            </p>
            <Link href="/recipes?time=under-30" className="text-link mt-1 py-2 text-sm">
              <T en="See all quick meals" ja="時短ごはんをすべて見る" />
              <TextLinkLine />
            </Link>
          </div>
        </div>
        <ul className="timer__grid">
          {tiles.map((r, i) => (
            <li key={r.slug} className="timer__slot" style={{ "--at": `${landsAt(i)}%`, "--from": `${landsAt(i) - 22}%`, "--lean": `${[-9, 7, 8, -7][i]}deg` } as CSSProperties}>
              <Link href={`/recipes/${r.slug}`} data-cursor="View recipe" className="quick-tile timer__tile">
                <LImage src={r.image} alt={r.imageAlt} altJa={r.ja.imageAlt} fill sizes="(min-width: 1024px) 30vw, 46vw" className="object-cover" />
                <span className="bg-card text-card-foreground absolute inset-x-2 bottom-2 flex flex-col items-start gap-0.5 rounded-xl px-3 py-1.5 sm:inset-x-3 sm:bottom-3 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
                  <span className="font-display line-clamp-2 text-sm leading-tight uppercase">
                    <T en={r.title} ja={r.ja.title} />
                  </span>
                  <span className="shrink-0 text-xs font-medium">
                    <Minutes m={r.totalMinutes} />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
