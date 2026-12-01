/** Pixel-based split view shared by the WarDockManager split live examples. */
import {
  createHoverHighlight,
  resizeSplitter,
  resizeSplitterByKey,
  splitterCss,
  splitterGeometry,
  splitterState,
  type SplitOrientation,
  type SplitPane,
  type SplitterConfig,
} from '@warlockcode/warui-core';

export interface SplitViewState {
  orientation: SplitOrientation;
  panes: SplitPane[];
  splitters: SplitterConfig[];
  splitterSize: number;
  hitAreaSize: number;
  hoverDelay: number;
  showHitArea: boolean;
}

export interface SplitView {
  element: HTMLElement;
  /** Rebuilds the DOM from the state (after flags or thickness changed). */
  refresh(): void;
  /** Copies sizes into the state and updates the DOM without rebuilding. */
  setSizes(sizes: readonly number[]): void;
  /** Updates pane sizes, labels and aria-valuenow from the state. */
  layout(): void;
}

export function createSplitView(
  doc: Document,
  state: SplitViewState,
  onResize: (sizes: number[]) => void = () => undefined,
): SplitView {
  const element = doc.createElement('div');
  const style = doc.createElement('style');
  style.textContent = splitterCss;
  const row = doc.createElement('div');
  element.append(style, row);
  let paneEls: HTMLElement[] = [];
  let separators: HTMLElement[] = [];
  let disposers: Array<() => void> = [];

  const horizontal = (): boolean => state.orientation === 'horizontal';
  const name = (pane: SplitPane, index: number): string => pane.id ?? `Pane ${index + 1}`;

  const layout = (): void => {
    const dim: 'width' | 'height' = horizontal() ? 'width' : 'height';
    const geometry = splitterGeometry(state.splitterSize, state.hitAreaSize);
    let total = geometry.size * separators.length;
    paneEls.forEach((el, index) => {
      const pane = state.panes[index];
      if (!pane) return;
      total += pane.size;
      el.style[dim] = `${pane.size}px`;
      el.textContent = `${name(pane, index)}${pane.fixed ? ' (fixed)' : ''} · ${Math.round(pane.size)}px`;
    });
    row.style[dim] = `${total}px`;
    separators.forEach((separator, index) => {
      const a = state.panes[index];
      const b = state.panes[index + 1];
      if (!a || !b) return;
      const pair = a.size + b.size;
      separator.setAttribute(
        'aria-valuenow',
        String(pair > 0 ? Math.round((a.size / pair) * 100) : 0),
      );
    });
  };

  const setSizes = (sizes: readonly number[]): void => {
    sizes.forEach((size, index) => {
      const pane = state.panes[index];
      if (pane) pane.size = size;
    });
    layout();
  };

  const buildSplitter = (index: number): HTMLElement => {
    const h = horizontal();
    const geometry = splitterGeometry(state.splitterSize, state.hitAreaSize);
    const config = state.splitters[index] ?? {};
    const info = splitterState(state.panes, index, config, state.orientation);
    const a = state.panes[index];
    const b = state.panes[index + 1];

    const separator = doc.createElement('div');
    separator.className = 'war-splitter';
    separator.setAttribute('role', 'separator');
    separator.setAttribute('aria-orientation', h ? 'vertical' : 'horizontal');
    separator.setAttribute(
      'aria-label',
      `Resize ${a ? name(a, index) : ''} and ${b ? name(b, index + 1) : ''}`,
    );
    separator.setAttribute('aria-valuemin', '0');
    separator.setAttribute('aria-valuemax', '100');
    if (info.ariaDisabled) separator.setAttribute('aria-disabled', info.ariaDisabled);
    separator.tabIndex = info.tabIndex;
    separator.style[h ? 'width' : 'height'] = `${geometry.size}px`;

    const hit = doc.createElement('div');
    hit.className = 'war-splitter-hit';
    hit.dataset.debug = String(state.showHitArea);
    hit.style.cssText = h
      ? `top:0;bottom:0;left:${geometry.hitOffset}px;width:${geometry.hitAreaSize}px`
      : `left:0;right:0;top:${geometry.hitOffset}px;height:${geometry.hitAreaSize}px`;
    hit.style.cursor = info.cursor;
    hit.style.touchAction = 'none';
    hit.style.pointerEvents = info.disabled ? 'none' : 'auto';
    separator.append(hit);

    const hover = createHoverHighlight(
      () => state.hoverDelay,
      (on) => {
        separator.dataset.hover = String(on);
      },
    );
    disposers.push(() => hover.dispose());
    hit.addEventListener('pointerenter', () => hover.enter());
    hit.addEventListener('pointerleave', () => hover.leave());

    const current = (): SplitterConfig => state.splitters[index] ?? {};
    const isDisabled = (): boolean =>
      splitterState(state.panes, index, current(), state.orientation).disabled;
    const position = (event: PointerEvent): number => (h ? event.clientX : event.clientY);
    let start: { origin: number; sizes: number[] } | undefined;

    hit.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || isDisabled()) return;
      start = { origin: position(event), sizes: state.panes.map((p) => p.size) };
      hit.setPointerCapture(event.pointerId);
      separator.dataset.active = 'true';
      event.preventDefault();
    });
    hit.addEventListener('pointermove', (event) => {
      if (!start || isDisabled()) return;
      const initial = start;
      setSizes(
        resizeSplitter(
          state.panes.map((p, i) => ({ ...p, size: initial.sizes[i] ?? p.size })),
          index,
          position(event) - initial.origin,
          current(),
        ),
      );
    });
    const end = (): void => {
      if (!start) return;
      start = undefined;
      delete separator.dataset.active;
      onResize(state.panes.map((p) => p.size));
    };
    hit.addEventListener('pointerup', end);
    hit.addEventListener('pointercancel', end);

    separator.addEventListener('keydown', (event) => {
      const next = resizeSplitterByKey(state.panes, index, event.key, event.shiftKey, current());
      if (next.every((size, i) => size === state.panes[i]?.size)) return;
      event.preventDefault();
      setSizes(next);
      onResize(next);
    });
    return separator;
  };

  const refresh = (): void => {
    for (const dispose of disposers) dispose();
    disposers = [];
    const h = horizontal();
    row.style.cssText = `display:flex;flex-direction:${h ? 'row' : 'column'};${
      h ? 'height:120px' : 'width:100%'
    }`;
    paneEls = [];
    separators = [];
    const children: HTMLElement[] = [];
    state.panes.forEach((pane, index) => {
      const el = doc.createElement('div');
      el.style.cssText =
        'flex:none;overflow:auto;box-sizing:border-box;min-width:0;padding:0.25rem;box-shadow:inset 0 0 0 1px currentColor';
      if (pane.fixed) el.dataset.fixed = 'true';
      paneEls.push(el);
      children.push(el);
      if (index < state.panes.length - 1) {
        const separator = buildSplitter(index);
        separators.push(separator);
        children.push(separator);
      }
    });
    row.replaceChildren(...children);
    layout();
  };

  refresh();
  return { element, refresh, setSizes, layout };
}