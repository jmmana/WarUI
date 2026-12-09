import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A02-F12',
  'Responsive placement',
  'Below the breakpoint the popover becomes a bottom sheet. The breakpoint here is wider than your window.',
  {
    attributes: [
      ['sheet-below', '100000'],
      ['closable', true],
      ['heading', 'Sheet'],
    ],
  },
);
