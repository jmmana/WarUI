/** A real treegrid drawing the rows of `createTreeGrid`, with detail panels. */
import {
  createGrid,
  createTreeGrid,
  type CellSpan,
  type DetailPanelsOptions,
  type TreeGrid,
  type TreeGridOptions,
  type TreeViewRow,
  createDetailPanels,
} from '@warlockcode/warui-core';
import { mountGridDemo, type GridDemo, type GridDemoOptions } from './index.js';

export interface Item {
  id: string;
  parentId?: string;
  name: string;
  owner: string;
  size: number;
  folder?: boolean;
}

const owners = ['Ada', 'Bruno', 'Celia', 'Diego'];

/** Departments, teams and people as parent id records. */
export const createTree = (): Item[] =>
  ['Engineering', 'Sales', 'Support'].flatMap((department, d) => [
    { id: `d${d}`, name: department, owner: owners[d]!, size: 0 },
    ...[0, 1, 2].flatMap((t) => [
      {
        id: `d${d}t${t}`,
        parentId: `d${d}`,
        name: `${department} team ${t + 1}`,
        owner: owners[(d + t) % 4]!,
        size: 0,
      },
      ...[0, 1, 2, 3].map((p) => ({
        id: `d${d}t${t}p${p}`,
        parentId: `d${d}t${t}`,
        name: `Person ${d + 1}.${t + 1}.${p + 1}`,
        owner: owners[p]!,
        size: 1 + ((d * 7 + t * 5 + p * 3) % 17),
      })),
    ]),
  ]);

export type Line = TreeViewRow<Item> | { kind: 'detail'; id: string };

export interface TreeDemoOptions {
  readonly tree?: Partial<TreeGridOptions<Item>>;
  readonly view?: Partial<GridDemoOptions<Line>>;
  readonly detail?: Omit<
    DetailPanelsOptions<unknown>,
    'onChange' | 'returnFocus'
  >;
  readonly checkboxes?: boolean;
}

export interface TreeDemo {
  readonly kit: TreeGrid<Item>;
  readonly demo: GridDemo<Line>;
  readonly details: ReturnType<typeof createDetailPanels<unknown>> | undefined;
}

export function mountTreeDemo(
  target: HTMLElement,
  options: TreeDemoOptions = {},
): TreeDemo {
  const doc = target.ownerDocument;
  let demo: GridDemo<Line> | undefined;
  const kit = createTreeGrid<Item>({
    rows: createTree(),
    getParentId: (row) => row.parentId,
    defaultExpandedLevel: 2,
    columns: [
      { id: 'name', header: 'Name' },
      { id: 'owner', header: 'Owner' },
      { id: 'size', header: 'Size', aggFunc: 'sum' },
    ],
    ...options.tree,
  });
  const details = options.detail
    ? createDetailPanels<unknown>({
        ...options.detail,
        document: doc,
        returnFocus: (id) => void demo?.view.focusRow(id, 'name'),
        onChange: () => refresh(),
      })
    : undefined;

  const lines = (): Line[] =>
    kit
      .getRows()
      .flatMap((row): Line[] =>
        details?.isOpen(row.id)
          ? [row, { kind: 'detail', id: `detail:${row.id}` }]
          : [row],
      );
  let current = lines();
  const refresh = () => {
    current = lines();
    demo?.grid.setRows([...current]);
  };

  const cellText = (line: Line, columnId: string): string => {
    if (line.kind === 'detail') return '';
    if (columnId === 'name') {
      if (line.kind === 'loading') return 'Loading…';
      if (line.kind === 'error') return 'Could not load.';
      if (line.kind === 'loadMore') return 'Load more';
      return line.data?.name ?? kit.getLabel(line.id);
    }
    if (line.kind !== 'row') return '';
    const total = kit.getAggregates(line.id)[columnId];
    const raw =
      total ??
      (line.data as unknown as Record<string, unknown> | undefined)?.[columnId];
    return raw === undefined ? '' : String(raw as string | number);
  };

  const columns = [
    { id: 'name', header: 'Name', width: 320 },
    { id: 'owner', header: 'Owner', width: 160 },
    { id: 'size', header: 'Size', width: 120 },
  ].map((c) => ({
    ...c,
    sortable: true,
    valueGetter: (line: Line) => cellText(line, c.id),
  }));
  const grid = createGrid<Line>({
    batching: 'sync',
    rows: current,
    columns,
    getRowId: (line) => line.id,
    manualSorting: true,
  });
  grid.subscribe(
    (s) => s.query.sort,
    () => {
      kit.setSort(grid.getSortModel());
    },
  );

  const button = (text: string, label: string, run: () => void) => {
    const b = doc.createElement('button');
    b.type = 'button';
    b.tabIndex = -1;
    b.className = 'wgd-toggle';
    b.textContent = text;
    b.setAttribute('aria-label', label);
    b.addEventListener('click', (event) => {
      event.stopPropagation();
      run();
    });
    return b;
  };

  const highlight = (host: HTMLElement, value: string) => {
    const query = kit.getFilterText();
    const at = query ? value.toLowerCase().indexOf(query) : -1;
    if (at < 0) return void host.append(value);
    const mark = doc.createElement('mark');
    mark.textContent = value.slice(at, at + query.length);
    host.append(value.slice(0, at), mark, value.slice(at + query.length));
  };

  demo = mountGridDemo<Line>(target, {
    label: 'Organization',
    grid,
    selection: 'none',
    editable: false,
    hideStatus: true,
    gridRole: 'treegrid',
    ...(details && {
      rowHeight: (line: Line) =>
        line.kind === 'detail' ? details.getHeight(line.id.slice(7)) : 34,
      cellSpan: (rowIndex: number, colIndex: number): CellSpan => {
        if (current[rowIndex]?.kind !== 'detail')
          return { colSpan: 1, rowSpan: 1 };
        return colIndex === 0
          ? { colSpan: columns.length, rowSpan: 1 }
          : { colSpan: 1, rowSpan: 1, anchor: { row: rowIndex, col: 0 } };
      },
    }),
    rowClass: (line) =>
      line.kind === 'detail'
        ? 'wgd-detail'
        : line.context
          ? 'wgd-context'
          : undefined,
    rowAttributes: (line) =>
      line.kind === 'detail'
        ? {
            'aria-level': undefined,
            'aria-expanded': undefined,
            'aria-setsize': undefined,
            'aria-posinset': undefined,
          }
        : {
            'aria-level': line.level,
            'aria-setsize': line.setsize,
            'aria-posinset': line.posinset,
            'aria-expanded': line.expandable
              ? String(line.expanded)
              : undefined,
          },
    ...options.view,
    renderCell(host, line, columnId, value) {
      if (line.kind === 'detail') {
        if (columnId !== 'name' || !details) return true;
        host.style.cssText = 'width:100%;height:100%;display:block';
        host.append(details.element(line.id.slice(7)));
        return true;
      }
      if (columnId !== 'name') return false;
      const wrap = doc.createElement('span');
      wrap.style.paddingInlineStart = `${(line.level - 1) * 18}px`;
      if (line.kind === 'loadMore' || line.kind === 'error') {
        const parent = line.parentId!;
        const label = line.kind === 'error' ? 'Retry' : 'Load more';
        wrap.append(button(label, label, () => void kit.load(parent)));
        if (line.kind === 'error') wrap.prepend('Could not load. ');
        host.append(wrap);
        return true;
      }
      if (line.expandable)
        wrap.append(
          button(
            line.expanded ? '▾' : '▸',
            `${line.expanded ? 'Collapse' : 'Expand'} ${String(value)}`,
            () => kit.toggleRow(line.id, 'user'),
          ),
          ' ',
        );
      if (details && line.kind === 'row')
        wrap.append(
          button(
            details.isOpen(line.id) ? '⊖' : '⊕',
            `Details of ${String(value)}`,
            () => details.toggle(line.id),
          ),
          ' ',
        );
      if (options.checkboxes && line.kind === 'row') {
        const box = doc.createElement('input');
        box.type = 'checkbox';
        box.tabIndex = -1;
        const state = kit.getSelectionState(line.id);
        box.checked = state === 'all';
        box.indeterminate = state === 'some';
        box.setAttribute('aria-label', `Select ${String(value)}`);
        box.addEventListener('click', (event) => {
          event.stopPropagation();
          kit.toggleSelection(line.id);
        });
        wrap.append(box, ' ');
      }
      highlight(wrap, String(value));
      host.append(wrap);
      return true;
    },
  });

  // Treegrid keys on the name column; Enter reaches a detail or Load more.
  demo.view.gridElement.addEventListener(
    'keydown',
    (event) => {
      const active = demo!.view.getActiveCell();
      const line = current.find((l) => l.id === active?.rowId);
      if (!active || !line || line.kind === 'detail') return;
      if ((event.target as Element).closest('[role=region]')) return;
      const stop = () => {
        event.preventDefault();
        event.stopPropagation();
      };
      if (event.key === 'Enter') {
        if (line.kind !== 'row') {
          stop();
          void kit.load(line.parentId!);
        } else if (details) {
          stop();
          if (details.isOpen(line.id)) details.focus(line.id);
          else details.expand(line.id);
        }
        return;
      }
      if (event.key === 'Escape' && details?.isOpen(line.id)) {
        stop();
        details.collapse(line.id);
        return;
      }
      if (active.columnId !== 'name' || line.kind !== 'row') return;
      const next = kit.handleKey(line.id, event.key);
      if (next === undefined) return;
      stop();
      demo!.view.focusRow(next, 'name');
    },
    true,
  );

  kit.on('changed', refresh);
  return { kit, demo, details };
}
