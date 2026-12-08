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
  'SELE-A20-F12',
  'Local-only recent history',
  'History survives a reload through localStorage or your own adapter; nothing is sent anywhere.',
  {
    options: places,
    props: {
      showRecent: true,
      recentStorage: 'local',
      recentStorageKey: 'warui-demo-recent',
    },
    actions: {
      'simulate reload': (el) => {
        el.recentValues = [];
        const parent = el.parentElement!;
        el.remove();
        parent.prepend(el);
      },
    },
    state: (el) => `recent: ${JSON.stringify(el.recentValues)}`,
  },
);
