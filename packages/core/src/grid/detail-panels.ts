/**
 * GRID-A17-F12, F13, F14, F19: open detail panels with their own heights,
 * lazy content, nested grids and predictable focus.
 */

export interface DetailContent {
  /** Called when the panel is thrown away. */
  destroy?(): void;
}

export interface DetailContext<TData> {
  readonly rowId: string;
  readonly data: TData | undefined;
  /** Re-measures after the content changed size. */
  resized(): void;
}

export interface DetailPanelsOptions<TData = undefined> {
  readonly render: (
    container: HTMLElement,
    context: DetailContext<TData>,
  ) => DetailContent | void;
  /** Fixed, per row, or measured from the content. Defaults to 'auto'. */
  readonly height?: number | ((rowId: string) => number) | 'auto';
  readonly maxHeight?: number;
  /** Used before the content has been measured, and for the loading state. */
  readonly estimatedHeight?: number;
  readonly load?: (rowId: string) => Promise<TData>;
  /** `keep` reuses loaded data; `refetch` asks again on every open. */
  readonly cachePolicy?: 'keep' | 'refetch';
  readonly keepDetailAlive?: boolean;
  readonly focusMode?: 'manual' | 'autoFocusOnOpen';
  readonly label?: (rowId: string) => string;
  /** Moves focus back to the master row. */
  readonly returnFocus?: (rowId: string) => void;
  readonly onChange?: () => void;
  readonly onDataLoaded?: (rowId: string, data: TData) => void;
  readonly document?: Document;
}

interface Panel {
  readonly element: HTMLElement;
  content?: DetailContent | void;
  height?: number | undefined;
  observer?: ResizeObserver | undefined;
}

export function createDetailPanels<TData = undefined>(
  options: DetailPanelsOptions<TData>,
) {
  const doc = options.document ?? document;
  const open = new Set<string>();
  const panels = new Map<string, Panel>();
  const data = new Map<string, TData>();
  const heights = new Map<string, number>();
  const estimate = options.estimatedHeight ?? 120;
  const changed = () => options.onChange?.();
  const limit = (height: number) =>
    Math.min(height, options.maxHeight ?? Infinity);

  const measure = (rowId: string) => {
    const panel = panels.get(rowId);
    const inner = panel?.element.firstElementChild as HTMLElement | null;
    if (!inner || (options.height !== undefined && options.height !== 'auto'))
      return;
    const next = Math.ceil(inner.offsetHeight);
    if (next > 0 && limit(next) !== heights.get(rowId)) {
      heights.set(rowId, limit(next));
      changed();
    }
  };

  const paint = (
    rowId: string,
    panel: Panel,
    state: { status: 'loading' | 'ready' | 'error'; message?: string },
  ) => {
    panel.content?.destroy?.();
    panel.content = undefined;
    const inner = doc.createElement('div');
    inner.style.padding = '8px 12px';
    panel.element.replaceChildren(inner);
    panel.observer?.disconnect();
    if (state.status === 'loading') {
      inner.setAttribute('role', 'status');
      inner.setAttribute('aria-label', 'Loading details');
      inner.style.boxSizing = 'border-box';
      inner.style.height = `${estimate}px`;
      for (let i = 0; i < 3; i++) {
        const bar = doc.createElement('div');
        bar.style.cssText =
          'height:12px;margin:10px 0;border-radius:6px;background:var(--war-color-border,currentColor);opacity:.35';
        inner.append(bar);
      }
    } else if (state.status === 'error') {
      inner.setAttribute('role', 'alert');
      const retry = doc.createElement('button');
      retry.type = 'button';
      retry.textContent = 'Retry';
      retry.addEventListener('click', () => void fetch(rowId, true));
      inner.append(`${state.message ?? 'Could not load.'} `, retry);
    } else {
      panel.content = options.render(inner, {
        rowId,
        data: data.get(rowId),
        resized: () => measure(rowId),
      });
      const Observer = doc.defaultView?.ResizeObserver;
      if (Observer) {
        panel.observer = new Observer(() => measure(rowId));
        panel.observer.observe(inner);
      }
    }
    changed();
  };

  const fetch = async (rowId: string, force = false) => {
    const panel = panels.get(rowId);
    if (!panel) return;
    if (!options.load) return paint(rowId, panel, { status: 'ready' });
    if (!force && data.has(rowId) && options.cachePolicy !== 'refetch')
      return paint(rowId, panel, { status: 'ready' });
    paint(rowId, panel, { status: 'loading' });
    try {
      const result = await options.load(rowId);
      data.set(rowId, result);
      options.onDataLoaded?.(rowId, result);
      // A panel closed meanwhile keeps the data and stays closed.
      const current = panels.get(rowId);
      if (current) paint(rowId, current, { status: 'ready' });
    } catch (error) {
      const current = panels.get(rowId);
      if (current)
        paint(rowId, current, {
          status: 'error',
          message: error instanceof Error ? error.message : String(error),
        });
    }
  };

  const destroy = (rowId: string) => {
    const panel = panels.get(rowId);
    if (!panel) return;
    panel.observer?.disconnect();
    panel.content?.destroy?.();
    panel.element.remove();
    panels.delete(rowId);
  };

  const element = (rowId: string): HTMLElement => {
    let panel = panels.get(rowId);
    if (panel) return panel.element;
    const root = doc.createElement('div');
    root.setAttribute('role', 'region');
    root.setAttribute(
      'aria-label',
      options.label?.(rowId) ?? `Details of row ${rowId}`,
    );
    root.tabIndex = -1;
    root.style.cssText =
      'width:100%;height:100%;overflow:auto;overscroll-behavior:auto;text-align:start;white-space:normal';
    // Keys and clicks stay inside the panel, so the master grid ignores them.
    root.addEventListener('keydown', (event) => {
      event.stopPropagation();
      if (event.key !== 'Escape') return;
      event.preventDefault();
      options.returnFocus?.(rowId);
    });
    for (const type of ['click', 'dblclick', 'mousedown', 'pointerdown'])
      root.addEventListener(type, (event) => event.stopPropagation());
    panel = { element: root };
    panels.set(rowId, panel);
    void fetch(rowId);
    return root;
  };

  const collapse = (rowId: string) => {
    if (!open.delete(rowId)) return false;
    const inside = panels.get(rowId)?.element.contains(doc.activeElement);
    if (!options.keepDetailAlive) destroy(rowId);
    changed();
    if (inside) options.returnFocus?.(rowId);
    return true;
  };

  const focus = (rowId: string) => {
    const root = panels.get(rowId)?.element;
    if (!root) return false;
    (
      root.querySelector<HTMLElement>(
        '[tabindex="0"],button,input,select,textarea,a[href]',
      ) ?? root
    ).focus();
    return true;
  };

  const expand = (rowId: string) => {
    if (open.has(rowId)) return false;
    open.add(rowId);
    element(rowId);
    changed();
    if (options.focusMode === 'autoFocusOnOpen')
      queueMicrotask(() => focus(rowId));
    return true;
  };

  return {
    expand,
    collapse,
    toggle: (rowId: string) =>
      open.has(rowId) ? collapse(rowId) : expand(rowId),
    isOpen: (rowId: string) => open.has(rowId),
    getOpenIds: (): readonly string[] => [...open],
    element,
    focus,
    getHeight(rowId: string): number {
      const height = options.height;
      if (typeof height === 'number') return limit(height);
      if (typeof height === 'function') return limit(height(rowId));
      return heights.get(rowId) ?? limit(estimate);
    },
    refreshHeight(rowId: string) {
      heights.delete(rowId);
      measure(rowId);
      changed();
    },
    refresh: (rowId: string) => fetch(rowId, true),
    dispose() {
      [...panels.keys()].forEach(destroy);
      open.clear();
    },
  };
}
