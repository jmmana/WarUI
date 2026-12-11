import { selectDemo, many } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A14-F04',
  'Variable row heights',
  'Rows are measured once rendered; the scroll position is corrected.',
  {
    options: many,
    attributes: [
      ['virtual', true],
      ['measure-items', true],
      ['estimated-item-height', 40],
    ],
    events: ['war-item-measured'],
  },
);
