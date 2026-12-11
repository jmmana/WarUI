import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A22-F24',
  'Strict CSP and Trusted Types compatibility',
  'No eval or inline scripts; styles are constructable and option text is rendered as text.',
  [],
  {
    actions: [
      [
        'Injected nodes',
        (f) => f.shadowRoot?.querySelectorAll('[role=option] img').length,
      ],
    ],
    setup: (f) => {
      f.options = ['<img src=x onerror=alert(1)>'];
    },
  },
);
