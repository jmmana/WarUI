import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F03',
  'Radius tokens',
  '--war-dash-radius-tile sets the corner radius of every panel and its placeholder.',
  {
    code: "el.tokens = { '--war-dash-radius-tile': '12px' };",
    async setup({ s, range }) {
      range('Radius (px)', 0, 24, 6, (n) => {
        s.tokens = { '--war-dash-radius-tile': `${n}px` };
      });
    },
  },
);
