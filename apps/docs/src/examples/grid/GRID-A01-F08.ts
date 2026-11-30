import type { GridLifecyclePhase } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action, productGrid } from '../../lib/grid-demo.js';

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
    const doc = target.ownerDocument;
    const api = productGrid(4);
    const timeline = doc.createElement('ol');
    timeline.setAttribute('role', 'log');
    timeline.setAttribute('aria-label', 'Lifecycle timeline');
    const first = doc.createElement('section');
    first.setAttribute('aria-label', 'First container');
    const second = doc.createElement('section');
    second.setAttribute('aria-label', 'Second container');
    const result = doc.createElement('output');
    result.setAttribute('aria-label', 'Lifecycle result');
    let restore = false;
    let measuredHeight = 0;
    const note = (phase: GridLifecyclePhase) => {
      const item = doc.createElement('li');
      item.textContent = `${phase} · ${performance.now().toFixed(1)} ms`;
      timeline.append(item);
      result.value =
        phase === 'ready' ? `ready after measuring ${measuredHeight}px` : phase;
    };
    const attach = (container: HTMLElement) => {
      const row = action(doc, 'Select first row', () => {
        api.setSelection(['0']);
        row.setAttribute('aria-pressed', 'true');
      });
      row.disabled = true;
      row.setAttribute(
        'aria-pressed',
        String(api.getState().selection.rowIds.includes('0')),
      );
      row.addEventListener('focus', () => {
        restore = true;
      });
      const ready = api.attach({
        render: () => {
          container.append(row);
        },
        measure: () => {
          measuredHeight = row.getBoundingClientRect().height;
        },
        detach: () => {
          row.remove();
        },
        restoreFocus: () => {
          if (doc.activeElement === row) target.focus();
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
    const a = action(doc, 'Attach to container', () => attach(first));
    const b = action(doc, 'Detach', () => api.detach());
    const c = action(doc, 'Re-attach to another container', () =>
      attach(second),
    );
    const d = action(doc, 'Dispose', () => {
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
    target.append(a, b, c, d, first, second, result, timeline);
  },
} satisfies Example;
