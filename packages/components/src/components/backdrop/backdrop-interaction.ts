/** Interaction helpers for WarBackdrop: counted page scroll lock. */
interface Lock {
  count: number;
  overflow: string;
  padding: string;
}
const locks = new WeakMap<Document, Lock>();

/** Locks page scrolling without layout shift; nested locks are counted. Returns an idempotent release. */
export function lockScroll(doc: Document): () => void {
  const root = doc.documentElement;
  let lock = locks.get(doc);
  if (!lock) {
    const view = doc.defaultView;
    const bar = Math.max((view?.innerWidth ?? 0) - root.clientWidth, 0);
    lock = {
      count: 0,
      overflow: root.style.overflow,
      padding: root.style.paddingInlineEnd,
    };
    locks.set(doc, lock);
    root.style.overflow = 'hidden';
    if (bar > 0) root.style.paddingInlineEnd = `${bar}px`;
  }
  lock.count++;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    const current = locks.get(doc);
    if (!current || --current.count > 0) return;
    root.style.overflow = current.overflow;
    root.style.paddingInlineEnd = current.padding;
    locks.delete(doc);
  };
}

/** Number of active scroll locks on the document. */
export function scrollLocks(doc: Document): number {
  return locks.get(doc)?.count ?? 0;
}

export const WAR_BACKDROP_ALIGNS = [
  'center',
  'start',
  'end',
  'top',
  'bottom',
] as const;
export const WAR_BACKDROP_CORNERS = [
  'top-end',
  'top-start',
  'bottom-end',
  'bottom-start',
] as const;
export const WAR_BACKDROP_SWIPES = [
  'none',
  'up',
  'down',
  'left',
  'right',
  'any',
] as const;
