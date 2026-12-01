import type { Example } from '../../lib/examples.js';
import {
  WarCalendar,
  WarCalendarLifecycle,
  type VisibilityStrategy,
} from '@warlockcode/warui';
import { action, eventLog, select, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar, WarCalendarLifecycle } from '@warlockcode/warui';

const lifecycle = new WarCalendarLifecycle(new WarCalendar(host), {
  visibilityStrategy: 'measure-then-show',
  initialWidth: 800,
  initialBreakpoint: 'medium',
});
lifecycle.on('firstpaint', ({ width, height, breakpoint }) => {
  console.log(width, height, breakpoint);
});
lifecycle.mount();`;

export default {
  featureId: 'CALE-A01-F19',
  title: 'Deterministic first paint',
  description:
    'The first painted frame shows the final layout: measured size and breakpoint are applied synchronously before the root becomes visible.',
  expectedBehavior:
    "With 'measure-then-show', frame 1 already shows the final layout and all filmstrip frames are identical. With 'immediate', frame 1 shows the size hint (breakpoint 'compact') and a later frame shows the measured layout, which demonstrates the difference.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'visibilityStrategy',
      description:
        "'measure-then-show' (default) measures and lays out synchronously before the root is visible; 'immediate' paints the hint layout first and reconciles after the first frame.",
      type: "'measure-then-show' | 'immediate'",
    },
    {
      kind: 'Option',
      name: 'initialWidth / initialHeight / initialBreakpoint',
      description:
        'Size hints used while the container measures 0 (for example server-rendered markup). A real measurement replaces them.',
      type: 'number | number | string',
    },
    {
      kind: 'Event',
      name: 'firstpaint',
      description:
        'Fires once, after the first frame in which the final layout is visible. Detail: { width, height, breakpoint, strategy }.',
      type: "(detail: { width: number; height: number; breakpoint?: string; strategy: VisibilityStrategy }) => void",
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
    let strategy: VisibilityStrategy = 'measure-then-show';
    let throttle = false;
    let lifecycle: WarCalendarLifecycle | undefined;
    let run = 0;

    const host = doc.createElement('div');
    host.style.cssText = 'inline-size:min(100%,800px);block-size:320px';
    const filmstrip = doc.createElement('ol');
    filmstrip.setAttribute('aria-label', 'Filmstrip: first 5 frames');
    const verdict = doc.createElement('p');
    verdict.setAttribute('role', 'status');
    const log = eventLog(doc);

    const reload = () => {
      lifecycle?.destroy();
      filmstrip.replaceChildren();
      verdict.textContent = '';
      run += 1;
      const current = run;
      if (throttle) {
        // Simulated CPU throttling: block the main thread before mounting.
        const end = performance.now() + 200;
        while (performance.now() < end) {
          /* busy wait */
        }
      }
      lifecycle = new WarCalendarLifecycle(
        new WarCalendar(host, { toolbarContent: 'Toolbar' }),
        { visibilityStrategy: strategy, initialBreakpoint: 'compact' },
      );
      lifecycle.on('firstpaint', ({ width, height, breakpoint }) =>
        log.write(`firstpaint: ${width}×${height} ${breakpoint ?? 'none'}`),
      );
      lifecycle.mount();

      const signatures: string[] = [];
      const sample = (frame: number) => {
        if (current !== run) return;
        const root = host.querySelector<HTMLElement>('.war-calendar');
        const box = root?.getBoundingClientRect();
        const signature = `${Math.round(box?.width ?? 0)}×${Math.round(box?.height ?? 0)}, breakpoint ${root?.dataset.breakpoint ?? 'none'}, ${root?.style.visibility === 'hidden' ? 'hidden' : 'visible'}`;
        signatures.push(signature);
        const item = doc.createElement('li');
        item.textContent = `Frame ${frame}: ${signature}`;
        filmstrip.append(item);
        if (frame < 5) {
          requestAnimationFrame(() => sample(frame + 1));
        } else {
          verdict.textContent = signatures.every((s) => s === signatures[0])
            ? 'All 5 frames are identical: no layout shift.'
            : 'Frames differ: the layout changed after the first paint.';
        }
      };
      requestAnimationFrame(() => sample(1));
    };

    target.append(
      select(
        doc,
        'visibilityStrategy',
        ['measure-then-show', 'immediate'],
        strategy,
        (value) => {
          strategy = value as VisibilityStrategy;
        },
      ),
      toggle(doc, 'Throttle CPU (simulated)', false, (checked) => {
        throttle = checked;
      }),
      action(doc, 'Reload demo', reload),
      host,
      filmstrip,
      verdict,
      log.element,
    );
    reload();
  },
} satisfies Example;