import { createDashboardEditing } from '@warlockcode/warui/components/dashboard-layout/dashboard-editing';
import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A09-F07',
  'Edit-mode grid overlay',
  'In edit mode the cells panels snap to are drawn behind them, always or only while dragging.',
  {
    attributes: { editable: '' },
    code: "import { createDashboardEditing } from '@warlockcode/warui/components/dashboard-layout/dashboard-editing';\n\ncreateDashboardEditing(el, { editOverlay: { style: 'cells', showDuringDragOnly: true } });",
    async setup({ s, toggle, select }) {
      const editOverlay = {
        show: true,
        showDuringDragOnly: false,
        style: 'lines' as 'lines' | 'dots' | 'cells',
      };
      let editing = createDashboardEditing(s, { editOverlay });
      const update = () => {
        editing.close();
        editing = createDashboardEditing(s, { editOverlay });
      };
      toggle('Overlay', true, (on) => {
        editOverlay.show = on;
        update();
      });
      toggle('Only while dragging', false, (on) => {
        editOverlay.showDuringDragOnly = on;
        update();
      });
      select('Style', ['lines', 'dots', 'cells'], 'lines', (value) => {
        editOverlay.style = value as typeof editOverlay.style;
        update();
      });
      toggle('Edit mode', true, (on) => s.setMode(on ? 'edit' : 'view'));
    },
  },
);
