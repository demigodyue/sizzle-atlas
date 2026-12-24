import Link from "next/link";
import type { CSSProperties } from "react";
import { T } from "@/components/i18n";
import { FlipFace, flipClass, TextLinkLine } from "@/components/motion/flip-face";
import { SectionArt } from "@/components/section-art";
import { HeroPot } from "./hero-pot";
import { HeroSearch } from "./hero-search";

/**
 * The first screen says what the site is and lets people start: one tomato poster with the promise, a search box and
 * the way to all recipes on the left, and the simmering pot on the right (below the text on phones). The text rises
 * with the page's usual load motion, all CSS; scrolling away lifts the pot's lid.
 */
export function Hero({ recipeCount, cuisineCount }: { recipeCount: number; cuisineCount: number }) {
  const at = (i: number) => ({ "--i": i }) as CSSProperties;
  return (
    <section aria-labelledby="hero-title" className="flex flex-col px-3 pt-24 pb-3 sm:px-6 lg:min-h-svh lg:px-8 lg:pt-26 lg:pb-6">
      <div className="bg-dot text-dot-foreground relative isolate grid flex-1 grid-cols-[minmax(0,1fr)] overflow-hidden rounded-3xl lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)]">
        <div className="art-clear">
          <SectionArt offset={0} />
        </div>
        <div className="hero-content flex flex-col justify-center px-5 pt-9 sm:px-10 sm:pt-14 lg:py-14 lg:pr-4 lg:pl-[clamp(2.5rem,5vw,5.5rem)]">
          <h1 id="hero-title" className="load-stagger max-w-[13ch] text-[clamp(2.125rem,5vw,4.5rem)] leading-[0.98] text-balance text-current" style={at(0)}>
            <T en={`Cook ${recipeCount} famous dishes from ${cuisineCount} cuisines`} ja={`世界の名物料理${recipeCount}品を、おうちで`} />
          </h1>
          <p className="load-stagger mt-5 max-w-[44ch] text-base leading-relaxed sm:text-lg" style={at(1)}>
            <T
              en="Sizzle Atlas is a free recipe site. Every dish comes with real ingredients, honest timings and steps you can follow while you cook."
              ja="Sizzle Atlasは無料のレシピサイトです。本物の材料、正確な時間、料理しながら追える手順を、すべての料理に。"
            />
          </p>
          <div className="load-stagger mt-7" style={at(2)}>
            <HeroSearch />
          </div>
          <div className="load-stagger mt-5 flex flex-wrap items-center gap-x-6 gap-y-2" style={at(3)}>
            <Link href="/recipes" data-accent="yellow" className={flipClass()}>
              <FlipFace>
                <T en="Browse recipes" ja="レシピを見る" />
              </FlipFace>
            </Link>
            <Link href="/recipes?time=under-30" className="text-link py-3 text-sm">
              <T en="Ready in 30 minutes" ja="30分以内で作れる" />
              <TextLinkLine />
            </Link>
          </div>
        </div>
        <div className="h-[clamp(15rem,40svh,22rem)] lg:h-auto lg:min-h-[30rem]">
          <HeroPot />
        </div>
      </div>
    </section>
  );
}
