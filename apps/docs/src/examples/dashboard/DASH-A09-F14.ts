import {
  createDashboardEditing,
  handleDashboardMode,
} from '@warlockcode/warui/components/dashboard-layout/dashboard-editing';
import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A09-F14',
  'Panel content kept across modes',
  'Content stays mounted when the mode changes; renderEditContent adds settings only in edit mode.',
  {
    code: "import { createDashboardEditing } from '@warlockcode/warui/components/dashboard-layout/dashboard-editing';\n\ncreateDashboardEditing(el, { renderEditContent: (panel) => `Settings of ${panel.title}` });",
    async setup({ s, doc, toggle, log }) {
      const content = doc.createElement('div');
      content.slot = 'slot-revenue';
      const input = doc.createElement('input');
      input.setAttribute('aria-label', 'Filter');
      const counter = doc.createElement('button');
      counter.type = 'button';
      let count = 0;
      counter.textContent = 'Count 0';
      counter.addEventListener('click', () => {
        counter.textContent = `Count ${++count}`;
      });
      content.append(input, counter);
      s.append(content);
      handleDashboardMode(content, (mode) => log(`content reads ${mode}`));
      let isShown = true;
      const renderEditContent = (panel: { title?: string }) =>
        isShown ? `Settings of ${panel.title}` : null;
      let editing = createDashboardEditing(s, { renderEditContent });
      toggle('Edit mode', false, (on) => s.setMode(on ? 'edit' : 'view'));
      toggle('Show edit-only settings', true, (on) => {
        isShown = on;
        editing.close();
        editing = createDashboardEditing(s, { renderEditContent });
      });
    },
  },
);
