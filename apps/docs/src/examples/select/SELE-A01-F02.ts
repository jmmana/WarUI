import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A01-F02',
  'Default value',
  'default-value preselects Cherry and Reset returns to it.',
  {
    attributes: [['default-value', 'cherry']],
    actions: { Reset: (e) => e.reset() },
    state: (e) => `value: ${JSON.stringify(e.value)}`,
  },
);
