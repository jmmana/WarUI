import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents, toggle } from '../../lib/calendar-demo.js';

const source = "new WarCalendar(host, { view: 'week', businessHours: [{ daysOfWeek: [1, 2, 3, 4, 5], startTime: '09:00', endTime: '17:00' }, { daysOfWeek: [6], startTime: '10:00', endTime: '14:00' }] });";

export default {
  featureId: "CALE-A03-F11",
  title: "Business hours shading",
  description: "businessHours shades the time outside working hours per weekday so available time stands out.",
  expectedBehavior: "Non-business slots are shaded; days without hours are shaded completely.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "businessHours", type: "boolean | range | range[]", description: "true uses Monday to Friday 09:00-17:00." },
    { kind: "Property", name: "nonBusinessClassName", type: "string", description: "Class added to shaded slots." },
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
    const hours = [{ daysOfWeek: [1, 2, 3, 4, 5], startTime: '09:00', endTime: '17:00' }, { daysOfWeek: [6], startTime: '10:00', endTime: '14:00' }];
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { view: 'week', businessHours: hours, events: sampleEvents(), initialScrollTime: '07:00' }));
    target.append(toggle(doc, 'businessHours', true, (c) => calendar.setOptions({ businessHours: c ? hours : false })));
  },
} satisfies Example;
