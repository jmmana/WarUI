import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A06-F10',
  title: 'Push layout integration',
  expected:
    'The page content reserves exactly the sheet height, follows detents and is released on close.',
  props: { modal: false, snapPoints: 'peek:160px,half:50%' },
  setup: (sheet, k) => {
    const target = k.el(
      'div',
      { id: 'bott-a06-f10', style: 'outline:1px dashed currentColor' },
      'Pushed content',
    );
    k.stage.append(target);
    sheet.pushTarget = '#bott-a06-f10';
    sheet.addEventListener('war-snap-settle', () =>
      k.log(`reserved ${target.style.paddingBlockEnd}`),
    );
  },
});
