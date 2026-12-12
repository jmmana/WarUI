import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A10-F02',
  'Spatial arrow-key navigation between panels',
  'Arrow keys move to the nearest panel in that direction, so Down from Revenue lands on the panel below it.',
  {
    code: '// ArrowDown, ArrowUp, ArrowLeft, ArrowRight',
    async setup({ s, log, button, press }) {
      for (const key of ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'])
        button(key, () => {
          const id = s.getFocusedPanelId() || 'revenue';
          press(id, key);
          log(`${key}: ${id} -> ${s.getFocusedPanelId()}`);
        });
    },
  },
);
