import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A09-F01',
  'Global edit/view mode switch',
  'One switch turns the whole dashboard between a read-only view and an edit mode with drag and resize chrome.',
  {
    attributes: { editable: '' },
    code: "el.setMode('edit');\nel.mode; // 'edit' | 'view'",
    async setup({ s, log, toggle, watch }) {
      watch('edit-mode-change');
      toggle('Edit mode', true, (on) => {
        s.setMode(on ? 'edit' : 'view');
        log('mode ' + s.mode);
      });
      log('mode ' + s.mode);
    },
  },
);
