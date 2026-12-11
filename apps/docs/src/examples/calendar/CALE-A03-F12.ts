import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "new WarCalendar(host, { businessHours: [{ startTime: '08:00', endTime: '12:00' }, { startTime: '14:00', endTime: '18:00' }], businessHoursOverrides: [{ date: '2025-12-25', ranges: 'closed' }] });";

export default {
  featureId: "CALE-A03-F12",
  title: "Split shifts and date-specific business hours",
  description: "businessHours accepts several ranges per day and businessHoursOverrides replaces the rules for single dates.",
  expectedBehavior: "The lunch gap is shaded; the override dates replace the weekday rules (one closed, one extended).",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "businessHours", type: "range[]", description: "Several ranges per weekday." },
    { kind: "Property", name: "businessHoursOverrides", type: "{ date, ranges | \"closed\" }[]", description: "Per-date replacement rules." },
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
    const d = new Date(); const day = (n: number, t = ''): string => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}${t}`; };
    const all = [0, 1, 2, 3, 4, 5, 6];
    mountCalendar(doc, target, (host) => new WarCalendar(host, {
      view: 'week',
      events: sampleEvents(),
      initialScrollTime: '07:00',
      businessHours: [{ daysOfWeek: all, startTime: '08:00', endTime: '12:00' }, { daysOfWeek: all, startTime: '14:00', endTime: '18:00' }],
      businessHoursOverrides: [{ date: day(1), ranges: 'closed' }, { date: day(2), ranges: [{ startTime: '08:00', endTime: '21:00' }] }],
    }));
  },
} satisfies Example;
