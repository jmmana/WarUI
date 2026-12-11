import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A09-F07',
  'Edit-mode grid overlay',
  'Edit mode can draw the column guides behind the panels so positions are easy to judge.',
  {
    attributes: { editable: '', 'edit-overlay': '' },
    code: 'el.editOverlay = true;',
    async setup({ s, toggle }) {
      toggle('Overlay', true, (on) => {
        s.editOverlay = on;
      });
      toggle('Edit mode', true, (on) => s.setMode(on ? 'edit' : 'view'));
    },
  },
);
