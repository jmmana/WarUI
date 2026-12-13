import { liveDashboard, sampleItems } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A11-F22',
  'Locked and static panel state exposure',
  'Locked and static panels say so in their description and show a badge, so the state is not colour only.',
  {
    attributes: { editable: '' },
    items: sampleItems().map((p) =>
      p.id === 'revenue' ? { ...p, locked: true } : p,
    ),
    code: "{ id: 'revenue', locked: true }",
    async setup({ s, log, button }) {
      await s.updateComplete;
      for (const tile of s.shadowRoot!.querySelectorAll('.tile'))
        log(
          `${tile.getAttribute('data-id')}: ${tile.getAttribute('aria-description')}`,
        );
      button('Lock orders', () => {
        s.toggleLock('orders');
      });
    },
  },
);
