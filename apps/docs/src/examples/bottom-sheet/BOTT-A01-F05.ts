import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A01-F05',
  title: 'Declarative trigger',
  expected:
    'Buttons marked data-war-sheet-trigger open only their sheet; a disabled one does nothing.',
  setup: (sheet, k) => {
    sheet.id = 'bott-a01-f05';
    k.stage.prepend(
      k.el(
        'button',
        { type: 'button', 'data-war-sheet-trigger': sheet.id },
        'Declarative trigger',
      ),
      k.el(
        'button',
        { type: 'button', 'data-war-sheet-trigger': sheet.id, disabled: '' },
        'Disabled trigger',
      ),
    );
  },
});
