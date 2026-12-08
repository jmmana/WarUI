import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A09-F11',
  title: 'Multi-script date/time & number inputs inside bottom-sheet pickers',
  expected:
    'Nested date and number fields inherit locale and direction, and using them never drags the sheet.',
  props: { snapPoints: 'half:65%', locale: 'ar' },
  body: (k) => [
    k.el('war-numeric-text-box', { label: 'المبلغ', value: '1234.5' }),
    k.field('التاريخ', { type: 'date' }),
    k.field('الكمية', { type: 'range' }),
  ],
});
