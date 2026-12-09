import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A05-F04',
  'Explicit per-breakpoint layouts',
  'Each breakpoint can store its own complete layout. The dashboard switches to the matching one when the width crosses a breakpoint.',
  {
    code: 'el.layouts = { lg: [...], md: [...], xs: [...] };\nel.containerWidth = 700; // md layout',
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
      s.layouts = {
        lg: [
          { id: 'revenue', x: 0, y: 0, w: 4, h: 2 },
          { id: 'orders', x: 4, y: 0, w: 4, h: 2 },
          { id: 'traffic', x: 8, y: 0, w: 4, h: 2 },
          { id: 'alerts', x: 0, y: 2, w: 6, h: 2 },
          { id: 'users', x: 6, y: 2, w: 6, h: 2 },
        ],
        md: [
          { id: 'revenue', x: 0, y: 0, w: 8, h: 2 },
          { id: 'orders', x: 0, y: 2, w: 4, h: 2 },
          { id: 'traffic', x: 4, y: 2, w: 4, h: 2 },
          { id: 'alerts', x: 0, y: 4, w: 8, h: 2 },
          { id: 'users', x: 0, y: 6, w: 8, h: 2 },
        ],
        xs: [
          { id: 'revenue', x: 0, y: 0, w: 2, h: 2 },
          { id: 'orders', x: 0, y: 2, w: 2, h: 2 },
          { id: 'traffic', x: 0, y: 4, w: 2, h: 2 },
          { id: 'alerts', x: 0, y: 6, w: 2, h: 2 },
          { id: 'users', x: 0, y: 8, w: 2, h: 2 },
        ],
      };
      range('Width', 280, 1600, 1100, (n) => {
        s.containerWidth = n;
        void show();
      });
      await show();
    },
  },
);
