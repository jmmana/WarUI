import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A09-F09',
  title:
    'Direction-aware close button placement (closeButtonPosition="end" | "start")',
  expected:
    'Put the close button at the start or the end; it mirrors with the direction without covering the title.',
  controls: [
    {
      type: 'select',
      name: 'closeButtonPosition',
      label: 'Close button',
      default: 'start',
      options: ['start', 'end'].map((v) => ({ value: v, label: v })),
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
