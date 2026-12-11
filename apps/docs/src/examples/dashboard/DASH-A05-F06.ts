import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A05-F06',
  'Container-query sizing',
  'With sizing-mode container the breakpoint follows the width of the dashboard itself, not the viewport, so a dashboard in a narrow sidebar uses a small layout.',
  {
    attributes: { 'sizing-mode': 'container' },
    width: 500,
    code: "el.sizingMode = 'container';\nel.measuredWidth; // width of the element",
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
      s.sizingMode = 'container';
      range('Width', 280, 1600, 500, (n) => {
        s.containerWidth = n;
        void show();
      });
      await show();
      log(`measuredWidth ${s.measuredWidth}`);
    },
  },
);
