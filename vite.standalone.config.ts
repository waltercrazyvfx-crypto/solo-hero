import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig } from "vite";

// Builds a single-file, offline-capable copy of the game (solohero-standalone.html).
// Routes are bundled into one script (no dynamic imports) and storage images are
// inlined afterwards by scripts/build-standalone.mjs.
const root = import.meta.dirname;

export default defineConfig({
  root: path.resolve(root, "client"),
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(root, "client", "src"),
      "@shared": path.resolve(root, "shared"),
      "@assets": path.resolve(root, "attached_assets"),
    },
  },
  base: "./",
  build: {
    outDir: path.resolve(root, "dist-standalone"),
    emptyOutDir: true,
    assetsInlineLimit: 100_000_000,
    modulePreload: false,
    cssCodeSplit: false,
    target: "es2020",
    rollupOptions: {
      output: { inlineDynamicImports: true, entryFileNames: "app.js", assetFileNames: "app.[ext]" },
    },
  },
});
