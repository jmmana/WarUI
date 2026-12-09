import { liveDashboard, sampleItems } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A05-F15',
  'Hidden panel access menu',
  'Panels hidden at the current breakpoint stay reachable from a menu that opens them on demand.',
  {
    attributes: { 'hidden-panel-access': '' },
    items: sampleItems().map((p) =>
      p.id === 'alerts' ? { ...p, hiddenAt: ['xs', 'sm'] } : p,
    ),
    width: 300,
    code: "el.hiddenPanelAccess = true;\nel.openHiddenPanel('alerts');",
    async setup({ s, log, button, watch }) {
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
      watch('hidden-panel-open', 'hidden-panel-close');
      s.containerWidth = 300;
      button('Close panel', () => s.closeHiddenPanel());
      await show();
      log('hidden: ' + s.hiddenPanels.map((p) => p.id).join(','));
    },
  },
);
