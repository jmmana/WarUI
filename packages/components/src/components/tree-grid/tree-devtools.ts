/**
 * Devtools debug overlay (A14-F19). Loaded on demand with a dynamic import
 * (`options.devtools` or `enableDevtools`), so a build that never enables it
 * ships none of this code. The overlay lives in the document body, outside the
 * grid's shadow tree: it does not change grid layout or focus order, it is not
 * focusable, and it never sends data anywhere.
 */
import type { WarTreeGrid } from './war-tree-grid.js';

export interface TreeDevtoolsNodeInfo {
  id: string;
  level: number;
  expanded: boolean;
  hasChildren: boolean;
  selected: boolean;
  visibleIndex: number;
  loadState: string | undefined;
  parentId: string | undefined;
}

export interface TreeDevtools {
  readonly overlay: HTMLElement;
  readonly visible: boolean;
  toggle(force?: boolean): void;
  highlightRerenders(on: boolean): void;
  showWindow(on: boolean): void;
  inspectNode(id: string): TreeDevtoolsNodeInfo | undefined;
  /** Current frames per second estimate (0 until two frames were seen). */
  readonly fps: number;
  /** Rows re-rendered since the last reset, by id. */
  readonly rerenders: ReadonlyMap<string, number>;
  destroy(): void;
}

interface DevtoolsState {
  visible: boolean;
  flash: boolean;
  windowOn: boolean;
  fps: number;
  frames: number;
  last: number;
  raf: number;
  destroyed: boolean;
}

/** Creates the hidden overlay element that shows the live numbers. */
function createOverlay(): HTMLElement {
  const overlay = document.createElement('div');
  overlay.setAttribute('data-war-devtools', '');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.hidden = true;
  overlay.style.cssText =
    'position:fixed;inset-block-end:8px;inset-inline-end:8px;z-index:2147483000;pointer-events:none;font:12px monospace;padding:4px 8px;background:Canvas;color:CanvasText;border:1px solid CanvasText;white-space:pre';
  document.body.append(overlay);
  return overlay;
}

/** Writes the rendered range and the frame rate into the overlay. */
function renderOverlay(
  grid: WarTreeGrid,
  overlay: HTMLElement,
  state: DevtoolsState,
): void {
  if (!state.visible) return;
  const range = grid.scale.getRenderedRowRange();
  const lines = [
    `rows ${range.first}-${range.last} of ${grid.getRows().length}`,
    `fps ${state.fps}`,
  ];
  if (state.windowOn) lines.push(`window ${range.last - range.first} drawn`);
  overlay.textContent = lines.join('\n');
}

/** Counts the re-renders of the rows of the grid and flags them on request. */
function observeRerenders(
  grid: WarTreeGrid,
  state: DevtoolsState,
  rerenders: Map<string, number>,
  render: () => void,
): MutationObserver {
  // re-render detection: a row whose subtree changed is counted and flagged
  const observer = new MutationObserver((records) => {
    for (const r of records) {
      const row = (
        r.target instanceof Element ? r.target : r.target.parentElement
      )?.closest<HTMLElement>('[role="row"][data-key]');
      const id = row?.dataset['key'];
      if (!row || !id) continue;
      rerenders.set(id, (rerenders.get(id) ?? 0) + 1);
      if (state.flash) {
        row.setAttribute('data-war-flash', '');
        row.style.outline = '2px solid Highlight';
        setTimeout(() => {
          row.removeAttribute('data-war-flash');
          row.style.outline = '';
        }, 400);
      }
    }
    render();
  });
  if (grid.shadowRoot)
    observer.observe(grid.shadowRoot, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['class', 'aria-expanded', 'aria-selected'],
    });
  return observer;
}

/** Reads what the grid knows about one node. */
function inspectNodeOf(
  grid: WarTreeGrid,
  id: string,
): ReturnType<TreeDevtools['inspectNode']> {
  const node = grid.getNodeById(id);
  if (!node) return undefined;
  return {
    id,
    level: node.level,
    expanded: grid.getExpansionState().expanded.includes(id),
    hasChildren: grid.model.isExpandable(node),
    selected: grid.selection.getCheckState(id) === 'checked',
    visibleIndex: grid.getRows().findIndex((r) => r.key === id),
    loadState: node.loadState,
    parentId: node.parent?.id,
  };
}

/** Creates the initial counters and flags of the devtools. */
function createDevtoolsState(): DevtoolsState {
  return {
    visible: false,
    flash: false,
    windowOn: true,
    fps: 0,
    frames: 0,
    last: 0,
    raf: 0,
    destroyed: false,
  };
}

/** Starts the frame loop that measures the frames per second. */
function startFrameLoop(state: DevtoolsState, render: () => void): void {
  const tick = (t: number) => {
    if (state.destroyed) return;
    state.frames++;
    if (t - state.last >= 1000) {
      state.fps = Math.round(
        (state.frames * 1000) / Math.max(1, t - state.last),
      );
      state.frames = 0;
      state.last = t;
      render();
    }
    state.raf = requestAnimationFrame(tick);
  };

  if (typeof requestAnimationFrame === 'function')
    state.raf = requestAnimationFrame(tick);
}

/** Listens for the Ctrl+Alt+D shortcut and returns its listener. */
function listenShortcut(toggle: () => void): (e: KeyboardEvent) => void {
  const onKey = (e: KeyboardEvent) => {
    if (e.ctrlKey && e.altKey && e.key.toLowerCase() === 'd') {
      e.preventDefault();
      toggle();
    }
  };
  document.addEventListener('keydown', onKey);
  return onKey;
}

export function enableDevtools(grid: WarTreeGrid): TreeDevtools {
  const overlay = createOverlay();
  const rerenders = new Map<string, number>();
  const state = createDevtoolsState();
  const render = () => renderOverlay(grid, overlay, state);

  const observer = observeRerenders(grid, state, rerenders, render);

  const onKey = listenShortcut(() => api.toggle());
  startFrameLoop(state, render);

  const api: TreeDevtools = {
    overlay,
    get visible() {
      return state.visible;
    },
    get fps() {
      return state.fps;
    },
    rerenders,
    toggle(force) {
      state.visible = force ?? !state.visible;
      overlay.hidden = !state.visible;
      render();
    },
    highlightRerenders(on) {
      state.flash = on;
    },
    showWindow(on) {
      state.windowOn = on;
      render();
    },
    inspectNode: (id) => inspectNodeOf(grid, id),
    destroy() {
      state.destroyed = true;
      cancelAnimationFrame(state.raf);
      observer.disconnect();
      document.removeEventListener('keydown', onKey);
      overlay.remove();
    },
  };
  return api;
}
