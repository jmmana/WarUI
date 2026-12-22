import { nodeState } from './tree-node.js';
import { TreeModelCache } from './tree-model-cache.js';

/** The model without transactions: what a component that only shows a tree loads. */
export class TreeModelReading extends TreeModelCache {
  // -------------------------------------------------------------- state

  getExpansionState(focused?: string): {
    version: 1;
    expanded: string[];
    routes: string[][];
    focused?: string;
  } {
    const expanded = [...this.expanded];
    const state: {
      version: 1;
      expanded: string[];
      routes: string[][];
      focused?: string;
    } = {
      version: 1,
      expanded,
      routes: expanded.map((id) => {
        const n = this.nodes.get(id);
        return n ? [...n.path, id] : [id];
      }),
    };
    if (focused !== undefined) state.focused = focused;
    return state;
  }

  async restoreExpansion(state: {
    expanded?: readonly string[];
    routes?: readonly (readonly string[])[];
  }) {
    const o = this.opt;
    const restored: string[] = [];
    const missing: string[] = [];
    const failed: string[] = [];
    const maxDepth = o.maxRestoreDepth ?? Infinity;
    const routes = state.routes ?? (state.expanded ?? []).map((id) => [id]);
    await Promise.all(
      routes.map(async (route) => {
        for (let i = 0; i < route.length; i++) {
          const id = route[i]!;
          let node = this.nodes.get(id);
          if (!node) {
            missing.push(id);
            return;
          }
          if (i >= maxDepth) return;
          if (this.touched.has(id)) return;
          const wantOpen = i === route.length - 1 || true;
          if (!this.isLeafNode(node) && wantOpen) {
            if (this.isLazy(node) && o.restoreLazyExpansion !== false) {
              await this.loadNode(node);
              node = this.nodes.get(id);
              if (node && nodeState(node).loadState === 'error') {
                failed.push(id);
                return;
              }
            }
            if (!this.expanded.has(id)) {
              this.expanded.add(id);
              restored.push(id);
            }
          }
        }
      }),
    );
    this.touch();
    this.host.emit('expansion-restored', { restored, missing, failed });
    return { restored, missing, failed };
  }

  destroy(): void {
    this.destroyed = true;
    for (const n of this.nodes.values()) this.abortLoad(n, 'destroyed');
    clearTimeout(this.asyncTimer);
    for (const q of this.asyncQueue.splice(0))
      q.reject(Object.assign(new Error('destroyed'), { reason: 'destroyed' }));
  }
}
