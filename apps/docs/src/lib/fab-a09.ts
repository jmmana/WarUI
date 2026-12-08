import { FAB_REFERENCE_STATES, type WarFab } from '@warlockcode/warui';
import { check, choice } from './element-example.js';
import { DIAL, type FabFeature } from './fab-feature-example.js';

const many = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    id: `a${i}`,
    label: `Action ${i + 1}`,
  }));

export const FAB_A09: Record<string, FabFeature> = {
  F01: {
    title: 'Rendering cost and frame budget',
    description:
      'Property changes in the same task are batched into one render; diagnostics() reports the render count and the last render time measured on your machine.',
    expected: '500 updates cause a single render.',
    source: {},
    code: 'console.log(fab.diagnostics());',
    render(demo) {
      const fab = demo.mount({ badge: '1' });
      demo.button('500 updates', () => {
        const before = fab.diagnostics().renders;
        for (let i = 1; i <= 500; i++) fab.badge = String(i);
        void fab.updateComplete.then(() => {
          const now = fab.diagnostics();
          demo.log(
            `renders: ${now.renders - before}, last: ${now.lastRenderMs.toFixed(2)} ms`,
          );
        });
      });
    },
  },
  F02: {
    title: 'Large data sets',
    description:
      'A dial is for few actions: at most 24 are kept and max-actions moves the overflow into a "+n" group that says how many are hidden.',
    expected: 'Twenty actions show as four plus a +16 group.',
    controls: [choice('max', 'max-actions', '5', ['3', '5', '8'])],
    source: { 'max-actions': 5 },
    render(demo, values) {
      demo.mount(
        { 'max-actions': String(values.max), open: true },
        { actions: many(20) },
      );
    },
  },
  F03: {
    title: 'Incremental updates and animation',
    description:
      'Updates reuse the existing elements. pause() holds drawing during bursts and resume() draws the latest state once.',
    expected:
      'While paused the badge stays still; resume shows the newest count.',
    controls: [check('still', 'No animation')],
    source: {},
    code: 'fab.pause();\n// many changes\nfab.resume();',
    render(demo, values) {
      let count = 1;
      const fab = demo.mount({
        badge: '1',
        ...(values.still ? { motion: 'reduce' } : {}),
      });
      demo.button('+10', () => {
        count += 10;
        fab.badge = String(count);
        demo.log(`value ${count}`);
      });
      demo.button('pause()', () => fab.pause());
      demo.button('resume()', () => fab.resume());
    },
  },
  F04: {
    title: 'Memory and cleanup',
    description:
      'Removing the element releases its page listeners, timers and observers; moving or re-adding it restores them.',
    expected:
      'After 300 mount cycles one Alt+Shift+K press still logs exactly one click.',
    source: { shortcut: 'Alt+Shift+K' },
    render(demo) {
      const fab = demo.mount({ shortcut: 'Alt+Shift+K' });
      demo.watch(fab, 'war-click');
      demo.button('300 mount cycles', () => {
        for (let i = 0; i < 300; i++) {
          const other = fab.cloneNode() as WarFab;
          demo.frame.append(other);
          other.remove();
        }
        demo.log('300 instances mounted and removed');
      });
    },
  },
  F05: {
    title: 'Many instances on one page',
    description:
      'Instances share one style sheet and with lazy-parts the dial is only built when opened.',
    expected: 'Add 200 buttons and read the time and DOM cost on your machine.',
    controls: [check('lazy', 'lazy-parts', true)],
    source: { 'lazy-parts': true },
    render(demo, values) {
      demo.mount({}, { actions: DIAL });
      demo.button('Add 200', () => {
        const start = performance.now();
        const added = Array.from({ length: 200 }, () =>
          demo.mount(
            { size: 'sm', 'lazy-parts': values.lazy === true },
            { actions: DIAL },
          ),
        );
        void Promise.all(added.map((fab) => fab.updateComplete)).then(() => {
          const dials = added.filter((fab) =>
            fab.shadowRoot?.querySelector('.list'),
          ).length;
          demo.log(
            `200 in ${(performance.now() - start).toFixed(0)} ms, dials built: ${dials}`,
          );
        });
      });
    },
  },
  F06: {
    title: 'Lazy loading of features',
    description:
      'loadActions fetches the dial the first time it is wanted, showing a spinner; a failure is announced and retry() tries again.',
    expected:
      'Click to load. With failure on, the error state appears and Retry loads again.',
    controls: [check('fail', 'First load fails')],
    source: {},
    code: "fab.loadActions = () => fetch('/actions').then((r) => r.json());",
    render(demo, values) {
      let attempts = 0;
      const fab = demo.mount(
        {},
        {
          loadActions: () => {
            const fail = values.fail === true && attempts++ === 0;
            return new Promise((resolve, reject) =>
              setTimeout(
                () => (fail ? reject(new Error('offline')) : resolve(DIAL)),
                800,
              ),
            );
          },
        },
      );
      fab.addEventListener('war-error', () =>
        demo.log('war-error: load failed'),
      );
      demo.button('Retry', () => fab.retry());
    },
  },
  F07: {
    title: 'Error boundaries and recovery',
    description:
      'Errors in your handler are caught: the FAB shows an error outline and description, reports war-action-error and offers retry().',
    expected: 'The first activation fails, Retry succeeds.',
    source: {},
    code: "fab.addEventListener('war-action-error', (e) => report(e.detail.error));",
    render(demo) {
      let attempts = 0;
      const fab = demo.mount(
        {},
        {
          actionHandler: () => {
            if (attempts++ % 2 === 0) throw new Error('boom');
          },
        },
      );
      demo.watch(fab, 'war-action-error', 'war-action-success');
      demo.button('Retry', () => fab.retry());
    },
  },
  F08: {
    title: 'Empty, loading and invalid data states',
    description:
      'No actions, loading and invalid numbers never throw: bad badges and progress are hidden and listed by diagnostics().',
    expected:
      'Each button renders safely and the warnings name what was ignored.',
    source: {},
    render(demo) {
      const fabs = [
        demo.mount({ label: 'Empty dial' }, { actions: [] }),
        demo.mount({ label: 'Loading', loading: true }),
        demo.mount({
          label: 'Invalid',
          badge: '-4',
          progress: 'abc',
          timestamp: 'yesterday',
        }),
      ];
      void Promise.all(fabs.map((fab) => fab.updateComplete)).then(() => {
        for (const fab of fabs)
          demo.log(
            `state="${fab.dataset.state}" warnings=${fab.diagnostics().warnings.join('; ') || 'none'}`,
          );
      });
    },
  },
  F09: {
    title: 'Resize and container responsiveness',
    description:
      'collapse-below hides the extended label while the container is narrower than the limit, using ResizeObserver. Hidden containers are ignored.',
    expected:
      'Drag the box corner narrower than 260px: the button becomes round; widen it to see the label.',
    source: { extended: true, 'collapse-below': 260 },
    render(demo) {
      const box = demo.node('div', '', {
        style:
          'resize:horizontal;overflow:auto;inline-size:360px;max-inline-size:100%;padding:24px;border:1px dashed currentColor',
      });
      demo.frame.append(box);
      box.append(demo.mount({ extended: true, 'collapse-below': 260 }));
      demo.button('Narrow', () => (box.style.inlineSize = '180px'));
      demo.button('Wide', () => (box.style.inlineSize = '360px'));
    },
  },
  F10: {
    title: 'Test hooks and stable selectors',
    description:
      'test-id adds data-testid to the button and actions, getState() snapshots state and eventLog keeps the last 20 events. Leave test-id out in production.',
    expected: 'Interact, then print the hooks.',
    source: { 'test-id': 'compose' },
    code: 'fab.getState();\nfab.eventLog;',
    render(demo) {
      const fab = demo.mount({ 'test-id': 'compose' }, { actions: DIAL });
      demo.button('Print hooks', () => {
        const ids = [...fab.shadowRoot!.querySelectorAll('[data-testid]')].map(
          (e) => e.getAttribute('data-testid'),
        );
        demo.log(`ids: ${ids.join(', ')}`);
        demo.log(`state: ${JSON.stringify(fab.getState())}`);
        demo.log(`events: ${fab.eventLog.map((e) => e.type).join(', ')}`);
      });
    },
  },
  F11: {
    title: 'Deterministic output and fake time',
    description:
      'clock replaces the timers used for undo, timeouts and long press, and lang fixes formatting, so tests are repeatable.',
    expected:
      'Activate, then Advance: the undo window ends exactly when you say.',
    source: { undo: 5000, lang: 'en' },
    code: 'fab.clock = myFakeClock;',
    render(demo) {
      let pending: (() => void)[] = [];
      const fab = demo.mount(
        { undo: 5000, lang: 'en' },
        {
          clock: {
            setTimeout: (run) => pending.push(run),
            clearTimeout: () => (pending = []),
          },
        },
      );
      demo.watch(fab, 'war-action-success', 'war-commit');
      demo.button('Advance clock', () => {
        const due = pending;
        pending = [];
        for (const run of due) run();
      });
    },
  },
  F12: {
    title: 'Visual regression and diagnostics',
    description:
      'FAB_REFERENCE_STATES is a gallery for screenshot and accessibility checks; diagnostics() reports timings and warnings locally and sends nothing.',
    expected:
      'All reference states render side by side; the log lists their warnings.',
    source: {},
    code: 'for (const state of FAB_REFERENCE_STATES) mount(state.attributes);',
    render(demo) {
      const fabs = FAB_REFERENCE_STATES.map((state) =>
        demo.mount({ ...state.attributes, label: state.name }),
      );
      void Promise.all(fabs.map((fab) => fab.updateComplete)).then(() =>
        demo.log(
          fabs
            .map(
              (fab) =>
                `${fab.label}: ${fab.diagnostics().warnings.join(', ') || 'ok'}`,
            )
            .join('\n'),
        ),
      );
    },
  },
};
