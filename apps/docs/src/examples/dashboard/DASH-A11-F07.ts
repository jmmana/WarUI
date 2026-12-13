import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A11-F07',
  'Keyboard move announcements: grab, step, drop, cancel',
  'Each step of a keyboard move is announced with the panel name and its new place.',
  {
    attributes: { editable: '' },
    code: '// war-announce events carry the message',
    async setup({ button, watch, press }) {
      watch('announce');
      button('Pick up, move, drop', () => {
        press('orders', ' ');
        press('orders', 'ArrowDown');
        press('orders', ' ');
      });
      button('Pick up, Escape', () => {
        press('orders', ' ');
        press('orders', 'ArrowDown');
        press('orders', 'Escape');
      });
    },
  },
);
