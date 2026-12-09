import { liveDashboard, sampleItems } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A09-F06',
  'Non-resizable panels',
  'resizable: false keeps the size of a panel while it can still be moved.',
  {
    attributes: { editable: '' },
    items: sampleItems().map((p) =>
      p.id === 'revenue' ? { ...p, resizable: false } : p,
    ),
    code: "{ id: 'revenue', resizable: false }",
    async setup({ button, watch, press }) {
      watch('drag-start', 'layout-change');
      button('Resize revenue (Space, Shift+Right)', () => {
        press('revenue', ' ');
        press('revenue', 'ArrowRight', { shiftKey: true });
        press('revenue', 'Escape');
      });
      button('Resize orders', () => {
        press('orders', ' ');
        press('orders', 'ArrowRight', { shiftKey: true });
        press('orders', ' ');
      });
    },
  },
);
