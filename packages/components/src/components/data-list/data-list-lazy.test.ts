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

test('drag handlers arrive with reorderable and answer a drag start', async () => {
  const list = document.createElement('war-data-list') as WarDataList;
  list.items = [{ id: 'a' }, { id: 'b' }];
  list.itemKey = 'id';
  list.reorderable = true;
  const started = vi.fn();
  list.addEventListener('dragStart', started);
  document.body.append(list);
  await list.updateComplete;
  await vi.waitFor(() => {
    list.shadowRoot!.querySelector('[draggable="true"]')!.dispatchEvent(new Event('dragstart'));
    expect(started).toHaveBeenCalled();
  });
});
