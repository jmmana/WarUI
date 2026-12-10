import { describe, expect, it } from 'vitest';
import {
  mapFirestoreDocuments,
  mapSheetsRange,
  writeProviderEdit,
} from './provider-connectors.js';

const edit = { key: '3', field: 'qty', value: 7 };

describe('provider connectors', () => {
  it('maps a Sheets range with a header row', () => {
    const rows = mapSheetsRange([['name', 'qty'], ['Ada', 1], ['Bob']], 1);
    expect(rows).toEqual([
      { key: '2', row: { name: 'Ada', qty: 1 } },
      { key: '3', row: { name: 'Bob', qty: null } },
    ]);
    expect(mapSheetsRange([])).toEqual([]);
  });
  it('maps Firestore documents keyed by document id', () => {
    expect(mapFirestoreDocuments([{ id: 'd1', data: { n: 1 } }])).toEqual([
      { key: 'd1', row: { id: 'd1', n: 1 } },
    ]);
  });
  it('reports accepted and rejected writes', async () => {
    const sent: unknown[] = [];
    const ok = await writeProviderEdit(
      edit,
      () => Promise.resolve({ token: 't' }),
      (e, c) => {
        sent.push([e.key, c.token]);
        return Promise.resolve();
      },
    );
    expect(ok.state).toBe('accepted');
    expect(sent).toEqual([['3', 't']]);
    const none = await writeProviderEdit(
      edit,
      () => Promise.resolve(undefined),
      () => Promise.resolve(),
    );
    expect(none).toMatchObject({ state: 'rejected', reason: 'No credentials' });
    const failed = await writeProviderEdit(
      edit,
      () => Promise.resolve({ token: 't' }),
      () => Promise.reject(new Error('quota')),
    );
    expect(failed).toMatchObject({ state: 'rejected', reason: 'quota' });
  });
});
