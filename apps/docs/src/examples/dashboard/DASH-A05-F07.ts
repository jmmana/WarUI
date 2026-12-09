import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A05-F07',
  'Viewport sizing mode',
  'With sizing-mode viewport the breakpoint follows the window width, whatever the size of the dashboard container.',
  {
    attributes: { 'sizing-mode': 'viewport' },
    code: "el.sizingMode = 'viewport';\nel.containerWidth = 0; // use window.innerWidth",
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
      select('Mode', ['container', 'viewport'], 'viewport', (mode) => {
        s.sizingMode = mode as 'container' | 'viewport';
        s.containerWidth = mode === 'container' ? 500 : 0;
        void show().then(() => log(`measuredWidth ${s.measuredWidth}`));
      });
      s.sizingMode = 'viewport';
      s.containerWidth = 0;
      await show();
      log(`measuredWidth ${s.measuredWidth}`);
    },
  },
);
