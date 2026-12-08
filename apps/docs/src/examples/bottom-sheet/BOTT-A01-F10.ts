import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A01-F10',
  title: 'Host-scoped mounting',
  expected:
    'The sheet and its scrim stay inside the dashed host; move it while closed and the next opening uses the new host.',
  setup: (sheet, k) => {
    const host = () =>
      k.el('div', {
        style:
          'position:relative;overflow:hidden;block-size:14rem;border:1px dashed currentColor',
      });
    const first = host();
    const second = host();
    first.append(sheet);
    k.stage.append(first, second);
    k.stage.prepend(
      k.button('Move host', () =>
        (sheet.parentElement === first ? second : first).append(sheet),
      ),
    );
  },
});
