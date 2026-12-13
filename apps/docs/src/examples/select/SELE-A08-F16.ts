import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A08-F16',
  'Creatable with grouped options',
  'Created entries gather under Your entries.',
  {
    options: plain,
    attributes: [
      ['creatable', true],
      ['multiple', true],
      ['created-group', 'Your entries'],
    ],
  },
);
