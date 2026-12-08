/** GRID-A16-F15: keeps the headers of the groups being read under the column header. */

export interface StickyGroupRow {
  readonly kind: string;
  readonly level: number;
}

/** The ancestor group rows of the row at `top`, outermost first. */
export function stickyAncestors<T extends StickyGroupRow>(
  rows: readonly T[],
  top: number,
  maxLevels = 3,
): T[] {
  const first = rows[top];
  if (!first) return [];
  const result: T[] = [];
  let level = first.level;
  // The row at the top is itself covered by the band, so it may need to stick.
  if (first.kind === 'group') level = first.level + 1;
  for (let i = top; i >= 0 && level > 0; i--) {
    const row = rows[i] as T;
    if (row.kind === 'group' && row.level < level) {
      result.unshift(row);
      level = row.level;
    }
  }
  return result.slice(-maxLevels);
}

export interface StickyGroupsOptions<T extends StickyGroupRow> {
  readonly getRows: () => readonly T[];
  readonly rowHeight: () => number;
  readonly label: (row: T) => string;
  readonly onToggle: (row: T) => void;
  readonly maxLevels?: number;
}

/**
 * Overlays the stuck headers on the scroll area. The band is hidden from
 * assistive technology: the real group rows stay the only ones announced.
 */
export function attachStickyGroups<T extends StickyGroupRow>(
  scroller: HTMLElement,
  options: StickyGroupsOptions<T>,
) {
  const doc = scroller.ownerDocument;
  const band = doc.createElement('div');
  band.setAttribute('aria-hidden', 'true');
  band.dataset.warSticky = '';
  Object.assign(band.style, {
    position: 'sticky',
    insetInlineStart: '0',
    zIndex: '3',
    height: '0',
    overflow: 'visible',
  });
  const head = scroller.firstElementChild as HTMLElement | null;
  scroller.insertBefore(band, head?.nextSibling ?? null);
  let shown = '';
  const update = () => {
    band.style.top = `${head?.offsetHeight ?? 0}px`;
    const height = options.rowHeight();
    const rows = options.getRows();
    const max = options.maxLevels ?? 3;
    const index = Math.floor(scroller.scrollTop / height);
    let list: T[] = [];
    // The band covers rows, so look below it for the group being read.
    if (scroller.scrollTop > 0)
      list = stickyAncestors(
        rows,
        index + stickyAncestors(rows, index, max).length,
        max,
      );
    const key = list.map((row) => options.label(row)).join('|');
    if (key === shown) return;
    shown = key;
    band.replaceChildren(
      ...list.map((row) => {
        const button = doc.createElement('button');
        button.type = 'button';
        button.tabIndex = -1;
        button.textContent = `▾ ${options.label(row)}`;
        Object.assign(button.style, {
          display: 'block',
          width: `${scroller.clientWidth}px`,
          height: `${height}px`,
          border: '0',
          borderBlockEnd: '1px solid var(--war-color-border, CanvasText)',
          paddingInlineStart: `${8 + row.level * 16}px`,
          textAlign: 'start',
          fontWeight: '600',
          background: 'var(--war-color-surface, Canvas)',
          color: 'var(--war-color-on-surface, CanvasText)',
        });
        button.addEventListener('click', () => {
          const at = options.getRows().indexOf(row);
          options.onToggle(row);
          if (at >= 0)
            scroller.scrollTop = Math.max(0, (at - row.level) * height);
        });
        return button;
      }),
    );
  };
  scroller.addEventListener('scroll', update, { passive: true });
  return {
    element: band,
    update,
    destroy() {
      scroller.removeEventListener('scroll', update);
      band.remove();
    },
  };
}
