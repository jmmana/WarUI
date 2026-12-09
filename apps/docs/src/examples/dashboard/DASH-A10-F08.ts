import { liveDashboard, sampleItems } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A10-F08',
  'Shift+Arrow resize within constraints',
  'Shift with an arrow resizes a picked up panel and stops at its minimum and maximum size.',
  {
    attributes: { editable: '' },
    items: sampleItems().map((p) =>
      p.id === 'orders' ? { ...p, minW: 3, maxW: 6 } : p,
    ),
    code: "{ id: 'orders', minW: 3, maxW: 6 }",
    async setup({ s, log, button, watch, press }) {
      watch('resize-start', 'resize-end');
      button('Wider', () => press('orders', 'ArrowRight', { shiftKey: true }));
      button('Narrower', () =>
        press('orders', 'ArrowLeft', { shiftKey: true }),
      );
      button('Pick up orders', () => press('orders', ' '));
      button('Drop', () => {
        press('orders', ' ');
        log('orders w ' + s.getPanel('orders')?.w);
      });
    },
  },
);
