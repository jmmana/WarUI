import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-view.js';
import type { WarDataView } from './war-data-view.js';

async function mount(): Promise<WarDataView> {
  const element = document.createElement('war-data-view') as WarDataView;
  Object.assign(element, {
    keyField: 'id',
    stateOptions: {},
    rowColumns: [{ field: 'id' }, { field: 'team' }, { field: 'joined' }, { field: 'pay', excelFormat: '#,##0.00' }],
    // More rows than one slice holds, so the pieces have to be put together.
    data: Array.from({ length: 650 }, (_, id) => ({
      id,
      team: id % 3 ? 'Design' : 'Sales\n"east"',
      joined: new Date(Date.UTC(2024, 0, 1 + (id % 28))),
      pay: 1000 + id / 8,
    })),
  });
  document.body.append(element);
  await vi.waitFor(() => expect(element.getExportRowCount()).toBe(650), { timeout: 5000 });
  return element;
}

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe('DATA-A12-F21 an export written in slices', () => {
  it.each([
    ['array, indented', { format: 'json', jsonOptions: { space: 2 } }],
    ['array, one line', { format: 'json', jsonOptions: { space: 0 } }],
    ['grouped with metadata', { format: 'json', groupBy: 'team', jsonOptions: { shape: 'grouped', includeMeta: true, space: 4, dateFormat: 'epoch' } }],
    ['workbook', { format: 'xlsx', xlsxOptions: { autoWidth: true, outlineGroups: true, freezeHeader: true }, groupBy: 'team' }],
  ])('is the same file as in one step: %s', async (_name, options) => {
    const element = await mount();
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(Date.UTC(2025, 0, 1)) });
    await element.exportDataAsync({ ...options, items: [] } as never);
    const once = element.exportData(options as never)!;
    const sliced = (await element.exportDataAsync({ ...options, chunkSize: 100 } as never))!;
    expect(sliced.content.length).toBeGreaterThan(5000);
    expect(sliced.content).toBe(once.content);
  });

  it('asks for `xml:space` only where a space at an end would be lost (the schema does not declare it)', async () => {
    const element = await mount();
    element.data = [{ id: 1, team: ' led by a space', joined: 'two\nlines', pay: 'plain' }];
    await element.updateComplete;
    const sheet = new TextDecoder().decode((await element.exportDataAsync({ format: 'xlsx' }))!.bytes);
    expect(sheet).toContain('<t xml:space="preserve"> led by a space</t>');
    expect(sheet).toContain('<t>two\nlines</t>');
    expect(sheet).toContain('<t>plain</t>');
    expect(sheet.match(/xml:space/g)).toHaveLength(1);
  });
});

