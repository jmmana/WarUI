/** The commands of the context menu; only the menu feature lists them. */
import type { FileManagerState } from './file-manager-state.js';
import { isFolder } from './file-manager-source.js';
import type { WarFileItem } from './file-manager-types.js';
import { type FileCommand, getCommand, getItemCommands, getFolderCommands } from './file-manager-commands.js';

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
