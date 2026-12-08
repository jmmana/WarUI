import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A05-F07',
  title: 'Virtual keyboard fit',
  expected:
    'Show the keyboard (simulated inset): the sheet rises above it and returns when hidden.',
  props: { snapPoints: 'half:50%', adjustForKeyboard: true },
  body: (k) => [k.field('Message'), ...k.rows(8)],
  inside: [
    [
      'Show keyboard',
      (s) => {
        s.keyboardInset = 160;
      },
    ],
    [
      'Hide keyboard',
      (s) => {
        s.keyboardInset = 0;
      },
    ],
  ],
});
