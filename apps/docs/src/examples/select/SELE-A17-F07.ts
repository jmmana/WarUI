import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A17-F07',
  'Density Settings',
  'Compact or comfortable rows.',
  {
    attributes: [['density', 'compact']],
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: {
      Compact: (el) => (el.density = 'compact'),
      Comfortable: (el) => (el.density = 'comfortable'),
    },
  },
);
