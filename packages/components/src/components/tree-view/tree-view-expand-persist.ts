/** Saves the open nodes in the storage of the browser; nothing is sent. */
import { devWarn } from '../../base/dev-warn.js';
import type { TreeViewHost } from './tree-view-host.js';

/** The trees that use each storage key, to report two on one key. */
const users = new Map<string, Set<TreeViewHost>>();

export class Persistence {
  #isRestored = false;
  #written: string | undefined;
  #pending: (() => void) | undefined;
  #timer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly host: TreeViewHost) {}

  #getStorage(): Storage {
    const kind = this.host.persistExpansion?.storage;
    return kind === 'session' ? sessionStorage : localStorage;
  }

  handleConnect(): void {
    const key = this.host.persistExpansion?.storageKey;
    if (!key) return;
    const trees = users.get(key) ?? new Set();
    users.set(key, trees.add(this.host));
    if (trees.size > 1)
      devWarn('war-tree-view', `two trees use the storage key "${key}".`);
  }

  /** A change still waiting is written before the tree goes. */
  handleDisconnect(): void {
    for (const trees of users.values()) trees.delete(this.host);
    this.#pending?.();
  }

  /** Once, when there is data: the saved state, before the first paint. */
  applySaved(): void {
    const { host } = this;
    const config = host.persistExpansion;
    if (!config || this.#isRestored || !host.items.length) return;
    this.#isRestored = true;
    if (host.expandedKeys !== undefined) return;
    const saved = this.#getSaved();
    if (!saved) return;
    const model = host.data.model;
    // Keys of branches not loaded yet are kept.
    const keys = saved.filter((key) => host.loadChildren || model.getNode(key));
    model.setMany('restore', false, [...model.expanded]);
    model.expanded.clear();
    model.setMany('restore', true, keys);
    for (const key of keys) if (!model.getNode(key)) model.expanded.add(key);
    host.data.loadExpanded();
    host.emitEvent('restore', { expandedKeys: keys });
  }

  /** The keys of a state of the same version; undefined for anything else. */
  #getSaved(): string[] | undefined {
    const { storageKey, version } = this.host.persistExpansion!;
    try {
      const text = this.#getStorage().getItem(storageKey);
      const state = (text ? JSON.parse(text) : undefined) as
        { version?: unknown; keys?: unknown } | undefined;
      if (state?.version !== (version ?? 1) || !Array.isArray(state.keys))
        return undefined;
      return (state.keys as unknown[]).map(String);
    } catch {
      devWarn('war-tree-view', 'the saved open nodes could not be read.');
      return undefined;
    }
  }

  /** Writes a changed state after the debounce. */
  handleChange(): void {
    const config = this.host.persistExpansion;
    if (!config || !this.#isRestored) return;
    const text = JSON.stringify({
      version: config.version ?? 1,
      keys: this.host.getExpandedKeys(),
    });
    // The state it started with is not worth a write.
    const isFirst = this.#written === undefined;
    if (text === this.#written) return;
    this.#written = text;
    if (isFirst) return;
    clearTimeout(this.#timer);
    this.#pending = () => {
      clearTimeout(this.#timer);
      this.#pending = undefined;
      try {
        this.#getStorage().setItem(config.storageKey, text);
      } catch {
        devWarn('war-tree-view', 'the open nodes could not be saved.');
      }
    };
    this.#timer = setTimeout(this.#pending, config.debounce ?? 200);
  }

  handleClear(): void {
    const key = this.host.persistExpansion?.storageKey;
    clearTimeout(this.#timer);
    this.#pending = undefined;
    try {
      if (key) this.#getStorage().removeItem(key);
    } catch {
      devWarn('war-tree-view', 'the saved state could not be removed.');
    }
  }
}
