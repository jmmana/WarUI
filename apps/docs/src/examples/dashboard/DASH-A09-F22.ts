import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A09-F22',
  'Accessible announcements for mode and lock changes',
  'Mode and lock changes are announced through a polite live region and echoed as war-announce events.',
  {
    attributes: { editable: '' },
    code: "el.announceLevel = 'verbose';",
    async setup({ s, button, select, toggle, watch }) {
      watch('announce');
      toggle('Edit mode', true, (on) => s.setMode(on ? 'edit' : 'view'));
      button('Lock orders', () => s.toggleLock('orders'));
      select(
        'Level',
        ['off', 'minimal', 'normal', 'verbose'],
        'normal',
        (v) => {
          s.announceLevel = v as 'normal';
        },
      );
    },
  },
);
