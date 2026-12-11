import { selectCreationAnnouncement } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A08-F25',
  'Screen reader announcements for creation',
  'Localizable live-region messages for each creation event.',
  {
    attributes: [['label', 'Screen reader announcements for creation']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify(
        ['created', 'duplicate', 'invalid', 'pending', 'failed'].map((e) =>
          selectCreationAnnouncement(e as 'created', 'tag'),
        ),
      ),
  },
);
