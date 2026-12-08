import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A01-F06',
  title: 'Dismissal reason policy',
  expected:
    'The scrim is disabled and only reports an attempt; Escape and the close button report their own reasons.',
  props: { closeOnBackdrop: false },
});
