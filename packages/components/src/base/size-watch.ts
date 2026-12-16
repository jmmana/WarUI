/** A function that reports an element's width on every resize; all of its callers share one `ResizeObserver`. */
export function createWidthWatcher(): (
  element: Element,
  callback: (width: number) => void,
) => () => void {
  let observer: ResizeObserver | undefined;
  const targets = new WeakMap<Element, (width: number) => void>();
  return (element, callback) => {
    if (typeof ResizeObserver !== 'function') return () => {};
    observer ??= new ResizeObserver((entries) => {
      for (const entry of entries)
        targets.get(entry.target)?.(entry.contentRect.width);
    });
    targets.set(element, callback);
    observer.observe(element);
    return () => {
      targets.delete(element);
      observer?.unobserve(element);
    };
  };
}
