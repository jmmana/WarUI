import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A24-F06',
  'Sanitization guidance: URL schemes, styles and allowlists',
  'The moderate preset keeps https links and drops javascript: URLs.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
    },
    actions: [
      [
        'Moderate',
        (f) => ({
          html: f.sanitize(
            '<a href="javascript:alert(1)">x</a><a href="https://example.test">y</a>',
            'moderate',
          ),
        }),
      ],
    ],
  },
);
