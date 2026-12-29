import { createDashboardEditing } from '@warlockcode/warui/components/dashboard-layout/dashboard-editing';
import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A09-F11',
  'Runtime lock toggle in panel chrome',
  'A lock button in each panel header, in edit mode. It and toggleLock flip the configured lock level and fire war-panel-lock-change.',
  {
    attributes: { editable: '' },
    code: "import { createDashboardEditing } from '@warlockcode/warui/components/dashboard-layout/dashboard-editing';\n\ncreateDashboardEditing(el, { showLockButton: true, lockLevel: 'position' });\nel.toggleLock('revenue');",
    async setup({ s, button, toggle, select, watch, press }) {
      const options = {
        showLockButton: true,
        lockLevel: 'locked' as 'locked' | 'static' | 'position' | 'size',
      };
      let editing = createDashboardEditing(s, options);
      const update = () => {
        editing.close();
        editing = createDashboardEditing(s, options);
      };
      watch('war-panel-lock-change');
      toggle('Show lock button', options.showLockButton, (value) => {
        options.showLockButton = value;
        update();
      });
      select(
        'Lock level',
        ['locked', 'static', 'position', 'size'],
        options.lockLevel,
        (value) => {
          options.lockLevel = value as typeof options.lockLevel;
          update();
        },
      );
      for (const p of s.items)
        button(`Toggle ${p.id}`, () => s.toggleLock(p.id));
      button('Try move revenue (keyboard)', () => press('revenue', ' '));
    },
  },
);
