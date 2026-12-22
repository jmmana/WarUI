/** The folder tree: a `war-tree-view` over the same source as the content. */
import { css, html } from 'lit';
import '../../tree-view/war-tree-view.js';
import { handleInnerEvent } from '../file-manager-events.js';
import { getFolderTree, ROOT_KEY } from '../file-manager-folders.js';
import type { FileManagerState } from '../file-manager-state.js';

export const styles = css`
  .tree-pane war-tree-view {
    display: block;
    padding: 0.25rem;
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
  return html`<war-tree-view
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
    @war-selection-change=${(event: CustomEvent<{ selectedKeys: string[] }>) =>
      handleSelection(host, event)}
    @war-activate=${handleInnerEvent}
    @war-load=${handleInnerEvent}
    @war-load-error=${handleInnerEvent}
  ></war-tree-view>`;
}
