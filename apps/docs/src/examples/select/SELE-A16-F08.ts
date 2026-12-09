import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A16-F08',
  'Read-only',
  'Focusable, not editable.',
  {
    attributes: [
      ['readonly', true],
      ['default-value', 'apple'],
    ],
  },
);
