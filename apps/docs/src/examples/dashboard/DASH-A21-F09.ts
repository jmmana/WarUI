import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F09',
  'High-contrast theme and forced colors',
  'The high-contrast theme thickens borders and removes shadows. Forced colors use system colours.',
  {
    code: "el.setTheme('high-contrast');",
    async setup({ s, log, select }) {
      select('Theme', ['auto', 'high-contrast'], 'auto', (v) => {
        s.setTheme(v as 'auto');
        log('resolved ' + s.resolvedTheme);
      });
    },
  },
);
