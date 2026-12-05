import { defineConfig } from "vite";

export default defineConfig(({ mode }) => mode === "pages" ? {
  base: "/bookspace/",
  publicDir: "preview",
  build: { outDir: "dist-pages" },
} : {});
