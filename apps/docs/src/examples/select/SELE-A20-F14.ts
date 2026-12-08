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
  'SELE-A20-F14',
  'Configurable section order',
  'Choose which shortcuts come first and whether options repeat.',
  {
    options: places,
    props: {
      showRecent: true,
      recentValues: ['rome'],
      pinnedValues: ['rome', 'bern'],
    },
    actions: {
      'recent first': (el) => (el.sectionOrder = ['recent', 'pinned', 'main']),
      'pinned first': (el) => (el.sectionOrder = ['pinned', 'recent', 'main']),
      repeat: (el) => (el.repeatInSections = !el.repeatInSections),
    },
    state: (el) =>
      `order: ${(el.getSections() as { label: string; values: unknown[] }[]).map((s) => `${s.label || 'list'} [${s.values.join(', ')}]`).join(' | ')}`,
  },
);
