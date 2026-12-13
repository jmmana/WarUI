/** Tracks which document owns a grid (main page, iframe or popout) and moves it, keeping listeners in step. */
export function createGridDocumentHost<D extends { readonly id: string }>(
  initial: D,
  onMove?: (from: D, to: D) => void,
) {
  let owner = initial;
  const attached = new Map<string, D>();
  return {
    get ownerDocument() {
      return owner;
    },
    attachListener(name: string) {
      attached.set(name, owner);
    },
    moveToDocument(doc: D) {
      if (doc.id === owner.id) return;
      const from = owner;
      owner = doc;
      for (const name of attached.keys()) attached.set(name, doc);
      onMove?.(from, doc);
    },
    listenersOn: (docId: string) =>
      [...attached].filter(([, d]) => d.id === docId).map(([n]) => n),
  };
}
