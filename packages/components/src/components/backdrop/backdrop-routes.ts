/** Watches route changes; only the portal feature closes on navigation. */
/** Calls `run` on route changes: popstate, hashchange, the Navigation API and the `war-route-change` event. */
export function handleRoutes(doc: Document, run: () => void): () => void {
  const view = doc.defaultView;
  if (!view) return () => undefined;
  const nav = (view as unknown as { navigation?: EventTarget }).navigation;
  const events: [EventTarget, string][] = [
    [view, 'popstate'],
    [view, 'hashchange'],
    [view, 'war-route-change'],
  ];
  if (nav) events.push([nav, 'navigatesuccess']);
  for (const [target, name] of events) target.addEventListener(name, run);
  return () => {
    for (const [target, name] of events) target.removeEventListener(name, run);
  };
}
