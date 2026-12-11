import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A05-F09',
  'Derivation strategies',
  'Choose how a layout is derived for a new column count: scale positions, clamp widths or flow panels in reading order.',
  {
    width: 600,
    code: "el.deriveStrategy = 'flow'; // or 'scale', 'clamp'\nel.deriveStrategy = { sm: 'flow', md: 'scale' };",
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
      };
      s.containerWidth = 600;
      select('Strategy', ['scale', 'clamp', 'flow'], 'scale', (v) => {
        s.deriveStrategy = v as 'scale';
        void show();
      });
      await show();
    },
  },
);
