import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F23',
  'Shadow DOM style isolation',
  'Page styles do not leak into the panels. Only parts and custom properties cross the boundary.',
  {
    code: 'war-dashboard-layout::part(tile) { border-radius: 0; }',
    async setup({ s, log }) {
      await s.updateComplete;
      log(
        'page can see .tile: ' +
          (s.ownerDocument.querySelector('.tile') !== null),
      );
      log('parts exposed: ' + s.shadowRoot!.querySelectorAll('[part]').length);
    },
  },
);
