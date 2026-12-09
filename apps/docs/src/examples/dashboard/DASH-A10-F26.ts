import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A10-F26',
  'Pointer and keyboard coexistence',
  'The element tracks the last input modality, and a keyboard pick up is cancelled cleanly by the pointer.',
  {
    attributes: { editable: '' },
    code: "el.lastInputModality; // 'keyboard' | 'pointer' | 'none'",
    async setup({ s, log, button, press }) {
      button('Keyboard: pick up orders', () => {
        press('orders', ' ');
        log('modality ' + s.lastInputModality);
      });
      button('Escape', () => {
        press('orders', 'Escape');
        log('modality ' + s.lastInputModality);
      });
    },
  },
);
