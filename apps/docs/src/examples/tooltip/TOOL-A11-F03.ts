import { integrationExample } from '../../lib/tooltip-integration-example.js';
import { check, choice, demo, numeric } from '../../lib/tooltip-example.js';

export default integrationExample(
  {
    featureId: 'TOOL-A11-F03',
    title: 'Incremental updates and animation',
    description:
      'updateData() queues changed values only, reuses the same elements and applies a burst in one frame. animate-changes flashes the new text unless reduced motion is on. pause() stops all work.',
    expectedBehavior:
      'Open the tooltip and watch the live feed. Pause freezes it; resume applies the latest value once. Turn animation off to stop the flash.',
    controls: [
      numeric('rate', 'Updates per second', 2, 1, 20),
      check('animation', 'Animate changes', true),
      check('paused', 'Paused', false),
    ],
    render(target, { rate, animation, paused }) {
      const { button, tip, output } = demo(target);
      const log = output('Applied 0 updates');
      const tooltip = tip(button('Live total'), {
        content: 'Total 0',
        open: true,
        animateChanges: animation === true,
      });
      if (paused === true) tooltip.pause();
      let total = 0;
      const timer = setInterval(
        () => {
          if (!tooltip.isConnected) return clearInterval(timer);
          tooltip.updateData({ content: `Total ${++total}` });
          log.textContent = `Applied ${tooltip.diagnostics().updates} updates; paused: ${tooltip.getState().paused}`;
        },
        1000 / Number(rate),
      );
    },
  },
  '<button type="button">Live total</button>',
  [['animate-changes', true]],
  "tip.updateData({ content: 'Total 42' });\ntip.pause();\ntip.resume();",
);
