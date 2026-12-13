import { liveDashboard, sampleItems } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A09-F05',
  'Non-draggable panels',
  'draggable: false keeps a panel in place while it can still be resized.',
  {
    attributes: { editable: '' },
    items: sampleItems().map((p) =>
      p.id === 'revenue' ? { ...p, draggable: false } : p,
    ),
    code: "{ id: 'revenue', draggable: false }",
    async setup({ button, watch, press }) {
      watch('drag-start', 'resize-start');
      button('Pick up revenue', () => press('revenue', ' '));
      button('Pick up orders', () => press('orders', ' '));
    },
  },
);
