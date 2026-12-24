import type { Metadata } from "next";
import { DishStage } from "@/components/sections/dish-stage";
import { DishMarquee } from "@/components/sections/dish-marquee";
import { Hero } from "@/components/sections/hero";
import { CuisinePanel } from "@/components/sections/cuisine-panel";
import { AboutPanel, CtaPanel } from "@/components/sections/home-panels";
import { QuickPanel } from "@/components/sections/quick-panel";
import { TrendingPanel } from "@/components/sections/trending-panel";
import { db } from "@/db/db";
import { listCuisines } from "@/db/queries/cuisines";
import { listQuickRecipes, listTrendingRecipes, searchRecipes } from "@/db/queries/recipes";

// Title and description come from app/layout.tsx; the home page only adds its own canonical URL.
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const [trending, cuisines, quick, all] = await Promise.all([
    listTrendingRecipes(db, 8),
    listCuisines(db),
    listQuickRecipes(db, 30, 4),
    searchRecipes(db, { cuisine: [], vegetarian: false }),
  ]);

  return (
    <>
      <Hero
        recipeCount={all.length}
        cuisineCount={cuisines.length}
        recipes={trending}
        allMinutes={all.map((r) => r.totalMinutes)}
        cuisines={cuisines}
      />
      <DishMarquee items={all.map((r) => ({ en: r.title, ja: r.ja.title }))} />
      <DishStage href="/recipes/butter-chicken" />
      <AboutPanel recipes={all} cuisineCount={cuisines.length} />
      {/* After About each section has its own scroll motion: sliding headline, card stack, photo zoom-out, stove. */}
      <TrendingPanel recipes={trending} />
      <CuisinePanel cuisines={cuisines} />
      <QuickPanel recipes={quick} />
      <CtaPanel />
    </>
  );
}
