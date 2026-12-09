import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A10-F21',
  'RTL-aware arrow key mapping',
  'In a right-to-left dashboard Arrow Right moves toward the start, so arrows follow what the user sees.',
  {
    code: '<war-dashboard-layout dir="rtl">',
    async setup({ s, log, button, toggle, press }) {
      toggle('Right to left', true, (on) => {
        s.setAttribute('dir', on ? 'rtl' : 'ltr');
      });
      s.setAttribute('dir', 'rtl');
      button('ArrowRight from revenue', () => {
        press('revenue', 'ArrowRight');
        log('focus ' + s.getFocusedPanelId());
      });
      button('ArrowLeft from revenue', () => {
        press('revenue', 'ArrowLeft');
        log('focus ' + s.getFocusedPanelId());
      });
    },
  },
);
