import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A10-F06',
  'Pick-up, drop and cancel semantics',
  'Space picks a panel up, Space drops it where it is and Escape returns it to where it started.',
  {
    attributes: { editable: '' },
    code: '// Space, arrows, Space or Escape',
    async setup({ s, log, button, watch, press }) {
      watch('drag-start', 'drag-end');
      button('Pick up, move, drop', () => {
        press('orders', ' ');
        press('orders', 'ArrowDown');
        press('orders', ' ');
        log('orders y ' + s.getPanel('orders')?.y);
      });
      button('Pick up, move, Escape', () => {
        press('orders', ' ');
        press('orders', 'ArrowDown');
        press('orders', 'Escape');
        log('orders y ' + s.getPanel('orders')?.y);
      });
    },
  },
);
