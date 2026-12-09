import {
  copyButtonExample,
  copyButtonSource,
  plainButton,
  toggle,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A09-F05',
    title: 'Many instances on one page',
    description:
      'Stays lightweight across many instances by sharing ResizeObserver and IntersectionObserver pools and deferring heavy parts with lazy-parts.',
    expectedBehavior:
      'Adjust the instance count: all buttons mount rapidly while sharing a single observer pool.',
    controls: [
      {
        name: 'count',
        label: 'Instance count',
        type: 'number',
        default: 24,
        min: 4,
        max: 200,
      },
      toggle('lazyParts', 'Lazy parts', true),
    ],
    render(target, state) {
      const doc = target.ownerDocument;
      const count = Math.max(1, Math.min(200, Number(state.count) || 24));
      const start = performance.now();
      const grid = doc.createElement('div');
      grid.style.cssText =
        'display:flex;flex-wrap:wrap;gap:0.5rem;max-height:14rem;overflow:auto;';
      for (let i = 1; i <= count; i += 1) {
        const attrs: [string, string | true][] = [
          ['value', `dashboard-cell-${i}`],
          ['size', 'sm'],
        ];
        if (state.lazyParts) attrs.push(['lazy-parts', true]);
        plainButton(grid, `Copy #${i}`, attrs);
      }
      const elapsed = (performance.now() - start).toFixed(2);
      const metrics = doc.createElement('output');
      metrics.setAttribute('role', 'status');
      metrics.textContent = `Mounted ${count} instances in ${elapsed}ms (${(Number(elapsed) / count).toFixed(3)}ms/instance).`;
      target.append(metrics, doc.createElement('br'), grid);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy #1', [
      ['value', 'dashboard-cell-1'],
      ['lazy-parts', true],
      ['size', 'sm'],
    ]),
);
