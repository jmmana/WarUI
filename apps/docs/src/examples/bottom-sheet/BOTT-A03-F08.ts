import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A03-F08',
  title: 'Drag-to-dismiss threshold',
  expected:
    'Drag below the threshold to request a drag close; reject it, or disable drag dismissal.',
  props: { snapPoints: 'half:55%,full:90%' },
  controls: [
    {
      type: 'checkbox',
      name: 'dragDismiss',
      label: 'Drag dismisses',
      default: true,
    },
  ],
  setup: (sheet, k) => {
    const reject = k.el('input', { type: 'checkbox' });
    sheet.append(k.el('label', {}, reject, ' Reject drag close'));
    sheet.addEventListener('war-before-close', (event) => {
      if (reject.checked) event.preventDefault();
    });
  },
});
