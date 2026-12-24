import { describe, expect, it } from "vitest";
import { recipeCategory } from "@/lib/json-ld";
import { absoluteUrl, site } from "@/lib/site";

describe("absoluteUrl", () => {
  it("adds the trailing slash the static export serves to page paths", () => {
    expect(absoluteUrl("/")).toBe(`${site.url}/`);
    expect(absoluteUrl("/recipes")).toBe(`${site.url}/recipes/`);
    expect(absoluteUrl("recipes/churros")).toBe(`${site.url}/recipes/churros/`);
    expect(absoluteUrl("/recipes/churros/")).toBe(`${site.url}/recipes/churros/`);
  });

  it("keeps a hash or query after the slash", () => {
    expect(absoluteUrl("/recipes/churros#step-2")).toBe(`${site.url}/recipes/churros/#step-2`);
    expect(absoluteUrl("/recipes?q=ramen")).toBe(`${site.url}/recipes/?q=ramen`);
  });

  it("leaves file paths alone", () => {
    expect(absoluteUrl("/sitemap.xml")).toBe(`${site.url}/sitemap.xml`);
    expect(absoluteUrl("/opengraph-image.png")).toBe(`${site.url}/opengraph-image.png`);
  });
});

describe("recipeCategory", () => {
  it("picks the most specific course from the tags", () => {
    expect(recipeCategory(["sweet", "dessert", "breakfast"])).toBe("Dessert");
    expect(recipeCategory(["breakfast", "eggs"])).toBe("Breakfast");
    expect(recipeCategory(["dip", "vegan"])).toBe("Appetizer");
    expect(recipeCategory(["noodles", "spicy"])).toBe("Main course");
  });
});
