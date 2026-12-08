import {
  attachGridKeyboard,
  createKitSelection,
  type GridKeyboardOptions,
  type KitSelectionOptions,
} from '@warlockcode/warui-core';
import { pageColumns, pageRows, mountPageDemo } from './page-demo.js';
import type { PaginationOptions, ColumnDef } from '@warlockcode/warui-core';
import type { PageRow } from './page-demo.js';
import type { GridDemoOptions } from './index.js';

/** A real grid whose selection is owned by `createKitSelection`, with optional kit keyboard handling. */
export function mountSelectDemo(
  target: HTMLElement,
  config: {
    readonly rows?: readonly PageRow[];
    readonly columns?: readonly ColumnDef<PageRow>[];
    readonly paging?: PaginationOptions;
    readonly selection?: KitSelectionOptions;
    readonly view?: Partial<GridDemoOptions<PageRow>>;
    readonly keyboard?: Partial<GridKeyboardOptions> | true;
  } = {},
) {
  let count: { set(text: string): void } | undefined;
  let redraw = () => {};
  const selection = createKitSelection({
    ...config.selection,
    onSelectionChanged: (change) => {
      config.selection?.onSelectionChanged?.(change);
      count?.set(String(change.next.length));
      redraw();
    },
  });
  let ids = () => [] as string[];
  const page = mountPageDemo(target, {
    rows: config.rows ?? pageRows,
    columns: config.columns ?? pageColumns,
    ...(config.paging ? { paging: config.paging } : {}),
    view: {
      isRowSelected: (id) => selection.isSelected(id),
      onRowActivate: (id, _row, event) => {
        if (event.shiftKey) selection.extendTo(id, ids());
        else if (event.ctrlKey || event.metaKey || event.type === 'keydown')
          selection.toggle(id, 'ui');
        else selection.set([id], 'ui');
      },
      ...config.view,
    },
  });
  ids = () =>
    (config.view?.getRows?.(page.grid) ?? page.grid.getVisibleRows()).map(
      (row) => String(row.id),
    );
  count = page.demo.stat('Selected', '0');
  redraw = () => page.demo.refresh();
  if (config.keyboard) {
    const gridElement = page.demo.view.gridElement;
    const extra = config.keyboard === true ? {} : config.keyboard;
    attachGridKeyboard(gridElement, {
      getBounds: () => ({ rowCount: ids().length, colCount: 4 }),
      scrollToRow: (row) => page.demo.view.scrollToRow(row),
      onAction: (action, from) => {
        const id = ids()[from.row];
        if (action === 'selectAll') selection.toggleScope(ids());
        else if (id) selection.toggle(id, 'keyboard');
      },
      ...extra,
    });
  }
  return { ...page, selection, ids: () => ids() };
}
