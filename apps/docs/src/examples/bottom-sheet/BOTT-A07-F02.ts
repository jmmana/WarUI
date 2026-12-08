import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A07-F02',
  title: 'Deterministic focus trap (Tab / Shift+Tab) & initial focus target',
  expected:
    'Tab and Shift+Tab cycle inside the sheet and focus starts on the second field.',
  page: true,
  props: { initialFocus: '#second' },
  body: (k) => [
    k.field('First'),
    k.field('Second', { id: 'second' }),
    k.button('Last', () => {}),
  ],
});
