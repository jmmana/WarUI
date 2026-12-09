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
  'SELE-A20-F07',
  'Selected-first ordering',
  'Chosen options move to the top, when the list opens or as you toggle.',
  {
    options: places,
    attributes: [multi],
    props: { selectedFirst: 'open', value: ['lima'] },
    actions: {
      live: (el) => (el.selectedFirst = 'live'),
      'on open': (el) => (el.selectedFirst = 'open'),
    },
    state: (el) =>
      `order: ${(el.getSections() as { label: string; values: unknown[] }[]).map((s) => `${s.label || 'list'} [${s.values.join(', ')}]`).join(' | ')}`,
  },
);
