import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F15',
  'Dynamic class callbacks',
  'tileClass receives the panel and its state and returns extra classes. With cacheTileClass it is asked again only when the panel, its place or the function changes.',
  {
    code: "el.tileClass = (item, state) => state.w >= 6 ? 'wide' : '';",
    async setup({ s, log, button }) {
      let calls = 0;
      s.cacheTileClass = true;
      s.tileClass = (item, state) => {
        calls++;
        return Number(state.w) >= 6 ? 'wide' : 'narrow';
      };
      await s.updateComplete;
      const report = () => log(`${calls} calls`);
      button('Widen orders', () => {
        s.resizeItem('orders', 6, 2);
        void s.updateComplete.then(report);
      });
      button('Draw again', () => {
        s.requestUpdate();
        void s.updateComplete.then(report);
      });
      log(
        [...s.shadowRoot!.querySelectorAll('.tile')]
          .map((t) => `${t.getAttribute('data-id')}: ${t.className}`)
          .join('; '),
      );
    },
  },
);
