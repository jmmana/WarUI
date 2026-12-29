import { createDashboardEditing } from '@warlockcode/warui/components/dashboard-layout/dashboard-editing';
import { liveDashboard, sampleItems } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A09-F21',
  'Lock and mode serialization',
  'serialize gives the layout with its lock flags, and the mode if asked; restore reads it back.',
  {
    attributes: { editable: '' },
    items: sampleItems().map((panel, i) => ({
      ...panel,
      ...[{ static: true }, { locked: true }][i],
    })),
    code: "import { createDashboardEditing } from '@warlockcode/warui/components/dashboard-layout/dashboard-editing';\n\nconst editing = createDashboardEditing(el);\nconst data = JSON.stringify(editing.serialize({ includeMode: true }));\nediting.restore(data);",
    async setup({ s, doc, button, toggle }) {
      const editing = createDashboardEditing(s, { lockIndicator: {} });
      const box = doc.createElement('textarea');
      box.setAttribute('aria-label', 'Layout JSON');
      box.rows = 8;
      box.cols = 60;
      const alert = doc.createElement('p');
      alert.setAttribute('role', 'alert');
      s.before(box, alert);
      let includeMode = false;
      toggle('Include mode', false, (on) => {
        includeMode = on;
      });
      button('Export', () => {
        box.value = JSON.stringify(editing.serialize({ includeMode }), null, 1);
      });
      button('Move traffic', () => s.moveItem('traffic', 8, 4));
      button('Import', () => {
        const result = editing.restore(box.value);
        alert.textContent = result.ok ? '' : `Not imported: ${result.error}`;
      });
    },
  },
);
