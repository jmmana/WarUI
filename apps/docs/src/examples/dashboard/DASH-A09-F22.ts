import { createDashboardEditing } from '@warlockcode/warui/components/dashboard-layout/dashboard-editing';
import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A09-F22',
  'Accessible announcements for mode and lock changes',
  'Mode changes are said with panel and lock counts, lock changes politely and refusals assertively.',
  {
    code: "import { createDashboardEditing } from '@warlockcode/warui/components/dashboard-layout/dashboard-editing';\n\ncreateDashboardEditing(el, {\n  announcer: { messages: { editOn: 'Arranging {count} panels' } },\n});",
    async setup({ s, log, button, select, toggle, doc, watch }) {
      const messages: { editOn?: string; grab?: string } = {
        grab: '{title}: holding, column {x}, row {y}',
      };
      const announcer = { enabled: true, messages };
      const options = {
        announcer,
        permissions: { canRemovePanel: () => false },
      };
      let editing = createDashboardEditing(s, options);
      watch('war-announce', 'war-permission-denied');
      toggle(
        'Edit mode',
        false,
        (on) => void editing.applyMode(on ? 'edit' : 'view'),
      );
      toggle('Announcer', true, (on) => {
        announcer.enabled = on;
      });
      select('Locale', ['en', 'es'], 'en', (value) => {
        s.lang = value;
        s.requestUpdate();
      });
      const custom = doc.createElement('input');
      custom.setAttribute('aria-label', 'Message for edit mode on');
      custom.addEventListener('input', () => {
        messages.editOn = custom.value || undefined;
      });
      s.before(custom);
      button('Lock orders', () => s.toggleLock('orders'));
      button('Remove orders', () => {
        log(`removed ${editing.removePanel('orders', { force: true })}`);
      });
    },
  },
);
