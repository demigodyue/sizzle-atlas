import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      // The database folder sits next to this one (tsconfig.json has the same names).
      "@/db": fileURLToPath(new URL("../database", import.meta.url)),
      "@/data": fileURLToPath(new URL("../database/data", import.meta.url)),
      "@": fileURLToPath(new URL("./", import.meta.url)),
      // `server-only` throws outside a React Server environment; it's a no-op for unit tests.
      "server-only": fileURLToPath(new URL("./tests/unit/server-only-stub.ts", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["tests/unit/**/*.test.ts"],
  },
});
