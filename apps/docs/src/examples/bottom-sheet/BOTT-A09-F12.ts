import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A09-F12',
  title:
    'Safe-area inset & logical margin handling across international mobile devices',
  expected: 'Footer and body add the device safe areas in both directions.',
  props: {
    snapPoints: 'half:55%',
    actions: [{ id: 'ok', label: 'Continue', primary: true }],
  },
  controls: [
    {
      type: 'checkbox',
      name: 'safeArea',
      label: 'Safe area padding',
      default: true,
    },
  ],
  setup: (sheet, k) => {
    k.stage.prepend(
      k.button('Toggle direction', () => {
        k.stage.dir = k.stage.dir === 'rtl' ? 'ltr' : 'rtl';
        sheet.requestUpdate();
      }),
    );
  },
});
