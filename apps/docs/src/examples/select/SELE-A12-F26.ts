import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A12-F26',
  'Right-to-left keyboard mapping',
  'In right-to-left, the arrows move to the chip you see in that direction.',
  {
    attributes: [
      ['label', 'المهارات'],
      ['multiple', true],
    ],
    options: ['تصميم', 'برمجة', 'اختبار', 'توثيق'],
    props: { value: ['تصميم', 'برمجة', 'اختبار'] },
    setup: (el) => (el.dir = 'rtl'),
    actions: {
      rtl: (el) => (el.dir = 'rtl'),
      ltr: (el) => (el.dir = 'ltr'),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
