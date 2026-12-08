import {
  createColumnLayout,
  createGrid,
  measureColumnWidth,
  type ColumnLayoutOptions,
  type GridApi,
  type LayoutColumn,
} from '@warlockcode/warui-core';
import { mountGridDemo, type GridDemoOptions } from './index.js';
import { createPeople, peopleColumns, type Person } from './people.js';

export const layoutColumns = (
  overrides: Record<string, Partial<LayoutColumn>> = {},
): LayoutColumn[] =>
  peopleColumns.map((c) => ({
    id: c.id,
    header: c.header,
    width: c.width,
    ...overrides[c.id],
  }));

export interface ColumnDemoOptions {
  readonly columns?: readonly LayoutColumn[];
  readonly layout?: Omit<ColumnLayoutOptions, 'columns' | 'onEvent'>;
  readonly view?: Partial<GridDemoOptions<Person>>;
  /** Show the group header band above the grid. */
  readonly groups?: boolean;
}

/** A real people grid whose columns are owned by `createColumnLayout`. */
export function mountColumnDemo(
  target: HTMLElement,
  options: ColumnDemoOptions = {},
) {
  const doc = target.ownerDocument;
  const rows = createPeople(200);
  const layout = createColumnLayout({
    ...options.layout,
    columns: options.columns ?? layoutColumns(),
  });
  let syncing = false;
  const build = (): GridApi<Person> => {
    const next = createGrid<Person>({
      batching: 'sync',
      rows,
      getRowId: (row) => String(row.id),
      defaultColDef: { sortable: true },
      columns: layout.visible().map((c) => {
        const base = peopleColumns.find((p) => p.id === c.id);
        return {
          ...(base ?? { id: c.id, valueGetter: () => '' }),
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
  const demo = mountGridDemo<Person>(target, {
    label: 'People',
    selection: 'none',
    editable: [],
    height: 320,
    grid: build(),
    pinned: () =>
      Object.fromEntries(
        layout.visible().map((c) => [c.id, c.pinned ?? undefined]),
      ),
    ...options.view,
  });
  const gridEl = demo.view.gridElement;
  const state = demo.code('Column state');
  const events = demo.log('Column event log', 'Events');
  const band = doc.createElement('div');
  band.className = 'wgd-groups';
  if (options.groups) demo.view.element.prepend(band);
  const hooks: (() => void)[] = [];

  const drawBand = () => {
    const track = doc.createElement('div');
    track.className = 'wgd-groups-track';
    track.style.transform = `translateX(${-gridEl.scrollLeft}px)`;
    for (const span of layout.groupSpans()) {
      const cell = doc.createElement('div');
      cell.className = 'wgd-group';
      cell.style.inlineSize = `${span.width}px`;
      const name = span.group;
      if (name) {
        const toggle = doc.createElement('button');
        toggle.type = 'button';
        toggle.className = 'wgd-btn';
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
    const sort = demo.grid.getSortModel();
    const left = gridEl.scrollLeft;
    syncing = true;
    demo.grid.dispose();
    const next = build();
    next.setSort(
      sort.filter((s) => layout.visible().some((c) => c.id === s.columnId)),
    );
    demo.setGrid(next);
    syncing = false;
    gridEl.scrollLeft = left;
    state.textContent = layout
      .visible()
      .map((c) => `${c.id}:${c.width}${c.pinned ? `:${c.pinned}` : ''}`)
      .join('\n');
    if (options.groups) drawBand();
    for (const hook of hooks) hook();
  };

  layout.subscribe((event) => {
    events.add(`${event.type} ${event.columns.join(',')} (${event.source})`);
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
            .map((row) => String(row[id as keyof Person] ?? '').length);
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
  const picker = (label: string, onChange: (id: string) => void = () => {}) =>
    demo.select(
      label,
      layout.all().map((c) => [c.id, c.header] as const),
      onChange,
      'name',
    );

  render();
  return {
    demo,
    layout,
    rows,
    gridEl,
    render,
    textWidth,
    header,
    picker,
    band,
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
      demo.view.element.querySelector('.wgd-menu')?.remove();
      const menu = doc.createElement('div');
      menu.className = 'wgd-menu';
      menu.setAttribute('role', 'menu');
      menu.setAttribute('aria-label', label);
      for (const item of items) {
        const button = doc.createElement('button');
        button.type = 'button';
        button.className = 'wgd-btn';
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
      demo.view.element.append(menu);
      menu.querySelector<HTMLElement>('button:not(:disabled)')?.focus();
    },
  };
}
