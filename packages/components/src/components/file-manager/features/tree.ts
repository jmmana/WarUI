/** The folder tree: a `war-tree-view` over the same source as the content. */
import { css, html } from 'lit';
import '../../tree-view/war-tree-view.js';
import { handleInnerEvent } from '../file-manager-events.js';
import { getFolderTree, ROOT_KEY } from '../file-manager-folders.js';
import type { FileManagerState } from '../file-manager-state.js';

export const styles = css`
  .tree-scroll {
    flex: 1;
    min-inline-size: 0;
    overflow: auto;
    padding: 0.25rem;
  }
  .splitter {
    flex: none;
    inline-size: 0.375rem;
    cursor: col-resize;
    touch-action: none;
  }
  .splitter:hover,
  .splitter:focus-visible {
    background: var(--fm-accent);
  }
  @container (max-width: 40rem) {
    .splitter {
      display: none;
    }
  }
`;

/** The open folders of each manager. */
const opened = new WeakMap<FileManagerState, Set<string>>();

function handleExpanded(
  host: FileManagerState,
  event: CustomEvent<{ key: string; expanded: boolean }>,
): void {
  event.stopPropagation();
  const { key, expanded } = event.detail;
  const keys = opened.get(host)!;
  if (expanded) keys.add(key);
  else keys.delete(key);
  host.requestUpdate();
}

function handleSelection(
  host: FileManagerState,
  event: CustomEvent<{ selectedKeys: string[] }>,
): void {
  event.stopPropagation();
  const key = event.detail.selectedKeys[0];
  if (key !== undefined) host.openFolder(key === ROOT_KEY ? '' : key);
  host.requestUpdate();
}

/** The folders above the current one stay open the first time it is shown. */
const shown = new WeakMap<FileManagerState, string>();

const MIN_WIDTH = 128;
const DEFAULT_WIDTH = 224;
const STEP = 16;

/** The width each manager's tree was given by its user. */
const widths = new WeakMap<FileManagerState, number>();

const getMaxWidth = (host: FileManagerState): number =>
  Math.round(host.clientWidth * 0.45) || 480;

function setWidth(
  host: FileManagerState,
  handle: HTMLElement,
  width: number,
): void {
  const next = Math.round(
    Math.max(MIN_WIDTH, Math.min(getMaxWidth(host), width)),
  );
  widths.set(host, next);
  handle.parentElement!.style.inlineSize = `${next}px`;
  host.requestUpdate();
}

function handleResizeKey(host: FileManagerState, event: KeyboardEvent): void {
  const handle = event.currentTarget as HTMLElement;
  const step = handle.matches(':dir(rtl)') ? -STEP : STEP;
  const width = handle.parentElement!.offsetWidth || DEFAULT_WIDTH;
  const widthOfKey: Record<string, number> = {
    Home: MIN_WIDTH,
    End: getMaxWidth(host),
    ArrowLeft: width - step,
    ArrowRight: width + step,
  };
  const next = widthOfKey[event.key];
  if (next === undefined) return;
  event.preventDefault();
  setWidth(host, handle, next);
}

/** Follows the pointer until it is released. */
function handleResizeStart(host: FileManagerState, event: PointerEvent): void {
  const handle = event.currentTarget as HTMLElement;
  const sign = handle.matches(':dir(rtl)') ? -1 : 1;
  const start = event.clientX;
  const width = handle.parentElement!.offsetWidth;
  event.preventDefault();
  handle.setPointerCapture(event.pointerId);
  const move = (next: PointerEvent) =>
    setWidth(host, handle, width + sign * (next.clientX - start));
  handle.addEventListener('pointermove', move);
  handle.addEventListener(
    'lostpointercapture',
    () => handle.removeEventListener('pointermove', move),
    { once: true },
  );
}

/** The folder tree, with the current folder selected. */
export function render(host: FileManagerState) {
  let keys = opened.get(host);
  if (!keys) opened.set(host, (keys = new Set([ROOT_KEY])));
  const path = host.source.path(host.folderId);
  const trail = path.map((folder) => folder.id).join('/');
  if (shown.get(host) !== trail) {
    shown.set(host, trail);
    for (const folder of path.slice(0, -1)) keys.add(folder.id);
  }
  const tree = getFolderTree(host);
  return html`<div class="tree-scroll">
      <war-tree-view
        selection-mode="single"
        folder-icons
        exportparts="node: tree-node, tree: tree-list"
        label=${host.message('fileManager.folders')}
        .items=${tree.items}
        .loadChildren=${tree.load()}
        .expandedKeys=${[...keys]}
        .selectedKeys=${[host.folderId || ROOT_KEY]}
        @war-expanded-change=${(
          event: CustomEvent<{ key: string; expanded: boolean }>,
        ) => handleExpanded(host, event)}
        @war-selection-change=${(
          event: CustomEvent<{ selectedKeys: string[] }>,
        ) => handleSelection(host, event)}
        @war-activate=${handleInnerEvent}
        @war-load=${handleInnerEvent}
        @war-load-error=${handleInnerEvent}
      ></war-tree-view>
    </div>
    <div
      class="splitter"
      part="splitter"
      role="separator"
      tabindex="0"
      aria-orientation="vertical"
      aria-label=${host.message('fileManager.resizeTree')}
      aria-valuemin=${MIN_WIDTH}
      aria-valuemax=${getMaxWidth(host)}
      aria-valuenow=${widths.get(host) ?? DEFAULT_WIDTH}
      @keydown=${(event: KeyboardEvent) => handleResizeKey(host, event)}
      @pointerdown=${(event: PointerEvent) => handleResizeStart(host, event)}
    ></div>`;
}
