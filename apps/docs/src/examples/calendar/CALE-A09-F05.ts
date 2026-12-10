import type { Example } from '../../lib/examples.js';
import { WarCalendar, type WarCalendarEventInput } from '@warlockcode/warui';
import { mountCalendar, sampleEvents, toggle } from '../../lib/calendar-demo.js';

const source = `new WarCalendar(host, { autoContrastText: true, events: [{ title: 'Blocked', start: '2025-03-10', color: '#b3261e' }] });`;

export default {
  featureId: "CALE-A09-F05",
  title: "Per-event color properties",
  description: "color, backgroundColor, borderColor and textColor style individual events; autoContrastText keeps labels legible.",
  expectedBehavior: "color sets background and border unless overridden individually. With autoContrastText on and no textColor, the label color is chosen to reach a 4.5:1 ratio.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "color", type: "string", description: "Shorthand for background and border." },
    { kind: "Property", name: "backgroundColor / borderColor / textColor", type: "string", description: "Specific overrides." },
    { kind: "Option", name: "autoContrastText", type: "boolean", description: "Black or white text by WCAG luminance." },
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
    const base = sampleEvents();
    const events: WarCalendarEventInput[] = [
      { ...base[3], id: 'c1', title: 'color: #b3261e', color: '#b3261e' },
      { ...base[4], id: 'c2', title: 'light background', color: '#fde68a' },
      { ...base[0], id: 'c3', title: 'border override', backgroundColor: '#dbeafe', borderColor: '#1d4ed8', textColor: '#1e3a8a' },
      { ...base[2], id: 'c4', title: 'theme default' },
      { ...base[6], id: 'c5', title: 'with class', classNames: ['demo-flag'] },
    ];
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { events }));
    target.append(toggle(doc, 'autoContrastText', true, (c) => calendar.setOptions({ autoContrastText: c })));
  },
} satisfies Example;
