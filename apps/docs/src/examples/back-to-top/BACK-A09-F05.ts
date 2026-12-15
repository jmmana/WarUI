import { WarBackToTop } from '@warlockcode/warui';
import {
  backToTop,
  backToTopExample,
  backToTopSource,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A09-F05',
    title: 'Many instances on one page',
    description:
      'Stays lightweight across many instances by sharing styles, formatters and observers, and deferring heavy parts with lazy-parts until visible.',
    expectedBehavior:
      'Increase instance count and verify observers remain shared with low start-up cost per instance.',
    controls: [
      {
        name: 'count',
        label: 'Instance count',
        type: 'number',
        default: 24,
        min: 1,
        max: 200,
      },
    ],
    async render(target, { count }) {
      const doc = target.ownerDocument;
      const n = Math.max(1, Math.min(200, Number(count) || 1));
      const grid = doc.createElement('div');
      grid.style.cssText = 'display:flex;flex-wrap:wrap;gap:0.25rem;';
      const start = globalThis.performance?.now?.() ?? Date.now();
      for (let i = 0; i < n; i += 1) {
        grid.append(
          backToTop(doc, '', [
            ['mode', 'inline'],
            ['visible', 'true'],
            ['progress', ''],
            ['lazy-parts', ''],
            ['size', 'sm'],
          ]),
        );
      }
      const elapsed = (globalThis.performance?.now?.() ?? Date.now()) - start;
      const stats = await WarBackToTop.observerStats();
      const readout = doc.createElement('p');
      readout.setAttribute('role', 'status');
      readout.textContent = `Mounted ${n} instances in ${elapsed.toFixed(1)} ms · shared visibility observers: ${stats.visibilityObservers} · targets: ${stats.visibilityTargets}`;
      target.append(readout, grid);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['mode', 'inline'],
      ['visible', 'true'],
      ['progress', ''],
      ['lazy-parts', ''],
    ]),
);
