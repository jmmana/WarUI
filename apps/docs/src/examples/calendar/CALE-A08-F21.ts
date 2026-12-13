import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { toolbarLayout: { start: ['prev', 'next'], end: ['export'] }, toolbarButtons: [{ id: 'export', label: 'Export', onClick: () => alert('export') }] });\ncalendar.mount();";

export default {
  featureId: "CALE-A08-F21",
  title: "Custom Toolbar Buttons",
  description: "Register buttons and place them by id.",
  expectedBehavior: "The Export button runs its handler.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "toolbarButtons",
      description: "Custom buttons.",
      type: "{ id, label, onClick, disabled?, active? }[]",
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ toolbarLayout: { start: ['prev', 'next'], end: ['export'] }, toolbarButtons: [{ id: 'export', label: 'Export', onClick: () => alert('export') }] }, events: sampleEvents() }));
    target.prepend(
      action(doc, 'Previous', () => calendar.prev()),
      action(doc, 'Today', () => calendar.today()),
      action(doc, 'Next', () => calendar.next()),
    );
  },
} satisfies Example;
