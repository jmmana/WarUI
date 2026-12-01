export type PortalContainer = Element | ShadowRoot;
/** An element, a shadow root, a selector string or a function that returns one. */
export type PortalTarget =
  | PortalContainer
  | string
  | (() => PortalContainer | null | undefined);

function warnDev(message: string): void {
  const env = (
    globalThis as { process?: { env?: Record<string, string | undefined> } }
  ).process?.env;
  if (env?.NODE_ENV !== 'production') console.warn(`[warui] ${message}`);
}

/**
 * Resolves a portal target inside `doc`. Resolution order: element or shadow
 * root as given, selector (searched in `scope` first, then the document), or
 * the function result. A missing, detached or foreign-document target falls
 * back to `doc.body` with a development warning.
 */
export function resolvePortalTarget(
  target: PortalTarget,
  doc: Document,
  scope?: Node,
): PortalContainer {
  let found: PortalContainer | null | undefined;
  try {
    if (typeof target === 'string') {
      const query = (scope as Partial<ParentNode> | undefined)?.querySelector;
      found =
        (query?.call(scope, target) as Element | null | undefined) ??
        doc.querySelector(target);
    } else if (typeof target === 'function') {
      found = target();
    } else {
      found = target;
    }
  } catch {
    found = null; // invalid selector or throwing resolver
  }
  if (found?.isConnected && found.ownerDocument === doc) return found;
  warnDev(
    'Portal target could not be found in this document; falling back to document.body.',
  );
  return doc.body;
}

/**
 * Moves `panel` into the resolved target and returns a function that puts it
 * back where it came from. The node keeps its identity, so ids and ARIA
 * references stay valid as long as anchor and panel share a document or shadow root.
 */
export function portalPanel(
  panel: HTMLElement,
  target: PortalTarget,
  scope?: Node,
): () => void {
  const container = resolvePortalTarget(target, panel.ownerDocument, scope);
  const parent = panel.parentNode;
  const next = panel.nextSibling;
  container.append(panel);
  return () => {
    if (!parent) {
      panel.remove();
      return;
    }
    parent.insertBefore(panel, next?.parentNode === parent ? next : null);
  };
}