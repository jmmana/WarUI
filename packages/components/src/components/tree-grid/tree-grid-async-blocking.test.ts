import { afterEach, expect, test, vi } from 'vitest';
import { treeDelay, treeMake as make } from './tree-grid-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

test('async blocking validators stop a row commit', async () => {
  const columns = [
    {
      field: 'name',
      editable: true,
      asyncValidators: [() => Promise.resolve('name taken')],
    },
  ];
  const el = await make(
    { defaultExpandDepth: 9, columns, editMode: 'row' },
    [{ id: 'r1', name: 'East' }],
  );
  expect(el.startRowEdit('r1')).toBe(true);
  await el.updateComplete;
  const editor = el.shadowRoot!.querySelector<HTMLInputElement>('.editor')!;
  editor.value = 'West';
  editor.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  await el.updateComplete;
  const result = await el.commitRowEdit('r1');
  await treeDelay();
  expect(result).toBe(false);
  expect((el.getNodeById('r1')!.row as { name: string }).name).toBe('East');
});
