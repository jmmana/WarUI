import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A08-F09',
  'Typography and number styling',
  'Fonts and a font scale change the text.',
  {
    attributes: [
      ['label', 'Total'],
      ['prefix', '\u20ac'],
    ],
    setup: ({ g, button }) => {
      button('Larger', () => (g.fontScale = 1.4));
      button('Monospace digits', () =>
        g.style.setProperty(
          '--war-input-group-font-family',
          'ui-monospace, monospace',
        ),
      );
    },
    code: "button('Larger', () => (g.fontScale = 1.4));\nbutton('Monospace digits', () => g.style.setProperty('--war-input-group-font-family', 'ui-monospace, monospace'));",
  },
);
