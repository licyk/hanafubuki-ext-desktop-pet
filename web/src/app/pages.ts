export const pages = ["pet", "settings"] as const;
export type PageId = (typeof pages)[number];
export function currentPage(): PageId {
  return (
    pages.find((name) => name === document.documentElement.dataset.page) ??
    pages[0]
  );
}
