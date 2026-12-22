/** The folder tree; only the tree and dialog features draw it. */
import type { WarTreeItem, WarTreeLoader } from '../tree-view/tree-view-types.js';
import type { FileManagerState } from './file-manager-state.js';
import { isFolder } from './file-manager-source.js';
import { ROOT_KEY, type FolderTree } from './file-manager-folders.js';

const cache = new WeakMap<
  FileManagerState,
  { key: string; tree: FolderTree }
>();

async function getSubfolders(
  host: FileManagerState,
  id: string,
): Promise<readonly WarTreeItem[]> {
  const known = host.source.folder(id);
  const items =
    known.status === 'ready' ? known.items : await host.source.load(id);
  if (host.source.folder(id).status === 'error') throw new Error('folder');
  const collator = new Intl.Collator(host.i18n.locale, { numeric: true });
  const folders = items
    .filter(isFolder)
    .sort((a, b) => collator.compare(a.name, b.name));
  return folders.map((folder) => ({
    id: folder.id,
    label: folder.name,
    kind: 'folder',
    hasChildren: host.source.isRemote || !!folder.children?.some(isFolder),
  }));
}

function getLoader(
  host: FileManagerState,
  without?: ReadonlySet<string>,
): WarTreeLoader {
  return async (item) => {
    const id = item.id === ROOT_KEY ? '' : String(item.id);
    const folders = await getSubfolders(host, id);
    return without
      ? folders.filter((folder) => !without.has(String(folder.id)))
      : folders;
  };
}

/** The same object until the data or the root name changes, so the tree keeps its state. */
export function getFolderTree(host: FileManagerState): FolderTree {
  const label = host.rootLabel || host.message('fileManager.root');
  const key = `${host.source.foldersVersion}\n${label}`;
  let entry = cache.get(host);
  if (entry?.key !== key) {
    const tree: FolderTree = {
      items: [{ id: ROOT_KEY, label, hasChildren: true, kind: 'folder' }],
      load: (without) => (without ? getLoader(host, without) : all),
    };
    const all = getLoader(host);
    cache.set(host, (entry = { key, tree }));
  }
  return entry.tree;
}
