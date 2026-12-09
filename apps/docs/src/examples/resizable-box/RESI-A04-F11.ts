import {
  warResizableBoxExample,
  drag,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A04-F11',
  'Minimum & maximum dimension feedback during keyboard stepping',
  'Clamps keyboard arrow-key adjustments cleanly at `minWidth`, `maxWidth`, `minHeight`, and `maxHeight` so pressing `ArrowRight` or `ArrowLeft` never overshoots bounds and updates `aria-valuenow` accura',
  {
    attributes: [
      ['min-width', '200'],
      ['max-width', '340'],
      ['show-size-badge', 'always'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.addEventListener('war-resize', (e) => {
        const w = (e as CustomEvent<{ width: number }>).detail.width;
        log(
          w <= 200
            ? 'at the minimum'
            : w >= 340
              ? 'at the maximum'
              : `${Math.round(w)}px`,
        );
      });
      button('Drag to the minimum', async () => {
        await drag(s, 'se', -300, 0);
      });
      button('Drag to the maximum', async () => {
        await drag(s, 'se', 600, 0);
      });
    },
    code: "s.addEventListener('war-resize', (e) => { const w = (e as CustomEvent<{ width: number }>).detail.width; log(w <= 200 ? 'at the minimum' : w >= 340 ? 'at the maximum' : `${Math.round(w)}px`); });\nbutton('Drag to the minimum', async () => { await drag(s, 'se', -300, 0); });\nbutton('Drag to the maximum', async () => { await drag(s, 'se', 600, 0); });",
  },
);
