import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A11-F04',
  'Exposed grid position and size per panel',
  'Each panel exposes its column, row and size in its description and through getPanelPositionText.',
  {
    code: "el.getPanelPositionText('orders'); // Column 5, row 1, 4 by 2",
    async setup({ s, log, button }) {
      const report = async () => {
        await s.updateComplete;
        log(s.getPanelPositionText('orders'));
      };
      button('Move orders down', () => {
        s.moveItem('orders', 4, 4);
        void report();
      });
      await report();
    },
  },
);
