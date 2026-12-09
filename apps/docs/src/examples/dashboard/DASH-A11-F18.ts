import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A11-F18',
  'High-contrast theme and non-text contrast tokens',
  'The high-contrast theme draws strong borders and handles so every control keeps a visible edge.',
  {
    attributes: { editable: '' },
    code: "el.setTheme('high-contrast');",
    async setup({ s, log, select, watch }) {
      watch('theme-change');
      select('Theme', ['auto', 'light', 'dark', 'high-contrast'], 'auto', (v) =>
        s.setTheme(v as 'auto'),
      );
      log('resolved ' + s.resolvedTheme);
    },
  },
);
