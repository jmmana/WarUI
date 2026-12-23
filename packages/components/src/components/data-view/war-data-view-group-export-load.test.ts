/** DATA-A05 F22 the export of every page of server groups, from the component entry alone. */
import { afterEach, describe, expect, it } from 'vitest';
import './war-data-view.js';
import { handleUntil, createList, getRowKeys, getHeadingKeys, getEvents } from './groups-test-fixture.js';

afterEach(() => {
  document.body.replaceChildren();
});

describe('F22 export of server groups', () => {
  const createServer = () => {
    const asked: number[] = [];
    return {
      asked,
      source: {
        getGroups: () => Promise.resolve([{ key: 'api', count: 5 }]),
        getGroupItems: (_: string[], { offset, limit }: { offset: number; limit: number }) => {
          asked.push(offset);
          return Promise.resolve(Array.from({ length: Math.min(limit, 5 - offset) }, (_item, i) => ({ id: offset + i })));
        },
      },
    };
  };

  it('asks for every page of server groups and reports progress', async () => {
    const api = createServer();
    const view = createList({ groupDataSource: api.source, groupPageSize: 2 });
    const progress = getEvents(view, 'group-export-progress');
    await handleUntil(() => getHeadingKeys(view).length === 1, 'header');
    expect(view.exportGroupedView({ format: 'csv' }).split('\r\n')).toHaveLength(2);
    const csv = await view.exportAllGroups({ format: 'csv' });
    expect(csv.split('\r\n')).toHaveLength(7);
    expect(api.asked).toEqual([0, 2, 4]);
    expect(progress.map((step) => step['loaded'])).toEqual([2, 4, 5]);
    expect(progress[0]!['total']).toBe(5);
    await handleUntil(() => view.shadowRoot!.textContent.includes('Export ready: 5 rows'), 'announced');
    expect(getRowKeys(view)).toHaveLength(0);
  });

  it('stops when cancelled', async () => {
    const api = createServer();
    const view = createList({ groupDataSource: api.source, groupPageSize: 2 });
    const stop = new AbortController();
    view.addEventListener('war-group-export-progress', () => stop.abort());
    const failed = await view.exportAllGroups({ format: 'json', signal: stop.signal }).then(
      () => '',
      (error: Error) => error.name,
    );
    expect(failed).toBe('AbortError');
    expect(api.asked).toEqual([0]);
  });
});
