import { expect, it } from 'vitest';
import { createGrid } from './create-grid.js';
import type {
  ResponseDiscarded,
  WindowRequest,
  WindowResult,
} from './remote.js';

type Row = { id: number; v: number };
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
const rowsFor = (start: number, end: number, v: number): Row[] =>
  Array.from({ length: end - start }, (_, i) => ({ id: start + i, v }));

function make() {
  const calls: {
    request: WindowRequest;
    resolve: (r: WindowResult<Row>) => void;
  }[] = [];
  const api = createGrid<Row>({
    batching: 'sync',
    rows: [],
    columns: [{ id: 'id', field: 'id' }],
    rowModel: 'remote',
    remoteSource: {
      fetchWindow: (request) =>
        new Promise<WindowResult<Row>>((resolve) =>
          calls.push({ request, resolve }),
        ),
    },
  });
  const discarded: ResponseDiscarded[] = [];
  api.on('responseDiscarded', (event) => discarded.push(event));
  return { api, calls, discarded };
}

it('tags requests and discards a late response from an older model', async () => {
  const { api, calls, discarded } = make();
  api.requestWindow(0, 5);
  api.setSort([{ columnId: 'id', direction: 'desc' }]);
  api.requestWindow(0, 5);
  expect(calls[1]!.request.modelVersion).toBeGreaterThan(
    calls[0]!.request.modelVersion,
  );
  expect(calls[1]!.request.sequence).toBeGreaterThan(
    calls[0]!.request.sequence,
  );
  calls[1]!.resolve({ rows: rowsFor(0, 5, 2), totalCount: 5 });
  await settle();
  calls[0]!.resolve({ rows: rowsFor(0, 5, 1), totalCount: 5 });
  await settle();
  expect(api.getRemoteRow(0)?.v).toBe(2);
  expect(discarded).toEqual([
    {
      requestId: calls[0]!.request.requestId,
      startIndex: 0,
      endIndex: 5,
      reason: 'staleModel',
    },
  ]);
});

it('discards a response with an older dataVersion than the cached data', async () => {
  const { api, calls, discarded } = make();
  api.requestWindow(0, 5);
  calls[0]!.resolve({ rows: rowsFor(0, 5, 1), totalCount: 10, dataVersion: 5 });
  await settle();
  api.requestWindow(5, 10);
  calls[1]!.resolve({
    rows: rowsFor(5, 10, 0),
    totalCount: 10,
    dataVersion: 3,
  });
  await settle();
  expect(api.getRemoteRow(5)).toBeUndefined();
  expect(discarded.map((d) => d.reason)).toEqual(['staleData']);
  api.requestWindow(5, 10);
  calls[2]!.resolve({
    rows: rowsFor(5, 10, 1),
    totalCount: 10,
    dataVersion: 5,
  });
  await settle();
  expect(api.getRemoteRow(5)?.v).toBe(1);
  expect(discarded).toHaveLength(1);
});

it('emits nothing for a response that is still current', async () => {
  const { api, calls, discarded } = make();
  api.requestWindow(0, 5);
  calls[0]!.resolve({ rows: rowsFor(0, 5, 1), totalCount: 5 });
  await settle();
  expect(api.getRemoteRow(4)?.v).toBe(1);
  expect(discarded).toEqual([]);
});
