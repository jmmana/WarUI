import { selectDemo } from '../../lib/select-demo-kit.js';

const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export default selectDemo(
  'SELE-A12-F14',
  'Shift+Arrow and Shift+Click range selection',
  'Click one month, then Shift+Click another to select everything between them; Shift+Arrow extends the selection from the keyboard.',
  {
    attributes: [
      ['label', 'Months'],
      ['multiple', true],
      ['open', true],
    ],
    options: months,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: { Clear: (el) => el.clear() },
  },
);
