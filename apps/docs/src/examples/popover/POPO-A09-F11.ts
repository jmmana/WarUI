import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A09-F11',
  'Pseudo-locale and layout testing',
  'Built-in strings expand and are marked, so untranslated ones stand out.',
  {
    attributes: [
      ['pseudo-locale', true],
      ['variant', 'confirm'],
      ['heading', 'Delete report'],
      ['content', 'This cannot be undone.'],
    ],
  },
);
