import { liveDashboard, sampleItems } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A05-F16',
  'Per-breakpoint panel size constraints',
  'minW, maxW, minH and maxH can change per breakpoint through constraints, and resizing respects the active ones.',
  {
    items: sampleItems().map((p) =>
      p.id === 'revenue' ? { ...p, constraints: { md: { minW: 4 } } } : p,
    ),
    width: 800,
    code: "{ id: 'revenue', constraints: { md: { minW: 4 } } }",
    async setup({ s, log, button }) {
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
      s.containerWidth = 800;
      button('Resize revenue to 2 wide', () => {
        log('resized: ' + s.resizeItem('revenue', 2, 2));
        void show();
      });
      await show();
    },
  },
);
