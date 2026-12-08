import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A08-F03',
  'High-contrast theme',
  'The high-contrast theme thickens borders and focus.',
  {
    attributes: [
      ['label', 'Contrast'],
      ['prefix', '$'],
    ],
    setup: ({ g, button }) => {
      button(
        'High contrast',
        () =>
          (g.theme = g.theme === 'high-contrast' ? 'auto' : 'high-contrast'),
      );
    },
    code: "button('High contrast', () => (g.theme = g.theme === 'high-contrast' ? 'auto' : 'high-contrast'));",
  },
);
