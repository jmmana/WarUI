import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A18-F06',
  'Locale-aware option sorting',
  'Swedish puts Ö after Z; German next to O.',
  {
    attributes: [
      ['label', 'Word'],
      ['sort', 'asc'],
      ['locale', 'sv'],
    ],
    options: ['Zebra', 'Öl', 'Orm'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: {
      Swedish: (el) => (el.locale = 'sv'),
      German: (el) => (el.locale = 'de'),
    },
  },
);
