import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A07-F11',
  title:
    'Mobile virtual keyboard (visualViewport) safe-area & focus scroll-into-view',
  expected:
    'The sheet lifts above the virtual keyboard, keeps the safe area and returns afterwards.',
  props: { snapPoints: 'half:55%', adjustForKeyboard: true },
  body: (k) => [k.field('Type on a phone to raise the real keyboard')],
  inside: [
    [
      'Simulate keyboard',
      (s) => {
        s.keyboardInset = s.keyboardInset ? 0 : 170;
      },
    ],
  ],
});
