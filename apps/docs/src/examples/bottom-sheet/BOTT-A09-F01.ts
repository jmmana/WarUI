import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A09-F01',
  title: 'Automatic RTL mirroring of header, close button & footer actions',
  expected:
    'Right to left, the title moves right, the close button left and actions mirror; the grip stays centred.',
  props: {
    snapPoints: 'half:55%',
    actions: [
      { id: 'a', label: 'إلغاء' },
      { id: 'b', label: 'حفظ', primary: true },
    ],
    heading: 'تفاصيل الطلب',
  },
  setup: (_s, k) => {
    k.stage.dir = 'rtl';
    k.stage.prepend(
      k.button('Toggle direction', () => {
        k.stage.dir = k.stage.dir === 'rtl' ? 'ltr' : 'rtl';
        k.sheet.requestUpdate();
      }),
    );
  },
});
