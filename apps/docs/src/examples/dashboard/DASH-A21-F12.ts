import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F12',
  'State styling hooks',
  'Panels expose data-dragging, data-resizing, data-selected and data-locked, and the host reflects editable.',
  {
    attributes: { editable: '' },
    code: '.tile[data-dragging] { opacity: 0.8; }',
    async setup({ s, log, button, press }) {
      const report = () =>
        log(
          `selected ${s.shadowRoot!.querySelector('[data-selected]')?.getAttribute('data-id') ?? 'none'}, editable ${s.hasAttribute('editable')}`,
        );
      button('Pick up orders', () => {
        press('orders', ' ');
        void s.updateComplete.then(report);
      });
      button('Drop', () => {
        press('orders', ' ');
        void s.updateComplete.then(report);
      });
      report();
    },
  },
);
