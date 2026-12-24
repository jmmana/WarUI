import { EASINGS } from '../anchor-constants.js';
import type { AnchorHost } from '../anchor-host.js';

/** Tells whether scrolling should jump instead of glide. */
function isReduced(host: AnchorHost): boolean {
  if (host.motion === 'reduce' || host.behavior === 'instant') return true;
  return (
    host.motion !== 'full' &&
    !!host.view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
}

/** Lists the scrollable ancestors of a target. */
function getScrollingAncestors(
  host: AnchorHost,
  target: HTMLElement,
): HTMLElement[] {
  const out: HTMLElement[] = [];
  let node = target.parentElement;
  while (node && node !== host.ownerDocument.documentElement) {
    if (
      node.scrollHeight > node.clientHeight &&
      /auto|scroll/.test(getComputedStyle(node).overflowY)
    )
      out.push(node);
    node = node.parentElement;
  }
  return out;
}

/** Computes the scroll position that puts a target at the configured block. */
function getPosition(
  host: AnchorHost,
  target: HTMLElement,
  box: HTMLElement | null,
): number {
  const height = box?.clientHeight ?? host.view?.innerHeight ?? 0;
  const rect = target.getBoundingClientRect();
  const current = box?.scrollTop ?? host.view?.scrollY ?? 0;
  const relative = rect.top - (box?.getBoundingClientRect().top ?? 0);
  const offset = host.scrollOffset + host.fixedOffset;
  if (host.block === 'center')
    return current + relative - (height - rect.height) / 2;
  if (host.block === 'end') return current + relative - (height - rect.height);
  return current + relative - offset;
}

/** Scrolls a box or the window to a position, gliding unless motion is reduced. */
export function applyGlide(
  host: AnchorHost,
  box: HTMLElement | null,
  to: number,
): Promise<void> {
  const view = host.view;
  const write = (top: number) => {
    if (box) box.scrollTop = top;
    else view?.scrollTo?.(view.scrollX, top);
  };
  const from = box?.scrollTop ?? view?.scrollY ?? 0;
  view?.cancelAnimationFrame?.(host.frame);
  if (isReduced(host) || !host.duration || !view?.requestAnimationFrame) {
    write(to);
    return Promise.resolve();
  }
  return new Promise((done) => {
    const start = performance.now();
    const target = box ?? view;
    let isStopped = false;
    const stop = () => {
      if (host.interruptible) isStopped = true;
    };
    target.addEventListener('wheel', stop, { passive: true });
    target.addEventListener('touchstart', stop, { passive: true });
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / host.duration));
      if (!isStopped) write(from + (to - from) * EASINGS[host.easing](t));
      if (t < 1 && !isStopped) host.frame = view.requestAnimationFrame(step);
      else {
        target.removeEventListener('wheel', stop);
        target.removeEventListener('touchstart', stop);
        done();
      }
    };
    host.frame = view.requestAnimationFrame(step);
  });
}

/** Scrolls the ancestors, then the scroller, to a target and releases the click lock after a pause. */
export async function applyTargetScroll(
  host: AnchorHost,
  target: HTMLElement,
): Promise<void> {
  const box = host.scroller;
  if (host.scrollAncestors)
    for (const inner of getScrollingAncestors(host, target).reverse())
      if (inner !== box)
        inner.scrollTop +=
          target.getBoundingClientRect().top -
          inner.getBoundingClientRect().top;
  await applyGlide(host, box, getPosition(host, target, box));
  clearTimeout(host.lockTimer);
  host.lockTimer = setTimeout(() => {
    host.lockedUntil = '';
  }, host.throttle + 100);
}

/** Goes to a section the URL hash names, once it shows up. */
export function handleHash(host: AnchorHost, id: string): void {
  // Removed, or sent elsewhere, while this code was on its way.
  const isStale = () =>
    !host.isConnected ||
    host.wanted !== id ||
    decodeURIComponent(host.view?.location.hash.slice(1) ?? '') !== id;
  const follow = (): boolean => {
    if (!host.targetOf(id)) return false;
    void host.goTo(id);
    return true;
  };
  if (isStale() || follow() || !host.waitForTarget) return;
  if (typeof MutationObserver === 'undefined') return;
  host.waiting?.disconnect();
  host.waiting = new MutationObserver(() => {
    if (isStale() || follow()) host.waiting?.disconnect();
  });
  host.waiting.observe(host.scroller ?? host.ownerDocument.body, {
    childList: true,
    subtree: true,
  });
  setTimeout(() => host.waiting?.disconnect(), host.waitForTarget);
}

/** Keeps the active link in the middle of a list that scrolls. */
export async function handleFollowActive(
  host: AnchorHost,
  id: string,
): Promise<void> {
  await host.updateComplete;
  const list = host.renderRoot.querySelector<HTMLElement>('[part="list"]');
  const link = host.getLink(id);
  if (!list || !link) return;
  const delta =
    link.getBoundingClientRect().top - list.getBoundingClientRect().top;
  list.scrollTop += delta - list.clientHeight / 2;
}
