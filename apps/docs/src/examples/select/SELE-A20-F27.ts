import { selectDemo, multi } from '../../lib/select-demo-kit.js';

const places = [
  { value: 'rome', label: 'Rome', population: 2.8, founded: -753 },
  {
    value: 'oslo',
    label: 'Oslo',
    population: 0.7,
    founded: 1040,
    closed: true,
  },
  { value: 'lima', label: 'Lima', population: 10, founded: 1535 },
  { value: 'bern', label: 'Bern', founded: 1191 },
];

export default selectDemo(
  'SELE-A20-F27',
  'Programmatic ordering API',
  'Read the order and move chosen values from code.',
  {
    options: places,
    attributes: [multi],
    props: { value: ['rome', 'lima'] },
    actions: {
      swap: (el) =>
        (el.reorderValues as (a: number, b: number) => void).call(el, 1, 0),
      sort: (el) => (el.sort = 'asc'),
    },
    state: (el) =>
      `order: ${(el.getSections() as { label: string; values: unknown[] }[]).map((s) => `${s.label || 'list'} [${s.values.join(', ')}]`).join(' | ')}`,
  },
);
