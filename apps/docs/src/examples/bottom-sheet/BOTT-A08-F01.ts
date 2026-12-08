import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A08-F01',
  title: 'Semantic --war-sheet-* CSS custom property token architecture',
  expected:
    'Every colour and size comes from a --war-sheet-* property; an invalid value falls back to the default.',
  inside: [
    [
      'Set tokens',
      (s) => {
        s.style.setProperty('--war-sheet-background', '#fef3c7');
        s.style.setProperty('--war-sheet-color', '#451a03');
        s.style.setProperty('--war-sheet-radius', '2rem');
      },
    ],
    [
      'Invalid value',
      (s) => {
        s.style.setProperty('--war-sheet-radius', 'banana');
      },
    ],
    ['Reset', (s) => s.removeAttribute('style')],
  ],
});
