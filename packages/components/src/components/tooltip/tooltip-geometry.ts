export interface WarTooltipPoint {
  x: number;
  y: number;
}

export function milliseconds(value: number, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.max(0, Math.min(60_000, value))
    : fallback;
}

export function resolveTooltipElement(
  host: HTMLElement,
  value: string | HTMLElement | null,
): HTMLElement | undefined {
  if (typeof value === 'string') {
    try {
      const root = host.getRootNode() as Document | ShadowRoot;
      const target =
        root.querySelector(value) ?? host.ownerDocument.querySelector(value);
      return target instanceof HTMLElement && target !== host
        ? target
        : undefined;
    } catch {
      return undefined;
    }
  }
  return value instanceof HTMLElement &&
    value.isConnected &&
    value.ownerDocument === host.ownerDocument &&
    value !== host
    ? value
    : undefined;
}

/** Parent of a node through slots and shadow roots. */
export function composedParent(node: Node): Node | null {
  return node instanceof Element && node.assignedSlot
    ? node.assignedSlot
    : (node.parentNode ?? (node as Partial<ShadowRoot>).host ?? null);
}

export function isComposedAncestor(
  ancestor: EventTarget,
  element: Node,
): boolean {
  for (
    let current: Node | null = element;
    current;
    current = composedParent(current)
  ) {
    if (current === ancestor) return true;
  }
  return false;
}

interface WarmGroup {
  active: number;
  until: number;
  expiry?: ReturnType<typeof setTimeout>;
}

const warmGroups = new WeakMap<Document, Map<string, WarmGroup>>();

export function isWarm(doc: Document, group: string): boolean {
  const item = group ? warmGroups.get(doc)?.get(group) : undefined;
  return !!item && (item.active > 0 || item.until > Date.now());
}

export function warmGroup(
  doc: Document,
  key: string,
  duration: number,
): () => void {
  if (!key || !duration) return () => {};
  let groups = warmGroups.get(doc);
  if (!groups) {
    groups = new Map();
    warmGroups.set(doc, groups);
  }
  const cache = groups;
  let group = cache.get(key);
  if (!group) {
    group = { active: 0, until: 0 };
    cache.set(key, group);
  }
  const entry = group;
  clearTimeout(entry.expiry);
  entry.active++;
  return () => {
    entry.active--;
    entry.until = Date.now() + duration;
    if (!entry.active) {
      entry.expiry = setTimeout(() => {
        if (!entry.active && entry.until <= Date.now()) cache.delete(key);
      }, duration);
    }
  };
}
