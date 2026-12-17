import { devWarn } from '../../base/dev-warn.js';
import type { ApiNode, TreeGridEvent } from './tree-api-types.js';
import { type TreeEventDoc, TREE_EVENT_CATALOGUE } from './tree-api-events.js';
import { TreeApiBase } from './tree-api-base.js';

/** Selection operations and event listeners of the handle. */
export abstract class TreeApiSelection extends TreeApiBase {
  // ------------------------------------------------------------ selection
  selectNode(key: string): boolean {
    return this.live('selectNode') && this.pick([key], 'select');
  }

  deselectNode(key: string): boolean {
    return this.live('deselectNode') && this.pick([key], 'deselect');
  }

  /** Selects the keys in one change; single mode keeps only the last key. */
  selectNodes(keys: readonly string[]): boolean {
    if (!this.live('selectNodes')) return false;
    let list = keys;
    if (this.grid.selectionMode === 'single' && keys.length > 1) {
      devWarn(
        'war-tree-grid',
        'selectNodes() with several keys in single selection mode: selecting the last key only',
        true,
      );
      list = keys.slice(-1);
    }
    return this.pick(list, 'select');
  }

  protected pick(keys: readonly string[], op: 'select' | 'deselect'): boolean {
    const known = keys.filter((k) => this.grid.getNodeById(k));
    if (!known.length) return false;
    if (op === 'select')
      void this.grid.selectRows(known, { source: 'api' } as never);
    else void this.grid.deselectRows(known, { source: 'api' } as never);
    return true;
  }

  selectAll(options?: { scope?: 'all' | 'filtered' | 'currentPage' }): boolean {
    return this.live('selectAll') && this.grid.selectAll(options);
  }

  deselectAll(options?: {
    scope?: 'all' | 'filtered' | 'currentPage';
  }): boolean {
    return this.live('deselectAll') && this.grid.deselectAll(options);
  }

  /** Selects the visible rows between two keys, inclusive. */
  selectRange(from: string, to: string): boolean {
    if (!this.live('selectRange')) return false;
    const keys = this.grid.getRows().map((r) => r.key);
    const a = keys.indexOf(from);
    const b = keys.indexOf(to);
    if (a < 0 || b < 0) return false;
    return this.pick(keys.slice(Math.min(a, b), Math.max(a, b) + 1), 'select');
  }

  getSelectedKeys(): string[] {
    return this.getSelectedNodes().map((n) => n.key);
  }

  /** Selected nodes in tree (depth-first) order. */
  getSelectedNodes(): ApiNode[] {
    const chosen = new Set(this.grid.getSelectedKeys());
    const out: ApiNode[] = [];
    this.grid.forEachNode((n) => {
      if (chosen.has(n.id)) out.push(this.view(n));
    });
    return out;
  }

  /** True, false, or null when a cascading parent is partly selected. */
  isSelected(key: string): boolean | null {
    const s = this.grid.getCheckState(key);
    return s === 'checked' ? true : s === 'indeterminate' ? null : false;
  }

  /** Adds a listener; the returned function removes it. */
  on(name: string, listener: (event: TreeGridEvent) => void): () => void {
    const wrapped: EventListener = (e) => {
      try {
        listener(this.state.toEvent(name, e as CustomEvent));
      } catch (error) {
        console.error(error);
      }
    };
    const byFn: Map<unknown, EventListener> =
      this.wrappers.get(name) ?? new Map<unknown, EventListener>();
    byFn.set(listener, wrapped);
    this.wrappers.set(name, byFn);
    this.grid.addEventListener(`war-${name}`, wrapped);
    return () => this.off(name, listener);
  }

  off(name: string, listener: (event: TreeGridEvent) => void): void {
    const wrapped = this.wrappers.get(name)?.get(listener);
    if (!wrapped) return;
    this.grid.removeEventListener(`war-${name}`, wrapped);
    this.wrappers.get(name)!.delete(listener);
  }

  once(name: string, listener: (event: TreeGridEvent) => void): () => void {
    const off = this.on(name, (e) => {
      off();
      listener(e);
    });
    return off;
  }

  addEventListener(
    name: string,
    listener: (event: TreeGridEvent) => void,
  ): void {
    this.on(name, listener);
  }

  removeEventListener(
    name: string,
    listener: (event: TreeGridEvent) => void,
  ): void {
    this.off(name, listener);
  }

  /** The last 100 events, newest last. */
  getEventLog(): readonly TreeGridEvent[] {
    return this.state.log.slice();
  }

  getEventCatalogue(): readonly TreeEventDoc[] {
    return TREE_EVENT_CATALOGUE;
  }
}
