import type { Rectangle } from "../../live2d/silhouette";

const controls =
  ".controls .handle, .controls button, .stage-status, .menu, .bubble";

// Transforms during a popover transition must not shrink its clickable bounds.
function box(element: HTMLElement): Rectangle {
  let left = 0,
    top = 0;
  for (
    let node: HTMLElement | null = element;
    node;
    node = node.offsetParent as HTMLElement | null
  ) {
    left += node.offsetLeft;
    top += node.offsetTop;
  }
  return [left, top, element.offsetWidth, element.offsetHeight];
}

export function windowRegion(
  root: HTMLElement,
  send: (rectangles: Rectangle[]) => void,
) {
  let chrome: Rectangle[] = [];
  let left = 0,
    top = 0;
  let pose: Rectangle[] = [];
  let previous: Rectangle[] = [];
  let width = 0,
    height = 0;
  function flush() {
    if (!chrome.length || document.hidden) return;
    const next = chrome.concat(
      pose.map(([x, y, w, h]): Rectangle => [x + left, y + top, w, h]),
    );
    if (
      innerWidth === width &&
      innerHeight === height &&
      previous.length === next.length &&
      next.every(([x, y, w, h], i) => {
        const r = previous[i];
        return x === r[0] && y === r[1] && w === r[2] && h === r[3];
      })
    )
      return;
    previous = next;
    width = innerWidth;
    height = innerHeight;
    send(next);
  }
  function measure() {
    chrome = Array.from(
      root.querySelectorAll<HTMLElement>(controls),
      box,
    ).filter(([, , w, h]) => w && h);
    const canvas = root.querySelector("canvas");
    if (canvas) [left, top] = box(canvas);
    flush();
  }
  const resize = new ResizeObserver(measure);
  function connect() {
    resize.disconnect();
    resize.observe(root);
    for (const node of root.querySelectorAll(controls + ", canvas"))
      resize.observe(node);
    measure();
  }
  const mutation = new MutationObserver(connect);
  mutation.observe(root, { childList: true, subtree: true });
  const placement = new MutationObserver(measure);
  placement.observe(root, { attributes: true, attributeFilter: ["class"] });
  document.addEventListener("visibilitychange", measure);
  connect();
  return {
    update(rectangles: Rectangle[]) {
      pose = rectangles;
      flush();
    },
    stop() {
      document.removeEventListener("visibilitychange", measure);
      mutation.disconnect();
      placement.disconnect();
      resize.disconnect();
    },
  };
}
