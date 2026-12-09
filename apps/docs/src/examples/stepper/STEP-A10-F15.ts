import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A10-F15',
  'Zero-Runtime, CSP-Safe Styling',
  'Styles are constructed stylesheets with no style tags.',
  {
    setup: ({ s, log, button }) => {
      button('Count', () =>
        log(
          `${s.shadowRoot!.querySelectorAll('style').length} style tags, ${s.shadowRoot!.adoptedStyleSheets.length} adopted sheets`,
        ),
      );
    },
    code: "button('Count', () => log(`${s.shadowRoot!.querySelectorAll('style').length} style tags, ${s.shadowRoot!.adoptedStyleSheets.length} adopted sheets`));",
  },
);
