import { liveDashboard, sampleItems } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A10-F20',
  'Keyboard behavior for static and locked panels',
  'Locked and static panels can be focused but refuse to be picked up, and say so.',
  {
    attributes: { editable: '' },
    items: sampleItems().map((p) =>
      p.id === 'revenue'
        ? { ...p, locked: true }
        : p.id === 'alerts'
          ? { ...p, static: true }
          : p,
    ),
    code: "{ id: 'revenue', locked: true }\n{ id: 'alerts', static: true }",
    async setup({ button, watch, press }) {
      watch('drag-start', 'announce');
      button('Pick up locked revenue', () => press('revenue', ' '));
      button('Pick up static alerts', () => press('alerts', ' '));
      button('Pick up orders', () => {
        press('orders', ' ');
        press('orders', 'Escape');
      });
    },
  },
);
