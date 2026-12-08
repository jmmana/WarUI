import { afterEach, describe, expect, it } from 'vitest';
import { WarFileUploader } from './war-file-uploader.js';
import { moveItem, restore, serialize, sortItems, summarize } from './queue.js';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const f = (name: string, size = 10) => new File(['x'.repeat(size)], name);
async function create(props: Partial<WarFileUploader> = {}) {
  const el = new WarFileUploader();
  Object.assign(el, { multiple: true, ...props });
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const ok = () => Promise.resolve({ status: 200 });
afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('queue (A04)', () => {
  it('F03 summary weights progress by size', () => {
    const s = summarize([
      { id: 'a', name: 'a', size: 10, status: 'done' },
      { id: 'b', name: 'b', size: 10, status: 'uploading', progress: 50 },
      { id: 'c', name: 'c', size: 20, status: 'error' },
    ]);
    expect(s).toMatchObject({
      total: 3,
      done: 1,
      failed: 1,
      uploading: 1,
      progress: 38,
    });
  });
  it('F03 renders the total bar and fires complete', async () => {
    const el = await create({ summary: true, action: '/x', transport: ok });
    let completed = 0;
    el.addEventListener('war-complete', () => completed++);
    el.addFiles([f('a'), f('b')]);
    await wait(30);
    await el.updateComplete;
    expect(completed).toBe(1);
    expect(
      el.shadowRoot
        ?.querySelector('[data-summary] progress')
        ?.getAttribute('value'),
    ).toBe('100');
  });
  it('F05 sorting and moving report the new order', async () => {
    expect(
      sortItems(
        [
          { id: '1', name: 'b', status: 'done' },
          { id: '2', name: 'a', status: 'error' },
        ],
        'name',
      ).map((i) => i.id),
    ).toEqual(['2', '1']);
    expect(moveItem([1, 2, 3], 0, 2)).toEqual([2, 3, 1]);
    const el = await create({ sortable: true });
    const orders: string[][] = [];
    el.addEventListener('war-files-reorder', (e) =>
      orders.push((e as CustomEvent<{ order: string[] }>).detail.order),
    );
    el.addFiles([f('b'), f('a')]);
    el.moveDown(el.items[0]?.id ?? '');
    expect(el.items.map((i) => i.name)).toEqual(['a', 'b']);
    el.sortBy = 'size';
    await el.updateComplete;
    expect(orders).toHaveLength(2);
  });
  it('F06 manual start waits for start()', async () => {
    let calls = 0;
    const el = await create({
      autoUpload: false,
      action: '/x',
      transport: () => {
        calls++;
        return ok();
      },
    });
    el.addFiles([f('a')]);
    await wait(10);
    expect(calls).toBe(0);
    el.uploadAll();
    await wait(10);
    expect(calls).toBe(1);
  });
  it('F07 groups apply their own accept and required rules', async () => {
    const el = await create({
      groups: [
        { id: 'id', label: 'ID', accept: 'image/*', required: true },
        { id: 'cv', label: 'CV', accept: '.pdf' },
      ],
    });
    el.addFiles([new File(['x'], 'a.pdf', { type: 'application/pdf' })], 'id');
    expect(el.items).toHaveLength(0);
    expect(el.missingGroups).toEqual(['id']);
    el.addFiles([new File(['x'], 'p.png', { type: 'image/png' })], 'id');
    await el.updateComplete;
    expect(el.missingGroups).toEqual([]);
    expect(el.shadowRoot?.querySelectorAll('section[data-group]')).toHaveLength(
      2,
    );
  });
  it('F08 metadata is edited, bulk edited and sent', async () => {
    const sent: Record<string, string>[] = [];
    const el = await create({
      metadataFields: [{ name: 'title', label: 'Title' }],
      action: '/x',
      autoUpload: false,
      transport: (r) => {
        sent.push(r.fields);
        return ok();
      },
    });
    el.addFiles([f('a'), f('b')]);
    el.bulkEdit({ title: 'T' });
    await el.updateComplete;
    const input =
      el.shadowRoot?.querySelector<HTMLInputElement>('input[data-field]');
    expect(input?.value).toBe('T');
    if (input) {
      input.value = 'X';
      input.dispatchEvent(new Event('input'));
    }
    el.uploadAll();
    await wait(20);
    expect(sent.map((x) => x['meta.title']).sort()).toEqual(['T', 'X']);
  });
  it('F09 selection and bulk actions', async () => {
    const el = await create({ selectable: true });
    el.addFiles([f('a'), f('b'), f('c')]);
    await el.updateComplete;
    el.shadowRoot
      ?.querySelector<HTMLInputElement>('input[data-action="select"]')
      ?.click();
    expect(el.selection).toHaveLength(1);
    el.removeSelected();
    expect(el.items.map((i) => i.name)).toEqual(['b', 'c']);
    el.selectAll();
    expect(el.selection).toHaveLength(2);
  });
  it('F10 layout reflects as an attribute', async () => {
    const el = await create({ layout: 'grid' });
    await el.updateComplete;
    expect(el.getAttribute('layout')).toBe('grid');
  });
  it('F11 finished rows hide after the delay', async () => {
    const el = await create({ hideAfter: 10, action: '/x', transport: ok });
    el.addFiles([f('a')]);
    await wait(60);
    await el.updateComplete;
    expect(el.shadowRoot?.querySelectorAll('li')).toHaveLength(0);
    expect(el.items).toHaveLength(1);
  });
  it('F12 the queue returns after a reload', async () => {
    const a = await create({
      persistQueue: 'q',
      action: '/x',
      autoUpload: false,
    });
    a.addFiles([f('a'), f('b')]);
    a.updateItem(a.items[0]?.id ?? '', { status: 'done' });
    await a.updateComplete;
    const b = await create({ persistQueue: 'q' });
    expect(b.items.map((i) => [i.name, i.status])).toEqual([
      ['a', 'done'],
      ['b', 'error'],
    ]);
    expect(restore(serialize([]), 'x')).toEqual([]);
  });
});
