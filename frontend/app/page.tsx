import type { Metadata } from "next";
import { CuisinePanel } from "@/components/sections/cuisine-panel";
import { HelpPanel } from "@/components/sections/help-panel";
import { Hero } from "@/components/sections/hero";
import { PopularPanel } from "@/components/sections/popular-panel";
import { db } from "@/db/db";
import { listCuisines } from "@/db/queries/cuisines";
import { listTrendingRecipes, searchRecipes } from "@/db/queries/recipes";

// Title and description come from app/layout.tsx; the home page only adds its own canonical URL.
export const metadata: Metadata = { alternates: { canonical: "/" } };

/** What it is, what to cook, where it comes from, how it helps: in that order, in about five screens. */
export default async function HomePage() {
  const [popular, cuisines, all] = await Promise.all([
    listTrendingRecipes(db, 8),
    listCuisines(db),
    searchRecipes(db, { cuisine: [], vegetarian: false }),
  ]);

  return (
    <>
      <Hero recipeCount={all.length} cuisineCount={cuisines.length} />
      <PopularPanel recipes={popular} total={all.length} />
      <CuisinePanel cuisines={cuisines} />
      <HelpPanel />
    </>
  );
}
