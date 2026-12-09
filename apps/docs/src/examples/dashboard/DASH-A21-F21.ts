import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F21',
  'Unstyled mode',
  'Unstyled drops the visual chrome and keeps only the structural layout, so another design system can style the panels.',
  {
    attributes: { unstyled: '' },
    code: 'el.unstyled = true;',
    async setup({ s, toggle }) {
      toggle('Unstyled', true, (on) => {
        s.unstyled = on;
      });
    },
  },
);
