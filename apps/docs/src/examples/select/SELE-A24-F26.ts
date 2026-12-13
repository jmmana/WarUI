import { announceSelectEdit } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F26',
  'Assistive Technology Announcements for Editing and Filtering',
  'Edit and filter changes are announced.',
  {
    attributes: [
      ['label', 'Assistive Technology Announcements for Editing and Filtering'],
    ],
    options: ['One', 'Two', 'Three'],
    state: () => `announceSelectEdit('City', 'Lima', 'committed')`,
  },
);
