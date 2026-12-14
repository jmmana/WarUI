import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A24-F05',
  'Opt-in HTML option templates with a required sanitizer hook',
  'sanitize applies an allowlist before any template HTML is used.',
  [['render-mode', 'text']],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
    },
    actions: [
      [
        'Sanitize',
        (f) => ({
          html: f.sanitize('<b onclick="x()">bold</b><script>bad()</script>'),
        }),
      ],
    ],
  },
);
