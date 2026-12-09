import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A03-F17',
  'Form library integration adapters',
  'A validator is a function, so any form library state can answer it.',
  {
    setup: ({ s, log, button }) => {
      const library = { isValid: false, errors: ['Name is required'] };
      s.validators = {
        cart: () => (library.isValid ? true : { errors: library.errors }),
      };
      button('Next', async () => {
        log(`moved: ${await s.next()}`);
      });
      button('Library says valid', () => {
        library.isValid = true;
      });
    },
    code: "const library = { isValid: false, errors: ['Name is required'] };\ns.validators = { cart: () => (library.isValid ? true : { errors: library.errors }) };\nbutton('Next', async () => { log(`moved: ${await s.next()}`); });\nbutton('Library says valid', () => { library.isValid = true; });",
  },
);
