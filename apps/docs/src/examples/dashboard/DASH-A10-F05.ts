import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A10-F05',
  'Keyboard toggle for edit mode',
  'Ctrl+Alt+E toggles edit mode from any panel, so keyboard users do not need a pointer to start editing.',
  {
    code: 'el.editShortcut = true; // Ctrl+Alt+E',
    async setup({ s, log, button, watch, press }) {
      watch('edit-mode-change');
      button('Press Ctrl+Alt+E on revenue', () =>
        press('revenue', 'e', { ctrlKey: true, altKey: true }),
      );
      log('mode ' + s.mode);
    },
  },
);
