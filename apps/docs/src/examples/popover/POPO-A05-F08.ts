import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A05-F08',
  'Notifications and rich toasts near anchors',
  'The notice closes after 4 s and waits while you hover it.',
  {
    attributes: [
      ['variant', 'notice'],
      ['auto-close', '4000'],
      ['severity', 'success'],
      ['announce', 'polite'],
      ['content', 'Saved to the cloud.'],
    ],
  },
);
