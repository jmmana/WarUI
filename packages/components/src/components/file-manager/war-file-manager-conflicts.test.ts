import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import type { WarFileManager } from './war-file-manager.js';
import type { WarFileItem, WarFileProvider } from './file-manager-types.js';

const DATA: WarFileItem[] = [
  { id: 'a', name: 'a.txt' },
  { id: 'b', name: 'b.txt' },
  {
    id: 'docs',
    name: 'Docs',
    kind: 'folder',
    children: [
      { id: 'a2', name: 'A.txt' },
      { id: 'b2', name: 'b.txt', permissions: { delete: false } },
    ],
  },
];

afterEach(() => {
  document.body.innerHTML = '';
});

async function mount(props: Partial<WarFileManager> = {}) {
  const host = document.createElement('war-file-manager');
  Object.assign(host, { items: DATA, hideTree: true, ...props });
  document.body.append(host);
  await host.updateComplete;
  return host;
}

const query = (host: WarFileManager, selector: string) =>
  host.shadowRoot!.querySelector<HTMLElement>(selector);

async function press(host: WarFileManager, id: string, key: string) {
  query(host, `.content [data-id="${id}"]`)!.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    }),
  );
  await host.updateComplete;
}

/** Selects `a` and `b`, copies them and pastes into `Docs`. */
async function pasteIntoDocs(provider: WarFileProvider) {
  const host = await mount({ provider, selectedIds: ['a', 'b'] });
  await press(host, 'a', 'c');
  host.openFolder('docs');
  await host.updateComplete;
  await press(host, 'a2', 'v');
  return host;
}

async function choose(host: WarFileManager, choice: string, all = false) {
  const button = await vi.waitFor(() => {
    const found = query(host, `[data-choice="${choice}"]`);
    expect(found).not.toBeNull();
    return found!;
  });
  if (all) query(host, 'war-modal input')!.click();
  button.click();
}

describe('war-file-manager name conflicts', () => {
  it('asks for each name; replace only where it is allowed', async () => {
    const copy = vi.fn<NonNullable<WarFileProvider['copy']>>(() =>
      Promise.resolve(),
    );
    const host = await pasteIntoDocs({ copy });
    await choose(host, 'replace');
    await vi.waitFor(() =>
      expect(query(host, 'war-modal')!.getAttribute('heading')).toContain(
        'b.txt',
      ),
    );
    const replace = query(host, '[data-choice="replace"]')!;
    expect(replace.getAttribute('aria-disabled')).toBe('true');
    await choose(host, 'keep');
    await vi.waitFor(() => expect(copy).toHaveBeenCalled());
    const [items, folder, options] = copy.mock.calls[0]!;
    expect(items.map((item) => item.id)).toEqual(['a', 'b']);
    expect(folder).toBe('docs');
    expect(options.replace.map((item) => item.id)).toEqual(['a2']);
    expect(options.names).toEqual({ b: 'b (1).txt' });
  });

  it('applies one answer to all, and skips', async () => {
    const copy = vi.fn(() => Promise.resolve());
    const host = await pasteIntoDocs({ copy });
    await choose(host, 'skip', true);
    await vi.waitFor(() => expect(query(host, 'war-modal')).toBeNull());
    expect(copy).not.toHaveBeenCalled();
  });

  it('renames or replaces an upload', async () => {
    const upload = vi.fn<NonNullable<WarFileProvider['upload']>>(() =>
      Promise.resolve(),
    );
    const host = await mount({ provider: { upload } });
    host.upload([new File(['1'], 'a.txt')]);
    await choose(host, 'keep');
    await vi.waitFor(() => expect(upload).toHaveBeenCalledOnce());
    expect(upload.mock.calls[0]![0].name).toBe('a (1).txt');
    await vi.waitFor(() => expect(query(host, 'war-modal')).toBeNull());
    host.upload([new File(['1'], 'B.txt')]);
    await choose(host, 'replace');
    await vi.waitFor(() => expect(upload).toHaveBeenCalledTimes(2));
    expect(upload.mock.calls[1]![2].replace?.id).toBe('b');
  });
});

describe('war-file-manager long folders and panes', () => {
  const many = Array.from({ length: 5000 }, (_, at) => ({
    id: `f${at}`,
    name: `File ${String(at).padStart(4, '0')}`,
  }));

  it.each(['list', 'grid'] as const)(
    'draws part of 5,000 items in the %s view',
    async (view) => {
      const host = await mount({ items: many, view });
      await vi.waitFor(() => {
        const drawn = host.shadowRoot!.querySelectorAll('.content .item');
        expect(drawn.length).toBeGreaterThan(0);
        expect(drawn.length).toBeLessThan(150);
      });
      host.selectAll();
      expect(host.selectedIds).toHaveLength(5000);
    },
  );

  it('shows the details of the selected item', async () => {
    const host = await mount({ details: true, selectedIds: ['a'] });
    await vi.waitFor(() =>
      expect(query(host, '.details-name')!.textContent).toBe('a.txt'),
    );
    expect(query(host, 'slot[name="details"]')).not.toBeNull();
  });

  it('resizes the tree with the keyboard', async () => {
    const host = await mount({ hideTree: false });
    const handle = await vi.waitFor(() => {
      const found = query(host, '.splitter');
      expect(found).not.toBeNull();
      return found!;
    });
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home' }));
    await host.updateComplete;
    expect(handle.getAttribute('aria-valuenow')).toBe('128');
  });
});
