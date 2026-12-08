import { selectDemo } from '../../lib/select-demo-kit.js';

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
  'SELE-A20-F04',
  'Sort by field or accessor',
  'Order cities by population or founding year; missing values go last or first.',
  {
    options: places,
    props: { sortBy: 'population', sort: 'desc' },
    actions: {
      population: (el) => (el.sortBy = 'population'),
      founded: (el) => (el.sortBy = 'founded'),
      'missing first': (el) => (el.sortNulls = 'first'),
    },
    state: (el) =>
      `order: ${(el.getSections() as { label: string; values: unknown[] }[]).map((s) => `${s.label || 'list'} [${s.values.join(', ')}]`).join(' | ')}`,
  },
);
