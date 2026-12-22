import {
  type WarMasonryPackItem,
  type WarMasonryPackOptions,
} from './masonry-model.js';
import { detectScriptLanguage } from './masonry-extras.js';
import { getMasonryHost } from './masonry-host.js';
import type {
  MasonryRunGrid,
  MasonryRunMove,
  MasonryRunPacked,
  MasonryRunView,
} from './masonry-types.js';
import { MasonryBaseSchedule } from './masonry-base-schedule.js';

/** Item styles, packing and positions applied by one layout run of the masonry. */
export abstract class MasonryBaseApply extends MasonryBaseSchedule {
  /** Apply item styles, run by the default mount. @exception default-path */
  private applyItemStyles(view: MasonryRunView, grid: MasonryRunGrid) {
    const host = getMasonryHost(this);
    const { horizontal, gaps, sequence } = view;
    const { spans, tracks, trackSize } = grid;
    // Write every size first and read afterwards, so the browser measures once.
    sequence.forEach((element, index) => {
      const span = Math.min(tracks, spans[index]!);
      const along =
        span * trackSize + (span - 1) * (horizontal ? gaps.row : gaps.column);
      const ratio = Number(
        host.payload.get(element)?.aspectRatio ??
          element.dataset.aspectRatio ??
          0,
      );
      const fixed = host.payload.get(element)?.height;
      if (horizontal) {
        element.style.blockSize = `${along}px`;
        element.style.inlineSize = 'max-content';
        element.style.maxInlineSize = '100%';
      } else {
        element.style.inlineSize = `${along}px`;
        element.style.maxInlineSize = '';
        const known = host.heights.get(element) ?? 0;
        element.style.blockSize = fixed
          ? `${fixed}px`
          : host.virtual && element.hasAttribute('data-unrealised')
            ? `${known > 0 ? known : host.estimateSize}px`
            : '';
      }
      element.style.aspectRatio = ratio > 0 ? String(ratio) : '';
      if (host.itemDir === 'auto') element.setAttribute('dir', 'auto');
      this.applyItemLanguage(element);
      this.applyItemTransition(element);
    });
  }

  private applyItemLanguage(element: HTMLElement) {
    const host = getMasonryHost(this);
    if (host.detectLanguage || host.itemLang) {
      const own = host.payload.get(element)?.[host.itemLang];
      const text = element.textContent ?? '';
      const lang =
        typeof own === 'string'
          ? own
          : host.detectLanguage
            ? detectScriptLanguage(text)
            : undefined;
      if (
        lang &&
        (!element.hasAttribute('lang') ||
          element.hasAttribute('data-lang-auto'))
      ) {
        element.setAttribute('lang', lang);
        element.setAttribute('data-lang-auto', '');
      }
    }
  }

  private applyItemTransition(element: HTMLElement) {
    const host = getMasonryHost(this);
    if (host.reserveFormatSpace && host.sampleValue)
      for (const slot of element.querySelectorAll<HTMLElement>('[data-format]'))
        slot.style.minInlineSize = `${host.sampleValue.length}ch`;
    if (host.viewTransition || host.sharedElement) {
      const id = element.dataset.transitionId;
      const name =
        host.sharedElement && id
          ? id
          : `${host.viewTransitionName}-${host.keyOf(element)}`;
      element.style.setProperty(
        'view-transition-name',
        name.replace(/[^a-zA-Z0-9_-]/g, '-'),
      );
    }
  }

  /** Compute packing, run by the default mount. @exception default-path */
  private computePacking(
    view: MasonryRunView,
    grid: MasonryRunGrid,
  ): MasonryRunPacked | undefined {
    const host = getMasonryHost(this);
    const { horizontal, gaps, sequence } = view;
    const { spans, tracks } = grid;
    const sizes = sequence.map((element) =>
      horizontal ? element.offsetWidth : element.offsetHeight,
    );
    const items: WarMasonryPackItem[] = sequence.map((element, index) => {
      const column =
        host.payload.get(element)?.column ?? element.dataset.column;
      return {
        size: sizes[index]!,
        span: spans[index]!,
        track:
          column === undefined || column === '' ? undefined : Number(column),
      };
    });
    const packOptions: WarMasonryPackOptions = {
      tracks,
      gap: horizontal ? gaps.column : gaps.row,
      preserveOrder: host.preserveOrder,
      tolerance: host.tolerance,
      seed: host.packSeed,
    };
    const packed = host.packNow(items, packOptions);
    if (!packed) return undefined;
    host.lengths = packed.lengths.map((length) =>
      Math.max(0, length - (horizontal ? gaps.column : gaps.row)),
    );
    return packed;
  }

  /** Compute placements, run by the default mount. @exception default-path */
  private computePlacements(
    view: MasonryRunView,
    grid: MasonryRunGrid,
    packed: MasonryRunPacked,
  ) {
    const host = getMasonryHost(this);
    const moves: MasonryRunMove[] = [];
    host.geometry = new Map();
    view.sequence.forEach((element, index) => {
      this.applyItemPosition(element, index, [view, grid, packed], moves);
    });
    return moves;
  }

  private applyItemPosition(
    element: HTMLElement,
    index: number,
    [view, grid, packed]: [MasonryRunView, MasonryRunGrid, MasonryRunPacked],
    moves: MasonryRunMove[],
  ) {
    const host = getMasonryHost(this);
    const { horizontal, rtl, width, gaps } = view;
    const { trackSize } = grid;
    const place = packed.placements[index]!;
    const across =
      place.track * (trackSize + (horizontal ? gaps.row : gaps.column));
    const sizeAcross =
      place.span * trackSize +
      (place.span - 1) * (horizontal ? gaps.row : gaps.column);
    let x = horizontal ? place.offset : across;
    const y = horizontal ? across : place.offset;
    void y;
    const w = horizontal ? place.size : sizeAcross;
    const h = horizontal ? sizeAcross : place.size;
    if (rtl) x = (horizontal ? packed.length : width) - x - w;
    if (host.snapToPixels) {
      const ratio = this.devicePixelRatio;
      x = Math.round(x * ratio) / ratio;
    }
    const to = {
      x,
      y: host.snapToPixels
        ? Math.round(y * this.devicePixelRatio) / this.devicePixelRatio
        : y,
    };
    const from = host.positions.get(element);
    element.style.transform = `translate(${to.x}px, ${to.y}px)`;
    host.positions.set(element, to);
    host.heights.set(element, place.size);
    host.geometry.set(element, {
      key: host.keyOf(element),
      x,
      y,
      width: w,
      height: h,
      column: place.track,
      span: place.span,
    });
    moves.push({ element, from, to });
  }

  /** Apply container size, run by the default mount. @exception default-path */
  private applyContainerSize(view: MasonryRunView, packed: MasonryRunPacked) {
    const host = getMasonryHost(this);
    const { container, horizontal, width, total, sequence, full } = view;
    for (const element of full)
      if (!sequence.includes(element)) host.positions.delete(element);
    if (horizontal) {
      container.style.blockSize = `${host.height}px`;
      container.style.inlineSize = `${Math.max(width, packed.length)}px`;
      this.style.overflowX = 'auto';
    } else {
      container.style.blockSize = total ? `${packed.length}px` : '';
      container.style.inlineSize = '';
      this.style.overflowX = '';
    }
  }
}
