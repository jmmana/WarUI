import { integrationExample } from '../../lib/tooltip-integration-example.js';
import { check, choice, demo, numeric } from '../../lib/tooltip-example.js';

export default integrationExample(
  {
    featureId: 'TOOL-A11-F01',
    title: 'Rendering cost and frame budget',
    description:
      'Updates are queued and applied once per frame. With perf on, every render is timed and compared with the render budget; layout is read once per frame, never per update.',
    expectedBehavior:
      'Press Fire updates. The meter reports one batch for the whole burst. Raise the CPU throttle above the budget and the over-budget counter grows.',
    controls: [
      numeric('throttle', 'CPU throttle (ms per render)', 0, 0, 60),
      numeric('size', 'Updates per burst', 200, 1, 2000),
    ],
    render(target, { throttle, size }) {
      const { button, tip, output } = demo(target);
      const meter = output('Meter: no renders yet');
      const tooltip = tip(button('Report options'), {
        perf: true,
        renderBudget: 16,
        content: 'Frame meter',
        renderer: ({ content }) => {
          const until = performance.now() + Number(throttle);
          while (performance.now() < until);
          return content;
        },
      });
      const show = () => {
        const { batches, coalesced, renders, perf } = tooltip.diagnostics();
        meter.textContent = `Renders ${renders}, batches ${batches}, coalesced ${coalesced}, last ${perf.lastMs.toFixed(1)} ms, over budget ${perf.overBudget} of ${perf.budget} ms`;
      };
      target.append(
        button('Fire updates', () => {
          for (let i = 0; i < Number(size); i++)
            tooltip.updateData({ content: `Update ${i}` });
          requestAnimationFrame(() => setTimeout(show, 50));
        }),
      );
    },
  },
  '<button type="button">Report options</button>',
  [
    ['perf', true],
    ['render-budget', '16'],
  ],
  "for (let i = 0; i < 200; i++) tip.updateData({ content: 'Update ' + i });\nconsole.log(tip.diagnostics());",
);
