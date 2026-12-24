/**
 * The built-in tool panels of the side bar. They download when a panel is first
 * opened.
 */
import type { ColumnDef } from './create-grid.js';
import type { WarGridElement } from './element.js';
import type { WarGridTexts } from './element-texts.js';
import type { WarGridSideBarOptions } from './element-workspace.js';

type Row = Record<string, unknown>;

/** What a panel borrows from the workspace of its grid. */
export interface SidePanelContext {
  readonly element: WarGridElement<Row>;
  words: () => WarGridTexts;
  make: <K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, content?: string) => HTMLElementTagNameMap[K];
  check: (label: string, on: boolean, run: (on: boolean) => void) => { wrap: HTMLLabelElement; box: HTMLInputElement };
  columns: () => readonly ColumnDef<Row>[];
  headerOf: (column: ColumnDef<Row>) => string;
  setHidden: (hidden: (column: ColumnDef<Row>) => boolean) => void;
  side: () => WarGridSideBarOptions | undefined;
}

/** Chooses what the pivot of the grid uses: row groups, columns and values. */
export function pivotPanel({ element, words, make }: SidePanelContext, container: HTMLElement): () => void {
  const text = words();
  const aggregators = ['sum', 'avg', 'min', 'max', 'count'] as const;
  const current = element.pivot;
  const roles = new Map<string, 'none' | 'row' | 'column' | 'value'>();
  const rowIds: string[] = [...(current?.rows ?? [])];
  const columnIds: string[] = [...(current?.columns ?? [])];
  const valueList: { columnId: string; aggregate: string }[] = (
    current?.values ?? []
  ).map((value) => ({
    columnId: value.columnId,
    aggregate: (value.aggregate as string | undefined) ?? 'sum',
  }));
  const apply = () => {
    if (rowIds.length === 0 || valueList.length === 0) {
      element.pivot = undefined;
      return;
    }
    element.pivot = {
      ...current,
      rows: [...rowIds],
      columns: [...columnIds],
      values: valueList.map((value) => ({
        columnId: value.columnId,
        aggregate: value.aggregate as 'sum',
      })),
    };
  };
  const setRole = (id: string, role: string) => {
    for (const list of [rowIds, columnIds]) {
      const at = list.indexOf(id);
      if (at >= 0) list.splice(at, 1);
    }
    const at = valueList.findIndex((value) => value.columnId === id);
    if (at >= 0) valueList.splice(at, 1);
    if (role === 'row') rowIds.push(id);
    else if (role === 'column') columnIds.push(id);
    else if (role === 'value')
      valueList.push({ columnId: id, aggregate: 'sum' });
    apply();
    draw();
  };
  const list = make('ul', 'wg-side-list');
  const draw = () => {
    list.replaceChildren();
    for (const column of element.columns ?? []) {
      const role = rowIds.includes(column.id)
        ? 'row'
        : columnIds.includes(column.id)
          ? 'column'
          : valueList.some((value) => value.columnId === column.id)
            ? 'value'
            : 'none';
      roles.set(column.id, role);
      const item = make('li', 'wg-side-item');
      const name = column.header ?? column.id;
      item.append(make('span', 'wg-side-name', name));
      const choose = make('select');
      choose.setAttribute('aria-label', `${name}: ${text.pivotRole}`);
      for (const [value, label] of [
        ['none', text.pivotNone],
        ['row', text.pivotRows],
        ['column', text.pivotColumns],
        ['value', text.pivotValues],
      ] as const) {
        const option = make('option', '', label);
        option.value = value;
        option.selected = value === role;
        choose.append(option);
      }
      choose.addEventListener('change', () =>
        setRole(column.id, choose.value),
      );
      item.append(choose);
      if (role === 'value') {
        const entry = valueList.find(
          (value) => value.columnId === column.id,
        )!;
        const how = make('select');
        how.setAttribute('aria-label', `${name}: ${text.pivotAggregate}`);
        for (const kind of aggregators) {
          const option = make('option', '', kind);
          option.value = kind;
          option.selected = kind === entry.aggregate;
          how.append(option);
        }
        how.addEventListener('change', () => {
          entry.aggregate = how.value;
          apply();
        });
        item.append(how);
      }
      list.append(item);
    }
  };
  draw();
  container.append(list);
  return () => list.remove();
}

export function columnsPanel({ element, words, make, check, columns, headerOf, setHidden, side }: SidePanelContext, container: HTMLElement): () => void {
  const text = words();
  const options = side()?.columnsPanel ?? {};
  let query = '';
  const list = make('ul', 'wg-side-list');
  const groups = make('div', 'wg-side-groups');
  const all = check(text.selectAllColumns, true, (on) => {
    // The last visible column stays, so the grid is never empty.
    const first = columns()[0]?.id;
    setHidden((column) => (on ? false : column.id !== first));
  });
  const move = (id: string, by: number) => {
    const own = element.columns;
    const api = element.api;
    if (!own || !api) return;
    const order = own.map((column) => column.id);
    const at = order.indexOf(id);
    const to = at + by;
    if (at < 0 || to < 0 || to >= order.length) return;
    const next = own.map((column) => ({
      ...column,
      hidden: !!api.getColumns().find((c) => c.id === column.id)?.hidden,
    }));
    next.splice(to, 0, ...next.splice(at, 1));
    const sort = api.getSortModel();
    element.columns = next;
    element.api?.setSort(sort);
  };
  const draw = () => {
    const focused = (
      element.ownerDocument.activeElement as HTMLElement | null
    )?.dataset?.['key'];
    const shown = columns();
    const visible = shown.filter((column) => !column.hidden);
    all.box.checked = visible.length === shown.length;
    all.box.indeterminate = visible.length > 1 && !all.box.checked;
    const kit = element.groupingApi;
    const grouped = kit?.getGroupBy() ?? [];
    list.replaceChildren(
      ...shown
        .filter((column) =>
          headerOf(column).toLowerCase().includes(query.toLowerCase()),
        )
        .map((column, index, matches) => {
          const item = make('li');
          const { wrap, box } = check(
            headerOf(column),
            !column.hidden,
            (on) => setHidden((c) => (c.id === column.id ? !on : !!c.hidden)),
          );
          box.dataset['key'] = `show:${column.id}`;
          box.disabled = !column.hidden && visible.length === 1;
          item.append(wrap);
          const action = (key: string, label: string, run: () => void) => {
            const button = make('button', 'wg-btn wg-side-icon', label);
            button.type = 'button';
            button.dataset['key'] = `${key}:${column.id}`;
            button.setAttribute(
              'aria-label',
              `${key === 'up' ? text.moveUp : key === 'down' ? text.moveDown : text.groupBy}: ${headerOf(column)}`,
            );
            button.addEventListener('click', run);
            item.append(button);
            return button;
          };
          if (element.columns && !query) {
            action('up', '↑', () => move(column.id, -1)).disabled =
              index === 0;
            action('down', '↓', () => move(column.id, 1)).disabled =
              index === matches.length - 1;
          }
          const groupable =
            (column as { groupable?: boolean }).groupable !== false;
          if (kit && groupable && !options.suppressRowGroups) {
            const on = grouped.includes(column.id);
            action('group', '≡', () =>
              kit.setGroupBy(
                on
                  ? grouped.filter((id) => id !== column.id)
                  : [...grouped, column.id],
              ),
            ).setAttribute('aria-pressed', String(on));
          }
          return item;
        }),
    );
    groups.hidden = !kit || !!options.suppressRowGroups;
    if (kit && !options.suppressRowGroups) {
      const chips = grouped.map((id, index) => {
        const header = headerOf(
          shown.find((column) => column.id === id) ?? { id },
        );
        const chip = make('button', 'wg-btn wg-side-chip', `${header} ×`);
        chip.type = 'button';
        chip.dataset['key'] = `chip:${id}`;
        chip.setAttribute('aria-label', text.removeGroup(header));
        chip.addEventListener('click', () =>
          kit.setGroupBy(grouped.filter((_, at) => at !== index)),
        );
        return chip;
      });
      groups.replaceChildren(
        make('p', '', text.rowGroups),
        ...(chips.length ? chips : [make('span', '', text.rowGroupsEmpty)]),
      );
    }
    if (focused)
      container
        .querySelector<HTMLElement>(`[data-key="${CSS.escape(focused)}"]`)
        ?.focus();
  };
  if (!options.suppressSearch) {
    const search = make('input');
    search.type = 'search';
    search.placeholder = text.searchColumns;
    search.setAttribute('aria-label', text.searchColumns);
    search.addEventListener('input', () => {
      query = search.value;
      draw();
    });
    container.append(search);
  }
  if (!options.suppressSelectAll) container.append(all.wrap);
  container.append(list, groups);
  draw();
  const off = element.api?.subscribe((state) => state.version, draw);
  element.addEventListener('war-group-change', draw);
  return () => {
    off?.();
    element.removeEventListener('war-group-change', draw);
  };
}

export function filtersPanel({ element, words, make, check, columns, headerOf, side }: SidePanelContext, container: HTMLElement): () => void {
  const text = words();
  const options = side()?.filtersPanel ?? {};
  let query = '';
  let activeOnly = !!options.showActiveOnly;
  const list = make('div', 'wg-side-list');
  const boxes = new Map<string, HTMLInputElement>();
  const sections = new Map<string, HTMLDetailsElement>();
  const clear = make('button', 'wg-btn', text.clearFilters);
  clear.type = 'button';
  clear.addEventListener('click', () => (element.filterModel = {}));
  const sync = () => {
    const model = element.filterModel;
    clear.disabled = Object.keys(model).length === 0;
    for (const [id, section] of sections) {
      const active = !!model[id];
      const box = boxes.get(id)!;
      if (element.ownerDocument.activeElement !== box)
        box.value = model[id] ?? '';
      section.classList.toggle('is-active', active);
      section
        .querySelector('summary span')
        ?.replaceChildren(active ? ` (${text.filterActive})` : '');
      const header = section.dataset['header'] ?? '';
      section.hidden =
        (activeOnly && !active) ||
        !header.toLowerCase().includes(query.toLowerCase());
    }
  };
  for (const column of columns()) {
    const section = make('details');
    section.dataset['header'] = headerOf(column);
    const summary = make('summary', '', headerOf(column));
    summary.append(make('span'));
    const box = make('input');
    box.type = 'search';
    box.placeholder = text.filterColumn(headerOf(column));
    box.setAttribute('aria-label', text.filterColumn(headerOf(column)));
    box.addEventListener('input', () => {
      element.filterModel = {
        ...element.filterModel,
        [column.id]: box.value,
      };
    });
    section.append(summary, box);
    section.open =
      options.expandActive !== false && !!element.filterModel[column.id];
    boxes.set(column.id, box);
    sections.set(column.id, section);
    list.append(section);
  }
  if (!options.suppressSearch) {
    const search = make('input');
    search.type = 'search';
    search.placeholder = text.searchColumns;
    search.setAttribute('aria-label', text.searchColumns);
    search.addEventListener('input', () => {
      query = search.value;
      sync();
    });
    container.append(search);
  }
  const only = check(text.filtersActiveOnly, activeOnly, (on) => {
    activeOnly = on;
    sync();
  });
  container.append(clear, only.wrap, list);
  sync();
  element.addEventListener('war-filter-change', sync);
  return () => element.removeEventListener('war-filter-change', sync);
}
