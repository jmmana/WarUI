import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A05-F02',
  'Case sensitivity',
  'Toggle case-sensitive and search "york".',
  {
    attributes: [['searchable', true]],
    options: cities,
    actions: {
      'Toggle case sensitive': (e) => {
        e.caseSensitive = !e.caseSensitive;
      },
    },
    state: (e) => `caseSensitive: ${String(e.caseSensitive)}`,
  },
);
