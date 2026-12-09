import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A03-F21',
  'Localized validation messages and formatter',
  'Validators can answer in the language of the stepper.',
  {
    setup: ({ s, log, button }) => {
      s.validators = {
        cart: () =>
          s.language.startsWith('es')
            ? 'El carrito está vacío'
            : 'The cart is empty',
      };
      for (const locale of ['en', 'es'])
        button(locale, async () => {
          s.locale = locale;
          await s.updateComplete;
          await s.next();
          log(s.getErrors()[0]?.message);
        });
    },
    code: "s.validators = { cart: () => (s.language.startsWith('es') ? 'El carrito está vacío' : 'The cart is empty') };\nfor (const locale of ['en', 'es']) button(locale, async () => { s.locale = locale; await s.updateComplete; await s.next(); log(s.getErrors()[0]?.message); });",
  },
);
