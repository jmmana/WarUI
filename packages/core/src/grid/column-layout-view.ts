/**
 * Connects a `createColumnLayout` to a `<war-grid>`: widths, order, visibility,
 * pinning and group headers follow the layout, and resizing in the grid writes
 * back to it.
 */
import {
  createColumnLayout,
  measureColumnWidth,
  type LayoutEvent,
  type ColumnLayoutOptions,
  type LayoutColumn,
} from './column-layout.js';
import { createGrid, type ColumnDef, type GridApi } from './create-grid.js';
import type { WarGridElement } from './element.js';

export interface ColumnLayoutViewOptions<TRow extends object> {
  readonly rows: readonly TRow[];
  /** Fields, formatters and the rest of each column, matched by id. */
  readonly columnDefs: readonly ColumnDef<TRow>[];
  /** The layout columns, in order: id, header, width, pinned, group, flex... */
  readonly columns: readonly LayoutColumn[];
  readonly layout?: Omit<ColumnLayoutOptions, 'columns' | 'onEvent'>;
  readonly getRowId?: (row: TRow) => string;
  /** Show the group header band above the grid. */
  readonly groups?: boolean;
  readonly onEvent?: (event: LayoutEvent) => void;
}

/** The element must already be in the document. */
export function attachColumnLayout<TRow extends object>(
  element: WarGridElement<TRow>,
  options: ColumnLayoutViewOptions<TRow>,
) {
  const doc = element.ownerDocument;
  const rows = options.rows;
  const layout = createColumnLayout({
    ...options.layout,
    columns: options.columns,
  });
  let syncing = false;
  const build = (): GridApi<TRow> => {
    const next = createGrid<TRow>({
      batching: 'sync',
      rows,
      ...(options.getRowId && { getRowId: options.getRowId }),
      defaultColDef: { sortable: true },
      columns: layout.visible().map((c) => {
        const base = options.columnDefs.find((p) => p.id === c.id);
        return {
          ...(base ?? { id: c.id, valueGetter: () => '' }),
          id: c.id,
          header: c.header,
          width: c.width,
        };
      }),
    });
    next.subscribe(
      (s) => s.columns,
      () => {
        if (syncing) return;
        for (const column of next.getColumns())
          if (column.width && column.width !== layout.get(column.id).width)
            layout.resize(column.id, column.width, 'pointer');
      },
    );
    return next;
  };
  element.viewOptions = {
    ...element.viewOptions,
    pinned: () =>
      Object.fromEntries(
        layout
          .visible()
          .flatMap((c) => (c.pinned ? [[c.id, c.pinned] as const] : [])),
      ),
  };
  let live = build();
  element.grid = live;
  const view = () => element.view!;
  const gridEl = view().gridElement;
  const band = doc.createElement('div');
  band.className = 'wg-groups';
  if (options.groups) view().element.prepend(band);
  const hooks: (() => void)[] = [];

  const drawBand = () => {
    const track = doc.createElement('div');
    track.className = 'wg-groups-track';
    track.style.transform = `translateX(${-gridEl.scrollLeft}px)`;
    for (const span of layout.groupSpans()) {
      const cell = doc.createElement('div');
      cell.className = 'wg-group';
      cell.style.inlineSize = `${span.width}px`;
      const name = span.group;
      if (name) {
        const toggle = doc.createElement('button');
        toggle.type = 'button';
        toggle.className = 'wg-btn';
        toggle.setAttribute('aria-expanded', String(layout.isGroupOpen(name)));
        toggle.textContent = `${layout.isGroupOpen(name) ? '▾' : '▸'} ${name}`;
        toggle.addEventListener('click', () =>
          layout.setGroupOpen(name, !layout.isGroupOpen(name)),
        );
        cell.append(toggle);
      }
      track.append(cell);
    }
    band.replaceChildren(track);
  };

  const render = () => {
    const sort = live.getSortModel();
    const left = gridEl.scrollLeft;
    syncing = true;
    const previous = live;
    const next = build();
    next.setSort(
      sort.filter((s) => layout.visible().some((c) => c.id === s.columnId)),
    );
    live = next;
    element.grid = next;
    previous.dispose();
    syncing = false;
    gridEl.scrollLeft = left;
    if (options.groups) drawBand();
    for (const hook of hooks) hook();
  };

  layout.subscribe((event) => {
    options.onEvent?.(event);
    if (event.finished) render();
  });
  gridEl.addEventListener('scroll', () => options.groups && drawBand());

  const textWidth = (
    id: string,
    source: 'cells' | 'header' = 'cells',
    outlierFactor?: number,
  ) => {
    const column = layout.get(id);
    const lengths =
      source === 'header'
        ? []
        : rows
            .slice(0, 100)
            .map(
              (row) =>
                String(
                  ((row as Record<string, unknown>)[id] as
                    string | undefined) ?? '',
                ).length,
            );
    return Math.max(
      measureColumnWidth([column.header.length], { padding: 44 }),
      measureColumnWidth(
        lengths,
        outlierFactor === undefined ? {} : { outlierFactor },
      ),
    );
  };

  const header = (event: Event) => {
    const cell = (event.target as HTMLElement).closest<HTMLElement>(
      '[role="columnheader"]',
    );
    return cell ? layout.visible()[Number(cell.dataset.col)]?.id : undefined;
  };
  render();
  return {
    layout,
    rows,
    gridElement: gridEl,
    render,
    textWidth,
    header,
    band,
    /** The headless grid currently shown. */
    get grid() {
      return live;
    },
    /** Runs after every layout redraw. */
    after(hook: () => void) {
      hooks.push(hook);
      hook();
    },
    /** Double-click a resize handle to autosize that column. */
    autosizeOnDoubleClick() {
      // The header is redrawn by the first press, so `dblclick` never targets the
      // handle: two presses on the same handle are counted instead.
      let last = { column: '', at: 0 };
      gridEl.addEventListener(
        'pointerdown',
        (event) => {
          const handle = (event.target as HTMLElement).closest<HTMLElement>(
            '[data-resize]',
          );
          const id =
            handle && layout.visible()[Number(handle.dataset.resize)]?.id;
          if (!id) return;
          const again = last.column === id && event.timeStamp - last.at < 500;
          last = { column: id, at: event.timeStamp };
          if (again) setTimeout(() => layout.autosize([id], textWidth));
        },
        true,
      );
    },
    /** Header keys: `chord` returns true when it handled the key. */
    headerKeys(chord: (id: string, event: KeyboardEvent) => boolean) {
      gridEl.addEventListener(
        'keydown',
        (event) => {
          const id = header(event);
          if (!id || !chord(id, event)) return;
          event.preventDefault();
          event.stopPropagation();
          gridEl
            .querySelector<HTMLElement>(
              `[role="columnheader"][data-col="${layout.visible().findIndex((c) => c.id === id)}"]`,
            )
            ?.focus();
        },
        true,
      );
    },
    /** A small popup menu anchored under the grid header. */
    menu(
      label: string,
      items: readonly { label: string; disabled?: boolean; run(): void }[],
    ) {
      view().element.querySelector('.wg-menu')?.remove();
      const menu = doc.createElement('div');
      menu.className = 'wg-menu';
      menu.setAttribute('role', 'menu');
      menu.setAttribute('aria-label', label);
      for (const item of items) {
        const button = doc.createElement('button');
        button.type = 'button';
        button.className = 'wg-btn';
        button.setAttribute('role', 'menuitem');
        button.textContent = item.label;
        button.disabled = !!item.disabled;
        button.addEventListener('click', () => {
          menu.remove();
          item.run();
        });
        menu.append(button);
      }
      menu.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') menu.remove();
      });
      view().element.append(menu);
      menu.querySelector<HTMLElement>('button:not(:disabled)')?.focus();
    },
  };
}

export type ColumnLayoutView<TRow extends object> = ReturnType<
  typeof attachColumnLayout<TRow>
>;
