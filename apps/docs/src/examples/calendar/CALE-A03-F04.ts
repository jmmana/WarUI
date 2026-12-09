import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents, choice, toggle } from '../../lib/calendar-demo.js';

const source = "new WarCalendar(host, { view: 'day', slotMinutes: 15, slotLabelInterval: 60, slotLabelFormat: '24h' });";

export default {
  featureId: "CALE-A03-F04",
  title: "Slot label interval and label format",
  description: "slotLabelInterval separates label frequency from the slot size; slotLabelFormat and hour12 change how labels read.",
  expectedBehavior: "With 15 minute slots and a 60 minute interval only full hours are labelled while the other grid lines turn lighter.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "slotLabelInterval", type: "number | null", description: "Minutes between labels." },
    { kind: "Property", name: "slotLabelFormat", type: "'short' | '24h' | 'hour' | function", description: "Label format." },
    { kind: "Property", name: "hour12", type: "boolean | null", description: "Force a 12 or 24 hour clock." },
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'day', slotMinutes: 15, slotLabelInterval: 60, slotLabelFormat: '24h', events: sampleEvents(), initialScrollTime: '07:00' }));
    target.append(
      choice(doc, 'slotLabelInterval', ['15', '30', '60', '120'], '60', (v) => calendar.setOptions({ slotLabelInterval: Number(v) })),
      choice(doc, 'slotLabelFormat', ['short', '24h', 'hour'], '24h', (v) => calendar.setOptions({ slotLabelFormat: v as 'short' | '24h' | 'hour' })),
      toggle(doc, '12 hour clock', false, (c) => calendar.setOptions({ hour12: c })),
    );
  },
} satisfies Example;
