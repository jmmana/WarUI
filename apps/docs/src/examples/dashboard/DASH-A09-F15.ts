import { createDashboardEditing } from '@warlockcode/warui/components/dashboard-layout/dashboard-editing';
import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A09-F15',
  'Edit toolbar and structural actions',
  'The toolbar is in the page only in edit mode. In view mode removePanel is refused unless forced, and force never passes over a permission.',
  {
    code: "import { createDashboardEditing } from '@warlockcode/warui/components/dashboard-layout/dashboard-editing';\n\nconst editing = createDashboardEditing(el, { toolbar });\nediting.removePanel('revenue'); // false in view mode\nediting.removePanel('revenue', { force: true });",
    async setup({ s, doc, stage, log, button, toggle }) {
      const toolbar = doc.createElement('div');
      stage.prepend(toolbar);
      const editing = createDashboardEditing(s, {
        toolbar,
        permissions: { canRemovePanel: ({ panel }) => panel?.id !== 'orders' },
      });
      const act = (label: string, run: () => unknown) => {
        const node = doc.createElement('button');
        node.type = 'button';
        node.textContent = label;
        node.addEventListener('click', () => void run());
        toolbar.append(node);
      };
      let added = 0;
      act('Add panel', () =>
        editing.addPanel({
          id: `new-${++added}`,
          title: `New ${added}`,
          x: 0,
          y: 4,
          w: 4,
          h: 2,
        }),
      );
      act('Done', () => editing.applyMode('view'));
      for (const type of ['war-action-rejected', 'war-permission-denied'])
        s.addEventListener(type, (event) =>
          log(`${type} ${JSON.stringify((event as CustomEvent).detail)}`),
        );
      let force = false;
      toggle('Edit mode', false, (value) => {
        void editing.applyMode(value ? 'edit' : 'view');
      });
      toggle('Force', force, (value) => {
        force = value;
      });
      for (const id of ['revenue', 'orders'])
        button(`Remove ${id}`, () =>
          log(`removePanel ${id}: ${editing.removePanel(id, { force })}`),
        );
    },
  },
);
