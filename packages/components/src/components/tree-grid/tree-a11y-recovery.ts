import type { TreeRow } from './tree-model.js';
import { TreeA11yCells } from './tree-a11y-cells.js';

/** Focus recovery, lazy loading feedback and initial focus. */
export abstract class TreeA11yRecovery extends TreeA11yCells {
  // ------------------------------------------------------ focus recovery

  noteRows(rows: TreeRow[]): void {
    this.lastKeys = rows.filter((r) => r.kind === 'node').map((r) => r.key);
  }

  /** Picks the row that takes focus when the focused row is gone. */
  recover(
    focusId: string,
    rows: TreeRow[],
    chain: string[],
  ): string | undefined {
    const keys = rows.filter((r) => r.kind === 'node').map((r) => r.key);
    if (!keys.length) {
      this.fire('focus-recovered', { reason: 'empty', target: null });
      return undefined;
    }
    const strategy = this.g.focusRecoveryStrategy ?? [
      'parent',
      'sibling',
      'first',
    ];
    const old = this.lastKeys.indexOf(focusId);
    let target: string | undefined;
    for (const s of strategy) {
      if (s === 'parent') target = chain.find((id) => keys.includes(id));
      else if (s === 'sibling' && old >= 0) {
        for (let d = 1; d < this.lastKeys.length && !target; d++) {
          const c = [this.lastKeys[old + d], this.lastKeys[old - d]].find(
            (k) => k !== undefined && keys.includes(k),
          );
          if (c) target = c;
        }
      } else if (s === 'first') target = keys[0];
      if (target) break;
    }
    const to = target ?? keys[0]!;
    const reason = chain.includes(to) ? 'collapsed' : 'removed';
    this.recovering = { reason, target: to };
    return to;
  }

  afterUpdate(): void {
    if (this.recovering) {
      const r = this.recovering;
      this.recovering = undefined;
      this.fire('focus-recovered', r);
    }
    const scroller =
      this.grid.shadowRoot?.querySelector<HTMLElement>('.scroller');
    if (scroller) {
      const pad = this.g.scrollPadding;
      if (pad !== undefined) scroller.style.scrollPaddingBlock = `${pad}px`;
    }
    this.trackLazyLoading();
    this.focusInitialTarget();
  }

  /** Schedules loading announcements for expanded nodes that are loading. */
  protected trackLazyLoading(): void {
    this.grid.forEachNode((n) => {
      if (
        n.loadState === 'loading' &&
        !this.loadTimers.has(n.id) &&
        this.grid.model.isExpanded(n.id)
      )
        this.loadTimers.set(
          n.id,
          setTimeout(() => this.announceLoading(n.id), 400),
        );
    });
  }

  /** Announces a node as loading, then again if it is still loading later. */
  protected announceLoading(id: string): void {
    if (this.grid.getNodeById(id)?.loadState !== 'loading') return;
    this.loadAnnounced.add(id);
    this.announce('loading', { label: this.labelOf(id) }, `load:${id}`);
    this.loadTimers.set(
      id,
      setTimeout(() => {
        if (this.grid.getNodeById(id)?.loadState === 'loading')
          this.announce(
            'stillLoading',
            { label: this.labelOf(id) },
            `load:${id}`,
          );
      }, 10000),
    );
  }

  /** Moves focus to the configured initial target once rows exist. */
  protected focusInitialTarget(): void {
    if (!this.g.initialFocusTarget || this.initialDone || !this.rows().length)
      return;
    this.initialDone = true;
    const t = this.g.initialFocusTarget;
    const first = this.rows()[0]!;
    const target = t === 'first-row' || t === 'first-cell' ? first.key : t;
    if (this.grid.getNodeById(target))
      this.grid.expansion.setFocus(
        target,
        t === 'first-cell' ? this.fields()[0] : undefined,
      );
  }

  protected finishLoad(
    id: string,
    outcome: 'loaded' | 'empty' | 'loadError',
    count: number,
  ): void {
    clearTimeout(this.loadTimers.get(id));
    this.loadTimers.delete(id);
    this.loadAnnounced.delete(id);
    const open = this.grid.model.isExpanded(id);
    if (!open && outcome !== 'loadError') return;
    this.announce(
      outcome,
      { label: this.labelOf(id), count },
      `load:${id}`,
      outcome === 'loadError' ? 'assertive' : 'polite',
    );
  }
}
