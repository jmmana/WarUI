import { getSankeyHost } from './sankey-host.js';
import { SankeyBaseAnalysis } from './sankey-base-analysis.js';

/** Search, trace, selection, layout moves, scenarios and sharing. */
export abstract class SankeyBaseInteraction extends SankeyBaseAnalysis {
  // Views and state

  /** Marks the nodes that match. */
  search(query: string): string[] {
    const host = getSankeyHost(this);
    host.usage.searches++;
    const text = query.trim().toLowerCase();
    host.traceLinks = new Set();
    this.highlightKeys = text
      ? this.marks
          .filter((m) => m.label.toLowerCase().includes(text))
          .map((m) => m.key)
      : [];
    return this.highlightKeys;
  }


  /** Highlights everything that feeds into a node, everything it feeds, or both. */
  trace(key: string, direction: 'both' | 'up' | 'down' = 'both'): string[] {
    const host = getSankeyHost(this);
    host.traceLinks = new Set();
    if (!key) {
      this.highlightKeys = [];
      return [];
    }
    const keys = new Set([key]);
    const walk = (from: string, dir: 'up' | 'down') => {
      for (const l of host.links) {
        const next =
          dir === 'down'
            ? l.source === from
              ? l.target
              : ''
            : l.target === from
              ? l.source
              : '';
        if (!next || host.traceLinks.has(`${dir}${l.id}`)) continue;
        host.traceLinks.add(`${dir}${l.id}`);
        host.traceLinks.add(l.id);
        keys.add(next);
        walk(next, dir);
      }
    };
    if (direction !== 'up') walk(key, 'down');
    if (direction !== 'down') walk(key, 'up');
    this.highlightKeys = [...keys];
    return this.highlightKeys;
  }


  selectLink(id: string, extend = false): void {
    const host = getSankeyHost(this);
    const mine = host.selectedLinks.includes(id);
    host.selectedLinks = extend
      ? mine
        ? host.selectedLinks.filter((i) => i !== id)
        : [...host.selectedLinks, id]
      : mine && host.selectedLinks.length === 1
        ? []
        : [id];
  }


  /** Moves a node across the flow and keeps it there. */
  moveNode(key: string, offset: number): void {
    const host = getSankeyHost(this);
    host.positions = { ...host.positions, [key]: offset };
    this.emit('layout-change', { key, offset });
  }


  /** Positions of hand-placed nodes, to save and restore. */
  saveLayout(): Record<string, number> {
    const host = getSankeyHost(this);
    return { ...host.positions };
  }


  resetLayout(): void {
    const host = getSankeyHost(this);
    host.positions = {};
  }


  /** Hidden nodes, selection, filter, zoom and placement as one short text. */
  toShareString(): string {
    const host = getSankeyHost(this);
    return btoa(
      JSON.stringify({
        h: this.hiddenKeys,
        s: this.selected,
        m: host.minValue,
        z: host.zoom,
        p: host.positions,
      }),
    );
  }


  applyShareString(text: string): boolean {
    const host = getSankeyHost(this);
    try {
      const v = JSON.parse(atob(text)) as {
        h: string[];
        s: string[];
        m: number;
        z: number;
        p: Record<string, number>;
      };
      this.hiddenKeys = v.h;
      this.selected = v.s;
      host.minValue = v.m;
      host.zoom = v.z;
      host.positions = v.p;
      return true;
    } catch {
      return false;
    }
  }


  // What-if

  setLinkValue(id: string, value: number): void {
    const host = getSankeyHost(this);
    const records = host.links.map((l) => ({
      source: l.source,
      target: l.target,
      value: l.id === id ? value : l.value,
    }));
    host.usage.edits++;
    this.data = records;
  }


  startScenario(): void {
    const host = getSankeyHost(this);
    host.baseline = this.data;
    this.compareData = this.data;
  }


  get inScenario(): boolean {
    const host = getSankeyHost(this);
    return host.baseline !== undefined;
  }


  commit(): void {
    const host = getSankeyHost(this);
    host.baseline = undefined;
    this.compareData = undefined;
  }


  discard(): void {
    const host = getSankeyHost(this);
    if (host.baseline) this.data = host.baseline;
    this.commit();
  }


  /** Opens a collapsed group so its members and inner flows are drawn. */
  expand(group: string): void {
    const host = getSankeyHost(this);
    if (!host.collapsed.includes(group)) return;
    host.collapsed = host.collapsed.filter((g) => g !== group);
    this.emit('expand', { group });
  }


  /** Closes a group into one node. */
  collapse(group: string): void {
    const host = getSankeyHost(this);
    if (host.collapsed.includes(group)) return;
    host.collapsed = [...host.collapsed, group];
    this.emit('collapse', { group });
  }


  /** Selects every node whose box touches the given pixel range (needs `brush`). Returns the keys. */
  selectRange(from: [number, number], to: [number, number]): string[] {
    const host = getSankeyHost(this);
    if (!host.brush || !host.layout) return [];
    const [x0, x1] = [Math.min(from[0], to[0]), Math.max(from[0], to[0])];
    const [y0, y1] = [Math.min(from[1], to[1]), Math.max(from[1], to[1])];
    const horizontal = host.orientation !== 'vertical';
    const keys = host.layout.nodes
      .filter((n) => {
        const [ax, ay] = horizontal ? [n.u, n.v] : [n.v, n.u];
        const [w, h] = horizontal ? [host.nodeWidth, n.size] : [n.size, host.nodeWidth];
        return ax <= x1 && ax + w >= x0 && ay <= y1 && ay + h >= y0;
      })
      .map((n) => n.key);
    this.setSelection(keys);
    this.emit('brush', { keys });
    return keys;
  }
}
