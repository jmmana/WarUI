import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F21',
  'Unstyled mode',
  'Unstyled removes backgrounds, borders, radii, shadows and fonts and keeps positions, hit areas and the browser focus outline, so another design system can style the parts.',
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
