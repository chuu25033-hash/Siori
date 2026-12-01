import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// 対象は React に依存しない純粋関数（features/・lib/）だけなので、jsdom は使わず node で走らせる
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
