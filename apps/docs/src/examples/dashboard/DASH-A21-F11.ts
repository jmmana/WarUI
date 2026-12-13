import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F11',
  'Stable part hooks',
  'Every piece of chrome has a part name: tile, header, title, grip, body, handle and placeholder.',
  {
    attributes: { editable: '' },
    code: 'war-dashboard-layout::part(tile) { border-width: 2px; }',
    async setup({ s, log }) {
      await s.updateComplete;
      const parts = new Set(
        [...s.shadowRoot!.querySelectorAll('[part]')].map((e) =>
          e.getAttribute('part'),
        ),
      );
      log([...parts].join(', '));
    },
  },
);
