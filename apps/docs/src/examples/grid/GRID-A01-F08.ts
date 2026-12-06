import type { GridLifecyclePhase } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import {
  createPeopleGrid,
  mountGridDemo,
  mountGridView,
  type GridView,
  type Person,
} from './_demo/index.js';

const source = `await api.attach({
  render: () => renderRows(api.getVisibleRows()),
  measure: () => measureFirstRow(),
  detach: () => removeRenderedRows(),
});
await api.whenReady();`;

export default {
  featureId: 'GRID-A01-F08',
  title: 'Grid lifecycle phases',
  description:
    'Follow attach, ready, detach and disposal while moving one grid between containers.',
  expectedBehavior:
    'Ready follows the first render and layout measurement. Reattachment keeps selection and focus. Readiness rejects after disposal.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'getLifecyclePhase',
      description: 'Reads the current lifecycle phase.',
    },
    {
      kind: 'Method',
      name: 'attach',
      description:
        'Runs rendering and measurement with an attachment abort signal.',
    },
    {
      kind: 'Method',
      name: 'whenReady',
      description:
        'Resolves after the measurement, or rejects if disposal or detachment interrupts readiness.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const api = createPeopleGrid(60);
    const demo = mountGridDemo(target, { grid: api });
    // The grids live in the two containers below; the demo's own view stays hidden.
    demo.view.element.hidden = true;
    const timeline = demo.log('Lifecycle timeline', 'Lifecycle');
    const result = demo.output('Lifecycle result', '', 'Lifecycle');
    const first = demo.box('First container');
    const second = demo.box('Second container');
    let restore = false;
    let measuredHeight = 0;
    const note = (phase: GridLifecyclePhase) => {
      timeline.add(`${phase} · ${performance.now().toFixed(1)} ms`);
      result.value =
        phase === 'ready' ? `ready after measuring ${measuredHeight}px` : phase;
    };
    const row = demo.button('Select first row', () => {
      api.setSelection(['0']);
    });
    row.disabled = true;
    api.subscribe(
      (state) => state.selection.rowIds.includes('0'),
      (selected) => row.setAttribute('aria-pressed', String(selected)),
      { fireImmediately: true },
    );
    row.addEventListener('focus', () => {
      restore = true;
    });
    const attach = (container: HTMLElement) => {
      let view: GridView<Person> | undefined;
      row.disabled = true;
      const ready = api.attach({
        render: () => {
          view = mountGridView<Person>(container, api, {
            label: 'People',
            height: 260,
          });
        },
        measure: () => {
          measuredHeight = Math.round(
            view?.element.getBoundingClientRect().height ?? 0,
          );
        },
        detach: () => {
          view?.destroy();
          view = undefined;
        },
        restoreFocus: () => {
          if (container.contains(target.ownerDocument.activeElement))
            target.focus();
        },
      });
      void ready
        .then(() => {
          row.disabled = false;
          if (restore) row.focus();
        })
        .catch((error: unknown) => {
          result.value =
            error instanceof Error ? error.message : 'Attachment failed';
        });
    };
    target.tabIndex = -1;
    const a = demo.button('Attach to container', () => attach(first));
    const b = demo.button('Detach', () => api.detach());
    const c = demo.button('Re-attach to another container', () =>
      attach(second),
    );
    const d = demo.button('Dispose', () => {
      api.dispose();
      void api.whenReady().catch((error: unknown) => {
        result.value = error instanceof Error ? error.name : 'Grid disposed';
      });
    });
    const update = (phase: GridLifecyclePhase) => {
      note(phase);
      a.disabled = phase !== 'created';
      b.disabled = phase !== 'ready' && phase !== 'attached';
      c.disabled = phase !== 'detached';
      d.disabled = phase === 'disposing' || phase === 'disposed';
    };
    for (const phase of [
      'attached',
      'ready',
      'detached',
      'disposing',
      'disposed',
    ] as const) {
      api.on(`lifecycle:${phase}`, () => update(phase));
    }
    update('created');
  },
} satisfies Example;
