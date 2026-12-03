import { GridConfigError, type GridApi } from './create-grid.js';
import { isInteractiveTarget } from './single-selection.js';

export interface RowDetailProps<TRow extends object> {
  readonly row: TRow;
  readonly rowId: string;
  readonly api: GridApi<TRow>;
  readonly container: HTMLElement;
}

export type RowDetailRenderer<TRow extends object> = (
  props: RowDetailProps<TRow>,
) => { destroy?(): void } | void;

export interface DetailToggle {
  readonly rowId: string;
  readonly expanded: boolean;
}

export interface RowDetailOptions<TRow extends object> {
  /** Renders into the detail container. Receives the row and the api. */
  readonly detailRowRenderer?: RowDetailRenderer<TRow>;
  /** Returns literal text for the detail. Used when no renderer is set. */
  readonly detailRowTemplate?: (row: TRow) => string;
  readonly isRowDetailExpandable?: (row: TRow, rowId: string) => boolean;
  readonly expandDetailOnRowClick?: boolean;
  /** Accordion mode: at most one open detail. */
  readonly singleDetailExpanded?: boolean;
  /** Keep the detail element alive on collapse. Defaults to false (destroyed). */
  readonly keepDetailAlive?: boolean;
  /** Human label of a row, used in accessible names. Defaults to `Row <id>`. */
  readonly rowLabel?: (row: TRow, rowId: string) => string;
  readonly idPrefix?: string;
  readonly document?: Document;
  readonly onDetailToggle?: (event: DetailToggle) => void;
}

export interface RowDetail {
  isDetailExpandable(rowId: string): boolean;
  isDetailExpanded(rowId: string): boolean;
  getExpandedDetailIds(): readonly string[];
  /** Returns true when the state changed. Unknown rows throw. */
  expandDetail(rowId: string): boolean;
  collapseDetail(rowId: string): boolean;
  toggleDetail(rowId: string): boolean;
  /** Handles a row click. Interactive targets and clicks inside the detail are ignored. */
  handleRowClick(
    rowId: string,
    target: EventTarget | null,
    row: Element,
  ): boolean;
  /** Region element of an expanded row, created lazily. */
  getDetailElement(rowId: string): HTMLElement | undefined;
  getDetailId(rowId: string): string;
  /** Attributes for the toggle button. */
  getToggleAria(rowId: string): {
    readonly expanded: boolean;
    readonly controls: string;
    readonly label: string;
  };
  getRenderCount(): number;
  onChange(listener: () => void): () => void;
  dispose(): void;
}

/** Expandable full-width row detail with optional accordion mode. */
export function createRowDetail<TRow extends object>(
  api: GridApi<TRow>,
  options: RowDetailOptions<TRow> = {},
): RowDetail {
  for (const key of [
    'detailRowRenderer',
    'detailRowTemplate',
    'isRowDetailExpandable',
  ] as const)
    if (options[key] !== undefined && typeof options[key] !== 'function')
      throw new GridConfigError(key, 'expected a function');
  const prefix = options.idPrefix ?? 'war-grid';
  const expanded = new Set<string>();
  const elements = new Map<
    string,
    { el: HTMLElement; destroy: (() => void) | undefined }
  >();
  const listeners = new Set<() => void>();
  let renders = 0;
  let disposed = false;
  const label = (id: string): string => {
    const node = api.getRowNode(id);
    return node && options.rowLabel
      ? options.rowLabel(node.data, id)
      : `Row ${id}`;
  };
  const notify = () => {
    for (const l of [...listeners]) {
      try {
        l();
      } catch (error) {
        console.error(error);
      }
    }
  };
  const emit = (rowId: string, open: boolean) => {
    try {
      options.onDetailToggle?.({ rowId, expanded: open });
    } catch (error) {
      console.error(error);
    }
  };
  const destroy = (id: string) => {
    const entry = elements.get(id);
    if (!entry) return;
    elements.delete(id);
    try {
      entry.destroy?.();
    } catch (error) {
      console.error(error);
    }
    entry.el.remove();
  };
  const detailId = (id: string) =>
    `${prefix}-detail-${id.replace(/\s+/g, '-')}`;
  const expandable = (id: string): boolean => {
    const node = api.getRowNode(id);
    return (
      node !== undefined &&
      options.isRowDetailExpandable?.(node.data, id) !== false
    );
  };
  const collapse = (id: string): boolean => {
    if (!expanded.delete(id)) return false;
    if (!options.keepDetailAlive) destroy(id);
    emit(id, false);
    notify();
    return true;
  };
  const expand = (id: string): boolean => {
    if (!api.getRowNode(id))
      throw new GridConfigError('rowId', `unknown row "${id}"`);
    if (!expandable(id) || expanded.has(id)) return false;
    if (options.singleDetailExpanded)
      for (const other of [...expanded]) collapse(other);
    expanded.add(id);
    emit(id, true);
    notify();
    return true;
  };
  const prune = () => {
    if (disposed) return;
    let changed = false;
    for (const id of [...elements.keys()]) if (!api.getRowNode(id)) destroy(id);
    for (const id of [...expanded])
      if (!api.getRowNode(id)) {
        expanded.delete(id);
        emit(id, false);
        changed = true;
      }
    if (changed) notify();
  };
  const off = api.subscribe((s) => s.rows, prune);
  const detail: RowDetail = {
    isDetailExpandable: expandable,
    isDetailExpanded: (id) => expanded.has(id),
    getExpandedDetailIds: () => [...expanded],
    expandDetail: expand,
    collapseDetail: collapse,
    toggleDetail: (id) => (expanded.has(id) ? collapse(id) : expand(id)),
    handleRowClick(rowId, target, row) {
      if (!options.expandDetailOnRowClick) return false;
      const region = elements.get(rowId)?.el;
      if (region && target instanceof Node && region.contains(target))
        return false;
      if (isInteractiveTarget(target, row)) return false;
      return detail.toggleDetail(rowId);
    },
    getDetailElement(rowId) {
      if (!expanded.has(rowId)) return undefined;
      const existing = elements.get(rowId);
      if (existing) return existing.el;
      const node = api.getRowNode(rowId);
      const doc = options.document ?? globalThis.document;
      if (!node || !doc) return undefined;
      const el = doc.createElement('div');
      el.id = detailId(rowId);
      el.setAttribute('role', 'region');
      el.setAttribute('aria-label', `${label(rowId)} details`);
      let destroyFn: (() => void) | undefined;
      renders++;
      try {
        if (options.detailRowRenderer) {
          const result = options.detailRowRenderer({
            row: node.data,
            rowId,
            api,
            container: el,
          });
          if (result && typeof result.destroy === 'function')
            destroyFn = () => result.destroy?.();
        } else if (options.detailRowTemplate)
          el.textContent = options.detailRowTemplate(node.data);
      } catch (error) {
        console.error(error);
        el.dataset.error = 'true';
      }
      elements.set(rowId, { el, destroy: destroyFn });
      return el;
    },
    getDetailId: detailId,
    getToggleAria(rowId) {
      const open = expanded.has(rowId);
      return {
        expanded: open,
        controls: detailId(rowId),
        label: `${open ? 'Collapse' : 'Expand'} ${label(rowId)}`,
      };
    },
    getRenderCount: () => renders,
    onChange(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose() {
      if (disposed) return;
      for (const id of [...elements.keys()]) destroy(id);
      disposed = true;
      off();
      expanded.clear();
      listeners.clear();
    },
  };
  api.onDispose(() => detail.dispose());
  return detail;
}
