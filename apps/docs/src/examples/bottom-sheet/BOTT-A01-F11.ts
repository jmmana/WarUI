import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A01-F11',
  title: 'Stacked sheet ownership',
  expected:
    'Open the child: depth becomes 2, Escape closes only the child and the parent keeps its input.',
  page: true,
  body: (k) => {
    const child = k.el(
      'war-bottom-sheet',
      { heading: 'Child sheet' },
      k.p('Escape closes only me.'),
    );
    return [
      k.field('Parent note'),
      k.button('Open child', async () => {
        await child.openSheet();
        k.log(`stack depth ${child.stackDepth}`);
      }),
      child,
    ];
  },
});
