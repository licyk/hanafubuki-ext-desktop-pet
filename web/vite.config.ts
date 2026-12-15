import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { pages } from "./src/app/pages";

const external: Record<string, string> = {
  "@hanafubuki/extension-sdk/frame": "../../__hanafubuki/frame.js",
  "@hanafubuki/extension-sdk/ui": "../../__hanafubuki/ui.js",
  vue: "../../__hanafubuki/vue.js",
};
export default defineConfig({
  base: "./",
  assetsInclude: ["**/*.moc3"],
  plugins: [
    vue(),
    {
      name: "frame-entry",
      transformIndexHtml() {
        return [
          ...["ui.css", "ui-components.css"].map((name) => ({
            tag: "link",
            attrs: { rel: "stylesheet", href: "../../__hanafubuki/" + name },
            injectTo: "head-prepend" as const,
          })),
          {
            tag: "script",
            attrs: { src: "../../runtime/purismcore.js", charset: "utf-8" },
            injectTo: "head-prepend",
          },
        ];
      },
    },
  ],
  build: {
    outDir: "../ui",
    emptyOutDir: true,
    modulePreload: false,
    assetsDir: "shared",
    // Texture pages and the MOC are inside this script because the sandbox cannot fetch.
    chunkSizeWarningLimit: 2800,
    rollupOptions: {
      input: Object.fromEntries(pages.map((id) => [id, id + "/index.html"])),
      external: Object.keys(external),
      output: {
        hoistTransitiveImports: false,
        paths: external,
        entryFileNames: "shared/[name].js",
        chunkFileNames: "shared/[name].js",
        assetFileNames: "shared/[name][extname]",
      },
    },
  },
});
