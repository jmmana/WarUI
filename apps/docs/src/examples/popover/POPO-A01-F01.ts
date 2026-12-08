import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A01-F01',
  'Click trigger',
  'Click, Enter or Space toggles the panel; the button reports aria-expanded.',
  { attributes: [['trigger', 'click']] },
);
