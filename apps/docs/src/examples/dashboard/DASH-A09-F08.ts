import type { DashboardResizeHandle } from '@warlockcode/warui';
import { liveDashboard } from '../../lib/dashboard-live.js';

const HANDLES: DashboardResizeHandle[] = [
  'n',
  'e',
  's',
  'w',
  'ne',
  'nw',
  'se',
  'sw',
];

export default liveDashboard(
  'DASH-A09-F08',
  'Configurable resize handles',
  'resizeHandles picks the edges and corners, for the dashboard or for one panel. A handle moves the sides it names.',
  {
    attributes: { editable: '' },
    code: "el.resizeHandles = ['se', 'w'];",
    async setup({ s, toggle, range }) {
      const chosen = new Set<DashboardResizeHandle>(['se']);
      s.resizeHandles = [...chosen];
      for (const handle of HANDLES)
        toggle(`Handle ${handle}`, chosen.has(handle), (value) => {
          if (value) chosen.add(handle);
          else chosen.delete(handle);
          s.resizeHandles = [...chosen];
        });
      range('Handle size', 8, 24, 12, (value) => {
        s.style.setProperty('--war-dash-handle-size', `${value}px`);
      });
    },
  },
);
