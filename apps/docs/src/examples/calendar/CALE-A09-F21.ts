import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, eventLog, mountCalendar } from '../../lib/calendar-demo.js';

const source = `{ id: 'flaky', retries: 2, events: loadFlaky }`;

export default {
  featureId: "CALE-A09-F21",
  title: "Source failure handling and retry",
  description: "A failing source reports sourcefailure, retries the configured number of times and keeps the calendar usable.",
  expectedBehavior: "The first two attempts fail and are logged with willRetry; the third succeeds and the event appears.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Property", name: "retries", type: "number", description: "Attempts after the first failure." },
    { kind: "Event", name: "sourcefailure", type: "{ sourceId, error, attempt, willRetry }", description: "Fires for every failed attempt." },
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
    const log = eventLog(doc);
    let attempts = 0;
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, {}));
    calendar.on('sourcefailure', ({ attempt, willRetry, error }) => log.write(`attempt ${attempt} failed (${String((error as Error).message)}), retry: ${willRetry}`));
    const start = (): void => {
      attempts = 0;
      calendar.removeEventSource('flaky');
      calendar.addEventSource({ id: 'flaky', retries: 2, events: () => { attempts += 1; if (attempts < 3) throw new Error(`failure ${attempts}`); return [{ id: 'ok', title: 'Loaded on attempt 3', start: day(0, 'T10:00') }]; } });
    };
    start();
    target.append(action(doc, 'Run again', start), log.element);
  },
} satisfies Example;
