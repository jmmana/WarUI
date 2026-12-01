import type { Example } from '../../lib/examples.js';
import { WarCalendar, WarCalendarLifecycle } from '@warlockcode/warui';
import { action, range, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar, WarCalendarLifecycle } from '@warlockcode/warui';

const lifecycle = new WarCalendarLifecycle(new WarCalendar(host), {
  placeholder: true,
  placeholderMinDuration: 0,
});
// The skeleton is shown until the promise settles.
lifecycle.mount(renderBody());`;

const box = (element: Element | null): string => {
  const rect = element?.getBoundingClientRect();
  return `${Math.round(rect?.width ?? 0)}×${Math.round(rect?.height ?? 0)}`;
};

export default {
  featureId: 'CALE-A01-F20',
  title: 'Initial placeholder skeleton',
  description:
    'Show a correctly sized skeleton while the heavier body renders. It occupies the final dimensions, so nothing shifts when the calendar appears.',
  expectedBehavior:
    'The skeleton appears immediately at the exact final size and is replaced by the real calendar without any change in dimensions. Renders shorter than placeholderMinDuration do not flash the skeleton.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'placeholder',
      description:
        'true renders the default skeleton; a function returns custom content (clamped to the container; null or undefined selects the default). The root has aria-busy="true" while the skeleton is shown and "false" afterwards; the skeleton is aria-hidden and a visually hidden "Loading calendar" status is provided.',
      type: 'boolean | ((context) => string | Node | null | undefined)',
    },
    {
      kind: 'Option',
      name: 'placeholderMinDuration',
      description:
        'Milliseconds a render must last before the skeleton is shown (default 0). Renders that settle earlier never show it.',
      type: 'number',
    },
    {
      kind: 'Method',
      name: 'mount',
      description:
        'Accepts the promise that marks the end of the body render. A rejected promise counts as completion.',
      type: '(ready?: PromiseLike<unknown>) => void',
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
    let enabled = true;
    let delay = 800;
    let minDuration = 0;
    let lifecycle: WarCalendarLifecycle | undefined;
    let run = 0;

    const host = doc.createElement('div');
    host.style.blockSize = '360px';
    const report = doc.createElement('p');
    report.setAttribute('role', 'status');

    const reload = () => {
      lifecycle?.destroy();
      run += 1;
      const current = run;
      lifecycle = new WarCalendarLifecycle(new WarCalendar(host), {
        placeholder: enabled,
        placeholderMinDuration: minDuration,
      });
      const ready = new Promise<void>((resolve) => setTimeout(resolve, delay));
      lifecycle.mount(ready);
      const root = host.querySelector('.war-calendar');
      const skeleton = host.querySelector('.war-calendar__placeholder');
      const before = box(root);
      report.textContent = skeleton
        ? `Skeleton ${box(skeleton)}, calendar ${before}: ${box(skeleton) === before ? 'identical' : 'different'}.`
        : 'Skeleton not shown.';
      void ready.then(() => {
        if (current !== run) return;
        report.textContent += ` Calendar rendered at ${box(root)} (was ${before}).`;
      });
    };

    target.append(
      toggle(doc, 'placeholder', true, (checked) => {
        enabled = checked;
      }),
      range(doc, 'Simulated render delay (ms)', 0, 2000, 800, (value) => {
        delay = value;
      }),
      range(doc, 'placeholderMinDuration (ms)', 0, 1000, 0, (value) => {
        minDuration = value;
      }),
      action(doc, 'Reload', reload),
      host,
      report,
    );
    reload();
  },
} satisfies Example;