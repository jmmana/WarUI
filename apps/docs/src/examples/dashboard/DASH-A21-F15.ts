import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F15',
  'Dynamic class callbacks',
  'tileClass receives the panel and its state and returns extra classes for the panel.',
  {
    code: "el.tileClass = (item, state) => state.w >= 6 ? 'wide' : '';",
    async setup({ s, log }) {
      s.tileClass = (item, state) => (Number(state.w) >= 6 ? 'wide' : 'narrow');
      await s.updateComplete;
      log(
        [...s.shadowRoot!.querySelectorAll('.tile')]
          .map((t) => `${t.getAttribute('data-id')}: ${t.className}`)
          .join('; '),
      );
    },
  },
);
