import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A10-F07',
  'Arrow-key move with live collision preview',
  'Each arrow press previews the move and the panels it pushes before the drop is committed.',
  {
    attributes: { editable: '' },
    code: "el.addEventListener('war-layout-change', (e) => e.detail.phase); // 'preview' then 'commit'",
    async setup({ button, watch, press }) {
      watch('layout-change');
      button('Pick up revenue and press Down', () => {
        press('revenue', ' ');
        press('revenue', 'ArrowDown');
      });
      button('Drop', () => press('revenue', ' '));
    },
  },
);
