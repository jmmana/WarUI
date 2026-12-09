import { describe, passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A08-F01',
  'Plain JavaScript usage',
  'Create the element, set properties and listen with DOM APIs.',
  {
    attributes: [
      ['revealable', true],
      ['name', 'password'],
    ],
    setup: ({ field, log }) =>
      field.addEventListener('war-change', () =>
        log(describe(field.diagnostics())),
      ),
    sources: {
      html: "const field = document.createElement('war-password-input');\nfield.addEventListener('war-change', () => field.diagnostics());\ndocument.body.append(field);",
    },
  },
);
