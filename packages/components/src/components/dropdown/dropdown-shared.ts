type KeyHandler = (event: KeyboardEvent) => void;

const registry = new WeakMap<
  Document,
  { handlers: Set<KeyHandler>; listener: (event: KeyboardEvent) => void }
>();
let sharedCount = 0;

/** One `keydown` listener per document serves every dropdown; returns the disposer. */
export function shareKeydown(doc: Document, handler: KeyHandler): () => void {
  let entry = registry.get(doc);
  if (!entry) {
    const handlers = new Set<KeyHandler>();
    const listener = (event: KeyboardEvent) => {
      for (const run of handlers) run(event);
    };
    doc.addEventListener('keydown', listener);
    entry = { handlers, listener };
    registry.set(doc, entry);
    sharedCount++;
  }
  entry.handlers.add(handler);
  return () => {
    const current = registry.get(doc);
    if (!current) return;
    current.handlers.delete(handler);
    if (current.handlers.size === 0) {
      doc.removeEventListener('keydown', current.listener);
      registry.delete(doc);
      sharedCount--;
    }
  };
}

/** Number of document level listeners held by all dropdowns (one per document, not per dropdown). */
export const sharedListenerCount = (): number => sharedCount;
