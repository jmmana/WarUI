import type * as Actions from './features/actions.js';
import type { FileIconName } from './file-manager-icons.js';
import type { FileManagerState } from './file-manager-state.js';
import { isFolder } from './file-manager-source.js';
import type { WarFileItem } from './file-manager-types.js';

/** One command of the toolbar, the context menu and the keyboard. */
export interface FileCommand {
  id: FileIconName;
  label: string;
  disabled: boolean;
}

const LABELS: Partial<Record<FileIconName, string>> = {
  up: 'up',
  'create-folder': 'newFolder',
  upload: 'upload',
  refresh: 'refresh',
  open: 'open',
  download: 'download',
  rename: 'rename',
  move: 'move',
  copy: 'copy',
  delete: 'delete',
  cut: 'cut',
  'copy-items': 'copyItems',
  paste: 'paste',
  list: 'listView',
  grid: 'gridView',
};

/** A command with its translated label. */
const getCommand = (
  host: FileManagerState,
  id: FileIconName,
  enabled = true,
): FileCommand => ({
  id,
  label: host.message(`fileManager.${LABELS[id] ?? id}`),
  disabled: !enabled,
});

/** Commands that act on items; the ones the manager never offers are left out. */
export function getItemCommands(
  host: FileManagerState,
  items: readonly WarFileItem[],
): FileCommand[] {
  const some = items.length > 0;
  const actions = ['download', 'rename', 'move', 'copy', 'delete'] as const;
  return actions
    .filter((action) => host.isOffered(action))
    .map((action) =>
      getCommand(
        host,
        action,
        some &&
          host.isAllowed(action, items) &&
          (action !== 'rename' || items.length === 1),
      ),
    );
}

/** Commands that act on the folder on screen. */
export function getFolderCommands(host: FileManagerState): FileCommand[] {
  const list: FileCommand[] = [getCommand(host, 'up', !!host.folderId)];
  for (const action of ['create-folder', 'upload'] as const)
    if (host.isOffered(action))
      list.push(getCommand(host, action, host.isAllowed(action)));
  list.push(getCommand(host, 'refresh'));
  return list;
}

/** The commands of the context menu, for items or for the empty space. */
export function getMenuCommands(
  host: FileManagerState,
  items: readonly WarFileItem[],
): FileCommand[] {
  const paste =
    host.clipboard && host.isOffered(host.clipboard.mode)
      ? [getCommand(host, 'paste')]
      : [];
  if (!items.length) return [...getFolderCommands(host).slice(1), ...paste];
  const open = items.length === 1 ? [getCommand(host, 'open')] : [];
  const clip = [
    ...(host.isOffered('move')
      ? [getCommand(host, 'cut', host.isAllowed('move', items))]
      : []),
    ...(host.isOffered('copy')
      ? [getCommand(host, 'copy-items', host.isAllowed('copy', items))]
      : []),
  ];
  const folder = items.length === 1 && isFolder(items[0]!);
  return [
    ...open,
    ...getItemCommands(host, items),
    ...clip,
    ...(folder ? [] : paste),
  ];
}

/** Puts items on the clipboard of the manager. */
function handleClipboard(
  host: FileManagerState,
  mode: 'move' | 'copy',
  items: WarFileItem[],
): void {
  if (!items.length || !host.isAllowed(mode, items)) return;
  host.clipboard = { mode, items };
  host.announce(host.message('fileManager.clipboard', { count: items.length }));
  host.requestUpdate();
}

/** Runs a command on some items. */
export function handleCommand(
  host: FileManagerState,
  id: string,
  items: WarFileItem[],
): void {
  if (id === 'up') host.openFolder(host.source.parentOf(host.folderId) ?? '');
  else if (id === 'refresh') void host.refresh();
  else if (id === 'list' || id === 'grid') {
    host.view = id;
    host.fire('view-change', { view: id });
  } else if (id === 'open') {
    if (items[0]) host.openItem(items[0]);
  } else if (id === 'cut') handleClipboard(host, 'move', items);
  else if (id === 'copy-items') handleClipboard(host, 'copy', items);
  else if (id === 'upload')
    host.renderRoot
      .querySelector<HTMLInputElement>('input[type=file]')
      ?.click();
  else
    void host.withPart<typeof Actions>('actions', (part) =>
      part.handleAction(host, id, items),
    );
}
