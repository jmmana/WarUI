import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A05-F05',
  'Info and help popover',
  'Contextual help with a close button.',
  {
    attributes: [
      ['variant', 'help'],
      ['icon', '?'],
      ['heading', 'About this field'],
      ['closable', true],
      ['content', 'Use the legal name of the company.'],
    ],
  },
);
