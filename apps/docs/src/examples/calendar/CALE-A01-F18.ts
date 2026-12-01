import type { Example } from '../../lib/examples.js';
import { WarCalendarLifecycle } from '@warlockcode/warui';
import {
  action,
  createResourceProbe,
  toggle,
} from '../../lib/calendar-demo.js';

const source = `import { WarCalendarLifecycle } from '@warlockcode/warui';

// Route A
const calendar = new WarCalendarLifecycle(host, { restoreHost: true });
calendar.mount();

// Leaving the route: removes DOM, drops handlers, cancels pending work and
// restores the host attributes and children captured at mount.
calendar.destroy();
calendar.destroy(); // idempotent
console.log(calendar.isDestroyed); // true
calendar.mount(); // no-op, logs a single warning`;

export default {
  featureId: 'CALE-A01-F18',
  title: 'Destroy and leak-free cleanup',
  description:
    'destroy() removes the calendar DOM and handlers and restores the host element to its pre-mount state.',
  expectedBehavior:
    'After each destroy the listener, observer and DOM node counters return to their baseline values. After 100 cycles they still equal the baseline. With restoreHost on, the original host children and attributes are restored; with it off, the changes made to the host after mount accumulate.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'destroy',
      description:
        'Idempotent teardown. Emits beforedestroy then destroy, cancels pending updates and frames, moves focus to the host when it is focusable (otherwise focus falls back to document.body), removes the calendar DOM and drops all handlers. Later method calls are no-ops that log a single warning.',
      type: '() => void',
    },
    {
      kind: 'Method',
      name: 'isDestroyed',
      description: 'Getter that returns true once destroy has completed.',
      type: 'get isDestroyed(): boolean',
    },
    {
      kind: 'Method',
      name: 'restoreHost',
      description:
        'Option and property (default true). When on, destroy restores the host attributes and children captured at mount.',
      type: 'restoreHost: boolean',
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
    host.style.cssText =
      'min-block-size:4rem;border:2px dashed currentColor;padding:0.5rem';
    host.setAttribute('data-host', 'original');
    const original = doc.createElement('p');
    original.textContent = 'Original host content';
    host.append(original);

    const probe = createResourceProbe(doc.defaultView ?? window);
    let restoreHost = true;
    let cycles = 0;

    const measure = () => ({
      ...probe.counts(),
      nodes: host.querySelectorAll('*').length,
    });
    const baseline = measure();
    const out = doc.createElement('output');
    out.setAttribute('aria-label', 'Resource counters');
    out.style.cssText = 'display:block;white-space:pre';
    const render = () => {
      const now = measure();
      out.textContent = [
        `Cycles: ${cycles}`,
        `Active listeners: ${now.listeners} (baseline ${baseline.listeners})`,
        `Active observers: ${now.observers} (baseline ${baseline.observers})`,
        `DOM nodes in host: ${now.nodes} (baseline ${baseline.nodes})`,
        `Host attributes: ${host.getAttributeNames().join(', ')}`,
      ].join('\n');
    };
    render();

    const run = (count: number) => {
      probe.install();
      try {
        for (let i = 0; i < count; i += 1) {
          const calendar = new WarCalendarLifecycle(host, {
            toolbarContent: 'Toolbar',
            footerContent: 'Footer',
            restoreHost,
          });
          calendar.mount();
          // Simulates an integrator touching the host after mount.
          host.setAttribute('data-integrator', '1');
          host.append(doc.createElement('span'));
          calendar.destroy();
          cycles += 1;
        }
      } finally {
        probe.uninstall();
      }
      render();
    };

    target.append(
      action(doc, 'Mount/destroy once', () => run(1)),
      action(doc, 'Run 100 cycles', () => run(100)),
      toggle(doc, 'restoreHost', true, (checked) => {
        restoreHost = checked;
      }),
      out,
      host,
    );
  },
} satisfies Example;