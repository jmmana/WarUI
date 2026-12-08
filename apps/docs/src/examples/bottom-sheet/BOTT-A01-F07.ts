import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A01-F07',
  title: 'Asynchronous close guard',
  expected:
    'Closing asks an asynchronous guard; rejecting keeps the sheet open, approving closes it once.',
  setup: (sheet, k) => {
    sheet.beforeClose = (reason) => {
      k.log(`guard running for ${reason}`);
      return new Promise((resolve) =>
        setTimeout(() => resolve(approve.checked), 800),
      );
    };
    const approve = k.el('input', { type: 'checkbox' });
    sheet.append(k.el('label', {}, approve, ' Approve closing'));
  },
});
