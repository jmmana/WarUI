import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F07',
  'Light and dark themes',
  'setTheme switches the dashboard between light and dark and fires war-theme-change.',
  {
    code: "el.setTheme('dark');",
    async setup({ s, select, watch }) {
      watch('theme-change');
      select('Theme', ['light', 'dark'], 'light', (v) =>
        s.setTheme(v as 'light'),
      );
    },
  },
);
