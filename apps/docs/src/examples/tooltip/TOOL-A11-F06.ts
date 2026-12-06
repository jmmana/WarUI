import { integrationExample } from '../../lib/tooltip-integration-example.js';
import { check, choice, demo, numeric } from '../../lib/tooltip-example.js';

import { registerTooltipFeature } from '@warlockcode/warui';

export default integrationExample(
  {
    featureId: 'TOOL-A11-F06',
    title: 'Lazy loading of features',
    description:
      'Rare features such as extremes sampling and the diagnostics panel load with import() the first time they are needed. A polite placeholder shows while loading and a failed load falls back to the simple view.',
    expectedBehavior:
      'Choose extremes sampling. The status line says extra detail is loading, then the summary switches from stride to extremes. Simulate offline to see the fallback.',
    controls: [
      check('lazy', 'Lazy (off preloads on attach)', true),
      check('offline', 'Simulate offline', false),
    ],
    render(target, { lazy, offline }) {
      const { doc, tip, output } = demo(target);
      if (offline === true)
        registerTooltipFeature('extremes', () =>
          Promise.reject(new Error('Network unavailable')),
        );
      else
        registerTooltipFeature(
          'extremes',
          () =>
            new Promise((resolve) =>
              setTimeout(
                () =>
                  resolve({
                    extremes: (list, max) =>
                      list.filter(
                        (_, i) => i % Math.ceil(list.length / max) === 0,
                      ),
                  }),
                600,
              ),
            ),
        );
      const chart = doc.createElement('div');
      chart.style.cssText =
        'width:min(100%,24rem);height:8rem;border:1px solid currentColor';
      const tooltip = tip(chart, {
        pattern: 'chart',
        lazy: lazy === true,
        maxPoints: 20,
        sampling: 'extremes',
        chartPoints: Array.from({ length: 400 }, (_, i) => ({
          x: i / 399,
          y: (i % 40) / 40,
          label: `Point ${i}`,
        })),
      });
      const report = output('');
      const refresh = () => {
        report.textContent = `Method: ${tooltip.getState().summary?.method}`;
      };
      refresh();
      tooltip.addEventListener('war-error', (event) => {
        report.textContent = `Fell back to ${tooltip.getState().summary?.method}: ${(event as CustomEvent).detail.message}`;
      });
      const timer = setInterval(
        () => (tooltip.isConnected ? refresh() : clearInterval(timer)),
        300,
      );
    },
  },
  '<div style="width:16rem;height:8rem"></div>',
  [
    ['pattern', 'chart'],
    ['sampling', 'extremes'],
    ['max-points', '20'],
    ['lazy', true],
  ],
  "registerTooltipFeature('extremes', () => import('./my-extremes.js'));",
);
