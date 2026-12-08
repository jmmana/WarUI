import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A01-F01',
  title: 'Modal presentation',
  expected:
    'Open it: one scrim covers the page and background clicks do nothing until the sheet closes.',
  page: true,
  outside: [['Background action', (_s, k) => k.log('background clicked')]],
});
