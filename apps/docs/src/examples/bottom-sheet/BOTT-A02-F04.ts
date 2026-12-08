import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A02-F04',
  title: 'Controlled snap state',
  expected:
    'Gestures only propose an id; accept it or the sheet returns to the committed detent.',
  props: { snapPoints: 'peek:220px,full:90%', controlledSnap: true },
  setup: (sheet, k) => {
    const accept = k.el('input', { type: 'checkbox' });
    sheet.append(
      k.el('label', {}, accept, ' Accept proposals'),
      k.button('Set full from outside', () => (sheet.snapPoint = 'full')),
    );
    sheet.addEventListener('war-snap-change', (event) => {
      if (accept.checked) sheet.snapPoint = (event as CustomEvent).detail.id;
    });
  },
});
