import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A01-F12',
  title: 'History-backed dismissal',
  expected:
    'Opening adds one history entry; the browser Back button (or the button inside) closes only this sheet.',
  props: { historyDismiss: true },
  inside: [['history.back()', (_s, k) => k.doc.defaultView?.history.back()]],
});
