import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A06-F08',
  'Imperative API',
  'Methods set, focus, validate and reset the group.',
  {
    attributes: [
      ['label', 'City'],
      ['required', true],
    ],
    setup: ({ g, log, button }) => {
      button('setValue', () => g.setValue('Cali'));
      button('focusPart', () => g.focusPart());
      button('validate', () => log(`valid ${g.validate()}`));
      button('clear', () => g.clear());
    },
    code: "button('setValue', () => g.setValue('Cali'));\nbutton('focusPart', () => g.focusPart());\nbutton('validate', () => log(`valid ${g.validate()}`));\nbutton('clear', () => g.clear());",
  },
);
