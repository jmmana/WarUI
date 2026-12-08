import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A01-F10',
  'Dividers and separators',
  'Dividers between parts can be hidden or restyled.',
  {
    attributes: [
      ['label', 'Price'],
      ['prefix', '$'],
      ['suffix', '.00'],
    ],
    setup: ({ g, button }) => {
      button('Toggle dividers', () => (g.noDividers = !g.noDividers));
      button('Dashed divider', () =>
        g.style.setProperty(
          '--war-input-group-divider',
          '2px dashed currentColor',
        ),
      );
    },
    code: "button('Toggle dividers', () => (g.noDividers = !g.noDividers));\nbutton('Dashed divider', () => g.style.setProperty('--war-input-group-divider', '2px dashed currentColor'));",
  },
);
