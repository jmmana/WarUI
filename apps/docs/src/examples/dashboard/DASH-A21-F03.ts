import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F03',
  'Radius tokens',
  '--war-dash-radius-tile rounds the panels; the header, the drop preview and the focus ring follow it unless their own token is set.',
  {
    code: "el.tokens = { '--war-dash-radius-tile': '12px' };",
    async setup({ s, range }) {
      range('Panel radius (px)', 0, 24, 6, (n) => {
        s.tokens = { ...s.tokens, '--war-dash-radius-tile': `${n}px` };
      });
      range('Header radius (px)', 0, 24, 6, (n) => {
        s.tokens = { ...s.tokens, '--war-dash-radius-header': `${n}px` };
      });
      range('Handle radius (px)', 0, 12, 0, (n) => {
        s.tokens = { ...s.tokens, '--war-dash-radius-handle': `${n}px` };
      });
      range('Placeholder radius (px)', 0, 24, 6, (n) => {
        s.tokens = { ...s.tokens, '--war-dash-radius-placeholder': `${n}px` };
      });
    },
  },
);
