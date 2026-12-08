import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A06-F01',
  title: 'Content mount policy',
  expected:
    'Eager, lazy or dispose: the log shows when the template content is mounted and removed.',
  body: (k) => [k.el('template', {}, k.field('Mounted content'))],
  controls: [
    { type: 'checkbox', name: 'lazyMount', label: 'Lazy mount', default: true },
    {
      type: 'checkbox',
      name: 'unmountOnClose',
      label: 'Unmount on close',
      default: false,
    },
  ],
  setup: (sheet, k) => {
    const report = () =>
      k.log(`mounted inputs: ${sheet.querySelectorAll('input').length}`);
    sheet.addEventListener('war-after-open', report);
    sheet.addEventListener('war-after-close', report);
  },
});
