import { selectDemo, multi } from '../../lib/select-demo-kit.js';

const levels = [
  { value: 1, label: 'Level 1' },
  { value: 2, label: 'Level 2', requires: 1 },
  { value: 3, label: 'Level 3', requires: 2 },
];

export default selectDemo(
  'SELE-A21-F17',
  'Prerequisite options',
  'Level 3 brings levels 1 and 2; or is blocked until you have them.',
  {
    options: levels,
    attributes: [multi],
    actions: {
      block: (el) => (el.requiresPolicy = 'block'),
      'auto select': (el) => (el.requiresPolicy = 'select'),
    },
    events: ['war-selection-rejected'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
