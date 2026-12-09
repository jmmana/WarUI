import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F25',
  'RTL and logical-property styling',
  'Panels are positioned with logical properties, so a right-to-left page mirrors the grid.',
  {
    code: '<war-dashboard-layout dir="rtl">',
    async setup({ s, toggle }) {
      toggle('Right to left', true, (on) => {
        s.setAttribute('dir', on ? 'rtl' : 'ltr');
      });
      s.setAttribute('dir', 'rtl');
    },
  },
);
