// @vitest-environment node
import { expect, test } from 'vitest';

test('TREE-A14-F15 the package imports on a server and renders deterministic markup without DOM', async () => {
  expect(typeof document).toBe('undefined');
  expect(typeof window).toBe('undefined');
  await import('./exports.js');
  const { treeRenderToStaticMarkup, treeSsrId } = await import('./tree-ssr.js');
  const data = [
    {
      id: 'a',
      name: 'Alpha <b>',
      children: [
        { id: 'a1', name: 'One' },
        { id: 'a2', name: 'Two' },
      ],
    },
    { id: 'b', name: 'Beta' },
  ];
  const options = {
    data,
    columns: [{ field: 'name', header: 'Name' }],
    defaultExpandDepth: 1,
    idSeed: 'app',
  };
  const a = treeRenderToStaticMarkup(options);
  const b = treeRenderToStaticMarkup(options);
  expect(a).toBe(b);
  expect(a).toContain('role="treegrid"');
  expect(a).toContain('aria-level="2"');
  expect(a).toContain('Alpha &lt;b&gt;');
  expect(a).toContain(`id="${treeSsrId('app', 'row', 'a1')}"`);
  expect(a.match(/data-key=/g)).toHaveLength(4);
  // ssrRowCount limits the rows but keeps the real row count in aria-rowcount
  const few = treeRenderToStaticMarkup({ ...options, ssrRowCount: 2 });
  expect(few.match(/data-key=/g)).toHaveLength(2);
  expect(few).toContain('aria-rowcount="5"');
  // ids are the same for another run with the same seed and differ per seed
  expect(treeRenderToStaticMarkup({ ...options, idSeed: 'other' })).not.toBe(a);
});
