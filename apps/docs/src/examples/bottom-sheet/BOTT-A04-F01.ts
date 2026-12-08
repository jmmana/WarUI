import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A04-F01',
  title: 'Standard header and body',
  expected:
    'The title sits above the description; removing the description leaves no gap and the body is kept.',
  props: { heading: 'Order 42', description: 'Ships tomorrow.' },
  body: (k) => [k.field('Body input')],
  inside: [
    [
      'Remove description',
      (s) => {
        s.description = '';
      },
    ],
    [
      'Rename',
      (s) => {
        s.heading = 'Order 43';
      },
    ],
  ],
});
