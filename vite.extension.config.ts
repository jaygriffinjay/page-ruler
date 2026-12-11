import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// The extension's build: the injected script as one self-contained file (content.js, React and all,
// since an injected script can't import), its CSS beside it (content.css), and extension/ (the
// manifest and background worker) copied in as it is. Load dist-extension unpacked.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [react()],
  publicDir: "extension",
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  build: {
    outDir: "dist-extension",
    emptyOutDir: true,
    lib: {
      entry: "src/extension/content.ts",
      formats: ["iife"],
      name: "pageRuler",
      fileName: () => "content.js",
      cssFileName: "content",
    },
  },
});
