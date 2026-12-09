import { integrationExample } from '../../lib/tooltip-integration-example.js';
import { check, choice, demo, numeric } from '../../lib/tooltip-example.js';

import { tooltipMetrics } from '@warlockcode/warui';

export default integrationExample(
  {
    featureId: 'TOOL-A11-F05',
    title: 'Many instances on one page',
    description:
      'With lazy-parts the heavy image, skeleton and print parts are created only when a tooltip is visible or shown. All tooltips share one resize and one intersection observer.',
    expectedBehavior:
      'Raise the instance count. Start-up cost per instance and the number of observers stay flat; scroll a cell into view to create its parts.',
    controls: [
      numeric('count', 'Instances', 200, 1, 2000),
      check('lazy', 'Lazy parts', true),
    ],
    render(target, { count, lazy }) {
      const { doc, tip, output } = demo(target);
      const metrics = output('');
      const grid = doc.createElement('div');
      grid.style.cssText =
        'display:grid;grid-template-columns:repeat(auto-fill,minmax(5rem,1fr));gap:.25rem;max-height:12rem;overflow:auto';
      target.append(grid);
      const started = performance.now();
      for (let i = 0; i < Number(count); i++) {
        const cell = doc.createElement('button');
        cell.type = 'button';
        cell.textContent = `#${i}`;
        tip(
          cell,
          {
            content: `Cell ${i}`,
            lazyParts: lazy === true,
            resizeMode: 'container',
          },
          grid,
        );
      }
      requestAnimationFrame(() => {
        const m = tooltipMetrics();
        metrics.textContent = `Built in ${(performance.now() - started).toFixed(0)} ms; ${m.instances} instances, ${m.materialised} with parts, ${m.observersCreated} observers, ${m.perInstanceMs.toFixed(2)} ms start-up each.`;
      });
    },
  },
  '<button type="button">#1</button>',
  [
    ['lazy-parts', true],
    ['shared-observers', true],
  ],
  'console.log(tooltipMetrics()); // import { tooltipMetrics } from "@warlockcode/warui"',
);
