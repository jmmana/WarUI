import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-view.js';
import type { WarDataView } from './war-data-view.js';

type Props = Record<string, unknown>;

async function mount(props: Props = {}): Promise<WarDataView> {
  const element = document.createElement('war-data-view') as WarDataView;
  Object.assign(element, {
    keyField: 'id',
    selectionMode: 'multiple',
    stateOptions: { clipboard: { formats: ['text'] } },
    rowColumns: [{ field: 'name' }],
    data: [
      { id: 1, name: 'b' },
      { id: 2, name: 'c' },
      { id: 3, name: 'a' },
    ],
    ...props,
  });
  document.body.append(element);
  await vi.waitFor(() => expect(element.getExportRowCount()).toBe(3), { timeout: 5000 });
  element.setSort({ field: 'name', direction: 'asc' });
  element.selectedKeys = [2, 3];
  await element.updateComplete;
  return element;
}

const clipboard = (value: unknown) =>
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value });

function record(element: WarDataView): string[] {
  const seen: string[] = [];
  for (const name of ['copied', 'copy-error'])
    element.addEventListener(`war-${name}`, () => seen.push(name));
  return seen;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('DATA-A12 sort in exports and failed copies', () => {
  it('DATA-A12-F06 ignoreSort gives the order of the data and of the selection', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    clipboard({ writeText });
    const element = await mount();
    const names = (text: string) => text.split(/\r?\n/).slice(1);
    const all = { scope: 'all' as const, ignoreSort: true };
    const chosen = { scope: 'selection' as const, ignoreSort: true };
    expect(names(element.exportData(all)!.content)).toEqual(['b', 'c', 'a']);
    expect(names(element.exportData(chosen)!.content)).toEqual(['c', 'a']);
    expect(names((await element.exportDataAsync(all))!.content)).toEqual(['b', 'c', 'a']);
    expect(names((await element.exportDataAsync(chosen))!.content)).toEqual(['c', 'a']);
    expect(names((await element.copySelection({ ignoreSort: true }))!.text)).toEqual(['c', 'a']);
    expect(names((await element.copySelection())!.text)).toEqual(['a', 'c']);
  });

  it('DATA-A12-F08 a refused write rejects and reports, without copied', async () => {
    clipboard({ writeText: () => Promise.reject(new Error('denied')) });
    document.execCommand = () => false;
    const element = await mount();
    const seen = record(element);
    await expect(element.copySelection()).rejects.toThrow('denied');
    expect(seen).toEqual(['copy-error']);
    element.dispatchEvent(new KeyboardEvent('keydown', { key: 'c', ctrlKey: true, bubbles: true, composed: true }));
    await vi.waitFor(() => expect(seen).toEqual(['copy-error', 'copy-error']));
  });

  it('DATA-A12-F08 answers the payload when the page cannot copy', async () => {
    clipboard(undefined);
    document.execCommand = () => false;
    const element = await mount();
    const seen = record(element);
    expect(await element.copySelection()).toMatchObject({ text: 'name\na\nc', rowCount: 2 });
    expect(seen).toEqual(['copy-error']);
  });
});
