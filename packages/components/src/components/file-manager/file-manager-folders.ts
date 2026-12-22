/** The folders as nodes of a `war-tree-view`, for the tree and the pickers. */
import type {
  WarTreeItem,
  WarTreeLoader,
} from '../tree-view/tree-view-types.js';

export { getFolderTree } from './file-manager-folder-tree.js';

/** Key of the root node: the tree needs a key that is not empty. */
export const ROOT_KEY = '\u0000root';

export interface FolderTree {
  items: WarTreeItem[];
  /** A loader that leaves out the folders in `without`. */
  load: (without?: ReadonlySet<string>) => WarTreeLoader;
}
