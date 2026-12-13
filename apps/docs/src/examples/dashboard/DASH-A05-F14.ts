import { liveDashboard, sampleItems } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A05-F14',
  'Per-breakpoint panel visibility',
  'A panel can show or hide at chosen breakpoints with visibleAt and hiddenAt. Hidden panels free their space.',
  {
    items: sampleItems().map((p) =>
      p.id === 'alerts'
        ? { ...p, hiddenAt: ['xs', 'sm'] }
        : p.id === 'users'
          ? { ...p, visibleAt: ['lg', 'xl'] }
          : p,
    ),
    width: 1100,
    code: "{ id: 'alerts', hiddenAt: ['xs', 'sm'] }\n{ id: 'users', visibleAt: ['lg', 'xl'] }",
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
      watch('panel-visibility-change');
      range('Width', 280, 1600, 1100, (n) => {
        s.containerWidth = n;
        void show();
      });
      await show();
    },
  },
);
