import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, eventLog, mountCalendar } from '../../lib/calendar-demo.js';

const source = `events: (range, { signal }) => fetch(url, { signal }).then((r) => r.json())`;

export default {
  featureId: "CALE-A09-F22",
  title: "Request cancellation on range change",
  description: "Moving to another range aborts the pending request through the AbortSignal passed to the source function.",
  expectedBehavior: "Press Next twice quickly: the first request is logged as aborted and only the latest range is applied.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Argument", name: "context.signal", type: "AbortSignal", description: "Aborted when the range changes or the source is removed." },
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
    const log = eventLog(doc);
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { eventSources: [{ id: 'slow', events: (range, { signal }) => new Promise((resolve, reject) => {
      const name = range.start.toLocaleDateString();
      log.write(`request ${name}`);
      const timer = setTimeout(() => { log.write(`done ${name}`); resolve([{ id: `s${range.start.getTime()}`, title: `Range ${name}`, start: new Date(range.start.getFullYear(), range.start.getMonth(), range.start.getDate() + 9, 9) }]); }, 1500);
      signal.addEventListener('abort', () => { clearTimeout(timer); log.write(`aborted ${name}`); reject(new DOMException('aborted', 'AbortError')); });
    }) }] }));
    target.append(action(doc, 'Next', () => calendar.next()), log.element);
  },
} satisfies Example;
