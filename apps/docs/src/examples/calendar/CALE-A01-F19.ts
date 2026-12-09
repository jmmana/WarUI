import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, choice, eventLog, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host, { sizing: 'fill', visibilityStrategy: 'measure-then-show' });
calendar.on('firstpaint', ({ breakpoint }) => console.log(breakpoint));
calendar.mount();`;

export default {
  featureId: "CALE-A01-F19",
  title: "Deterministic first paint",
  description:
    "Measure before the first paint so the first visible frame already has the final layout.",
  expectedBehavior:
    "With 'measure-then-show' every captured frame shows the final layout. With 'immediate' the first frame can show the unmeasured state.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Property",
      name: "visibilityStrategy",
      description:
        "'measure-then-show' measures synchronously and reveals once; 'immediate' measures on the first frame.",
      type: "'measure-then-show' | 'immediate'",
    },
    {
      kind: "Property",
      name: "initialWidth / initialHeight / initialBreakpoint",
      description:
        "Used when the host reports no size or no window exists.",
      type: "number | string | null",
    },
    {
      kind: "Event",
      name: "firstpaint",
      description:
        "Fires once, after the first frame with the final layout.",
      type: "{ breakpoint: string | null; width: number; height: number }",
    },
    {
      kind: "Method",
      name: "WarCalendar.resetIds",
      description:
        "Seeds instance ids so two mounts produce identical DOM.",
      type: "(seed?: number) => void",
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
    let strategy: 'measure-then-show' | 'immediate' = 'measure-then-show';
    const stage = doc.createElement('div');
    stage.style.cssText = 'inline-size:100%;max-inline-size:640px;block-size:260px;border:1px dashed currentColor';
    const strip = doc.createElement('ol');
    strip.setAttribute('aria-label', 'First frames');
    const log = eventLog(doc);
    let current: WarCalendar | undefined;
    let generation = 0;
    const reload = () => {
      generation += 1;
      const mine = generation;
      current?.destroy();
      stage.replaceChildren();
      strip.replaceChildren();
      const host = doc.createElement('div');
      host.style.blockSize = '100%';
      stage.append(host);
      const cal = new WarCalendar(host, { sizing: 'fill', visibilityStrategy: strategy });
      current = cal;
      cal.on('firstpaint', ({ breakpoint, width }) => log.write(`firstpaint: ${breakpoint} at ${Math.round(width)}px`));
      cal.mount();
      let frames = 0;
      const capture = () => {
        if (mine !== generation) return;
        const root = host.querySelector<HTMLElement>('.war-calendar');
        const item = doc.createElement('li');
        item.textContent = `frame ${frames + 1}: breakpoint ${root?.dataset.breakpoint ?? 'not measured'}, ${root?.style.visibility === 'hidden' ? 'hidden' : 'visible'}`;
        strip.append(item);
        frames += 1;
        if (frames < 5) requestAnimationFrame(capture);
      };
      capture();
    };
    target.append(
      choice(doc, 'visibilityStrategy', ['measure-then-show', 'immediate'], strategy, (v) => (strategy = v as typeof strategy)),
      toggle(doc, 'Throttle CPU (simulated)', false, (checked) => {
        if (checked) { const end = performance.now() + 120; while (performance.now() < end) { /* busy */ } }
      }),
      action(doc, 'Reload demo', reload),
      stage,
      strip,
      log.element,
    );
    reload();
  },
} satisfies Example;
