import { WarComboBox } from './war-combo-box.js';

export interface DefineOptions {
  /** Where to register. Defaults to the global registry. */
  registry?: CustomElementRegistry;
  /** Prefix for every generated id, so two copies on one page never collide. */
  idNamespace?: string;
}

const defined = new Map<string, { namespace: string }>();

/**
 * Registers a combo box under another tag name, for micro-frontends that ship their
 * own WarUI version. Each registration is a subclass, so ids and listeners are not shared.
 */
export function defineWarComboBox(
  tagName: string,
  options: DefineOptions = {},
): { tag: string; conflict: boolean } {
  const registry = options.registry ?? globalThis.customElements;
  const existing = registry.get(tagName);
  if (existing) return { tag: tagName, conflict: existing !== WarComboBox };
  const namespace = options.idNamespace ?? '';
  class Scoped extends WarComboBox {
    constructor() {
      super();
      if (namespace) this.idPrefix = namespace;
    }
  }
  registry.define(tagName, Scoped);
  defined.set(tagName, { namespace });
  return { tag: tagName, conflict: false };
}

/** The tag names this module registered, with their id namespaces. */
export function registeredComboBoxes(): { tag: string; namespace: string }[] {
  return [...defined].map(([tag, v]) => ({ tag, namespace: v.namespace }));
}
