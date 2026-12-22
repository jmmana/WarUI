import { afterEach, expect, test } from 'vitest';
import { transferListMake as make } from './transfer-test-kit.js';

afterEach(() => document.body.replaceChildren());
const gen = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ key: i, label: `Row ${i}` }));

test('TRAN-A06-F16 select-all across unloaded items counts total minus exclusions', async () => {
  const el = await make(
    { selectAllMode: 'all-matching', dataSource: undefined },
    gen(5),
  );
  el.selectAll('source');
  expect(el.getSelectionDescriptor()).toMatchObject({
    mode: 'all-matching',
    excludedKeys: [],
  });
  expect(el.selectedCount).toBe(5);
  const size = JSON.stringify(el.getSelectionDescriptor()).length;
  // Virtualised: the selection does not depend on the mounted rows, and rendering
  // all 5000 of them took most of the test's time limit on a busy machine.
  const big = await make(
    { selectAllMode: 'all-matching', virtualization: true },
    gen(5000),
  );
  big.selectAll('source');
  expect(JSON.stringify(big.getSelectionDescriptor()).length).toBe(size);
  expect(big.selectedCount).toBe(5000);
});
