import { createDashboardEditing } from '@warlockcode/warui/components/dashboard-layout/dashboard-editing';
import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A09-F12',
  'Role-based edit permission',
  'canEdit decides who may enter edit mode. It hides what a role may not do; the server still has to check what it receives.',
  {
    code: "import { createDashboardEditing } from '@warlockcode/warui/components/dashboard-layout/dashboard-editing';\n\nconst editing = createDashboardEditing(el, {\n  context: () => role,\n  permissions: { canEdit: ({ context }) => context === 'admin' },\n});",
    async setup({ s, log, button, select }) {
      let role = 'viewer';
      const editing = createDashboardEditing(s, {
        context: () => role,
        permissions: { canEdit: ({ context }) => context === 'admin' },
      });
      s.addEventListener('war-permission-denied', () =>
        log(`${role} may not edit`),
      );
      s.addEventListener('war-mode-change', () => log('mode ' + s.mode));
      select('Role', ['viewer', 'admin'], role, (value) => {
        role = value;
        void editing.updatePermissions();
      });
      button('Edit', () => void editing.applyMode('edit'));
      button('View', () => void editing.applyMode('view'));
    },
  },
);
