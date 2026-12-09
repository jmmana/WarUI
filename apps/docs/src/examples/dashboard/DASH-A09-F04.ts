import { liveDashboard, sampleItems } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A09-F04',
  'Static (fully locked) panels',
  'A static panel never moves and never gets pushed by other panels.',
  {
    attributes: { editable: '' },
    items: sampleItems().map((p) =>
      p.id === 'revenue' ? { ...p, static: true } : p,
    ),
    code: "{ id: 'revenue', static: true }",
    async setup({ s, log, button }) {
      button('Move revenue (API)', () =>
        log('moved: ' + s.moveItem('revenue', 4, 4)),
      );
      button('Move orders (API)', () =>
        log('moved: ' + s.moveItem('orders', 4, 4)),
      );
      log('revenue static: ' + (s.getPanel('revenue')?.static ?? false));
    },
  },
);
