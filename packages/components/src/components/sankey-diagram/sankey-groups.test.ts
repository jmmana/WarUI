import { afterEach, expect, it } from 'vitest';
import { WarSankeyDiagram } from './war-sankey-diagram.js';

const nodes = [
  { id: 'A', group: 'Src' },
  { id: 'B', group: 'Mid' },
  { id: 'C', group: 'Mid' },
  { id: 'D', group: 'End' },
];
const data = [
  { source: 'A', target: 'B', value: 6 },
  { source: 'A', target: 'C', value: 4 },
  { source: 'B', target: 'C', value: 2 },
  { source: 'B', target: 'D', value: 6 },
  { source: 'C', target: 'D', value: 6 },
];
async function mount(props: Partial<WarSankeyDiagram> = {}) {
  const el = new WarSankeyDiagram();
  Object.assign(el, { data, nodes, noAnimation: true }, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
afterEach(() => document.body.replaceChildren());

it('SANK-A02-F10 collapses a group into one node and hides its inner flows', async () => {
  const el = await mount({ collapsed: ['Mid'] });
  const ids = el
    .getLayout()
    .nodes.map((n) => n.key)
    .sort();
  expect(ids).toEqual(['A', 'D', 'group:Mid']);
  expect(
    el.getLinks().every((l) => !(l.source === 'B' && l.target === 'C')),
  ).toBe(true);
  expect(
    el
      .getLinks()
      .filter((l) => l.target === 'group:Mid')
      .reduce((t, l) => t + l.value, 0),
  ).toBe(10);
});

it('SANK-A04-F03 expand() and collapse() reshape the diagram; expandable opens on activation', async () => {
  const el = await mount({ collapsed: ['Mid'], expandable: true });
  el.expand('Mid');
  await el.updateComplete;
  expect(el.getLayout().nodes).toHaveLength(4);
  el.collapse('Mid');
  await el.updateComplete;
  expect(el.getLayout().nodes).toHaveLength(3);
});

it('SANK-A04-F11 selectRange needs brush and selects touched nodes', async () => {
  const el = await mount();
  expect(el.selectRange([0, 0], [9999, 9999])).toEqual([]);
  el.brush = true;
  await el.updateComplete;
  const keys = el.selectRange([0, 0], [9999, 9999]);
  expect(keys.sort()).toEqual(['A', 'B', 'C', 'D']);
  expect(el.selected.sort()).toEqual(['A', 'B', 'C', 'D']);
  expect(el.selectRange([-50, -50], [-10, -10])).toEqual([]);
});
