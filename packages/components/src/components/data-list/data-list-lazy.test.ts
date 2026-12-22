import { afterEach, expect, test, vi } from 'vitest';
import './war-data-list.js';
import type { WarDataList } from './war-data-list.js';

afterEach(() => {
  document.body.innerHTML = '';
});

test('a patch applied before the streaming feature loads still takes effect', async () => {
  const list = document.createElement('war-data-list') as WarDataList;
  list.items = [{ id: 'a' }];
  list.itemKey = 'id';
  document.body.append(list);
  await list.updateComplete;
  list.applyPatch([{ type: 'add', key: 'b', item: { id: 'b' } }]);
  await vi.waitFor(() =>
    expect((list as unknown as { rawItems: unknown[] }).rawItems).toHaveLength(
      2,
    ),
  );
});
