/** Splits `items` into the part to render now and how many are deferred, for a budget. */
export function renderWindow<T>(
  items: readonly T[],
  budget: number | null | undefined,
  lazy = true,
): { visible: readonly T[]; deferred: number } {
  if (!lazy || !budget || budget <= 0 || items.length <= budget)
    return { visible: items, deferred: 0 };
  return { visible: items.slice(0, budget), deferred: items.length - budget };
}

/** Calls `show` once, the first time `el` intersects the viewport. */
export function whenVisible(el: Element, show: () => void): () => void {
  if (typeof IntersectionObserver === 'undefined') {
    show();
    return () => {};
  }
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      observer.disconnect();
      show();
    }
  });
  observer.observe(el);
  return () => observer.disconnect();
}
