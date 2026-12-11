import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A05-F05',
  'Breakpoint change event and state',
  'The element reports its active breakpoint, the measured width and fires war-breakpoint-change only when the breakpoint actually changes.',
  {
    code: "el.addEventListener('war-breakpoint-change', (e) => console.log(e.detail.from, e.detail.to));\nel.getBreakpoint(); // { name, columns, minWidth, width }",
    async setup({ s, log, range, watch }) {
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
      watch('breakpoint-change');
      range('Width', 280, 1600, 1100, (n) => {
        s.containerWidth = n;
        void show();
      });
      await show();
    },
  },
);
