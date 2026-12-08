import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A07-F08',
  'Tooltips and hover content',
  'Details appear on hover and on keyboard focus, and can be dismissed with Escape.',
  {
    attributes: [
      ['variant', 'tooltip'],
      ['trigger', 'hover focus'],
      ['content', 'Last synced 2 minutes ago'],
    ],
  },
);
