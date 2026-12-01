import type { Example } from '../../lib/examples.js';
import { WarCalendarLifecycle } from '@warlockcode/warui';
import { action } from '../../lib/calendar-demo.js';

const source = `import { WarCalendarLifecycle } from '@warlockcode/warui';

const calendar = new WarCalendarLifecycle(host);
calendar.mount();

// One render for all of these (same task).
calendar.setOptions({ showHeader: false });
calendar.setOptions({ showFooter: false });
calendar.setOptions({ headingLevel: 3 });

// Defers rendering until the promise settles, even across awaits.
await calendar.batch(async () => {
  calendar.setOptions({ label: 'Loading' });
  await fetchSettings();
  calendar.setOptions({ label: 'Ready' });
});

calendar.on('update', ({ changes }) => console.log(changes));
console.log(calendar.getOption('label'));`;

const FULL = {
  showHeader: true,
  showToolbar: true,
  showFooter: true,
  headingLevel: 2,
  label: 'Calendar',
  toolbarLabel: 'Calendar toolbar',
} as const;

const COMPACT = {
  showHeader: false,
  showToolbar: false,
  showFooter: true,
  headingLevel: 3,
  label: 'Compact calendar',
  toolbarLabel: 'Compact toolbar',
} as const;

type Patch = typeof FULL | typeof COMPACT;

export default {
  featureId: 'CALE-A01-F17',
  title: 'Runtime option updates with batching',
  description:
    'setOptions diffs partial options against the current state and applies all changes in one batched render.',
  expectedBehavior:
    'Apply all at once increments the render counter by 1. Apply one by one, done synchronously, also batches to 1 within the same task. Applying one by one across separate tasks renders once per changed option. Reset sets the counter back to 0.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'setOptions',
      description:
        'Accepts partial options. Calls in one task are collected and rendered once; values equal to the current one (Object.is, functions by reference) cause no render. Invalid keys are reported through the error event while valid keys still apply. Ignored with a warning during destroy.',
      type: '(partial: WarCalendarOptions) => void',
    },
    {
      kind: 'Method',
      name: 'getOption',
      description: 'Returns the last applied value of an option.',
      type: '(key: keyof WarCalendarOptions) => unknown',
    },
    {
      kind: 'Method',
      name: 'batch',
      description:
        'Defers rendering until fn returns, or until the promise it returns settles, so awaits inside fn stay in one batch.',
      type: '<T>(fn: () => T) => T | undefined',
    },
    {
      kind: 'Method',
      name: 'update event',
      description:
        'Emitted after the batched render with the changed keys and { previous, next } for each.',
      type: '({ changed, changes }) => void',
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
    host.style.blockSize = '400px';
    const calendar = new WarCalendarLifecycle(host);
    calendar.mount();

    let baseline = calendar.renderCount;
    const badge = doc.createElement('output');
    badge.setAttribute('aria-label', 'Render counter');
    const refresh = () => {
      badge.textContent = `Renders: ${calendar.renderCount - baseline}`;
    };
    calendar.on('update', refresh);
    refresh();

    let compact = false;
    const preview = doc.createElement('pre');
    preview.setAttribute('aria-label', 'Next settings');
    const next = (): Patch => (compact ? FULL : COMPACT);
    const showNext = () => {
      preview.textContent = JSON.stringify(next(), null, 2);
    };
    showNext();

    const steps = (patch: Patch) => [
      () => calendar.setOptions({ showHeader: patch.showHeader }),
      () => calendar.setOptions({ showToolbar: patch.showToolbar }),
      () => calendar.setOptions({ showFooter: patch.showFooter }),
      () => calendar.setOptions({ headingLevel: patch.headingLevel }),
      () => calendar.setOptions({ label: patch.label }),
      () => calendar.setOptions({ toolbarLabel: patch.toolbarLabel }),
    ];
    const take = (): Patch => {
      const patch = next();
      compact = !compact;
      showNext();
      return patch;
    };

    target.append(
      action(doc, 'Apply all at once', () => calendar.setOptions(take())),
      action(doc, 'Apply one-by-one', () => {
        for (const step of steps(take())) step();
      }),
      action(doc, 'Apply one-by-one (separate tasks)', () => {
        const run = async () => {
          for (const step of steps(take())) {
            step();
            await new Promise<void>((resolve) => setTimeout(resolve, 0));
          }
        };
        void run();
      }),
      action(doc, 'Reset render counter', () => {
        baseline = calendar.renderCount;
        refresh();
      }),
      badge,
      preview,
      host,
    );
  },
} satisfies Example;