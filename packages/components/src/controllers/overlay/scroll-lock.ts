const locks = new WeakMap<
  Document,
  { count: number; value: string; priority: string }
>();

export function lockScroll(document: Document): () => void {
  const style = document.documentElement.style;
  const lock = locks.get(document) ?? {
    count: 0,
    value: style.getPropertyValue('overflow'),
    priority: style.getPropertyPriority('overflow'),
  };
  lock.count++;
  locks.set(document, lock);
  style.setProperty('overflow', 'hidden');
  return () => {
    if (--lock.count > 0) return;
    if (lock.value) style.setProperty('overflow', lock.value, lock.priority);
    else style.removeProperty('overflow');
    locks.delete(document);
  };
}
