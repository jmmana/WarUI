import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import type { WarFileManager } from './war-file-manager.js';
import type { WarFileItem, WarFileProvider } from './file-manager-types.js';
import { getNameError } from './features/actions.js';
import { getVisibleItems } from './file-manager-view.js';

const DATA: WarFileItem[] = [
  { id: 'b', name: 'b10.txt', size: 5 },
  { id: 'a', name: 'b2.txt', size: 50 },
  {
    id: 'docs',
    name: 'Documents',
    kind: 'folder',
    children: [{ id: 'cv', name: 'Résumé.pdf', type: 'application/pdf' }],
  },
];

afterEach(() => {
  document.body.innerHTML = '';
});

async function mount(props: Partial<WarFileManager> = {}) {
  const host = document.createElement('war-file-manager');
  Object.assign(host, { items: DATA, ...props });
  document.body.append(host);
  await host.updateComplete;
  return host;
}

const $ = <T extends HTMLElement = HTMLElement>(
  host: WarFileManager,
  selector: string,
) => host.shadowRoot!.querySelector<T>(selector)!;
const names = (host: WarFileManager) =>
  [...host.shadowRoot!.querySelectorAll('.content [part="name"]')].map((n) =>
    n.textContent!.trim(),
  );
const row = (host: WarFileManager, id: string) =>
  $(host, `.content [data-id="${id}"]`);
async function press(
  host: WarFileManager,
  id: string,
  key: string,
  init: KeyboardEventInit = {},
) {
  row(host, id).dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    }),
  );
  await host.updateComplete;
}
const listen = (host: WarFileManager, type: string) => {
  const spy = vi.fn();
  host.addEventListener(type, (event) => spy((event as CustomEvent).detail));
  return spy;
};

describe('war-file-manager content', () => {
  it('lists folders first, in natural order', async () => {
    const host = await mount();
    expect(names(host)).toEqual(['Documents', 'b2.txt', 'b10.txt']);
    host.sortOn('size');
    await host.updateComplete;
    expect(names(host)).toEqual(['Documents', 'b10.txt', 'b2.txt']);
    expect($(host, '[aria-sort="ascending"]').textContent).toContain('Size');
  });

  it('searches the folder, ignoring accents', () => {
    const list = getVisibleItems(DATA[2]!.children!, {
      query: 'resume',
      sortBy: 'name',
      sortDirection: 'asc',
      locale: 'en',
      message: (key) => key,
    });
    expect(list).toHaveLength(1);
  });

  it('writes names as text', async () => {
    const host = await mount({
      items: [{ id: 'x', name: '<img src=x onerror=alert(1)>' }],
    });
    expect(host.shadowRoot!.querySelector('img')).toBeNull();
    expect(names(host)).toEqual(['<img src=x onerror=alert(1)>']);
  });

  it('opens folders by keyboard and goes back by the path', async () => {
    const host = await mount();
    const changes = listen(host, 'war-folder-change');
    await press(host, 'docs', 'Enter');
    expect(host.folderId).toBe('docs');
    expect(names(host)).toEqual(['Résumé.pdf']);
    expect(changes).toHaveBeenCalledWith({ folderId: 'docs' });
    $(host, '[part="crumb"][data-folder=""]').click();
    await host.updateComplete;
    expect(host.folderId).toBe('');
  });

  it('asks the application to open a file', async () => {
    const host = await mount();
    const opened = listen(host, 'war-file-open');
    row(host, 'a').dispatchEvent(
      new MouseEvent('dblclick', { bubbles: true, composed: true }),
    );
    expect(opened.mock.calls[0]![0].item.id).toBe('a');
  });

  it('selects with the keyboard', async () => {
    const host = await mount();
    const changes = listen(host, 'war-selection-change');
    await press(host, 'docs', 'ArrowDown');
    expect(host.selectedIds).toEqual(['a']);
    await press(host, 'a', 'ArrowDown', { shiftKey: true });
    expect(host.selectedIds).toEqual(['a', 'b']);
    await press(host, 'b', 'a', { ctrlKey: true });
    expect(host.selectedIds).toHaveLength(3);
    await press(host, 'b', 'Escape');
    expect(host.selectedIds).toEqual([]);
    expect(changes).toHaveBeenCalled();
  });

  it('shows tiles in the grid view', async () => {
    const host = await mount({ view: 'grid' });
    expect(host.shadowRoot!.querySelectorAll('[role="option"]')).toHaveLength(
      3,
    );
  });

  it('shows Spanish texts', async () => {
    await import('../../locales/es.js');
    const host = await mount({ lang: 'es', items: [] });
    await vi.waitFor(() =>
      expect($(host, '[part="empty"]').textContent).toContain('vacía'),
    );
  });
});

describe('war-file-manager provider', () => {
  it('shows loading, then an error with a retry', async () => {
    let fail = true;
    const provider: WarFileProvider = {
      list: vi.fn(async () => {
        if (fail) throw new Error('no');
        return [{ id: '1', name: 'one.txt' }];
      }),
    };
    const host = await mount({ items: [], provider });
    await vi.waitFor(() => expect($(host, '[part="error"]')).not.toBeNull());
    fail = false;
    $(host, '[part="error"] [part="retry"]').click();
    await vi.waitFor(() => expect(names(host)).toEqual(['one.txt']));
  });

  it('offers only what the provider and the permissions allow', async () => {
    const provider = { list: async () => [], createFolder: async () => {} };
    const host = await mount({ provider });
    const commands = () =>
      [...host.shadowRoot!.querySelectorAll('[data-command]')].map((b) =>
        b.getAttribute('data-command'),
      );
    expect(commands()).toContain('create-folder');
    expect(commands()).not.toContain('delete');
    host.readOnly = true;
    await host.updateComplete;
    expect(commands()).not.toContain('create-folder');
  });
});

describe('war-file-manager actions', () => {
  async function typeName(host: WarFileManager, value: string) {
    await vi.waitFor(() =>
      expect($(host, '[part="name-input"]')).not.toBeNull(),
    );
    const input = $<HTMLInputElement>(host, '[part="name-input"]');
    input.value = value;
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    await host.updateComplete;
  }

  it('renames in place and refuses a taken name', async () => {
    const rename = vi.fn(async () => {});
    const host = await mount({ provider: { rename } });
    const events = listen(host, 'war-rename');
    await press(host, 'a', 'F2');
    await typeName(host, 'B10.txt');
    expect($(host, '[part="name-error"]').textContent).toContain('already');
    await typeName(host, 'c.txt');
    expect(events.mock.calls[0]![0].name).toBe('c.txt');
    expect(rename).toHaveBeenCalledOnce();
  });

  it('creates a folder, unless the event is canceled', async () => {
    const createFolder = vi.fn(async () => {});
    const host = await mount({ provider: { createFolder } });
    host.addEventListener('war-create-folder', (e) => e.preventDefault());
    $(host, '[data-command="create-folder"]').click();
    await typeName(host, 'New');
    expect(createFolder).not.toHaveBeenCalled();
  });

  it('deletes after a confirmation', async () => {
    const remove = vi.fn(async () => {});
    const host = await mount({ provider: { remove } });
    await press(host, 'a', 'Delete');
    await vi.waitFor(() => expect($(host, 'war-alert-dialog')).not.toBeNull());
    $(host, 'war-alert-dialog').dispatchEvent(
      new CustomEvent('war-confirm', { bubbles: true }),
    );
    expect(remove).toHaveBeenCalledOnce();
  });

  it('cuts, then pastes into another folder', async () => {
    const host = await mount();
    const moves = listen(host, 'war-move');
    await press(host, 'a', 'x', { ctrlKey: true });
    await press(host, 'docs', 'Enter');
    await press(host, 'cv', 'v', { ctrlKey: true });
    await vi.waitFor(() => expect(moves).toHaveBeenCalled());
    expect(moves.mock.calls[0]![0].folderId).toBe('docs');
  });

  it('keeps a failed action on screen', async () => {
    const host = await mount({
      provider: {
        download: async () => {
          throw new Error('x');
        },
      },
    });
    const errors = listen(host, 'war-error');
    await press(host, 'a', ' ');
    $(host, '[data-command="download"]').click();
    await vi.waitFor(() => expect(errors).toHaveBeenCalled());
    expect($(host, '[part="notice"]')).not.toBeNull();
  });

  it('checks names', () => {
    expect(getNameError('', DATA)).toBe('fileManager.nameEmpty');
    expect(getNameError('a/b', DATA)).toBe('fileManager.nameInvalid');
    expect(getNameError('..', DATA)).toBe('fileManager.nameInvalid');
    expect(getNameError('documents', DATA)).toBe('fileManager.nameTaken');
    expect(getNameError('b2.txt', DATA, 'a')).toBe('');
  });
});

describe('war-file-manager uploads', () => {
  const file = (name: string, size = 3) => new File(['x'.repeat(size)], name);

  it('checks type and size, shows progress and finishes', async () => {
    let done: () => void = () => {};
    const upload = vi.fn(
      (_f: File, _id: string, { onProgress }) =>
        new Promise<void>((resolve) => {
          onProgress(40);
          done = resolve;
        }),
    );
    const host = await mount({
      provider: { upload },
      accept: '.pdf',
      maxSize: 10,
    });
    const events = listen(host, 'war-upload-complete');
    host.upload([file('a.pdf'), file('b.exe'), file('c.pdf', 20)]);
    await vi.waitFor(() =>
      expect(host.shadowRoot!.querySelectorAll('[part="upload"]')).toHaveLength(
        3,
      ),
    );
    expect(upload).toHaveBeenCalledOnce();
    expect(host.shadowRoot!.textContent).toContain('40%');
    done();
    await vi.waitFor(() => expect(events).toHaveBeenCalled());
  });

  it('retries a failed upload and cancels one', async () => {
    let calls = 0;
    let signal: AbortSignal | undefined;
    const host = await mount({
      provider: {
        upload: (_f, _id, context) => {
          signal = context.signal;
          return calls++ ? new Promise(() => {}) : Promise.reject(new Error());
        },
      },
    });
    host.upload([file('a.txt')]);
    await vi.waitFor(() =>
      expect($(host, '[data-status="error"]')).not.toBeNull(),
    );
    $(host, '[aria-label="Retry upload of a.txt"]').click();
    await host.updateComplete;
    expect(calls).toBe(2);
    $(host, '[aria-label="Cancel upload of a.txt"]').click();
    expect(signal!.aborted).toBe(true);
  });
});
