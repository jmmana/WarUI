import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A11-F06',
  'Shared live-region announcer',
  'One live region speaks every message. announceMessage sends a custom one and each message is echoed as war-announce.',
  {
    code: "el.announceMessage('Data refreshed');",
    async setup({ s, button, watch }) {
      watch('announce');
      button('Announce', () => s.announceMessage('Data refreshed'));
    },
  },
);
