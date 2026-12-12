import { selectGridKeyOwner } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F06',
  'Keyboard Ownership Handoff',
  'The grid owns navigation keys, the select owns them while it is open.',
  {
    attributes: [['label', 'Keyboard Ownership Handoff']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `ArrowDown open: ${selectGridKeyOwner('ArrowDown', { editing: true, open: true })}, closed: ${selectGridKeyOwner('ArrowDown', { editing: false, open: false })}`,
  },
);
