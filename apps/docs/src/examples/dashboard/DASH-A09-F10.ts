import { createDashboardEditing } from '@warlockcode/warui/components/dashboard-layout/dashboard-editing';
import { liveDashboard, sampleItems } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A09-F10',
  'Lock state indicator',
  'In edit mode a static, a non-draggable and a non-resizable panel each carry a mark with its own icon and words.',
  {
    attributes: { editable: '' },
    items: sampleItems().map((panel, i) => ({
      ...panel,
      ...[{ static: true }, { draggable: false }, { resizable: false }][i],
    })),
    code: "import { createDashboardEditing } from '@warlockcode/warui/components/dashboard-layout/dashboard-editing';\n\ncreateDashboardEditing(el, { lockIndicator: { style: 'badge', position: 'top-end' } });",
    async setup({ s, select, button }) {
      const lockIndicator = {
        style: 'badge' as 'badge' | 'border' | 'none',
        position: 'bottom-start' as
          'top-start' | 'top-end' | 'bottom-start' | 'bottom-end',
      };
      let editing = createDashboardEditing(s, { lockIndicator });
      const update = () => {
        editing.close();
        editing = createDashboardEditing(s, { lockIndicator });
      };
      select('Indicator', ['badge', 'border', 'none'], 'badge', (value) => {
        lockIndicator.style = value as typeof lockIndicator.style;
        update();
      });
      select(
        'Badge position',
        ['bottom-start', 'bottom-end', 'top-start', 'top-end'],
        lockIndicator.position,
        (value) => {
          lockIndicator.position = value as typeof lockIndicator.position;
          update();
        },
      );
      button('Edit / view', () => s.setMode(s.editable ? 'view' : 'edit'));
    },
  },
);
