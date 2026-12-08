import { selectDemo } from '../../lib/select-demo-kit.js';

const sizes = ['XS', 'S', 'M', 'L', 'XL'];

export default selectDemo(
  'SELE-A20-F05',
  'Custom comparator',
  'Garment sizes follow their own order.',
  {
    options: ['XL', 'S', 'L', 'XS', 'M'],
    props: {
      sortComparator: (a: string, b: string) =>
        sizes.indexOf(a) - sizes.indexOf(b),
    },
    actions: {
      reverse: (el) => (el.sort = el.sort === 'desc' ? 'asc' : 'desc'),
    },
    state: (el) =>
      `order: ${(el.getSections() as { label: string; values: unknown[] }[]).map((s) => `${s.label || 'list'} [${s.values.join(', ')}]`).join(' | ')}`,
  },
);
