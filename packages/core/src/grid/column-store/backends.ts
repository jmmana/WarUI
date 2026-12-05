import { ColumnStoreError } from './page-codec.js';

/** Storage the store spills pages to: OPFS, memory, or an injected native file-store bridge. Every write must replace the whole file atomically or throw. */
export interface ColumnStoreBackend {
  readonly kind: 'opfs' | 'memory' | 'bridge';
  readonly persistent: boolean;
  read(path: string): Promise<Uint8Array | undefined>;
  write(path: string, bytes: Uint8Array): Promise<void>;
  remove(path: string): Promise<void>;
  list(prefix: string): Promise<readonly string[]>;
}

export function memoryBackend(): ColumnStoreBackend {
  const files = new Map<string, Uint8Array>();
  return {
    kind: 'memory',
    persistent: false,
    read: (path) => {
      const bytes = files.get(path);
      return Promise.resolve(bytes && bytes.slice());
    },
    write: (path, bytes) => {
      files.set(path, bytes.slice());
      return Promise.resolve();
    },
    remove: (path) => {
      files.delete(path);
      return Promise.resolve();
    },
    list: (prefix) =>
      Promise.resolve([...files.keys()].filter((p) => p.startsWith(prefix))),
  };
}

export function fileStoreBridge(
  bridge: Pick<ColumnStoreBackend, 'read' | 'write' | 'remove' | 'list'>,
): ColumnStoreBackend {
  for (const fn of ['read', 'write', 'remove', 'list'] as const) {
    if (
      typeof (bridge as Partial<typeof bridge> | undefined)?.[fn] !== 'function'
    ) {
      throw new ColumnStoreError(
        'invalid-option',
        `fileStoreBridge needs a ${fn}() function.`,
      );
    }
  }
  return {
    kind: 'bridge',
    persistent: true,
    read: (p) => bridge.read(p),
    write: (p, b) => bridge.write(p, b),
    remove: (p) => bridge.remove(p),
    list: (p) => bridge.list(p),
  };
}

interface FileLike {
  arrayBuffer(): Promise<ArrayBuffer>;
}
interface WritableLike {
  write(data: unknown): Promise<void>;
  close(): Promise<void>;
  abort(): Promise<void>;
}
interface DirLike {
  getDirectoryHandle(
    name: string,
    options?: { create?: boolean },
  ): Promise<DirLike>;
  getFileHandle(
    name: string,
    options?: { create?: boolean },
  ): Promise<{
    getFile(): Promise<FileLike>;
    createWritable(): Promise<WritableLike>;
  }>;
  removeEntry(name: string): Promise<void>;
  keys(): AsyncIterable<string>;
}

const isNotFound = (e: unknown): boolean =>
  typeof e === 'object' &&
  e !== null &&
  ['NotFoundError', 'TypeMismatchError'].includes(
    (e as { name?: string }).name ?? '',
  );

export function mapWriteError(error: unknown, path: string): ColumnStoreError {
  if (error instanceof ColumnStoreError) return error;
  const quota =
    (error as { name?: string } | null)?.name === 'QuotaExceededError';
  return new ColumnStoreError(
    quota ? 'quota' : 'write-failed',
    quota
      ? `Storage quota exceeded writing ${path}.`
      : `Writing ${path} failed.`,
    { path, cause: error },
  );
}

export async function opfsBackend(
  options: {
    directory?: string;
    getRoot?: () => Promise<FileSystemDirectoryHandle>;
  } = {},
): Promise<ColumnStoreBackend> {
  const unavailable = (cause?: unknown) =>
    new ColumnStoreError(
      'persistence-unavailable',
      'Origin private file system is unavailable.',
      {
        cause,
      },
    );
  let getRoot = options.getRoot as (() => Promise<unknown>) | undefined;
  if (!getRoot) {
    const storage =
      typeof navigator !== 'undefined'
        ? (navigator as { storage?: { getDirectory?: () => Promise<unknown> } })
            .storage
        : undefined;
    if (typeof storage?.getDirectory !== 'function') throw unavailable();
    getRoot = () => storage.getDirectory!();
  }
  let root: DirLike;
  try {
    root = (await getRoot()) as DirLike;
    if (options.directory)
      root = await root.getDirectoryHandle(options.directory, { create: true });
  } catch (error) {
    throw unavailable(error);
  }
  const walk = async (
    parts: readonly string[],
    create: boolean,
  ): Promise<DirLike> => {
    let dir = root;
    for (const part of parts)
      dir = await dir.getDirectoryHandle(part, { create });
    return dir;
  };
  const split = (path: string) => {
    const parts = path.split('/');
    return {
      dirs: parts.slice(0, -1),
      file: parts[parts.length - 1] as string,
    };
  };
  return {
    kind: 'opfs',
    persistent: true,
    async read(path) {
      const { dirs, file } = split(path);
      try {
        const handle = await (await walk(dirs, false)).getFileHandle(file);
        return new Uint8Array(await (await handle.getFile()).arrayBuffer());
      } catch (error) {
        if (isNotFound(error)) return undefined;
        throw new ColumnStoreError('read-failed', `Reading ${path} failed.`, {
          path,
          cause: error,
        });
      }
    },
    async write(path, bytes) {
      const { dirs, file } = split(path);
      let writable: WritableLike | undefined;
      try {
        const handle = await (
          await walk(dirs, true)
        ).getFileHandle(file, { create: true });
        writable = await handle.createWritable();
        await writable.write(bytes);
        await writable.close();
      } catch (error) {
        await writable?.abort().catch(() => undefined);
        throw mapWriteError(error, path);
      }
    },
    async remove(path) {
      const { dirs, file } = split(path);
      try {
        await (await walk(dirs, false)).removeEntry(file);
      } catch (error) {
        if (!isNotFound(error)) {
          throw new ColumnStoreError(
            'write-failed',
            `Removing ${path} failed.`,
            { path, cause: error },
          );
        }
      }
    },
    async list(prefix) {
      const { dirs, file: namePrefix } = split(prefix);
      let dir: DirLike;
      try {
        dir = await walk(dirs, false);
      } catch (error) {
        if (isNotFound(error)) return [];
        throw new ColumnStoreError('read-failed', `Listing ${prefix} failed.`, {
          cause: error,
        });
      }
      const out: string[] = [];
      for await (const name of dir.keys()) {
        if (name.startsWith(namePrefix)) out.push([...dirs, name].join('/'));
      }
      return out;
    },
  };
}
