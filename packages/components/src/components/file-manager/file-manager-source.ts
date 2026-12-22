import type { WarFileItem, WarFileProvider } from './file-manager-types.js';

/** The content of one folder, as far as it is known. */
export interface FolderState {
  status: 'loading' | 'ready' | 'error';
  items: readonly WarFileItem[];
}

/** True for folders. */
export const isFolder = (item: WarFileItem): boolean => item.kind === 'folder';

/**
 * The folders of an `items` array or of a provider, read once and kept until
 * they are asked for again.
 */
export class FileSource {
  #provider: WarFileProvider | undefined;
  #items: readonly WarFileItem[] | undefined;
  readonly #folders = new Map<string, FolderState>();
  readonly #loads = new Map<string, AbortController>();
  readonly #byId = new Map<string, WarFileItem>();
  readonly #parents = new Map<string, string>();
  /** Grows with every change of the content. */
  version = 0;
  /** Grows when folders appear, disappear or change their name. */
  foldersVersion = 0;
  readonly #subfolders = new Map<string, string>();

  constructor(
    private readonly changed: () => void,
    private readonly failed: (error: unknown) => void,
  ) {}

  /** True when a provider lists the folders. */
  get isRemote(): boolean {
    return !!this.#provider?.list;
  }

  /** Takes new data, if there is any; says whether it did. */
  sync(
    items: readonly WarFileItem[],
    provider: WarFileProvider | undefined,
  ): boolean {
    if (items === this.#items && provider === this.#provider) return false;
    this.#items = items;
    this.#provider = provider;
    this.reset();
    return true;
  }

  /** Forgets everything that was read. */
  reset(): void {
    this.abort();
    this.#folders.clear();
    this.#byId.clear();
    this.#parents.clear();
    this.#subfolders.clear();
    if (!this.isRemote) this.#setFolder('', this.#items ?? []);
    this.version++;
    this.foldersVersion++;
  }

  abort(): void {
    for (const load of this.#loads.values()) load.abort();
    this.#loads.clear();
    for (const [id, state] of this.#folders)
      if (state.status === 'loading') this.#folders.delete(id);
  }

  /** Keeps what a folder holds. */
  #setFolder(folderId: string, items: readonly WarFileItem[]): void {
    this.#folders.set(folderId, { status: 'ready', items });
    const names = JSON.stringify(
      items.filter(isFolder).map((item) => [item.id, item.name]),
    );
    const before = this.#subfolders.get(folderId);
    if (before !== undefined && before !== names) this.foldersVersion++;
    this.#subfolders.set(folderId, names);
    for (const item of items) {
      this.#byId.set(item.id, item);
      this.#parents.set(item.id, folderId);
      if (isFolder(item) && !this.isRemote)
        this.#setFolder(item.id, item.children ?? []);
    }
  }

  folder(folderId: string): FolderState {
    return (
      this.#folders.get(folderId) ?? {
        status: this.isRemote ? 'loading' : 'ready',
        items: [],
      }
    );
  }

  item(id: string): WarFileItem | undefined {
    return this.#byId.get(id);
  }

  parentOf(id: string): string | undefined {
    return this.#parents.get(id);
  }

  /** The folders from the root down to `folderId`, without the root. */
  path(folderId: string): WarFileItem[] {
    const path: WarFileItem[] = [];
    const seen = new Set<string>();
    for (let id = folderId; id && !seen.has(id); id = this.parentOf(id) ?? '') {
      seen.add(id);
      path.unshift(this.item(id) ?? { id, name: id, kind: 'folder' });
    }
    return path;
  }

  /** True when `id` is `folderId` or lies inside it. */
  contains(folderId: string, id: string): boolean {
    return id === folderId || this.path(id).some((f) => f.id === folderId);
  }

  /** Reads a folder that is not known yet. */
  ensure(folderId: string): void {
    if (this.isRemote && !this.#folders.has(folderId)) void this.load(folderId);
  }

  /** Reads a folder again; what was shown stays until the answer arrives. */
  async load(folderId: string): Promise<readonly WarFileItem[]> {
    const provider = this.#provider;
    if (!provider?.list) return this.folder(folderId).items;
    this.#loads.get(folderId)?.abort();
    const load = new AbortController();
    this.#loads.set(folderId, load);
    const old = this.#folders.get(folderId)?.items ?? [];
    this.#folders.set(folderId, { status: 'loading', items: old });
    this.changed();
    try {
      const items = await provider.list(folderId, { signal: load.signal });
      if (load.signal.aborted) return old;
      this.#setFolder(folderId, items);
    } catch (error) {
      if (load.signal.aborted) return old;
      this.#folders.set(folderId, { status: 'error', items: [] });
      this.failed(error);
    }
    this.#loads.delete(folderId);
    this.version++;
    this.changed();
    return this.folder(folderId).items;
  }

  /** Learns the folders above a folder that was not reached by browsing. */
  async loadPath(folderId: string): Promise<void> {
    if (!folderId || this.item(folderId) || !this.#provider?.getPath) return;
    try {
      let parent = '';
      for (const folder of await this.#provider.getPath(folderId)) {
        this.#byId.set(folder.id, folder);
        this.#parents.set(folder.id, parent);
        parent = folder.id;
      }
      this.changed();
    } catch (error) {
      this.failed(error);
    }
  }
}
