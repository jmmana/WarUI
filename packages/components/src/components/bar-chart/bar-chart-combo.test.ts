import { expect, it } from 'vitest';
import { alignZero, jitterAt, niceDomain } from './bar-chart-combo.js';
import { facetPanels } from './bar-chart-facets.js';
import { safeLinkUrl, sanitizeChartHtml } from './bar-chart-safe.js';

it('computes overlay domains and a repeatable jitter', () => {
  expect(niceDomain(0, 93)).toEqual([0, 100]);
  expect(alignZero([0, 10], 0.5)).toEqual([-10, 10]);
  expect(jitterAt(3, 1, 2)).toBe(jitterAt(3, 1, 2));
});

it('groups panels and sorts them by total', () => {
  const data = [
    { k: 'a', v: 1 },
    { k: 'b', v: 5 },
  ];
  const panels = facetPanels({
    data,
    field: 'k',
    valueKey: 'v',
    sort: 'total',
  });
  expect(panels.map((p) => p.name)).toEqual(['b', 'a']);
});

it('removes scripts, handlers and unsafe links', () => {
  const box = document.createElement('div');
  box.append(
    sanitizeChartHtml('<b onclick="x">a</b><script>y</script>', {
      tags: ['b', 'script'],
      attributes: ['onclick'],
    }),
  );
  expect(box.innerHTML).toBe('<b>a</b>');
  expect(safeLinkUrl('javascript:alert(1)')).toBeUndefined();
  expect(safeLinkUrl('/docs')).toBe('/docs');
});
