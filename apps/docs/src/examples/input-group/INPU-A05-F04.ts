import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A05-F04',
  'Password with strength',
  'The meter and rule checklist update as you type.',
  {
    attributes: [
      ['label', 'New password'],
      ['pattern', 'password'],
      ['revealable', true],
    ],
  },
);
