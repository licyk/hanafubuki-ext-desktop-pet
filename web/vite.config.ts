import { defineConfig, type Plugin } from "vite";
import vue from "@vitejs/plugin-vue";
import * as hostVue from "vue";
import { hanafubukiExtension } from "@hanafubuki/extension-sdk/vite";

// 0.5.0 serves native ESM with no import map. Bridge the public runtime directly
// rather than shipping a second Vue instance or an unresolved bare specifier.
const uiNames = ["BaseDropdown", "BaseSwitch", "InfoBar", "SettingsGroup",
  "SettingsRow", "SettingsSwitch", "StatusBadge"];
function runtimeImports(): Plugin {
  const provision = {
    vue: { key: "vue", names: Object.keys(hostVue).filter(k => /^[a-zA-Z_$][\w$]*$/.test(k) && k !== "default") },
    "@hanafubuki/extension-sdk/ui": { key: "ui", names: uiNames },
  };
  return {
    name: "hana-host-runtime",
    enforce: "pre",
    configResolved(config) {
      // The SDK marks host modules external in production. They must instead
      // resolve to the virtual module for import() on a real WebView.
      config.build.rollupOptions.external = [];
    },
    resolveId(id) {
      return id in provision ? "\0hana-runtime:" + id : null;
    },
    load(id) {
      const module = provision[id.slice("\0hana-runtime:".length) as keyof typeof provision];
      if (!id.startsWith("\0hana-runtime:") || !module) return null;
      return `const runtime = globalThis.__hanafubukiRuntime?.[${JSON.stringify(module.key)}];
if (!runtime) throw Error("Hanafubuki shared runtime missing: ${module.key}");
export default runtime;
export const { ${module.names.join(", ")} } = runtime;`;
    },
  };
}
export default defineConfig({
  base: "./",
  assetsInclude: ["**/*.moc3"],
  plugins: [runtimeImports(), hanafubukiExtension({ entry: "src/index.ts", manifest: "../extension.json", sourcemap: false }) as unknown as Plugin, vue()],
  build: { outDir: "../dist", emptyOutDir: false, chunkSizeWarningLimit: 2800 },
});
