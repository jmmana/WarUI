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

export function enableDevtools(grid: WarTreeGrid): TreeDevtools {
  const overlay = document.createElement('div');
  overlay.setAttribute('data-war-devtools', '');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.hidden = true;
  overlay.style.cssText =
    'position:fixed;inset-block-end:8px;inset-inline-end:8px;z-index:2147483000;pointer-events:none;font:12px monospace;padding:4px 8px;background:Canvas;color:CanvasText;border:1px solid CanvasText;white-space:pre';
  document.body.append(overlay);

  const rerenders = new Map<string, number>();
  let visible = false;
  let flash = false;
  let windowOn = true;
  let fps = 0;
  let frames = 0;
  let last = 0;
  let raf = 0;
  let destroyed = false;

  const render = () => {
    if (!visible) return;
    const range = grid.scale.getRenderedRowRange();
    const lines = [
      `rows ${range.first}-${range.last} of ${grid.getRows().length}`,
      `fps ${fps}`,
    ];
    if (windowOn) lines.push(`window ${range.last - range.first} drawn`);
    overlay.textContent = lines.join('\n');
  };

  const tick = (t: number) => {
    if (destroyed) return;
    frames++;
    if (t - last >= 1000) {
      fps = Math.round((frames * 1000) / Math.max(1, t - last));
      frames = 0;
      last = t;
      render();
    }
    raf = requestAnimationFrame(tick);
  };

  // re-render detection: a row whose subtree changed is counted and flagged
  const observer = new MutationObserver((records) => {
    for (const r of records) {
      const row = (
        r.target instanceof Element ? r.target : r.target.parentElement
      )?.closest<HTMLElement>('[role="row"][data-key]');
      const id = row?.dataset['key'];
      if (!row || !id || r.attributeName === 'data-war-flash') continue;
      rerenders.set(id, (rerenders.get(id) ?? 0) + 1);
      if (flash) {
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
      attributeFilter: ['class', 'aria-expanded', 'aria-selected', 'style'],
    });

  const onKey = (e: KeyboardEvent) => {
    if (e.ctrlKey && e.altKey && e.key.toLowerCase() === 'd') {
      e.preventDefault();
      api.toggle();
    }
  };
  document.addEventListener('keydown', onKey);
  if (typeof requestAnimationFrame === 'function')
    raf = requestAnimationFrame(tick);

  const api: TreeDevtools = {
    overlay,
    get visible() {
      return visible;
    },
    get fps() {
      return fps;
    },
    rerenders,
    toggle(force) {
      visible = force ?? !visible;
      overlay.hidden = !visible;
      render();
    },
    highlightRerenders(on) {
      flash = on;
    },
    showWindow(on) {
      windowOn = on;
      render();
    },
    inspectNode(id) {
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
    },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      document.removeEventListener('keydown', onKey);
      overlay.remove();
    },
  };
  return api;
}
