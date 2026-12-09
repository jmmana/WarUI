import {
  warResizableBoxExample,
  drag,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A04-F04',
  'Live `deltaX` and `deltaY` tracking in `war-resize` events',
  'Includes cumulative displacement (`deltaX`, `deltaY`) from drag start in `war-resize` event detail alongside current `width` and `height` so parent controllers can calculate relative offsets or split-',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.addEventListener('war-resize', (e) => {
        const d = (
          e as CustomEvent<{
            deltaX: number;
            deltaY: number;
            width: number;
            height: number;
          }>
        ).detail;
        log(
          `deltaX ${Math.round(d.deltaX)}, deltaY ${Math.round(d.deltaY)}, ${Math.round(d.width)} x ${Math.round(d.height)}`,
        );
      });
      button('Drag (40, 25)', async () => {
        await drag(s, 'se', 40, 25);
      });
    },
    code: "s.addEventListener('war-resize', (e) => { const d = (e as CustomEvent<{ deltaX: number; deltaY: number; width: number; height: number }>).detail; log(`deltaX ${Math.round(d.deltaX)}, deltaY ${Math.round(d.deltaY)}, ${Math.round(d.width)} x ${Math.round(d.height)}`); });\nbutton('Drag (40, 25)', async () => { await drag(s, 'se', 40, 25); });",
  },
);
