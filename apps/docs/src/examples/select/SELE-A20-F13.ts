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
  'SELE-A20-F13',
  'Clearing recent entries',
  'Remove one entry with its cross or Delete, or clear them all.',
  {
    options: places,
    props: {
      showRecent: true,
      recentClearable: true,
      recentValues: ['lima', 'oslo'],
    },
    actions: {
      'clear recent': (el) => (el.clearRecent as () => void).call(el),
      'remove lima': (el) =>
        (el.removeRecent as (v: unknown) => void).call(el, 'lima'),
    },
    events: ['war-recent-change'],
  },
);
