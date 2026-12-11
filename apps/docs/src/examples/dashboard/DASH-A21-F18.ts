import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F18',
  'Scoped and nested themes',
  'data-war-theme on an ancestor themes every dashboard inside it.',
  {
    code: '<section data-war-theme="dark"><war-dashboard-layout></war-dashboard-layout></section>',
    async setup({ s, log, select, stage }) {
      select('Ancestor theme', ['light', 'dark'], 'light', (v) => {
        stage.setAttribute('data-war-theme', v);
        void s.updateComplete.then(() => log('resolved ' + s.resolvedTheme));
      });
      stage.setAttribute('data-war-theme', 'light');
    },
  },
);
