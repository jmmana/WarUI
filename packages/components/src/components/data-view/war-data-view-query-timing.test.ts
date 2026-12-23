import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-view.js';
import type { WarDataView } from './war-data-view.js';

/** Holds the download of the local filter code until the test lets it go. */
const code = vi.hoisted(() => {
  let release!: () => void;
  const arrived = new Promise<void>((resolve) => (release = resolve));
  return { arrived, release };
});
vi.mock('./features/query.js', async (importOriginal) => {
  await code.arrived;
  const actual = await importOriginal<object>();
  // The loader reads these, and a mock refuses a name it does not have.
  return { styles: undefined, render: undefined, createController: undefined, ...actual };
});

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

describe('a server filter while the local filter code is late', () => {
  it('sends exactly one request with the last filter, without waiting for it', async () => {
    vi.useFakeTimers();
    const element = document.createElement('war-data-view') as WarDataView;
    const queries: { filter?: unknown }[] = [];
    element.keyField = 'id';
    element.remoteOperations = { filter: true };
    element.filterDebounce = 300;
    element.dataProvider = {
      load: ({ query }) => {
        queries.push({ ...query });
        return Promise.resolve([{ id: 1 }]);
      },
    };
    document.body.append(element);
    await element.updateComplete;
    await vi.advanceTimersByTimeAsync(0);
    queries.length = 0;

    element.filterExpression = { field: 'n', operator: 'contains', value: 'a' };
    element.filterExpression = { field: 'n', operator: 'eq', value: 'b' };
    await vi.advanceTimersByTimeAsync(400);
    expect(queries).toHaveLength(1);
    expect(queries[0]!.filter).toEqual({ field: 'n', operator: 'eq', value: 'b' });

    // When the code arrives it asks for another update: nothing is sent again.
    const update = vi.spyOn(element, 'requestUpdate');
    code.release();
    vi.useRealTimers();
    await vi.waitFor(() => expect(update).toHaveBeenCalledWith('filterExpression', undefined));
    await element.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 500));
    expect(queries).toHaveLength(1);
  });
});
