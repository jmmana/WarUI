import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A11-F01',
  title:
    '60fps GPU-composited touch drag & spring transforms (transform: translate3d)',
  expected:
    'Dragging only changes transform and opacity; the log reports the one height write at drag start.',
  props: { snapPoints: 'peek:200px,full:90%' },
  setup: (sheet, k) =>
    sheet.addEventListener('war-drag-end', () => {
      const panel =
        sheet.shadowRoot!.querySelector<HTMLElement>('[part=panel]')!;
      k.log(
        `transform ${getComputedStyle(panel).transform}, height held at ${panel.style.height}`,
      );
    }),
});
