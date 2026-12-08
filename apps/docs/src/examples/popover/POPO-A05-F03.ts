import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A05-F03',
  'Confirmation popover',
  'Confirm or cancel; each choice is reported.',
  {
    attributes: [
      ['variant', 'confirm'],
      ['severity', 'danger'],
      ['heading', 'Delete file?'],
      ['content', 'This cannot be undone.'],
    ],
  },
);
