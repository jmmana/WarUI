import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A10-F25',
  'Focus persistence across re-render, data refresh and layout reset',
  'Replacing the items array keeps the focus on the same panel because panels are keyed by id.',
  {
    code: 'el.items = el.items.map((p) => ({ ...p })); // focus stays',
    async setup({ s, log, button }) {
      button('Focus alerts', () => s.focusPanel('alerts'));
      button('Refresh data', () => {
        const before = s.getFocusedPanelId();
        s.items = s.items.map((p) => ({ ...p }));
        void s.updateComplete.then(() =>
          log(`focus ${before} -> ${s.getFocusedPanelId()}`),
        );
      });
    },
  },
);
