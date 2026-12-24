import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-view.js';
import type { WarDataView } from './war-data-view.js';

async function mount(): Promise<WarDataView> {
  const element = document.createElement('war-data-view') as WarDataView;
  Object.assign(element, {
    keyField: 'id',
    stateOptions: {},
    rowColumns: [{ field: 'id' }, { field: 'name' }],
    data: [{ id: 1, name: 'a' }, { id: 2, name: 'b' }, { id: 3, name: 'c' }],
  });
  document.body.append(element);
  await vi.waitFor(() => expect(element.getExportRowCount()).toBe(3), { timeout: 5000 });
  return element;
}

const listen = (element: WarDataView, name: string): any[] => {
  const seen: unknown[] = [];
  element.addEventListener(`war-${name}`, (event) => seen.push((event as CustomEvent).detail));
  return seen;
};

const rows = (start: number, end: number) =>
  Array.from({ length: end - start }, (_, at) => ({ id: start + at, name: `n${start + at}` }));

const createSource = (failAt = -1, times = Infinity) => {
  let failed = 0;
  return {
    total: 5,
    fetchForExport: vi.fn(async ({ start, end }: { start: number; end: number }) => {
      if (start === failAt && failed++ < times) throw new Error('offline');
      return rows(start, end);
    }),
  };
};

afterEach(() => document.body.replaceChildren());

describe('DATA-A12-F21 long export', () => {
  it('writes CSV to a stream part by part, the same text as without one', async () => {
    const element = await mount();
    const parts: string[] = [];
    const writable = new WritableStream<string>({ write: (text) => void parts.push(text) });
    const options = { chunkSize: 2, source: createSource() } as never;
    const kept = await element.exportDataAsync(options);
    const streamed = await element.exportDataAsync({ chunkSize: 2, source: createSource(), writable } as never);
    expect(parts.length).toBe(3);
    expect(parts.join('')).toBe(kept!.content);
    expect([streamed!.content, streamed!.rowCount]).toEqual(['', 5]);
    await vi.waitFor(() => expect(element.renderRoot.textContent).toContain('Exported 5 rows'));
  });

  it('writes the same text in a worker, and on this thread when a worker cannot be had', async () => {
    const element = await mount();
    const data = [{ id: 1, name: '=a,"b"' }, { id: 2, name: { deep: [1] } }, { id: 3, name: new Date(0) }];
    element.data = data;
    await element.updateComplete;
    const plain = await element.exportDataAsync({ values: 'raw' } as never);
    class Fake {
      static made = 0;
      onmessage?: (event: { data: string[] }) => void;
      onerror?: (event: { preventDefault(): void }) => void;
      constructor() {
        Fake.made++;
      }
      postMessage(): void {
        queueMicrotask(() => this.onerror!({ preventDefault: () => {} }));
      }
      terminate(): void {}
    }
    vi.stubGlobal('Worker', Fake);
    const failed = await element.exportDataAsync({ values: 'raw', useWorker: true, chunkSize: 2 } as never);
    vi.stubGlobal('Worker', undefined);
    const none = await element.exportDataAsync({ values: 'raw', useWorker: true } as never);
    vi.unstubAllGlobals();
    expect([Fake.made, failed!.content, none!.content]).toEqual([1, plain!.content, plain!.content]);
  });

  it('retries a failed part, then reports it and answers the partial rows only when asked', async () => {
    const element = await mount();
    const errors = listen(element, 'export-error');
    const retried = createSource(2, 1);
    const whole = await element.exportDataAsync({ chunkSize: 2, source: retried, retry: { attempts: 2, delayMs: 1 } } as never);
    expect([whole!.rowCount, errors.length]).toEqual([5, 0]);
    await expect(element.exportDataAsync({ chunkSize: 2, source: createSource(2) } as never)).rejects.toThrow('offline');
    const part = await element.exportDataAsync({ chunkSize: 2, source: createSource(2), partialOnError: true } as never);
    expect([part!.rowCount, part!.partial]).toEqual([2, true]);
    expect(errors.map((error) => [error.done, error.message])).toEqual([[2, 'offline'], [2, 'offline']]);
  });

  it('cancels at once, even when the source never answers, and says so', async () => {
    const element = await mount();
    const cancelled = listen(element, 'export-cancelled');
    const controller = new AbortController();
    const source = { total: 5, fetchForExport: () => new Promise<never>(() => {}) };
    const running = element.exportDataAsync({ source, signal: controller.signal } as never);
    setTimeout(() => controller.abort(), 10);
    await expect(running).rejects.toThrow('cancelled');
    expect(cancelled).toEqual([{ done: 0, total: 5 }]);
    await vi.waitFor(() => expect(element.renderRoot.textContent).toContain('Export cancelled'));
  });
});
