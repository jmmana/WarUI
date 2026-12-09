import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A10-F23',
  'Programmatic focus API and focus events',
  'focusPanel moves focus to a panel and can announce its position. getFocusedPanelId reads it back.',
  {
    code: "el.focusPanel('alerts', { announce: true });\nel.getFocusedPanelId();",
    async setup({ s, log, button, watch }) {
      for (const p of s.items)
        button(`Focus ${p.id}`, () => {
          s.focusPanel(p.id, { announce: true });
          void s.updateComplete.then(() =>
            setTimeout(() => log('focused ' + s.getFocusedPanelId()), 0),
          );
        });
      watch('announce');
    },
  },
);
