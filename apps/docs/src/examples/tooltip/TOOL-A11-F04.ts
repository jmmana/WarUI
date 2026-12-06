import { integrationExample } from '../../lib/tooltip-integration-example.js';
import { check, choice, demo, numeric } from '../../lib/tooltip-example.js';

import { tooltipMetrics } from '@warlockcode/warui';

export default integrationExample(
  {
    featureId: 'TOOL-A11-F04',
    title: 'Memory and cleanup',
    description:
      'Removing a tooltip releases its listeners, observers, timers and frames. destroy() also drops caches, and a moved or re-attached tooltip works again.',
    expectedBehavior:
      'Run the mount loop. Registered instances return to zero and the heap reading returns near its baseline.',
    controls: [numeric('cycles', 'Mount cycles', 500, 1, 5000)],
    render(target, { cycles }) {
      const { doc, stage, button, tip, output } = demo(target);
      const readout = output('Press Run mount loop');
      const heap = () => {
        const memory = (performance as { memory?: { usedJSHeapSize: number } })
          .memory;
        return memory
          ? `${(memory.usedJSHeapSize / 1048576).toFixed(1)} MB`
          : 'n/a';
      };
      const baseline = heap();
      target.append(
        button('Run mount loop', () => {
          const holder = doc.createElement('div');
          stage.append(holder);
          for (let i = 0; i < Number(cycles); i++) {
            const tooltip = tip(
              button('Item'),
              { content: 'Cycle', open: true },
              holder,
            );
            if (i % 2) tooltip.destroy();
            else tooltip.remove();
          }
          holder.remove();
          readout.textContent = `Instances ${tooltipMetrics().instances}; heap ${baseline} before, ${heap()} after (readout needs Chromium).`;
        }),
      );
    },
  },
  '<button type="button">Item</button>',
  [],
  'tip.destroy();\ndocument.body.append(tip); // re-attaching works',
);
