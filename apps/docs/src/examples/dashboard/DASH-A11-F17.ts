import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A11-F17',
  'Forced-colors (Windows High Contrast) support',
  'Under forced colors the borders, focus ring and drop preview use system colours.',
  {
    attributes: { editable: '' },
    code: "el.forcedColors = 'active';",
    async setup({ s, log, button, select, press }) {
      select('Forced colors', ['auto', 'active'], 'auto', (v) => {
        s.forcedColors = v as 'auto';
        log('forced colors ' + s.forcedColors);
      });
      button('Pick up orders', () => {
        press('orders', ' ');
      });
      button('Drop', () => press('orders', ' '));
    },
  },
);
