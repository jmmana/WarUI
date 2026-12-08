import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A01-F03',
  title: 'Controlled open state',
  expected:
    'The sheet only moves when the page sets open; closing it merely asks, and you can ignore the request.',
  props: { controlled: true },
  setup: (sheet, k) => {
    const accept = k.el('input', { type: 'checkbox', checked: '' });
    k.stage.prepend(k.el('label', {}, accept, ' Accept close requests'));
    sheet.addEventListener('war-open-change', (event) => {
      const { open, reason } = (event as CustomEvent).detail;
      k.log(`requested open=${open} reason=${reason}`);
      if (open || accept.checked) sheet.open = open;
    });
  },
});
