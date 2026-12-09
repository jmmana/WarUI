import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A05-F10',
  'Explicit derivation source',
  'deriveFrom picks which breakpoint a missing layout is derived from, instead of the nearest one.',
  {
    width: 600,
    code: "el.deriveFrom = { sm: 'xl' };",
    async setup({ s, log, select }) {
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
        xl: [
          { id: 'revenue', x: 0, y: 0, w: 8, h: 2 },
          { id: 'orders', x: 8, y: 0, w: 8, h: 2 },
          { id: 'traffic', x: 0, y: 2, w: 16, h: 2 },
          { id: 'alerts', x: 0, y: 4, w: 8, h: 2 },
          { id: 'users', x: 8, y: 4, w: 8, h: 2 },
        ],
      };
      s.containerWidth = 600;
      select('Derive sm from', ['lg', 'xl'], 'lg', (v) => {
        s.deriveFrom = { sm: v };
        void show();
      });
      s.deriveFrom = { sm: 'lg' };
      await show();
    },
  },
);
