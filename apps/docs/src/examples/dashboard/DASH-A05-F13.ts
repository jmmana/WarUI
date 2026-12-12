import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A05-F13',
  'Stacked panel height policy',
  'A stack height gives every stacked panel the same number of rows. A panel can still set its own stackHeight.',
  {
    code: "el.stackHeight = 3; // 0 keeps each panel's own height",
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
      s.stackBelow = 'md';
      s.containerWidth = 400;
      range('Rows per panel', 0, 6, 0, (n) => {
        s.stackHeight = n;
        void show();
      });
      await show();
    },
  },
);
