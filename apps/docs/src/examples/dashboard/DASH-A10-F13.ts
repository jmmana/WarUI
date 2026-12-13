import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A10-F13',
  'Focus restoration after removing a panel',
  'After a panel is removed the focus moves to a remaining panel instead of falling back to the page.',
  {
    attributes: { 'focus-on-add': '' },
    code: "el.removeItem('orders');",
    async setup({ s, log, button, toggle }) {
      toggle('Move focus on remove', true, (on) => {
        s.focusOnAdd = on;
      });
      button('Remove orders', () => {
        s.focusPanel('orders');
        s.removeItem('orders');
        void s.updateComplete.then(() =>
          setTimeout(() => log('focus ' + s.getFocusedPanelId()), 0),
        );
      });
    },
  },
);
