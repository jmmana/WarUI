import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A02-F12',
  'Keyboard navigation inside the group',
  'Arrow keys move between parts at the text edge; focusOrder changes the order.',
  {
    attributes: [
      ['label', 'Date'],
      ['keyboard-navigation', true],
    ],
    setup: ({ g, button }) => {
      g.inputs = ['day', 'month', 'year'].map((name) => ({
        name,
        placeholder: name,
      }));
      button('Focus first', () => g.focusPart('day'));
      button('Reverse order', () => (g.focusOrder = ['year', 'month', 'day']));
    },
    code: "g.inputs = ['day', 'month', 'year'].map((name) => ({ name, placeholder: name }));\nbutton('Focus first', () => g.focusPart('day'));\nbutton('Reverse order', () => (g.focusOrder = ['year', 'month', 'day']));",
  },
);
