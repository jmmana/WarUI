import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F12',
  'State styling hooks',
  'Panels expose data-dragging, data-resizing, data-selected, data-locked, data-editing and data-focus-visible; the grid has data-edit-mode.',
  {
    attributes: { editable: '' },
    code: '.tile[data-dragging] { opacity: 0.8; }',
    async setup({ s, log, button, press, toggle }) {
      const report = () =>
        log(
          `selected ${s.shadowRoot!.querySelector('[data-selected]')?.getAttribute('data-id') ?? 'none'}, editable ${s.hasAttribute('editable')}`,
        );
      button('Pick up orders', () => {
        press('orders', ' ');
        void s.updateComplete.then(report);
      });
      toggle('Lock revenue', false, () => s.toggleLock('revenue'));
      s.addEventListener('war-drag-start', () =>
        log(
          'at drag start: ' +
            (s
              .shadowRoot!.querySelector('[data-dragging]')
              ?.getAttribute('data-id') ?? 'none'),
        ),
      );
      button('Drop', () => {
        press('orders', ' ');
        void s.updateComplete.then(report);
      });
      report();
    },
  },
);
