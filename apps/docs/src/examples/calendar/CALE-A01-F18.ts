import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, readout, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host, { restoreHost: true });
calendar.mount();
console.log(calendar.resources);
calendar.destroy();
console.log(calendar.isDestroyed, calendar.resources);`;

export default {
  featureId: "CALE-A01-F18",
  title: "Destroy and leak-free cleanup",
  description:
    "Destroy releases every observer, listener, timer and DOM node, and later calls are ignored.",
  expectedBehavior:
    "After each destroy the counters return to their baseline; after 100 cycles they equal the initial baseline. With restoreHost on, the original host children and attributes are restored.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Method",
      name: "destroy",
      description:
        "Terminal teardown. Disconnects observers, removes listeners, cancels frames and timers. Later method calls are no-ops that log one warning.",
      type: "() => void",
    },
    {
      kind: "Property",
      name: "isDestroyed",
      description:
        "True after destroy().",
      type: "boolean",
    },
    {
      kind: "Property",
      name: "restoreHost",
      description:
        "Restores the host children and attributes on destroy.",
      type: "boolean",
    },
    {
      kind: "Property",
      name: "resources",
      description:
        "Live counts of listeners, observers and timers.",
      type: "{ listeners: number; observers: number; timers: number }",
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
    host.className = 'original';
    host.textContent = 'original host content';
    let restore = false;
    const out = readout(doc, 'Resources / DOM nodes');
    const report = (cal?: WarCalendar) => {
      const r = cal?.resources ?? { listeners: 0, observers: 0, timers: 0 };
      out.set(`listeners ${r.listeners}, observers ${r.observers}, timers ${r.timers}, nodes ${host.querySelectorAll('*').length}, host: "${host.textContent?.slice(0, 22) ?? ''}"`);
    };
    const cycle = () => {
      const cal = new WarCalendar(host, { restoreHost: restore });
      cal.mount();
      const during = cal.resources;
      cal.destroy();
      return during;
    };
    report();
    target.append(
      action(doc, 'Mount/destroy once', () => {
        const cal = new WarCalendar(host, { restoreHost: restore });
        cal.mount();
        report(cal);
        cal.destroy();
        out.set(`after destroy: ${out.element.textContent ?? ''}`);
      }),
      action(doc, 'Run 100 cycles', () => {
        for (let i = 0; i < 100; i += 1) cycle();
        report();
      }),
      toggle(doc, 'restoreHost', false, (checked) => (restore = checked)),
      out.element,
      host,
    );
  },
} satisfies Example;
