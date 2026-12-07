import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, slider, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host, {
  placeholder: true,
  placeholderMinDuration: 100,
  whenReady: () => fetchEvents(),
});
calendar.mount();`;

export default {
  featureId: "CALE-A01-F20",
  title: "Initial placeholder skeleton",
  description:
    "Show a same-size skeleton while asynchronous content is pending, without flashing for fast renders.",
  expectedBehavior:
    "The skeleton appears at the exact final size and is replaced without a size change. Renders shorter than placeholderMinDuration never show it. aria-busy is true while pending.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Property",
      name: "whenReady",
      description:
        "Function returning a promise; the calendar is busy until it settles.",
      type: "(() => Promise<unknown>) | null",
    },
    {
      kind: "Property",
      name: "placeholder",
      description:
        "true for the default skeleton, or a render function (its content is clamped to the calendar).",
      type: "boolean | ((size: { width: number; height: number }) => Node)",
    },
    {
      kind: "Property",
      name: "placeholderMinDuration",
      description:
        "Delay in ms before the skeleton may appear.",
      type: "number",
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
    let minimum = 100;
    const stage = doc.createElement('div');
    stage.style.cssText = 'inline-size:100%;max-inline-size:640px;block-size:300px';
    const state = doc.createElement('p');
    let current: WarCalendar | undefined;
    const reload = () => {
      current?.destroy();
      stage.replaceChildren();
      const host = doc.createElement('div');
      host.style.blockSize = '100%';
      stage.append(host);
      const cal = new WarCalendar(host, {
        sizing: 'fill',
        placeholder: enabled,
        placeholderMinDuration: minimum,
        whenReady: () => new Promise((resolve) => setTimeout(resolve, delay)),
      });
      current = cal;
      cal.mount();
      const root = host.querySelector<HTMLElement>('.war-calendar');
      const poll = () => {
        state.textContent = `aria-busy=${root?.getAttribute('aria-busy') ?? ''}, skeleton ${root?.querySelector('.war-calendar__placeholder') ? 'visible' : 'hidden'}`;
        if (root?.getAttribute('aria-busy') === 'true') setTimeout(poll, 50);
      };
      poll();
    };
    target.append(
      toggle(doc, 'placeholder', true, (checked) => (enabled = checked)),
      slider(doc, 'Simulated render delay (ms)', 0, 2000, 800, (v) => (delay = v), 50),
      slider(doc, 'placeholderMinDuration (ms)', 0, 1000, 100, (v) => (minimum = v), 50),
      action(doc, 'Reload', reload),
      state,
      stage,
    );
    reload();
  },
} satisfies Example;
