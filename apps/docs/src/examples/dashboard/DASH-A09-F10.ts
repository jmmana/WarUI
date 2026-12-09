import { liveDashboard, sampleItems } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A09-F10',
  'Lock state visual indicator',
  'Locked and static panels show a badge in the header and expose the state in their accessible description.',
  {
    attributes: { editable: '' },
    items: sampleItems().map((p) =>
      p.id === 'revenue' ? { ...p, locked: true } : p,
    ),
    code: "{ id: 'revenue', locked: true }",
    async setup({ s, button, watch }) {
      button('Toggle lock on orders', () => s.toggleLock('orders'));
      watch('panel-lock-change');
    },
  },
);
