import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A05-F17',
  'Per-breakpoint row height and gap',
  'Row height and gap accept a number or a map by breakpoint, so dense screens can use tighter spacing.',
  {
    code: 'el.rowHeight = { xs: 40, lg: 80 };\nel.gap = { xs: 4, lg: 16 };',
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
      s.rowHeight = { xs: 40, md: 56, lg: 80 };
      s.gap = { xs: 4, md: 8, lg: 16 };
      range('Width', 280, 1600, 1100, (n) => {
        s.containerWidth = n;
        void show();
      });
      await show();
    },
  },
);
