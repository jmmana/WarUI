import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A09-F21',
  'Lock and mode serialization',
  'The state of the layout, locks and mode can be saved as JSON and restored later.',
  {
    attributes: { editable: '' },
    code: 'const state = el.getResponsiveState(true);\nel.setResponsiveState(state);',
    async setup({ s, log, button }) {
      let saved = '';
      button('Save', () => {
        saved = JSON.stringify({
          mode: s.mode,
          state: s.getResponsiveState(true),
          items: s
            .getLayout()
            .map((p) => ({ id: p.id, locked: p.locked ?? false })),
        });
        log(saved.slice(0, 100));
      });
      button('Move orders', () => {
        s.moveItem('orders', 4, 4);
      });
      button('Restore', () => {
        if (!saved) return;
        const data = JSON.parse(saved);
        s.setResponsiveState(data.state);
        s.setMode(data.mode);
        log('restored ' + s.setResponsiveState(data.state));
      });
    },
  },
);
