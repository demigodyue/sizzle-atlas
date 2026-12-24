"use client";

import { Search } from "lucide-react";
import { useT } from "@/lib/lang";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** The first screen's search box. A plain form, so it already works before the page's scripts have started. */
export function HeroSearch() {
  const t = useT();
  return (
    <form
      role="search"
      action={`${BASE}/recipes/`}
      className="bg-card text-card-foreground flex w-full max-w-[30rem] items-center gap-3 rounded-full p-1.5 pl-5 focus-within:outline-2 focus-within:outline-offset-3 focus-within:outline-current"
    >
      <Search className="size-5 shrink-0" strokeWidth={1.75} aria-hidden />
      <input
        type="search"
        name="q"
        required
        maxLength={80}
        autoComplete="off"
        enterKeyHint="search"
        aria-label={t("Search by dish, ingredient or country", "料理名・材料・国で検索")}
        placeholder={t("Dish or country", "料理名・国名")}
        className="placeholder:text-card-foreground/75 min-w-0 flex-1 bg-transparent text-base outline-none"
      />
      <button
        type="submit"
        className="bg-primary text-primary-foreground hover-fine:opacity-90 min-h-11 shrink-0 rounded-full px-5 text-sm font-medium transition-[opacity,scale] active:scale-[0.97]"
      >
        {t("Search", "検索")}
      </button>
    </form>
  );
}
