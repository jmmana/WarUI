import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F02',
  'Gap and spacing tokens',
  'The gap between panels is an option and the tile padding is a token.',
  {
    code: "el.gap = 16;\nel.tokens = { '--war-dash-tile-padding': '12px' };",
    async setup({ s, log, range }) {
      const show = async () => {
        await s.updateComplete;
        const b = s.getBreakpoint();
        log(
          `${b.name} (${b.columns} cols, ${b.width}px): ` +
            s
              .getLayout()
              .map((p) => `${p.id}@${p.x},${p.y} ${p.w}x${p.h}`)
              .join(' '),
        );
      };
      range('Gap', 0, 32, 8, (n) => {
        s.gap = n;
        void show();
      });
      range('Tile padding (px)', 0, 24, 8, (n) => {
        s.tokens = { '--war-dash-tile-padding': `${n}px` };
      });
      await show();
    },
  },
);
