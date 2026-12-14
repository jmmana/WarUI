import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A17-F21',
  'Zero runtime CSS-in-JS and SSR-safe styles',
  'All styling is static CSS in the shadow root, so a strict style-src policy is satisfied.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 30 }, (_, i) => `Option ${i + 1}`);
      f.value = ['Option 2', 'Option 3'];
    },
    actions: [
      [
        'Stylesheets',
        (f) => ({
          adopted: f.shadowRoot?.adoptedStyleSheets.length ?? 0,
          styleTags: f.shadowRoot?.querySelectorAll('style').length ?? 0,
        }),
      ],
    ],
  },
);
