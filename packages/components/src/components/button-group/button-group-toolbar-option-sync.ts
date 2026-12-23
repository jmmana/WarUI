import { sameValue } from './group-selection.js';
import type { NormalizedOption } from './button-group-toolbar-options.js';
import type { WarButtonGroupPersistStorage } from './button-group-toolbar-patterns.js';

function syncOptAttr(el: Element, name: string, val: string | undefined): void {
  if (val === undefined) {
    if (el.hasAttribute(name)) el.removeAttribute(name);
  } else if (el.getAttribute(name) !== val) {
    el.setAttribute(name, val);
  }
}


function syncOptBool(el: Element, name: string, on: boolean): void {
  if (on) {
    if (!el.hasAttribute(name)) el.setAttribute(name, '');
  } else if (el.hasAttribute(name)) {
    el.removeAttribute(name);
  }
}


/**
 * Reconciles `<war-button data-war-group-option>` children in place by key,
 * minimizing DOM mutations for large lists and removing stale generated items.
 */
export function reconcileOptionButtons(
  host: HTMLElement,
  items: readonly NormalizedOption[],
  dataMap: WeakMap<HTMLElement, unknown>,
  managedAttr = 'data-war-group-option',
): HTMLElement[] {
  const existingByKey = new Map<string, HTMLElement>();
  const existing = [
    ...host.querySelectorAll<HTMLElement>(`:scope > war-button[${managedAttr}]`),
  ];
  for (const el of existing) {
    const key = el.getAttribute('data-war-group-key');
    if (key) existingByKey.set(key, el);
  }

  const doc = host.ownerDocument;
  const wantedNodes: HTMLElement[] = computeWantedNodes(items, existingByKey, doc, managedAttr, dataMap, existing, host);

  return wantedNodes;
}


// ---- Persistence of choice (F09) ----

export interface PersistedChoiceEnvelope {
  v: 1;
  mode: string;
  values: unknown[];
  splitValue?: unknown;
  page?: number;
}


export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}


/** Computes wanted nodes for reconcileOptionButtons. */
function computeWantedNodes(items: readonly NormalizedOption[], existingByKey: Map<string, HTMLElement>, doc: Document, managedAttr: string, dataMap: WeakMap<HTMLElement, unknown>, existing: HTMLElement[], host: HTMLElement) {
  const wantedNodes: HTMLElement[] = [];
  const used = new Set<HTMLElement>();

  for (const item of items) {
    let el = existingByKey.get(item.key);
    if (!el) {
      el = doc.createElement('war-button');
      el.setAttribute(managedAttr, '');
      el.setAttribute('data-war-group-key', item.key);
    }
    computePropEl(used, el, dataMap, item, doc);
    syncOptAttr(el, 'shortcut', item.shortcut);
    syncOptAttr(el, 'href', item.href);
    syncOptAttr(el, 'target', item.target);
    syncOptAttr(
      el,
      'data-priority',
      item.priority === undefined ? undefined : String(item.priority)
    );
    syncOptBool(el, 'data-group-section', item.section);
    syncOptAttr(el, 'aria-current', item.ariaCurrent);

    wantedNodes.push(el);
  }

  for (const el of existing) {
    if (!used.has(el)) el.remove();
  }

  // Reorder only mismatched positions to keep DOM writes minimal.
  let cursor = host.firstElementChild;
  for (const node of wantedNodes) {
    while (cursor &&
      !cursor.hasAttribute(managedAttr)) {
      cursor = cursor.nextElementSibling;
    }
    if (cursor === node) {
      cursor = cursor.nextElementSibling;
    } else {
      host.insertBefore(node, cursor);
    }
  }
  return wantedNodes;
}

/** Computes prop el for reconcileOptionButtons. */
function computePropEl(used: Set<HTMLElement>, el: HTMLElement, dataMap: WeakMap<HTMLElement, unknown>, item: NormalizedOption, doc: Document) {
  used.add(el);
  dataMap.set(el, item.data);

  if (el.textContent !== item.label) {
    // Preserve generated group decorator spans if any exist by updating text node or replacing when clean.
    const hasDecorators = el.querySelector(
      ':scope > [data-war-group-badge], :scope > [data-war-group-newtab], :scope > [data-war-group-check]'
    );
    if (!hasDecorators) {
      el.textContent = item.label;
    } else {
      const textNode = [...el.childNodes].find(
        (node) => node.nodeType === 3
      );
      if (textNode) {
        if (textNode.textContent !== item.label)
          textNode.textContent = item.label;
      } else {
        el.prepend(doc.createTextNode(item.label));
      }
    }
  }

  const propEl = el as HTMLElement & { value?: unknown; };
  if (!sameValue(propEl.value, item.value)) propEl.value = item.value;
  if (typeof item.value === 'string' ||
    typeof item.value === 'number' ||
    typeof item.value === 'boolean') {
    syncOptAttr(el, 'value', String(item.value));
  }

  syncOptBool(el, 'disabled', item.disabled);
  syncOptBool(el, 'soft-disabled', item.softDisabled);
  syncOptAttr(
    el,
    'pressed',
    item.pressed === undefined ? undefined : String(item.pressed)
  );
  syncOptBool(el, 'data-war-group-option-mixed', item.mixed);
  syncOptAttr(el, 'tooltip', item.tooltip);
  syncOptAttr(el, 'badge', item.badge);
  syncOptAttr(el, 'badge-label', item.badgeLabel);
}

/** Safely resolves browser storage, returning `null` in private mode or when disabled. */
export function resolveStorage(
  kind: WarButtonGroupPersistStorage,
  win?: Window | null,
): StorageLike | null {
  if (kind === 'none' || !win) return null;
  try {
    const store = kind === 'session' ? win.sessionStorage : win.localStorage;
    if (!store) return null;
    const probe = '__war_probe__';
    store.setItem(probe, '1');
    store.removeItem(probe);
    return store;
  } catch {
    return null;
  }
}


/** Reads and validates a persisted choice envelope against the v1 schema. */
export function readPersistedChoice(
  storage: StorageLike | null,
  key: string | null | undefined,
): PersistedChoiceEnvelope | null {
  const cleanKey = key?.trim();
  if (!storage || !cleanKey) return null;
  try {
    const raw = storage.getItem(cleanKey);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const record = parsed as Record<string, unknown>;
    if (record.v !== 1) return null;
    if (typeof record.mode !== 'string') return null;
    if (!Array.isArray(record.values)) return null;
    if (
      record.page !== undefined &&
      (typeof record.page !== 'number' || !Number.isFinite(record.page))
    ) {
      return null;
    }
    return {
      v: 1,
      mode: record.mode,
      values: record.values,
      ...(record.splitValue !== undefined
        ? { splitValue: record.splitValue }
        : {}),
      ...(record.page !== undefined ? { page: record.page } : {}),
    };
  } catch {
    return null;
  }
}


/** Safely writes a persisted choice envelope. Returns `false` if storage fails. */
export function writePersistedChoice(
  storage: StorageLike | null,
  key: string | null | undefined,
  payload: PersistedChoiceEnvelope,
): boolean {
  const cleanKey = key?.trim();
  if (!storage || !cleanKey) return false;
  try {
    storage.setItem(cleanKey, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}


/** Safely clears a persisted choice entry. */
export function clearPersistedChoice(
  storage: StorageLike | null,
  key: string | null | undefined,
): boolean {
  const cleanKey = key?.trim();
  if (!storage || !cleanKey) return false;
  try {
    storage.removeItem(cleanKey);
    return true;
  } catch {
    return false;
  }
}
