/**
 * Every docs example shows the real, published element: `<war-grid>` from
 * `@warlockcode/warui-core`. This file mounts it and keeps the `GridView`
 * shape the examples already use. The docs have no renderer of their own.
 */
import {
  defineWarGrid,
  type GridApi,
  type GridView,
  type GridViewOptions,
  type WarGridElement,
} from '@warlockcode/warui-core';

export type {
  GridView,
  GridViewEdit as DemoEdit,
  GridViewOptions,
  GridViewSelectionMode as DemoSelectionMode,
} from '@warlockcode/warui-core';

/** Renderer options plus properties assigned to the element itself (`grouping`, `rowData`...). */
export type MountGridViewOptions<TRow extends object> =
  GridViewOptions<TRow> & {
    readonly props?: Readonly<Record<string, unknown>>;
  };

/** Mounts `<war-grid>` over a headless grid and returns its view. */
export function mountGridView<TRow extends object>(
  container: HTMLElement,
  initial: GridApi<TRow> | undefined,
  options: MountGridViewOptions<TRow>,
): GridView<TRow> {
  const tag = defineWarGrid();
  const element = container.ownerDocument.createElement(
    tag,
  ) as WarGridElement<TRow>;
  const { label, selection, height, props, ...hooks } = options;
  element.label = label;
  element.selectionMode = selection ?? 'multiple';
  element.height = height;
  element.viewOptions = hooks;
  Object.assign(element, props);
  element.grid = initial;
  container.append(element);
  // Timers of an example may still call the view after the element left the page.
  let last = element.view;
  const view = () => {
    last = element.view ?? last;
    if (!last) throw new Error('The <war-grid> element did not mount.');
    return last;
  };
  return {
    get element() {
      return view().element;
    },
    get gridElement() {
      return view().gridElement;
    },
    getGrid: () => element.api,
    setGrid(next) {
      element.grid = next;
    },
    refresh: () => element.refresh(),
    setMessage: (text) => view().setMessage(text),
    setBusy: (mode, text) => view().setBusy(mode, text),
    startEditing: (rowId, columnId) => element.startEditing(rowId, columnId),
    stopEditing: (cancel) => element.stopEditing(cancel),
    getActiveCell: () => element.view?.getActiveCell(),
    scrollToRow: (index) => element.scrollToRow(index),
    focusRow: (rowId, columnId) => element.focusRow(rowId, columnId),
    focus: () => element.focus(),
    destroy: () => element.remove(),
  };
}
