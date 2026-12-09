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
  'SELE-A20-F25',
  'Active option kept on reorder',
  'Re-sorting keeps the same option active unless you ask for a reset.',
  {
    options: places,
    actions: {
      'highlight Lima': (el) => {
        el.show();
        setTimeout(() =>
          (el.setActiveOption as (v: unknown) => void).call(el, 'lima'),
        );
      },
      're sort': (el) => (el.sort = el.sort === 'asc' ? 'desc' : 'asc'),
      'reset instead': (el) => (el.resetActiveOnReorder = true),
    },
    state: (el) =>
      `active: ${JSON.stringify((el.getActiveOption as () => unknown).call(el))}`,
  },
);
