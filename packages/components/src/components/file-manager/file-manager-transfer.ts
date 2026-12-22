/** Moving and copying, with the question about taken names. */
import { getNameResults, isReplaceable } from './file-manager-names.js';
import { handleOperation } from './file-manager-operation.js';
import { isFolder } from './file-manager-source.js';
import type { FileManagerState } from './file-manager-state.js';
import type {
  WarFileItem,
  WarFileTransferDetail,
} from './file-manager-types.js';

/** The items that can go into a folder at all. */
function getTransferable(
  host: FileManagerState,
  mode: 'move' | 'copy',
  items: readonly WarFileItem[],
  folderId: string,
): WarFileItem[] {
  const list = items.filter(
    (item) =>
      !host.source.contains(item.id, folderId) &&
      (mode === 'copy' || (host.source.parentOf(item.id) ?? '') !== folderId),
  );
  const target = host.source.item(folderId);
  const isClosed = target?.permissions?.upload === false;
  return !isClosed && host.isAllowed(mode, list) ? list : [];
}

/** Asks about the taken names: what goes, what it replaces and its new name. */
async function getTransfer(
  host: FileManagerState,
  list: readonly WarFileItem[],
  folderId: string,
): Promise<WarFileTransferDetail | undefined> {
  const results = await getNameResults(
    host,
    folderId,
    list.map((item) => ({
      value: item,
      name: item.name,
      id: item.id,
      isFolder: isFolder(item),
      // Nothing may overwrite a folder that holds one of the moved items.
      canReplace: (existing: WarFileItem) =>
        isReplaceable(host, existing) &&
        !list.some((other) => host.source.contains(existing.id, other.id)),
    })),
  );
  if (!results?.length) return undefined;
  const renamed = results.filter((r) => r.name !== r.value.name);
  return {
    items: results.map((r) => r.value),
    folderId,
    replace: results.flatMap((r) => r.replace ?? []),
    names: Object.fromEntries(renamed.map((r) => [r.value.id, r.name])),
  };
}

/** Moves or copies items into a folder, leaving out what cannot go there. */
export async function handleTransfer(
  host: FileManagerState,
  mode: 'move' | 'copy',
  items: readonly WarFileItem[],
  folderId: string,
): Promise<boolean> {
  const list = getTransferable(host, mode, items, folderId);
  if (!list.length) return false;
  const detail = await getTransfer(host, list, folderId);
  if (!detail) return false;
  const { replace, names } = detail;
  const provider = host.provider;
  const from = detail.items.map((i) => host.source.parentOf(i.id) ?? '');
  const done = await handleOperation(
    host,
    mode,
    detail,
    provider?.[mode] &&
      (() => provider[mode]!(detail.items, folderId, { replace, names })),
    mode === 'move' ? [...from, folderId] : [folderId],
  );
  if (done && mode === 'move') host.clearSelection();
  return done;
}
