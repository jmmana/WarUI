import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A04-F10',
  'Scroll lock and background behaviour',
  'While open the page cannot scroll and is dimmed.',
  {
    attributes: [
      ['lock-scroll', true],
      ['backdrop', true],
      ['closable', true],
      ['heading', 'Locked'],
    ],
  },
);
