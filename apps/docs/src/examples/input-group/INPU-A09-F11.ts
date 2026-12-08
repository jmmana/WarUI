import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A09-F11',
  'Pseudo-locale and layout testing',
  'The pseudo-locale lengthens built-in strings to test layouts.',
  {
    attributes: [
      ['label', 'Pseudo'],
      ['clearable', true],
      ['copyable', true],
      ['required', true],
    ],
    setup: ({ g, button }) => {
      button('Toggle pseudo-locale', () => (g.pseudoLocale = !g.pseudoLocale));
      button('Validate', () => g.validate());
    },
    code: "button('Toggle pseudo-locale', () => (g.pseudoLocale = !g.pseudoLocale));\nbutton('Validate', () => g.validate());",
  },
);
