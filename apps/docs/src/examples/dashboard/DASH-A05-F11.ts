import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A05-F11',
  'Mobile stacking mode',
  'Below the breakpoint named in stack-below, every panel becomes one full width column in reading order.',
  {
    attributes: { 'stack-below': 'md' },
    width: 900,
    code: "el.stackBelow = 'md';\nel.addEventListener('war-stack-change', (e) => console.log(e.detail.stacked));",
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
      watch('stack-change');
      range('Width', 280, 1600, 900, (n) => {
        s.containerWidth = n;
        void show();
      });
      await show();
      log('stacked ' + s.stacked);
    },
  },
);
