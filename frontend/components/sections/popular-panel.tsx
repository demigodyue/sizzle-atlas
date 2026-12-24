import Link from "next/link";
import { T } from "@/components/i18n";
import { TextLinkLine } from "@/components/motion/flip-face";
import { RecipeCard } from "@/components/recipe/recipe-card";
import type { RecipeCard as RecipeCardData } from "@/db/queries/recipes";

/** Popular dishes: eight ordinary recipe cards (six on phones), the same ones as on /recipes. */
export function PopularPanel({ recipes, total }: { recipes: RecipeCardData[]; total: number }) {
  return (
    <section aria-labelledby="popular-title" className="container-page py-16 lg:py-24">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-2 lg:mb-10">
        <h2 id="popular-title" className="section-title text-[clamp(2rem,4.6vw,4.25rem)] leading-[0.95]">
          <T en="Popular dishes" ja="人気の料理" />
        </h2>
        <Link href="/recipes" className="text-link py-3 text-sm">
          <T en={`See all ${total} recipes`} ja={`${total}品すべてを見る`} />
          <TextLinkLine />
        </Link>
      </div>
      <ul className="grid grid-cols-2 gap-3 max-[345px]:grid-cols-1 sm:gap-5 lg:grid-cols-4">
        {recipes.slice(0, 8).map((r, i) => (
          <li key={r.slug} className={i >= 6 ? "max-lg:hidden" : undefined}>
            <RecipeCard recipe={r} sizes="(min-width: 1024px) 23vw, 48vw" />
          </li>
        ))}
      </ul>
    </section>
  );
}
