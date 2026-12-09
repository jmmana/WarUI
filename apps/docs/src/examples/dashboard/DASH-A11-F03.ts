import { liveDashboard, sampleItems } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A11-F03',
  'Panel accessible descriptions and hint text',
  'A panel description is linked with aria-describedby and read after the name.',
  {
    items: sampleItems().map((p) => ({
      ...p,
      description: `${p.title} for this month`,
    })),
    code: "{ id: 'revenue', description: 'Total revenue this month' }",
    async setup({ s, log }) {
      await s.updateComplete;
      for (const tile of s.shadowRoot!.querySelectorAll('.tile')) {
        const id = tile.getAttribute('aria-describedby');
        log(
          `${tile.getAttribute('data-id')}: ${id ? s.shadowRoot!.getElementById(id)?.textContent : '(none)'}`,
        );
      }
    },
  },
);
