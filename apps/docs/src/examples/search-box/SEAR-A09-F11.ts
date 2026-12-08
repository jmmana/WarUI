import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A09-F11',
  'Pseudo-locale and layout testing',
  'Library texts are accented and longer; unmarked text is not translated.',
  {
    attributes: [
      ['label', 'This host label stays unmarked'],
      ['pseudo-locale', true],
      ['value', 'x'],
      ['result-count', '3'],
      ['submit-button', true],
    ],
    actions: [
      [
        'Pseudo on',
        (box) => {
          box.pseudoLocale = true;
        },
      ],
      [
        'Pseudo off',
        (box) => {
          box.pseudoLocale = false;
        },
      ],
    ],
  },
);
