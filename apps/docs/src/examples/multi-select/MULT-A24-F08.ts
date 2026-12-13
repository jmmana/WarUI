import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A24-F08',
  'Strict Content Security Policy compatibility',
  'Styles are static, adopted or in the shadow root, so a strict style-src needs no inline styles.',
  [['csp-nonce', '']],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
    },
    actions: [
      [
        'Stylesheets',
        (f) => ({ adopted: f.shadowRoot?.adoptedStyleSheets.length ?? 0 }),
      ],
    ],
  },
);
