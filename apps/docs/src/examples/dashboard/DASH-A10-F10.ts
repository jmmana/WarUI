import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A10-F10',
  'Screen reader announcements for layout actions',
  'Pick up, move, resize, drop and cancel are spoken through a live region and mirrored as war-announce events.',
  {
    attributes: { editable: '' },
    code: 'el.announce = true;',
    async setup({ button, watch, press }) {
      watch('announce');
      button('Pick up, move, drop', () => {
        press('orders', ' ');
        press('orders', 'ArrowDown');
        press('orders', ' ');
      });
      button('Pick up, Escape', () => {
        press('orders', ' ');
        press('orders', 'Escape');
      });
    },
  },
);
