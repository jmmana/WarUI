import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A04-F09',
  title: 'Local panel navigation',
  expected:
    'Open a panel inside the same sheet and go back; unknown ids change nothing.',
  body: (k) => [
    k.el(
      'div',
      { 'data-war-panel': 'main' },
      k.button('Details', () => k.sheet.push('details')),
      ' ',
      k.button('Unknown panel', () => k.log(`push: ${k.sheet.push('nope')}`)),
    ),
    k.el(
      'div',
      { 'data-war-panel': 'details' },
      'Details panel. Use the back arrow.',
    ),
  ],
});
