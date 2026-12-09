import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarFileUploader } from './war-file-uploader.js';

async function create(
  props: Partial<WarFileUploader> = {},
): Promise<WarFileUploader> {
  const el = new WarFileUploader();
  Object.assign(el, { label: 'Evidence', ...props });
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const file = (name: string, type = 'text/plain') =>
  new File(['x'], name, { type });
const one = <T extends HTMLElement = HTMLElement>(
  el: WarFileUploader,
  selector: string,
): T => {
  const node = el.shadowRoot?.querySelector<T>(selector);
  if (!node) throw new Error(`missing ${selector}`);
  return node;
};
const rows = (el: WarFileUploader) =>
  el.shadowRoot?.querySelectorAll('li') ?? [];

async function add(el: WarFileUploader, ...files: File[]): Promise<void> {
  el.addFiles(files);
  await el.updateComplete;
}

afterEach(() => document.body.replaceChildren());

describe('war-file-uploader', () => {
  it('FILEU-A01-F01 opens the file dialog from the button', async () => {
    const el = await create();
    const click = vi.fn();
    one(el, 'input').click = click;
    one(el, '.dropzone').click();
    expect(click).toHaveBeenCalledOnce();
  });

  it('FILEU-A01-F02 adds dropped files', async () => {
    const el = await create();
    const drop = new Event('drop', { cancelable: true });
    Object.defineProperty(drop, 'dataTransfer', {
      value: { files: [file('a.txt')] },
    });
    one(el, '.dropzone').dispatchEvent(drop);
    await el.updateComplete;
    expect(drop.defaultPrevented).toBe(true);
    expect(rows(el)).toHaveLength(1);
  });

  it('FILEU-A01-F10 replaces in single mode and appends in multiple', async () => {
    const single = await create();
    await add(single, file('a.txt'));
    await add(single, file('b.txt'));
    expect(single.items.map((i) => i.name)).toEqual(['b.txt']);
    const many = await create({ multiple: true });
    await add(many, file('a.txt'), file('b.txt'));
    expect(many.items).toHaveLength(2);
  });

  it('FILEU-A02-F01 accepts extensions and MIME wildcards', async () => {
    const el = await create({ multiple: true, accept: '.pdf,image/*' });
    await add(el, file('a.PDF', ''), file('b.png', 'image/png'), file('c.txt'));
    expect(el.items.map((i) => i.name)).toEqual(['a.PDF', 'b.png']);
  });

  it('FILEU-A02-F11 reports an error per refused file', async () => {
    const el = await create({ accept: '.pdf' });
    const reject = vi.fn();
    el.addEventListener('war-files-reject', reject);
    await add(el, file('a.txt'), file('b.txt'));
    expect(reject).toHaveBeenCalledOnce();
    const text = one(el, '[role=alert]').textContent;
    expect(text).toContain('a.txt');
    expect(text).toContain('b.txt');
  });

  it('FILEU-A04-F01 lists files with their state', async () => {
    const el = await create({
      items: [{ id: '1', name: 'a.txt', status: 'done' }],
    });
    expect(rows(el)[0]?.getAttribute('data-status')).toBe('done');
    expect(rows(el)[0]?.textContent).toContain('Done');
  });

  it('FILEU-A04-F02 shows progress per file', async () => {
    const el = await create();
    await add(el, file('a.txt'));
    el.updateItem(el.items[0]?.id ?? '', { status: 'uploading', progress: 40 });
    await el.updateComplete;
    expect(one(el, 'progress').getAttribute('value')).toBe('40');
  });

  it('FILEU-A04-F04 removes, retries and clears', async () => {
    const el = await create({
      items: [
        { id: '1', name: 'a.txt', status: 'error', error: 'Network' },
        { id: '2', name: 'b.txt', status: 'done' },
      ],
    });
    const retry = vi.fn();
    el.addEventListener('war-file-retry', retry);
    one(el, '[data-action=retry]').click();
    expect(retry).toHaveBeenCalledOnce();
    expect(el.items[0]?.status).toBe('pending');
    await el.updateComplete;
    one(el, '[data-action=remove]').click();
    expect(el.items.map((i) => i.id)).toEqual(['2']);
    await el.updateComplete;
    one(el, '[data-action=clear]').click();
    expect(el.items).toEqual([]);
  });

  it('FILEU-A07-F01 uses a focusable native button as drop zone', async () => {
    const el = await create();
    el.focus();
    expect(el.shadowRoot?.activeElement?.tagName).toBe('BUTTON');
  });

  it('FILEU-A07-F02 names and describes the zone and row actions', async () => {
    const el = await create({
      hint: 'PDF only',
      items: [{ id: '1', name: 'a.txt', status: 'done' }],
    });
    const zone = one(el, '.dropzone');
    const names = (zone.getAttribute('aria-labelledby') ?? '')
      .split(' ')
      .map((id) => one(el, `#${id}`).textContent);
    expect(names).toEqual(['Evidence', 'Choose files']);
    expect(zone.getAttribute('aria-describedby')).toBe(
      one(el, '[part=hint]').id,
    );
    expect(one(el, '[data-action=remove]').getAttribute('aria-label')).toBe(
      'Remove a.txt',
    );
  });

  it('FILEU-A07-F04 names the progress bar and leaves it indeterminate', async () => {
    const el = await create({
      items: [{ id: '1', name: 'a.txt', status: 'uploading' }],
    });
    const bar = one(el, 'progress');
    expect(bar.getAttribute('aria-label')).toBe('Upload progress of a.txt');
    expect(bar.hasAttribute('value')).toBe(false);
  });

  it('FILEU-A08-F02 takes colors from theme tokens', () => {
    const css = [WarFileUploader.styles].flat(4).map(String).join('');
    expect(css).toContain('var(--war-color-surface)');
    expect(css).toContain('var(--war-color-danger)');
  });

  it('FILEU-A10-F02 exposes items and events for a React host', async () => {
    const el = await create();
    const added = vi.fn();
    el.addEventListener('war-files-add', (e) => {
      added((e as CustomEvent<{ files: File[] }>).detail.files.length);
    });
    await add(el, file('a.txt'));
    expect(added).toHaveBeenCalledWith(1);
    el.disabled = true;
    await add(el, file('b.txt'));
    expect(added).toHaveBeenCalledOnce();
  });
});
