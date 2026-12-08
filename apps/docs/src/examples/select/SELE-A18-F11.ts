import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A18-F11',
  'RTL layout mirroring',
  'In a right-to-left page chips, checks and the list mirror.',
  {
    attributes: [
      ['multiple', true],
      ['label', 'פרי'],
      ['placeholder', 'בחר'],
    ],
    options: ['תפוח', 'בננה', 'דובדבן'],
    props: { value: ['תפוח'] },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    setup: (el) => el.setAttribute('dir', 'rtl'),
  },
);
