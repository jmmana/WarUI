import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "td[data-today] { outline: 2px solid; }";

export default {
  featureId: "CALE-A19-F12",
  title: "State attribute styling hooks",
  description: "Day cells carry data-today, data-weekend, data-outside and data-has-events; selection and drag add data-selected and data-dragging.",
  expectedBehavior: "Inspect a day cell and style it with attribute selectors.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Attribute", name: "data-today / data-weekend / data-outside / data-has-events / data-selected / data-dragging", type: "boolean attribute", description: "Styling hooks." },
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { events: sampleEvents(), selectable: true, editable: true }));
    const style = doc.createElement('p');
    style.textContent = 'Inspect any day: data-today, data-weekend, data-outside, data-has-events.';
    calendar.on('select', ({ start }) => { style.textContent = `selected from ${start.toDateString()} (data-selected)`; });
    target.append(style);
  },
} satisfies Example;
