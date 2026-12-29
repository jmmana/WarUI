import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F08',
  'System theme auto-detection',
  'With the auto theme the dashboard follows the system colour scheme. resolvedTheme shows the result, and a change of the system fires war-theme-change with source system. With highContrastAuto, a system that asks for more contrast gets the high-contrast theme.',
  {
    code: "el.theme = 'auto';\nel.resolvedTheme;",
    async setup({ s, log, select, watch, toggle }) {
      watch('theme-change');
      toggle('highContrastAuto', false, (on) => {
        s.highContrastAuto = on;
      });
      s.setTheme('auto');
      log('system -> ' + s.resolvedTheme);
      select('Theme', ['auto', 'light', 'dark'], 'auto', (v) => {
        s.setTheme(v as 'auto');
        log('resolved ' + s.resolvedTheme);
      });
    },
  },
);
