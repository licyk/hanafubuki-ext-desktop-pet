import fields from "../../../schemas/settings.json";
import type { Style } from "../live2d/motion";
import type { Size } from "../live2d/projection";

export type Appearance = Style & { doze: boolean; size: Size };
export const windowOptions = ["alwaysOnTop", "clickThrough", "peek"] as const;
export type WindowOption = (typeof windowOptions)[number];
export type Preferences = Appearance & { bubbles: boolean; compactControls: boolean } & Record<
    WindowOption,
    boolean
  >;
export const defaults = Object.fromEntries(
  fields.map((field) => [field.key, field.default]),
) as Preferences;
export const moves = ["main", "instanceManagement", "floating"] as const;
export type Place = (typeof moves)[number];
export const icons = {
  main: "house",
  instanceManagement: "panels-top-left",
  floating: "picture-in-picture-2",
};
const words = {
  title: ["Hana", "小花"],
  pet: ["Pet Hana", "摸摸小花"],
  menu: ["Pet menu", "桌宠菜单"],
  closeMenu: ["Close menu", "收起菜单"],
  close: ["Close and return home", "关闭并回主界面"],
  drag: ["Drag to move", "拖动悬浮窗"],
  main: ["Go home", "回主界面"],
  instanceManagement: ["Instance manager", "去实例管理"],
  floating: ["Float on desktop", "悬浮到桌面"],
  choose: ["Show Hana in", "显示位置"],
  reset: ["Reset position", "重置位置"],
  resetDone: ["Back home", "已回主界面"],
  pause: ["Pause", "暂停动作"],
  resume: ["Resume", "恢复动作"],
  settings: ["Pet settings", "桌宠设置"],
  action: ["Say hello", "打个招呼"],
  play: ["Play", "互动"],
  pat: ["Pat", "摸头"],
  twitch: ["Ears", "动动耳朵"],
  happy: ["Cheer", "开心"],
  greet: ["Wave", "挥手"],
  paused: ["Paused", "已暂停"],
  gentle: ["Reduced motion", "已减少动态效果"],
  live: ["Active", "活动中"],
  preview: ["Preview", "预览"],
  window: ["Desktop window", "桌面悬浮窗"],
  topUnsupported: [
    "This desktop controls window stacking.",
    "当前桌面不支持调整置顶。",
  ],
  topFailed: ["Couldn’t change window stacking.", "未能切换置顶状态。"],
  inputUnsupported: [
    "Click-through is unavailable on this desktop.",
    "当前桌面不支持透明区域穿透。",
  ],
  inputFailed: [
    "Couldn’t apply the input area. Try toggling it again.",
    "未能更新穿透区域，请重新切换。",
  ],
  peekUnsupported: [
    "This desktop controls positioning. You can still drag Hana.",
    "当前桌面由系统决定位置，仍可手动拖动。",
  ],
  peekFailed: [
    "Couldn’t apply edge snapping. Try switching it on again.",
    "应用贴边失败，请尝试重新开启。",
  ],
  peekHint: [
    "Drop Hana near an outer edge and hover to bring her closer. Wayland supports manual dragging only.",
    "将小花拖到桌面外沿松手，移入指针让她多探出一点。Wayland 下仅支持手动拖动。",
  ],
  release: ["Release edge", "解除贴边"],
  releaseInfo: [
    "Keep snapping enabled for the next drag.",
    "只解除这一次，下次拖动仍可贴边。",
  ],
  topHint: [
    "Keep Hana above ordinary windows when supported by your desktop.",
    "系统支持时，让小花保持在普通窗口上方。",
  ],
  passHint: [
    "On supported desktops, click or scroll through the gaps around Hana.",
    "系统支持时，可以透过小花身边的空隙点击或滚动后方窗口。",
  ],
  appearance: ["Appearance", "外观"],
  behavior: ["Interaction", "互动"],
  motion: ["Motion", "动作"],
  followInfo: [
    "Only while the pointer is inside Hana’s frame.",
    "仅在桌宠区域内跟随。",
  ],
  napInfo: [
    "After 90 seconds. Touch Hana to wake her.",
    "90 秒没有互动就会打盹，轻触可唤醒。",
  ],
  gentleInfo: [
    "Keep expressions and bubbles without tracking, jumping or loops.",
    "保留表情和气泡，停止跟随、跳跃与循环动作。",
  ],
  controlsInfo: [
    "Hide the grip, menu and close button until you hover or focus them. Turn off to keep them visible.",
    "鼠标移入或键盘聚焦时才显示手柄、菜单和关闭按钮。关闭后一直显示。",
  ],
  osInfo: [
    "Your system has reduced motion turned on.",
    "系统已开启减少动态效果。",
  ],
  placeHint: [
    "Use the grip beside the menu to move her. Reset position brings her home and clears saved positions.",
    "拖动菜单旁的手柄调整位置。重置位置会让小花回到主界面，并清除各处记住的位置。",
  ],
  how: [
    "Tap Hana’s head, ears, hand or tail. Use Enter to pet her.",
    "轻点头、耳朵、手或尾巴试试。聚焦角色后按回车也可以摸头。",
  ],
  retry: ["Retry", "重试"],
  loading: ["Waking up…", "小花醒来中…"],
  failed: ["Hana couldn’t load", "小花加载失败"],
  lost: ["Restoring the drawing…", "正在恢复画面…"],
  saveError: ["Couldn’t save your changes", "设置未保存"],
  error: ["That didn’t work", "操作失败"],
  moveError: [
    "Couldn’t move. Choose an available instance or try again.",
    "移动失败，请选择可用实例或重试。",
  ],
  hello: ["Hello there!", "你好呀！"],
  purr: ["Purrr…", "呼噜呼噜…"],
  listen: ["I’m listening!", "耳朵竖起来啦！"],
  yay: ["Yay!", "好耶！"],
  wake: ["I’m awake!", "我醒啦！"],
  here: ["Here I am!", "我来啦！"],
  napping: ["Zzz…", "呼…"],
  rest: ["Taking a break", "休息一下"],
  back: ["I’m back!", "回来啦！"],
};
export type Word = keyof typeof words;
export function translate(locale: string, key: Word) {
  return words[key][locale.startsWith("zh") ? 1 : 0];
}
export function fieldLabel(key: keyof Preferences, locale: string) {
  const code = locale.startsWith("zh") ? "zh" : "en";
  const field = fields.find((f) => f.key === key)!;
  return {
    title: field.label.text[code],
    items:
      field.options?.map((o) => ({
        value: o.value,
        label: o.label.text[code],
      })) ?? [],
  };
}
