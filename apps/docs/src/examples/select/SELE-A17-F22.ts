import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A17-F22',
  'RTL and Logical Property Styling',
  'Right to left mirrors chips, checks, arrow and popup through logical properties.',
  {
    attributes: [
      ['label', 'المدينة'],
      ['multiple', true],
    ],
    options: ['القاهرة', 'عمّان', 'بيروت', 'الرياض'],
    props: { value: ['القاهرة', 'عمّان'] },
    setup: (el) => (el.dir = 'rtl'),
    actions: {
      rtl: (el) => (el.dir = 'rtl'),
      ltr: (el) => (el.dir = 'ltr'),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
