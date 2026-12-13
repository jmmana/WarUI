import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A08-F14',
  'Editing created tokens',
  'Press Backspace on the empty input to edit the last token.',
  {
    options: plain,
    attributes: [
      ['creatable', true],
      ['multiple', true],
      ['edit-last-on-backspace', true],
    ],
  },
);
