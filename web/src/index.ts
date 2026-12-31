import { defineExtension, type ExtensionApi } from "@hanafubuki/extension-sdk";
import { defineComponent, h } from "vue";
import SettingsView from "./app/SettingsView.vue";
import OverlayView from "./app/OverlayView.vue";
import FloatingView from "./app/FloatingView.vue";
import Icon from "./shared/Icon.vue";
import { currentWindowLabel } from "./app/native";
import "./app/style.css";

const ID = "io.github.licyk.desktop-pet";
const WindowIcon = defineComponent(() => () => h(Icon, { name: "cat" }));
export function openDesktop(api: ExtensionApi, alwaysOnTop = true) {
  return api.windows.open({
    id: "desktop", component: FloatingView, title: "Hana", width: 248, height: 344,
    frameless: true, transparent: true, alwaysOnTop, skipTaskbar: true, resizable: false,
  });
}
export default defineExtension({
  async activate(api) {
    // Each native WebView loads its own extension module and registry. Register
    // the same component in the newly opened window (open is idempotent).
    if (location.hash.startsWith(`#/ext-window/${ID}/desktop`)) {
      const saved = await api.settings.get();
      await openDesktop(api, saved.alwaysOnTop !== false);
      return;
    }
    const label = currentWindowLabel();
    const settings = () => api.contribute.slot({
      id: "preferences", slot: "settings:sections", title: document.documentElement.lang.startsWith("zh") ? "小花 · 桌宠" : "Hana · Desktop pet",
      order: 10, icon: WindowIcon, component: SettingsView,
    });
    let registration = settings();
    const observer = new MutationObserver(() => { registration.dispose(); registration = settings(); });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    api.onDispose(() => { observer.disconnect(); registration.dispose(); });
    if (label === "main") {
      const saved = await api.settings.get();
      if (saved.location === "floating") await openDesktop(api, saved.alwaysOnTop !== false).catch(error => api.logger.warn("Desktop restore failed", String(error)));
      api.onDispose(() => api.windows.close("desktop").catch(() => {}));
    }
    if (label === "main" || label.includes("instanceManagement")) {
      api.contribute.slot({ id: "pet", slot: "shell:overlay", component: OverlayView });
    }
  },
});
