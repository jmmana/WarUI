import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A05-F08',
  'Automatic layout derivation',
  'When a breakpoint has no stored layout, it is derived from the nearest stored one by scaling positions to the new column count. Derived panels are marked.',
  {
    width: 700,
    code: "el.layouts = { lg: [...] };\nel.deriveLayouts = true;\nel.getDerivedLayout('md');",
    async setup({ s, log, range, toggle }) {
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
      };
      toggle('Derive layouts', true, (on) => {
        s.deriveLayouts = on;
        void show();
      });
      range('Width', 280, 1600, 700, (n) => {
        s.containerWidth = n;
        void show();
      });

      await show();
      log(
        'derived: ' +
          s
            .getLayout()
            .map((p) => (p.derived ? 'yes' : 'no'))
            .join(','),
      );
    },
  },
);
