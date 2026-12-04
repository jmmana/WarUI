import { integrationExample } from '../../lib/tooltip-integration-example.js';
import { demo } from '../../lib/tooltip-example.js';

export default integrationExample(
  {
    featureId: 'TOOL-A05-F10',
    title: 'Local usage hooks',
    description:
      'Read local opening counts and keep telemetry under host control.',
    expectedBehavior:
      'Open the tooltip through pointer or keyboard and read the counters below. Reset clears the local count.',
    controls: [],
    render(target) {
      const { doc, button, tip } = demo(target);
      const summary = doc.createElement('p');
      target.append(summary);
      const tooltip = tip(button('Usage example'), {
        interaction: true,
        content: 'Locally tracked tooltip',
        openDelay: 0,
        closeDelay: 0,
      });
      const draw = () => {
        const { opens, byCause } = tooltip.getStats();
        summary.textContent = `${opens} openings · ${byCause.focus ?? 0} by focus · ${byCause.hover ?? 0} by hover`;
      };
      tooltip.addEventListener('war-interaction', draw);
      button('Reset counters', () => {
        tooltip.resetStats();
        draw();
      });
      draw();
    },
  },
  '<button type="button">Usage example</button>',
  [
    ['interaction', true],
    ['content', 'Locally tracked tooltip'],
  ],
  "tip.addEventListener('war-interaction', event => console.log(event.detail));\nconst counts = tip.getStats();",
);
