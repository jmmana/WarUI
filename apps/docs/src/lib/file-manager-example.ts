import type {
  WarFileItem,
  WarFileManager,
  WarFileProvider,
} from '@warlockcode/warui';
import type { Example } from './examples.js';

export const FILE_MANAGER_ITEMS: WarFileItem[] = [
  {
    id: 'documents',
    name: 'Documents',
    kind: 'folder',
    children: [
      {
        id: 'contract',
        name: 'Contract.pdf',
        type: 'application/pdf',
        size: 482_000,
        modified: '2026-03-12',
      },
      {
        id: 'notes',
        name: 'Meeting notes.md',
        size: 4_100,
        modified: '2026-05-02',
      },
    ],
  },
  {
    id: 'videos',
    name: 'Videos',
    kind: 'folder',
    children: [
      {
        id: 'demo',
        name: 'Product demo.mp4',
        type: 'video/mp4',
        size: 48_600_000,
        modified: '2026-06-20',
      },
    ],
  },
  {
    id: 'photo',
    name: 'Cover.png',
    type: 'image/png',
    size: 231_000,
    modified: '2026-04-01',
  },
  {
    id: 'budget',
    name: 'Budget 2026.xlsx',
    size: 38_000,
    modified: '2026-01-15',
    permissions: { delete: false, rename: false },
  },
];

/** A provider that keeps everything in memory, as a server would. */
export function createMemoryProvider(
  seed: readonly WarFileItem[] = FILE_MANAGER_ITEMS,
): WarFileProvider {
  const folders = new Map<string, WarFileItem[]>();
  let next = 0;
  const index = (id: string, items: readonly WarFileItem[]) => {
    folders.set(id, []);
    for (const { children, ...item } of items) {
      folders.get(id)!.push(item);
      if (item.kind === 'folder') index(item.id, children ?? []);
    }
  };
  index('', seed);
  const add = (folderId: string, item: Omit<WarFileItem, 'id'>) => {
    const added = { ...item, id: `new-${++next}` } as WarFileItem;
    (folders.get(folderId) ?? []).push(added);
    if (added.kind === 'folder') folders.set(added.id, []);
    return added;
  };
  const take = (ids: ReadonlySet<string>) => {
    for (const [id, items] of folders)
      folders.set(
        id,
        items.filter((item) => !ids.has(item.id)),
      );
  };
  const ids = (items: readonly WarFileItem[]) =>
    new Set(items.map((item) => item.id));
  return {
    list: async (folderId) => [...(folders.get(folderId) ?? [])],
    createFolder: async (folderId, name) =>
      add(folderId, { name, kind: 'folder', modified: new Date() }),
    rename: async (item, name) => {
      for (const items of folders.values()) {
        const at = items.findIndex((other) => other.id === item.id);
        if (at >= 0) items[at] = { ...items[at]!, name };
      }
    },
    remove: async (items) => take(ids(items)),
    move: async (items, folderId, { replace, names }) => {
      take(new Set([...ids(items), ...ids(replace)]));
      for (const item of items)
        folders
          .get(folderId)
          ?.push({ ...item, name: names[item.id] ?? item.name });
    },
    copy: async (items, folderId, { replace, names }) => {
      take(ids(replace));
      for (const { id, ...item } of items)
        add(folderId, { ...item, name: names[id] ?? item.name });
    },
    download: async () => {},
    upload: async (file, folderId, { signal, onProgress, replace }) => {
      for (let percent = 20; percent <= 100; percent += 20) {
        await new Promise((resolve) => setTimeout(resolve, 150));
        if (signal.aborted) return undefined;
        onProgress(percent);
      }
      if (replace) take(new Set([replace.id]));
      return add(folderId, {
        name: file.name,
        size: file.size,
        type: file.type,
        modified: new Date(file.lastModified),
      });
    },
  };
}

/** The same markup for every framework, with its own tag and data binding. */
export function fileManagerSources(
  attributes = '',
  script = 'manager.items = items;',
): Example['sources'] {
  return {
    html: `<war-file-manager${attributes}></war-file-manager>\n<script type="module">\n  const manager = document.querySelector('war-file-manager');\n  ${script}\n</script>`,
    react: `<WarFileManager items={items}${attributes} />`,
    angular: `<war-file-manager-angular [items]="items"${attributes}></war-file-manager-angular>`,
    vue: `<WarFileManager :items="items"${attributes} />`,
    blazor: `<WarFileManager Items="items"${attributes} />`,
  };
}

const EVENTS = [
  'file-open',
  'folder-change',
  'create-folder',
  'rename',
  'delete',
  'move',
  'copy',
  'download',
  'upload-complete',
] as const;

/** Puts a manager and a line for its last event in `target`. */
export async function renderFileManager(
  target: HTMLElement,
  properties: Partial<WarFileManager>,
): Promise<WarFileManager> {
  await import('@warlockcode/warui/components/file-manager/war-file-manager');
  const document = target.ownerDocument;
  const manager = document.createElement('war-file-manager');
  const output = document.createElement('p');
  output.setAttribute('aria-live', 'polite');
  const data = properties.provider?.list ? {} : { items: FILE_MANAGER_ITEMS };
  Object.assign(manager, data, properties);
  for (const name of EVENTS)
    manager.addEventListener(`war-${name}`, (event) => {
      const detail = (event as CustomEvent<Record<string, unknown>>).detail;
      const item = detail['item'] as WarFileItem | undefined;
      const value = detail['name'] ?? item?.name ?? detail['folderId'] ?? '';
      output.textContent = `war-${name} ${String(value)}`;
    });
  target.replaceChildren(manager, output);
  return manager;
}
