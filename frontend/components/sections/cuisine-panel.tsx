import Link from "next/link";
import type { CSSProperties } from "react";
import { T } from "@/components/i18n";
import { LImage } from "@/components/i18n-image";
import { SectionArt } from "@/components/section-art";
import type { CuisineSummary } from "@/db/queries/cuisines";

/**
 * The cuisines as postcards lying face down, the country written on the back. As the section scrolls into place they
 * turn over one after another to show the photo: 6 × 2 on large screens, 3 × 4 on phones. A CSS scroll timeline per
 * card ("Cuisines" in globals.css). Reduced motion, or no scroll timelines: all of them face up.
 */
export function CuisinePanel({ cuisines }: { cuisines: CuisineSummary[] }) {
  return (
    <section id="cuisines" aria-labelledby="cuisines-title" className="room postcards relative isolate scroll-mt-0">
      <SectionArt offset={1200} />
      <div className="postcards__stage container-page">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-2">
          <h2 id="cuisines-title" className="home-title">
            <T
              en={
                <>
                  Explore by <em>cuisine</em>
                </>
              }
              ja={
                <>
                  <em>国</em>から探す
                </>
              }
            />
          </h2>
          <p className="text-muted-foreground max-w-xs pb-1 text-[0.9375rem] leading-relaxed max-sm:hidden">
            <T
              en={`${cuisines.length} kitchens, from Kathmandu street stalls to Parisian bakeries.`}
              ja={`カトマンズの屋台からパリのパン屋まで、${cuisines.length}の食文化。`}
            />
          </p>
        </div>
        <ul className="postcards__grid">
          {cuisines.map((c, i) => (
            <li key={c.slug} className="postcard" style={{ "--k": i } as CSSProperties}>
              <div className="postcard__turn">
                <Link href={`/cuisine/${c.slug}`} data-cursor="Explore" className="cuisine-card postcard__face">
                  <span className="cuisine-card__photo">
                    <LImage src={c.image} alt={c.imageAlt} altJa={c.ja.imageAlt} fill sizes="(min-width: 1024px) 16vw, 32vw" className="object-cover" />
                  </span>
                  <span className="cuisine-card__meta">
                    <span className="cuisine-card__name font-display block text-balance text-[clamp(0.8rem,1.15vw,1.2rem)] leading-none uppercase">
                      <T en={c.name} ja={c.ja.name} />
                    </span>
                    <span className="mt-1.5 hidden text-xs sm:block">
                      <T en={`${c.recipeCount} ${c.recipeCount === 1 ? "recipe" : "recipes"}`} ja={`${c.recipeCount}品`} />
                    </span>
                  </span>
                </Link>
                <span aria-hidden className="postcard__face postcard__back">
                  <span className="postcard__stamp">{c.emoji}</span>
                  <span className="font-display text-[clamp(0.8rem,1.3vw,1.35rem)] leading-tight text-balance uppercase">
                    <T en={c.country} ja={c.ja.country} />
                  </span>
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
