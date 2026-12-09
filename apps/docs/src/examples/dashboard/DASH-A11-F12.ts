import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A11-F12',
  'Localizable announcement message templates',
  'Messages come from a catalog by locale and can be overridden through the messages property.',
  {
    attributes: { editable: '' },
    code: "el.locale = 'es';\nel.messages = { dashDropped: 'Placed {title}' };",
    async setup({ s, button, select, watch, press }) {
      watch('announce');
      select('Locale', ['en', 'es'], 'en', (v) => {
        s.locale = v;
      });
      button('Pick up, move, drop', () => {
        press('orders', ' ');
        press('orders', 'ArrowDown');
        press('orders', ' ');
      });
      button('Override one message', () => {
        s.messages = { dashDropped: 'Placed {title}' };
      });
    },
  },
);
