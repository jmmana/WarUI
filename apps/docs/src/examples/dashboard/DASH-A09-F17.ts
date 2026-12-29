import { createDashboardEditing } from '@warlockcode/warui/components/dashboard-layout/dashboard-editing';
import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A09-F17',
  'Edit session with commit and revert',
  'Customize starts a session, Save keeps the changes and Cancel restores the layout from before. Alt+Shift+S saves and Alt+Shift+C cancels.',
  {
    code: "import { createDashboardEditing } from '@warlockcode/warui/components/dashboard-layout/dashboard-editing';\n\ncreateDashboardEditing(el, { session: { autoCommit: false } });\nel.beginEdit();\nel.revertEdit();",
    async setup({ s, doc, log, button, toggle }) {
      const session = { autoCommit: true };
      let editing = createDashboardEditing(s, { session });
      const badge = doc.createElement('p');
      badge.textContent = 'No changes';
      s.before(badge);
      s.addEventListener('war-dirty-change', () => {
        badge.textContent = editing.isDirty ? 'Unsaved changes' : 'No changes';
      });
      s.addEventListener('war-edit-commit', (event) => {
        const { changes } = (
          event as CustomEvent<{ changes: { id: string }[] }>
        ).detail;
        log(`saved ${changes.map((c) => c.id).join()}`);
      });
      s.addEventListener('war-edit-revert', () => log('cancelled'));
      button('Customize', () => s.beginEdit());
      button('Move orders', () => s.moveItem('orders', 4, 4));
      const save = button('Save', () => s.commitEdit());
      save.setAttribute('aria-keyshortcuts', 'Alt+Shift+S');
      const cancel = button('Cancel', () => s.revertEdit());
      cancel.setAttribute('aria-keyshortcuts', 'Alt+Shift+C');
      s.addEventListener('keydown', (event) => {
        if (!event.altKey || !event.shiftKey || !s.editable) return;
        if (event.code === 'KeyS') s.commitEdit();
        else if (event.code === 'KeyC') s.revertEdit();
      });
      button('Leave edit mode', () => s.setMode('view'));
      toggle('Auto-commit on exit', true, (on) => {
        session.autoCommit = on;
        editing.close();
        editing = createDashboardEditing(s, { session });
      });
    },
  },
);
