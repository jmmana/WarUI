import { resolveTracks } from './masonry-model.js';
import './masonry-extras.js';
import { getMasonryHost } from './masonry-host.js';
import type {
  MasonryRunGrid,
  MasonryRunMove,
  MasonryRunPacked,
  MasonryRunView,
} from './masonry-types.js';
import { MasonryBaseApply } from './masonry-base-apply.js';

/** Layout run: reads, packs and applies the item positions of the masonry. */
export abstract class MasonryBaseRun extends MasonryBaseApply {
  /** Runs one layout pass. @exception default-path */
  private run(): void {
    const host = getMasonryHost(this);
    if (!this.isConnected) return;
    const container = this.renderRoot.querySelector<HTMLElement>('.container');
    if (!container) return;
    if (host.composing && host.deferDuringComposition) {
      host.deferred = true;
      return;
    }
    const started = globalThis.performance?.now() ?? 0;
    this.layoutCount++;
    const view = this.measureViewport(container);
    this.applyItemLabels(view.sequence);
    const grid = this.resolveGrid(view);
    host.applyItemStyles(view, grid);
    const packed = host.computePacking(view, grid);
    if (!packed) {
      // The worker answers later and asks for this layout again.
      this.layoutCount--;
      return;
    }
    const moves = host.computePlacements(view, grid, packed);
    host.applyContainerSize(view, packed);
    this.syncAfterLayout(view, grid, packed, moves, started);
  }

  /** Measure viewport, run by the default mount. @exception default-path */
  private measureViewport(container: HTMLElement): MasonryRunView {
    const host = getMasonryHost(this);
    const horizontal =
      host.orientation === 'horizontal' ||
      this.writingMode.startsWith('vertical');
    const rtl = host.packRtl();
    this.toggleAttribute('data-rtl', rtl);
    container.style.writingMode =
      this.writingMode === 'horizontal-tb' ? '' : this.writingMode;
    const width =
      host.breakpointSource === 'viewport'
        ? host.useVisualViewport
          ? (globalThis.visualViewport?.width ?? globalThis.innerWidth ?? 0)
          : (globalThis.innerWidth ?? 0)
        : container.clientWidth;
    host.lastWidth = width;
    const gaps = host.effectiveGap(width);
    const sequence = host.sequence();
    const total = sequence.length;
    const full = host.everyItem();
    return { container, horizontal, rtl, width, gaps, sequence, total, full };
  }

  /** Apply item labels, run by the default mount. @exception default-path */
  private applyItemLabels(sequence: MasonryRunView['sequence']) {
    const host = getMasonryHost(this);
    const total = sequence.length;
    sequence.forEach((element, index) => {
      element.setAttribute('role', host.itemRole);
      element.setAttribute('aria-setsize', String(total));
      element.setAttribute('aria-posinset', String(index + 1));
      element.setAttribute('part', 'item');
      if (host.reorderable)
        element.setAttribute(
          'aria-roledescription',
          this.text('masonrySortable'),
        );
      else element.removeAttribute('aria-roledescription');
    });
    host.updateRoving(sequence);
  }

  /** Resolve grid, run by the default mount. @exception default-path */
  private resolveGrid(view: MasonryRunView): MasonryRunGrid {
    const host = getMasonryHost(this);
    const { horizontal, width, gaps, sequence } = view;
    const spans = sequence.map((element) =>
      Math.max(
        1,
        Number(host.payload.get(element)?.span ?? element.dataset.span ?? 1) ||
          1,
      ),
    );
    const maxSpan = Math.max(1, ...spans);
    let tracks: number;
    let trackSize: number;
    let rowSize = 0;
    if (horizontal) {
      tracks = Math.max(1, Math.round(host.columns) || 1);
      const space = Math.max(0, host.height - gaps.row * (tracks - 1));
      rowSize = space / tracks;
      trackSize = rowSize;
    } else {
      tracks = resolveTracks(width, {
        columns: host.activeColumns(),
        breakpoints: host.breakpoints,
        minWidth: host.minColumnWidth,
        maxWidth: host.maxColumnWidth,
        maxTracks: host.maxColumns,
        gap: gaps.column,
      });
      if (width === 0 && host.ssrColumns > 0) tracks = host.ssrColumns;
      trackSize = Math.max(0, (width - gaps.column * (tracks - 1)) / tracks);
    }
    void maxSpan;
    host.tracks = tracks;
    return { spans, tracks, trackSize };
  }

  /** Sync after layout, run by the default mount. @exception default-path */
  private syncAfterLayout(
    view: MasonryRunView,
    grid: MasonryRunGrid,
    packed: MasonryRunPacked,
    moves: MasonryRunMove[],
    started: number,
  ) {
    const host = getMasonryHost(this);
    const { sequence, total } = view;
    const { tracks } = grid;
    host.lastSequence = sequence;
    host.applyWindow(sequence);
    this.toggleAttribute('data-ready', true);
    if (!host.viewTransition) host.play(moves);
    host.watch();
    for (const element of host.everyItem())
      if (!host.sizes || host.heights.has(element)) {
        host.sizes?.observe(element);
        host.visibility?.observe(element);
      }
    const spent = (globalThis.performance?.now() ?? 0) - started;
    if (host.performanceBudget > 0 && spent > host.performanceBudget) {
      host.degraded = true;
      this.send('budget-exceeded', {
        duration: spent,
        budget: host.performanceBudget,
      });
    }
    if (host.animationGroup || host.syncWith)
      for (const peer of host.peers())
        if (!peer.syncing && !host.syncing) {
          peer.syncing = true;
          peer.layout();
          peer.syncing = false;
        }
    this.send('layout', {
      columns: tracks,
      lengths: host.lengths,
      length: packed.length,
      count: total,
    });
  }
}
