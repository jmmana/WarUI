import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A07-F09',
  'High contrast and forced colours',
  'Borders, focus and selection use system colours; forced colours mode applies the same.',
  {
    attributes: [
      ['label', 'Search'],
      ['theme', 'high-contrast'],
      ['suggestions', 'Apple; Apricot'],
      ['value', 'Ap'],
    ],
    actions: [
      [
        'High contrast',
        (box) => {
          box.theme = 'high-contrast';
        },
      ],
      [
        'Default',
        (box) => {
          box.theme = '';
        },
      ],
    ],
  },
);
