import { html } from 'lit';
import { type TreeNode, nodeState } from './tree-model.js';
import { TreeQueryCounts } from './tree-query-counts.js';

/** Quick search highlights and match navigation. */
export abstract class TreeQuerySearch extends TreeQueryCounts {
  // -------------------------------------------------------- quick search

  highlight(text: string): unknown {
    const q = this.g.quickSearch;
    if (!q) return text;
    const ranges = this.ranges(text, q);
    if (!ranges.length) return text;
    const cls = this.g.highlightClass ?? 'war-match';
    const parts: unknown[] = [];
    let at = 0;
    for (const [a, b] of ranges) {
      if (a > at) parts.push(text.slice(at, a));
      parts.push(html`<mark class=${cls}>${text.slice(a, b)}</mark>`);
      at = b;
    }
    if (at < text.length) parts.push(text.slice(at));
    return parts;
  }

  ranges(text: string, term: string): [number, number][] {
    const hay = this.norm(text);
    const q = this.norm(term);
    const out: [number, number][] = [];
    if (!q || hay.length !== text.length) {
      // Case folding can change the length; fall back to plain search.
      const h = text.toLowerCase();
      const needle = term.toLowerCase();
      if (!needle || h.length !== text.length) return out;
      for (
        let i = h.indexOf(needle);
        i >= 0;
        i = h.indexOf(needle, i + needle.length)
      )
        out.push([i, i + needle.length]);
      return out;
    }
    for (let i = hay.indexOf(q); i >= 0; i = hay.indexOf(q, i + q.length))
      out.push([i, i + q.length]);
    return out;
  }

  protected refreshSearch(reset: boolean): void {
    const key = `${this.grid.model.rev}:${this.version}:${this.g.quickSearch ?? ''}`;
    if (key === this.searchKey && !reset) return;
    this.searchKey = key;
    const model = this.grid.model;
    const list: string[] = [];
    const set = new Set<string>();
    if (this.g.quickSearch && !this.server) {
      const walk = (kids: readonly TreeNode[], parent?: TreeNode) => {
        for (const n of this.list(kids, parent)) {
          if (this.searchHit(n)) {
            list.push(nodeState(n).id);
            set.add(nodeState(n).id);
          }
          walk(nodeState(n).children, n);
        }
      };
      walk(model.roots);
    }
    this.searchList = list;
    this.searchSet = set;
    if (reset) {
      const was = this.activeIndex;
      this.activeIndex = list.length ? 0 : -1;
      if (was !== this.activeIndex || list.length) this.emitActive(false);
    }
  }

  matches(): readonly string[] {
    this.refreshSearch(false);
    return this.searchList;
  }

  isMatchRow(id: string): boolean {
    this.refreshSearch(false);
    return this.searchSet.has(id);
  }

  get activeMatch(): { index: number; total: number; id: string | undefined } {
    this.refreshSearch(false);
    return {
      index: this.activeIndex,
      total: this.searchList.length,
      id: this.searchList[this.activeIndex],
    };
  }

  protected emitActive(reveal: boolean): void {
    const m = this.activeMatch;
    this.fire('active-match-changed', m);
    if (reveal && m.id) this.reveal(m.id);
    this.grid.requestUpdate();
  }

  protected reveal(id: string): void {
    const model = this.grid.model;
    if (this.g.searchReveal !== false) {
      const node = model.getNode(id);
      const ids = node
        ? model.getAncestors(id).map((n) => nodeState(n).id)
        : [];
      const closed = ids.filter((x) => !model.expanded.has(x));
      if (closed.length) model.setMany('search', true, closed, 'search');
    }
    void this.grid.updateComplete.then(() => this.grid.scrollToKey(id));
  }

  searchNext(): boolean {
    return this.step(1);
  }

  searchPrevious(): boolean {
    return this.step(-1);
  }

  protected step(by: number): boolean {
    this.refreshSearch(false);
    const n = this.searchList.length;
    if (!n) return false;
    let next = this.activeIndex + by;
    if (next >= n || next < 0) {
      if (this.g.wrapSearch === false) return false;
      next = (next + n) % n;
    }
    this.activeIndex = next;
    this.emitActive(true);
    return true;
  }
}
