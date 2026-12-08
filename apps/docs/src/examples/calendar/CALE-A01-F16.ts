import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, eventLog, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host);
calendar.on('beforeupdate', ({ changes }) => (confirmUpdate(changes) ? undefined : false));
calendar.on('update', ({ changes }) => console.log(changes));
calendar.mount();
calendar.setOptions({ fixedWeeks: true });
calendar.destroy();`;

export default {
  featureId: "CALE-A01-F16",
  title: "Lifecycle events: mount, update, destroy",
  description:
    "Listen to ordered before and after events for mount, option updates and destroy, and cancel an update.",
  expectedBehavior:
    "Each action logs its before and after events in order with timestamps. With the cancel box on, beforeupdate returns false and no update occurs. Destroy logs beforedestroy then destroy and nothing after.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Event",
      name: "beforemount / mount",
      description:
        "Fire around mounting.",
      type: "{}",
    },
    {
      kind: "Event",
      name: "beforeupdate / update",
      description:
        "beforeupdate fires once per batch with the changed keys; a handler returning false cancels it and the previous options are restored. update fires after the layout.",
      type: "{ changes: Record<string, { previous: unknown; next: unknown }> }",
    },
    {
      kind: "Event",
      name: "beforedestroy / destroy",
      description:
        "Fire around destroy(); no events fire afterwards.",
      type: "{}",
    },
    {
      kind: "Method",
      name: "on / off / once",
      description:
        "A throwing handler is isolated and reported through the error event; off() during dispatch takes effect at once; updates requested inside a handler are queued.",
      type: "(type, handler) => () => void",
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
    const host = doc.createElement('div');
    let calendar = new WarCalendar(host);
    const log = eventLog(doc);
    let cancel = false;
    let weekends = false;
    const write = (name: string, detail?: unknown) =>
      log.write(`${new Date().toISOString().slice(11, 23)} ${name}${detail ? ' ' + JSON.stringify(detail) : ''}`);
    const watch = (cal: WarCalendar) => {
      for (const type of ['beforemount', 'mount', 'beforeupdate', 'update', 'beforedestroy', 'destroy'] as const) {
        cal.on(type, (detail) => {
          write(type, 'changes' in detail ? Object.keys(detail.changes) : undefined);
          if (type === 'beforeupdate' && cancel) return false;
          return undefined;
        });
      }
    };
    watch(calendar);
    target.append(
      action(doc, 'Mount', () => calendar.mount()),
      action(doc, 'Update option (toggle weekends)', () => {
        weekends = !weekends;
        calendar.setOptions({ fixedWeeks: weekends });
        calendar.flush();
      }),
      action(doc, 'Destroy', () => {
        calendar.destroy();
        write('after destroy: calls are ignored');
        calendar = new WarCalendar(host);
        watch(calendar);
      }),
      action(doc, 'Clear log', () => log.element.replaceChildren()),
      toggle(doc, 'Cancel beforeupdate', false, (checked) => (cancel = checked)),
      host,
      log.element,
    );
  },
} satisfies Example;
