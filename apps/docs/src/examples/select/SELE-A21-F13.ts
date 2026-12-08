import { selectDemo, multi } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A21-F13',
  'Incompatible options',
  'Conflicting extras are disabled or replace each other.',
  {
    options: ['Sunroof', 'Roof rack', 'Heated seats'],
    attributes: [multi],
    props: { conflicts: [['Sunroof', 'Roof rack']] },
    actions: {
      replace: (el) => (el.conflictPolicy = 'replace'),
      disable: (el) => (el.conflictPolicy = 'disable'),
    },
    events: ['war-selection-replaced'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
