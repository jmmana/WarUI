import type { WarEmptyState } from '@warlockcode/warui';
import type { Control, Example } from './examples.js';
import { type Attribute, defineElementExample } from './element-example.js';

type Values = Readonly<Record<string, string | boolean | number>>;
type Demo = (
  panel: HTMLElement,
  element: WarEmptyState,
  values: Values,
  report: HTMLOutputElement,
) => void | Promise<void>;

const { example, source } = defineElementExample({
  tag: 'war-empty-state',
  names: {
    html: 'war-empty-state',
    react: 'WarEmptyState',
    angular: 'war-empty-state-angular',
    vue: 'WarEmptyState',
    blazor: 'WarEmptyState',
  },
});

const number = (
  name: string,
  label: string,
  value: number,
  min: number,
  max: number,
): Control => ({ type: 'number', name, label, default: value, min, max });
const toggle = (name: string, label: string, value = true): Control => ({
  type: 'checkbox',
  name,
  label,
  default: value,
});
const select = (
  name: string,
  label: string,
  values: readonly string[],
): Control => ({
  type: 'select',
  name,
  label,
  default: values[0]!,
  options: values.map((value) => ({ value, label: value })),
});

const reportJson = (report: HTMLOutputElement, value: unknown): void => {
  report.textContent = JSON.stringify(value, null, 2);
};

function button(
  panel: HTMLElement,
  label: string,
  run: () => void,
): HTMLButtonElement {
  const control = panel.ownerDocument.createElement('button');
  control.type = 'button';
  control.textContent = label;
  control.addEventListener('click', run);
  panel.append(control);
  return control;
}

function definition(
  id: string,
  title: string,
  behavior: string,
  controls: Control[],
  api: Example['api'],
  attributes: Attribute[],
  javascript: string,
  run: Demo,
): Example {
  return example(
    {
      featureId: `EMPT-A09-${id}`,
      title,
      description: behavior,
      expectedBehavior: behavior,
      controls,
      api,
      async render(panel, values) {
        const element = panel.ownerDocument.createElement('war-empty-state');
        element.type = 'first-use';
        const report = panel.ownerDocument.createElement('output');
        report.style.whiteSpace = 'pre-wrap';
        panel.append(element, report);
        await run(panel, element, values, report);
      },
    },
    (framework) => {
      const markup = source(framework, '', attributes);
      return framework === 'html'
        ? `${markup}\n<script type="module">\nconst state = document.querySelector('war-empty-state');\n${javascript}\n</script>`
        : markup;
    },
  );
}

export const renderCost = definition(
  'F01',
  'Measure batched rendering',
  'A burst of text writes coalesces into one update. The meter reports actual JavaScript duration and the next frame interval.',
  [
    number('writes', 'Synchronous writes', 100, 1, 10000),
    number('budget', 'JavaScript budget (ms)', 8, 1, 40),
  ],
  [
    { kind: 'property', name: 'renderBudget', type: 'number' },
    { kind: 'property', name: 'perf' },
  ],
  [['render-budget', '8']],
  'state.updateContent({ title: "First write" });\nstate.updateContent({ title: "Final write" });\nawait state.updateComplete;\nconsole.log(state.perf);',
  (panel, state, values, report) => {
    state.renderBudget = Number(values.budget);
    button(panel, 'Run burst', () =>
      requestAnimationFrame(async (start) => {
        for (let index = 0; index < Number(values.writes); index++)
          state.updateContent({ title: `Update ${index + 1}` });
        await state.updateComplete;
        requestAnimationFrame((end) =>
          reportJson(report, { ...state.perf, frameIntervalMs: end - start }),
        );
      }),
    );
  },
);

export const largeData = definition(
  'F02',
  'Bound large guidance lists',
  'Only a bounded slice is read and rendered. The summary names the sampling method and omitted entries.',
  [
    number('size', 'Guidance entries', 1000000, 0, 1000000),
    select('method', 'Method', ['window', 'uniform']),
  ],
  [
    { kind: 'property', name: 'maxPoints' },
    { kind: 'property', name: 'sampling' },
  ],
  [
    ['max-points', '8'],
    ['sampling', 'uniform'],
  ],
  'state.suggestions = Array.from({ length: 1000 }, (_, i) => `Option ${i + 1}`);',
  (_panel, state, values) => {
    const entries = new Proxy(new Array<string>(Number(values.size)), {
      has: (target, key) =>
        /^\d+$/.test(String(key))
          ? Number(key) < target.length
          : Reflect.has(target, key),
      get: (target, key) =>
        /^\d+$/.test(String(key))
          ? `Option ${Number(key) + 1}`
          : Reflect.get(target, key),
    });
    state.suggestions = entries;
    state.maxPoints = 8;
    state.sampling = values.method === 'uniform' ? 'uniform' : 'window';
  },
);

export const incremental = definition(
  'F03',
  'Incremental feed updates',
  'Change the feed rate and toggle motion. Pause holds the displayed title and replay shows the newest pending title.',
  [
    number('rate', 'Updates per second', 4, 1, 10),
    toggle('motion', 'Animate changed copy'),
  ],
  [
    { kind: 'method', name: 'updateContent' },
    { kind: 'method', name: 'pause' },
    { kind: 'property', name: 'animateContent' },
  ],
  [['animate-content', true]],
  'state.updateContent({ title: "Feed 1" });\nstate.pause();\nstate.updateContent({ title: "Feed 2" });\nstate.pause(false);',
  (panel, state, values, report) => {
    state.animateContent = Boolean(values.motion);
    let paused = false;
    let count = 0;
    let last = 0;
    const control = button(panel, 'Pause feed', () => {
      paused = !paused;
      state.pause(paused);
      control.textContent = paused ? 'Resume feed' : 'Pause feed';
      report.textContent = paused ? 'Feed paused' : 'Feed running';
    });
    const tick = (time: number) => {
      if (!state.isConnected) return;
      if (time - last >= 1000 / Number(values.rate)) {
        last = time;
        state.updateContent({ title: `Feed update ${++count}` });
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  },
);

interface MemoryPerformance extends Performance {
  memory?: { usedJSHeapSize: number };
}
const memory = () =>
  (performance as MemoryPerformance).memory?.usedJSHeapSize ??
  'Unavailable in this browser';

export const cleanup = definition(
  'F04',
  'Mount and remove repeatedly',
  'Cycles exercise real component teardown and reattachment. Heap readings are shown when the browser exposes them.',
  [number('cycles', 'Mount cycles', 1000, 1, 3000)],
  [
    { kind: 'method', name: 'destroy' },
    { kind: 'property', name: 'restoreFocusTo' },
  ],
  [],
  'const parent = state.parentElement;\nstate.destroy();\nparent.append(state);',
  (panel, state, values, report) => {
    const control = button(panel, 'Run mount cycle', async () => {
      control.disabled = true;
      const before = memory();
      let cycles = 0;
      while (cycles < Number(values.cycles) && panel.isConnected) {
        for (
          let batch = 0;
          batch < 50 && cycles < Number(values.cycles);
          batch++, cycles++
        ) {
          state.destroy();
          panel.prepend(state);
        }
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => resolve()),
        );
      }
      reportJson(report, {
        cycles,
        heapBytesBefore: before,
        heapBytesAfter: memory(),
      });
      control.disabled = false;
    });
    state.restoreFocusTo = control;
  },
);

export const manyInstances = definition(
  'F05',
  'Defer artwork across many instances',
  'Text is available immediately. Artwork appears on intersection. The meter reports observed creation time per instance.',
  [
    number('count', 'Instance count', 200, 1, 1500),
    toggle('lazy', 'Defer decorative artwork'),
  ],
  [{ kind: 'property', name: 'lazyParts', type: 'boolean' }],
  [
    ['lazy-parts', true],
    ['illustration', 'no-data'],
  ],
  'state.lazyParts = true;\nstate.illustration = "no-data";',
  async (panel, state, values, report) => {
    state.remove();
    const grid = panel.ownerDocument.createElement('div');
    grid.style.cssText =
      'max-height:24rem;overflow:auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(10rem,1fr))';
    grid.tabIndex = 0;
    grid.setAttribute('aria-label', 'Empty state instances');
    panel.append(grid);
    const instances: WarEmptyState[] = [];
    let elapsed = 0;
    for (let index = 0; index < Number(values.count);) {
      const start = performance.now();
      const batch: WarEmptyState[] = [];
      for (
        let end = Math.min(index + 50, Number(values.count));
        index < end;
        index++
      ) {
        const item = panel.ownerDocument.createElement('war-empty-state');
        item.title = `No items in view ${index + 1}`;
        item.illustration = 'no-data';
        item.lazyParts = Boolean(values.lazy);
        batch.push(item);
      }
      grid.append(...batch);
      await Promise.all(batch.map((item) => item.updateComplete));
      elapsed += performance.now() - start;
      instances.push(...batch);
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => resolve()),
      );
      if (!panel.isConnected) return;
    }
    reportJson(report, {
      instances: instances.length,
      creationMsPerInstance: elapsed / instances.length,
      heapBytes: memory(),
    });
  },
);

export const lazyTutorial = definition(
  'F06',
  'Load tutorial UI on demand',
  'Enable lazy loading to defer the tutorial UI chunk until the button is activated. The loading message and fallback use a polite status region.',
  [toggle('lazy', 'Load the tutorial UI on first use')],
  [
    { kind: 'property', name: 'lazy' },
    { kind: 'property', name: 'media' },
  ],
  [],
  'state.lazy = true;\nstate.media = { label: "Open tutorial", href: "/tutorial.mp4" };',
  (_panel, state, values) => {
    state.lazy = Boolean(values.lazy);
    state.media = {
      label: 'Open tutorial',
      href: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    };
  },
);

export const errorRecovery = definition(
  'F07',
  'Recover from a content failure',
  'Inject a synchronous or asynchronous failure. The prior message stays visible, and the retry button applies the new content.',
  [
    select('fault', 'Fault type', [
      'synchronous',
      'asynchronous',
      'invalid result',
    ]),
  ],
  [
    { kind: 'method', name: 'loadContent' },
    { kind: 'method', name: 'retry' },
    { kind: 'event', name: 'war-error' },
  ],
  [],
  'await state.loadContent(async signal => {\n  const response = await fetch("/empty-message.json", { signal });\n  if (!response.ok) throw new Error("Could not load content");\n  return response.json();\n});',
  (panel, state, values, report) => {
    button(panel, 'Inject failure', () => {
      let failed = false;
      void state.loadContent(() => {
        if (failed)
          return {
            title: 'Recovered',
            description: 'The content update succeeded.',
          };
        failed = true;
        if (values.fault === 'asynchronous')
          return Promise.reject(new Error('Asynchronous failure'));
        if (values.fault === 'invalid result')
          return { title: null } as unknown as { title: string };
        throw new Error('Synchronous failure');
      });
    });
    state.addEventListener('war-error', () => {
      report.textContent = 'The host received war-error.';
    });
  },
);

const dataStates = ['empty', 'loading', 'partial', 'invalid'] as const;
export const dataMessages = definition(
  'F08',
  'Announce data states',
  'Choose a loading, empty, partial or invalid data state. Each displays the expected message, and the host can override its copy.',
  [
    select('state', 'Data state', dataStates),
    toggle('custom', 'Use custom copy'),
  ],
  [
    { kind: 'property', name: 'emptyContent' },
    { kind: 'property', name: 'invalid' },
    { kind: 'property', name: 'loading' },
    { kind: 'property', name: 'state' },
  ],
  [['state', 'partial']],
  'state.emptyContent = { partial: { description: "Review the available records." } };',
  (_panel, state, values) => {
    state.type = '';
    state.state = dataStates.find((value) => value === values.state);
    if (values.custom)
      state.emptyContent = {
        empty: {
          title: 'No reports',
          description: 'Create a report to begin.',
        },
        loading: {
          title: 'Checking for reports',
          description: 'Wait while the source responds.',
        },
        partial: {
          title: 'Some reports are available',
          description: 'Open an existing report.',
        },
        invalid: {
          title: 'Reports could not be read',
          description: 'Check the source values.',
        },
      };
  },
);

export const resize = definition(
  'F09',
  'Adapt to container width',
  'Below 320 pixels the decorative artwork shrinks and the layout stacks. Zero-size containers do not recompute the view.',
  [number('width', 'Container width (px)', 280, 0, 600)],
  [
    { kind: 'property', name: 'resizeMode' },
    { kind: 'property', name: 'minSize' },
  ],
  [
    ['resize-mode', 'compact'],
    ['min-size', '320'],
    ['layout', 'horizontal'],
  ],
  'state.resizeMode = "compact";\nstate.minSize = 320;',
  (_panel, state, values) => {
    state.layout = 'horizontal';
    state.illustration = 'no-data';
    state.resizeMode = 'compact';
    state.minSize = 320;
    state.style.inlineSize = `${values.width}px`;
    state.style.maxInlineSize = '100%';
    if (!Number(values.width)) state.style.display = 'none';
  },
);

export const hooks = definition(
  'F10',
  'Inspect the test snapshot',
  'Enable test hooks and try the preset action. The snapshot uses resolved view flags and the event log lists only names.',
  [toggle('hooks', 'Enable test hooks')],
  [
    { kind: 'property', name: 'testHooks' },
    { kind: 'method', name: 'getState' },
    { kind: 'property', name: 'eventLog' },
  ],
  [
    ['test-hooks', true],
    ['type', 'first-use'],
  ],
  'console.log(state.getState(), state.eventLog);',
  async (_panel, state, values, report) => {
    state.testHooks = Boolean(values.hooks);
    const refresh = () =>
      reportJson(
        report,
        state.testHooks
          ? { state: state.getState(), events: state.eventLog }
          : { enabled: false },
      );
    state.addEventListener('war-action', refresh);
    await state.updateComplete;
    refresh();
  },
);

export const fakeClock = definition(
  'F11',
  'Advance a manual clock',
  'Choose the elapsed time and see whether the loading skeleton is due. The coming-soon date uses a fixed locale and UTC.',
  [number('elapsed', 'Elapsed time (ms)', 150, 0, 1000)],
  [
    { kind: 'property', name: 'clock' },
    { kind: 'property', name: 'fixedLocale' },
  ],
  [
    ['loading', true],
    ['delay', '300'],
  ],
  'const callbacks = new Set();\nstate.clock = { now: () => 0, schedule(fn) { callbacks.add(fn); return () => callbacks.delete(fn); } };\nawait state.updateComplete;\nfor (const callback of callbacks) callback();',
  async (panel, state, values, report) => {
    let now = 0;
    const tasks = new Map<() => void, number>();
    state.clock = {
      now: () => now,
      schedule(fn, delay) {
        tasks.set(fn, now + delay);
        return () => {
          tasks.delete(fn);
        };
      },
    };
    state.loading = true;
    state.delay = 300;
    state.testHooks = true;
    const date = panel.ownerDocument.createElement('war-empty-state');
    date.type = 'coming-soon';
    date.fixedLocale = 'en-GB';
    date.date = '2026-12-02T15:00:00Z';
    panel.append(date);
    await state.updateComplete;
    now = Number(values.elapsed);
    for (const [task, due] of tasks)
      if (due <= now) {
        tasks.delete(task);
        task();
      }
    await state.updateComplete;
    report.textContent = `Skeleton visible: ${state.getState()?.skeleton}`;
  },
);

export const gallery = definition(
  'F12',
  'Review reference states and local diagnostics',
  'Choose a theme and replay any reference state. Opt in to display locally measured JavaScript timing and recent event names.',
  [
    select('theme', 'Theme', ['light', 'dark', 'high-contrast']),
    select('state', 'Reference state', [
      'empty',
      'loading',
      'partial',
      'invalid',
      'error',
      'no-results',
    ]),
    toggle('diagnostics', 'Show diagnostics', false),
  ],
  [
    { kind: 'method', name: 'diagnostics' },
    { kind: 'constant', name: 'warEmptyStateReferenceStates' },
  ],
  [
    ['state', 'error'],
    ['theme', 'light'],
  ],
  'state.renderBudget = 8;\nstate.testHooks = true;\nawait state.updateComplete;\nconsole.log(state.diagnostics());',
  async (_panel, state, values, report) => {
    state.type = '';
    state.state = String(values.state) as WarEmptyState['state'];
    state.theme = String(values.theme) as WarEmptyState['theme'];
    if (!values.diagnostics) return;
    state.testHooks = true;
    state.renderBudget = 8;
    await state.updateComplete;
    reportJson(report, state.diagnostics());
  },
);
