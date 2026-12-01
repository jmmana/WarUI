export type ZIndexStrategy = 'auto' | 'fixed' | 'css-var';

export interface LayerOptions {
  zIndexStrategy?: ZIndexStrategy;
  zIndex?: number;
  layerGroup?: string;
}

/** Largest z-index a browser accepts (32-bit signed integer). */
export const Z_INDEX_LIMIT = 2147483647;
/** First value handed out by the automatic layer manager. */
export const Z_INDEX_BASE = 1100;
/** Fallback for the CSS variable and for fixed mode without a number. */
export const Z_INDEX_FALLBACK = 300;
export const Z_INDEX_CSS_VAR = '--war-z-command-palette';

export function clampZIndex(value: number | undefined): number {
  if (value === undefined || Number.isNaN(value)) return Z_INDEX_FALLBACK;
  return Math.max(-Z_INDEX_LIMIT, Math.min(Z_INDEX_LIMIT, Math.trunc(value)));
}

/** Hands out increasing z-index values per group and frees them on release. */
export class LayerManager {
  private readonly slots = new Map<object, { group: string; value: number }>();

  get size(): number {
    return this.slots.size;
  }

  acquire(owner: object, group = 'default'): number {
    const existing = this.slots.get(owner);
    if (existing) return existing.value;
    let top = Z_INDEX_BASE - 1;
    for (const slot of this.slots.values())
      if (slot.group === group && slot.value > top) top = slot.value;
    const value = Math.min(top + 1, Z_INDEX_LIMIT);
    this.slots.set(owner, { group, value });
    return value;
  }

  release(owner: object): void {
    this.slots.delete(owner);
  }
}

const managers = new WeakMap<Document, LayerManager>();

export function layersFor(document: Document): LayerManager {
  let manager = managers.get(document);
  if (!manager) {
    manager = new LayerManager();
    managers.set(document, manager);
  }
  return manager;
}

/** Returns the CSS z-index value for the chosen strategy. */
export function resolveZIndex(
  options: LayerOptions,
  manager: LayerManager,
  owner: object,
): string {
  switch (options.zIndexStrategy ?? 'auto') {
    case 'fixed':
      return String(clampZIndex(options.zIndex));
    case 'css-var':
      return `var(${Z_INDEX_CSS_VAR}, ${Z_INDEX_FALLBACK})`;
    default:
      return String(manager.acquire(owner, options.layerGroup));
  }
}

/** Applies the z-index to `panel`; the returned function releases the slot and restores the old value. */
export function claimLayer(
  panel: HTMLElement,
  owner: object,
  options: LayerOptions,
): () => void {
  const manager = layersFor(panel.ownerDocument);
  const previous = panel.style.getPropertyValue('z-index');
  panel.style.setProperty('z-index', resolveZIndex(options, manager, owner));
  return () => {
    manager.release(owner);
    if (previous) panel.style.setProperty('z-index', previous);
    else panel.style.removeProperty('z-index');
  };
}