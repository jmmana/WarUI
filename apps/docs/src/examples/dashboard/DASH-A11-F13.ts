import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A11-F13',
  'Announcement verbosity levels',
  'announce-level sets how much is spoken: off, minimal, normal or verbose.',
  {
    attributes: { editable: '' },
    code: "el.announceLevel = 'minimal';",
    async setup({ s, button, select, watch, press }) {
      watch('announce');
      select(
        'Verbosity',
        ['off', 'minimal', 'normal', 'verbose'],
        'normal',
        (v) => {
          s.announceLevel = v as 'normal';
        },
      );
      button('Pick up, move, drop', () => {
        press('orders', ' ');
        press('orders', 'ArrowDown');
        press('orders', ' ');
      });
      button('Change width', () => {
        s.containerWidth = s.containerWidth > 600 ? 400 : 960;
      });
    },
  },
);
