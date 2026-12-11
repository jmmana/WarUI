import { liveDashboard, sampleItems } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A11-F08',
  'Resize announcements with size and limits',
  'Resizing announces the new size, and the minimum or maximum limit when it is reached.',
  {
    attributes: { editable: '' },
    items: sampleItems().map((p) =>
      p.id === 'orders' ? { ...p, minW: 3, maxW: 5 } : p,
    ),
    code: "{ id: 'orders', minW: 3, maxW: 5 }",
    async setup({ button, watch, press }) {
      watch('announce');
      button('Pick up orders', () => press('orders', ' '));
      button('Wider', () => press('orders', 'ArrowRight', { shiftKey: true }));
      button('Drop', () => press('orders', ' '));
    },
  },
);
