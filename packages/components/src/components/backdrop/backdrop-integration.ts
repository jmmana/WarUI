/** Integration helpers for WarBackdrop: inert page, focus handoff, route changes and the optional service. */

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"]),[contenteditable="true"]';

/** First focusable element inside `root` (or the element matching `selector`). */
export function findFocusTarget(
  root: ParentNode,
  selector?: string,
): HTMLElement | undefined {
  try {
    const picked = selector?.trim()
      ? root.querySelector<HTMLElement>(selector)
      : root.querySelector<HTMLElement>(FOCUSABLE);
    return picked ?? undefined;
  } catch {
    return undefined;
  }
}

const inertBefore = new WeakMap<Element, boolean>();

/** Marks the elements outside the backdrop as inert; returns a function that restores them. */
export function applyInert(host: Element, scope?: string): () => void {
  const doc = host.ownerDocument;
  let targets: Element[] = [];
  if (scope?.trim()) {
    try {
      targets = [...doc.querySelectorAll(scope)];
    } catch {
      targets = [];
    }
  } else {
    targets = [...doc.body.children];
  }
  const changed: Element[] = [];
  for (const el of targets) {
    if (el === host || el.contains(host) || host.contains(el)) continue;
    if (!inertBefore.has(el)) inertBefore.set(el, el.hasAttribute('inert'));
    if (!el.hasAttribute('inert')) {
      el.setAttribute('inert', '');
      changed.push(el);
    }
  }
  return () => {
    for (const el of changed)
      if (inertBefore.get(el) === false) el.removeAttribute('inert');
  };
}

/** Calls `run` on route changes: popstate, hashchange, the Navigation API and the `war-route-change` event. */
export function watchRoutes(doc: Document, run: () => void): () => void {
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

export interface BackdropRequest {
  message?: string;
  loading?: boolean;
}

interface ServiceBackdrop extends HTMLElement {
  beginLoading(): number;
  endLoading(): number;
  pending: number;
}

const services = new WeakMap<Document, ServiceBackdrop>();

/** The shared service backdrop of a document, created on first use. */
export function serviceBackdrop(doc: Document): ServiceBackdrop {
  let el = services.get(doc);
  if (!el || !el.isConnected) {
    el = doc.createElement('war-backdrop') as ServiceBackdrop;
    el.setAttribute('loading', '');
    el.setAttribute('layer', 'overlay');
    doc.body.append(el);
    services.set(doc, el);
  }
  return el;
}

/** Optional global service: counted requests that show one shared backdrop. */
export const backdropService = {
  /** Starts a request; the returned function ends it once. */
  show(request: BackdropRequest = {}, doc: Document = document): () => void {
    const el = serviceBackdrop(doc);
    if (request.message !== undefined)
      el.setAttribute('message', request.message);
    if (request.loading === false) el.removeAttribute('loading');
    el.beginLoading();
    let ended = false;
    return () => {
      if (ended) return;
      ended = true;
      el.endLoading();
    };
  },
  /** Open requests right now. */
  count(doc: Document = document): number {
    return services.get(doc)?.pending ?? 0;
  },
};
