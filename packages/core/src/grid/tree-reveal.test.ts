import { expect, it } from 'vitest';
import { createTreeReveal } from './tree-reveal.js';

const nodes = [
  { id: 'a', parentId: null },
  { id: 'b', parentId: 'a', lazy: true },
  { id: 'c', parentId: 'b' },
  { id: 'd', parentId: null },
];
const make = (extra = {}) => {
  const log: string[] = [];
  const reveal = createTreeReveal({
    nodes: () => nodes,
    expand: (id) => log.push('expand ' + id),
    loadChildren: (id) => Promise.resolve(void log.push('load ' + id)),
    scrollTo: (id, pos) => void log.push(`scroll ${id} ${pos}`),
    focus: (id) => void log.push('focus ' + id),
    select: (id) => void log.push('select ' + id),
    ...extra,
  });
  return { reveal, log };
};
it('expands ancestors, loads lazy children, scrolls, focuses and selects', async () => {
  const { reveal, log } = make();
  await reveal.scrollToItem('c', {
    position: 'center',
    focus: true,
    select: true,
  });
  expect(log).toEqual([
    'expand a',
    'expand b',
    'load b',
    'scroll c center',
    'focus c',
    'select c',
  ]);
});
it('accepts an index path and rejects a missing item', async () => {
  const { reveal, log } = make();
  await reveal.scrollToItem([0, 0, 0]);
  expect(log).toContain('scroll c top');
  await expect(reveal.scrollToItem('zz')).rejects.toThrow('missing');
  await expect(reveal.scrollToItem([5])).rejects.toThrow('missing');
});
it('rejects filtered items unless the filter may be cleared, and the older request when superseded', async () => {
  let filtered = true;
  const { reveal } = make({
    isFiltered: () => filtered,
    clearFilter: () => void (filtered = false),
  });
  await expect(reveal.scrollToItem('d')).rejects.toThrow('filtered');
  await reveal.scrollToItem('d', { clearFilter: true });
  const slow = make({
    loadChildren: () => new Promise<void>((r) => setTimeout(r, 10)),
  });
  const first = slow.reveal.scrollToItem('c');
  const second = slow.reveal.scrollToItem('d');
  await expect(first).rejects.toThrow('superseded');
  await second;
});
