import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A08-F13',
  'Visual distinction of created options',
  'Type a new name and press Enter: it carries a New badge.',
  {
    options: plain,
    attributes: [
      ['creatable', true],
      ['multiple', true],
      ['created-badge', 'New'],
    ],
  },
);
