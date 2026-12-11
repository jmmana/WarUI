import { liveDashboard, sampleItems } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A09-F16',
  'Keyboard move and resize respecting locks',
  'The keyboard moves and resizes panels with the same rules as the pointer: locked panels refuse.',
  {
    attributes: { editable: '' },
    items: sampleItems().map((p) =>
      p.id === 'revenue' ? { ...p, locked: true } : p,
    ),
    code: '// Space picks up, arrows move, Shift+arrows resize, Space drops',
    async setup({ button, watch, press }) {
      watch('drag-start', 'drag-end', 'resize-end');
      button('Pick up and move orders', () => {
        press('orders', ' ');
        press('orders', 'ArrowDown');
        press('orders', ' ');
      });
      button('Pick up locked revenue', () => press('revenue', ' '));
    },
  },
);
