import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A09-F18',
  'Layout-level freeze',
  'The locked property freezes the whole layout at once: no panel can be picked up until it is released.',
  {
    attributes: { editable: '', locked: '' },
    code: 'el.locked = true;',
    async setup({ s, log, button, toggle, watch, press }) {
      watch('drag-start');
      toggle('Freeze layout', true, (on) => {
        s.locked = on;
      });
      button('Try pick up orders', () => {
        press('orders', ' ');
        log('frozen ' + s.locked);
      });
    },
  },
);
