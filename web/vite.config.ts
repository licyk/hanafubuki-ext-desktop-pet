import { defineConfig, type Plugin } from "vite";
import vue from "@vitejs/plugin-vue";
import { hanafubukiExtension } from "@hanafubuki/extension-sdk/vite";

export default defineConfig({
  base: "./",
  assetsInclude: ["**/*.moc3"],
  plugins: [hanafubukiExtension({ entry: "src/index.ts", manifest: "../extension.json", sourcemap: false }) as unknown as Plugin, vue()],
  build: { outDir: "../dist", emptyOutDir: false, chunkSizeWarningLimit: 2800 },
});
