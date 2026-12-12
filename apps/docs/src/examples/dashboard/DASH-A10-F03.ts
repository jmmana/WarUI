import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A10-F03',
  'Home and End jump navigation',
  'Home focuses the first panel in reading order and End the last one.',
  {
    code: '// Home and End',
    async setup({ s, log, button, press }) {
      button('Home', () => {
        press(s.getFocusedPanelId() || 'orders', 'Home');
        log('focus ' + s.getFocusedPanelId());
      });
      button('End', () => {
        press(s.getFocusedPanelId() || 'orders', 'End');
        log('focus ' + s.getFocusedPanelId());
      });
    },
  },
);
