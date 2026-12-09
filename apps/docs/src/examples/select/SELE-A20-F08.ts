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
  'SELE-A20-F08',
  'Disabled options placement',
  'Unavailable choices stay in place or move to the end.',
  {
    options: places,
    props: { optionDisabled: 'closed', disabledPosition: 'end' },
    actions: {
      inline: (el) => (el.disabledPosition = 'inline'),
      end: (el) => (el.disabledPosition = 'end'),
    },
    state: (el) =>
      `order: ${(el.getSections() as { label: string; values: unknown[] }[]).map((s) => `${s.label || 'list'} [${s.values.join(', ')}]`).join(' | ')}`,
  },
);
