import type { GridApi } from './create-grid.js';

export type DetailState = 'empty' | 'loading' | 'loaded' | 'error';

export interface LinkOptions<TMaster extends object, TDetail extends object> {
  /** Resolves detail rows for the selected master ids. Receives an AbortSignal; earlier requests are aborted. */
  readonly linkResolver: (selectedIds: readonly string[], signal: AbortSignal) => Promise<readonly TDetail[]> | readonly TDetail[];
  readonly emptyDetailTemplate?: string;
  readonly detailLoading?: (ids: readonly string[]) => void;
  readonly detailLoaded?: (rows: readonly TDetail[]) => void;
  readonly onStateChange?: (state: DetailState, info: { readonly message?: string }) => void;
  readonly master?: GridApi<TMaster>;
}

export interface GridLink {
  getState(): DetailState;
  getEmptyTemplate(): string;
  /** Re-runs the resolver for the current selection after an error. */
  retry(): void;
  dispose(): void;
}

/** `linkTo`: the detail grid follows the master selection. Only the latest result is applied. */
export function linkTo<TMaster extends object, TDetail extends object>(master: GridApi<TMaster>, detail: GridApi<TDetail>, options: LinkOptions<TMaster, TDetail>): GridLink {
  let state: DetailState = 'empty';
  let controller: AbortController | undefined;
  let ids: readonly string[] = [];
  const set = (next: DetailState, message?: string) => { state = next; options.onStateChange?.(next, message === undefined ? {} : { message }); };
  const load = () => {
    controller?.abort();
    if (ids.length === 0) { controller = undefined; detail.setRows([]); set('empty'); return; }
    const mine = new AbortController();
    controller = mine;
    set('loading');
    options.detailLoading?.(ids);
    Promise.resolve()
      .then(() => options.linkResolver(ids, mine.signal))
      .then((rows) => {
        if (mine.signal.aborted || controller !== mine) return;
        detail.setRows([...rows]);
        set('loaded');
        options.detailLoaded?.(rows);
      })
      .catch((error: unknown) => {
        if (mine.signal.aborted || controller !== mine) return;
        set('error', error instanceof Error ? error.message : 'resolver failed');
      });
  };
  const off = master.on('selectionChanged', ({ rowIds }) => { ids = rowIds; load(); });
  return {
    getState: () => state,
    getEmptyTemplate: () => options.emptyDetailTemplate ?? 'Select a row to see its details',
    retry() { if (state === 'error') load(); },
    dispose() { off(); controller?.abort(); },
  };
}
