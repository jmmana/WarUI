import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { direction: 'rtl', locale: 'ar-EG' });\ncalendar.mount();";

export default {
  featureId: "CALE-A08-F28",
  title: "RTL Toolbar Mirroring",
  description: "In right-to-left calendars the toolbar regions and arrow hints are mirrored.",
  expectedBehavior: "Start renders on the right, the next arrow points left, names stay unchanged.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "direction",
      description: "Text direction; auto reads the page and the locale.",
      type: "'ltr' | 'rtl' | 'auto'",
    },
    {
      kind: "Option",
      name: "locale",
      description: "Locale; Arabic, Hebrew, Persian and Urdu imply RTL.",
      type: "string | null",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ direction: 'rtl', locale: 'ar-EG' }, toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, events: sampleEvents() }));

  },
} satisfies Example;
