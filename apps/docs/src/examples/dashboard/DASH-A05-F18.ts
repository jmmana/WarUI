import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A05-F18',
  'Smooth breakpoint transitions',
  'Panels animate to their new place when the breakpoint changes. The duration is configurable and start and end events fire.',
  {
    width: 1100,
    code: "el.transitionDuration = 300;\nel.addEventListener('war-transition-end', () => {});",
    async setup({ s, log, button, range, watch }) {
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
      watch('transition-start', 'transition-end');
      range('Duration (ms)', 0, 1000, 300, (n) => {
        s.transitionDuration = n;
      });
      s.transitionDuration = 300;
      button('Phone', () => {
        s.containerWidth = 400;
        void show();
      });
      button('Desktop', () => {
        s.containerWidth = 1100;
        void show();
      });
      await show();
    },
  },
);
