import type { ExtensionApi } from "@hanafubuki/extension-sdk";
const ID = "io.github.licyk.desktop-pet";
let core: Promise<void> | undefined;
export function resourceUrl(platform: string | undefined, path: string) {
  const windows = platform === "windows" || platform === "win32";
  return windows ? `http://hfext.localhost/${ID}/${path}` : `hfext://${ID}/${path}`;
}
export function loadCore(api: ExtensionApi) {
  if (window.PurismCore) return Promise.resolve();
  if (!core) {
    core = new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.async = true;
      script.src = resourceUrl(api.meta.host?.platform, "runtime/purismcore.js");
      script.onload = () => window.PurismCore ? resolve() : reject(Error("Purism Core unavailable"));
      script.onerror = () => reject(Error("Purism Core load failed"));
      document.head.appendChild(script);
    }).catch(error => { core = undefined; throw error; });
  }
  return core;
}
