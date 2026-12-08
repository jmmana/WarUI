import { integrationExample } from '../../lib/tooltip-integration-example.js';
import { check, choice, demo, numeric } from '../../lib/tooltip-example.js';

export default integrationExample(
  {
    featureId: 'TOOL-A11-F07',
    title: 'Error boundaries and recovery',
    description:
      'Errors thrown by a custom renderer, chart template or formatter are contained. The last good view stays, an error state is announced, war-error reports it and retry() recovers.',
    expectedBehavior:
      'Pick a fault and press Inject fault: the tooltip keeps its last text and shows an alert. Press Retry to recover.',
    controls: [
      choice('fault', 'Fault type', 'renderer', ['renderer', 'formatter']),
    ],
    render(target, { fault }) {
      const { button, tip, output } = demo(target);
      let broken = false;
      const log = output('No errors');
      const tooltip = tip(button('Report options'), {
        open: true,
        content: '',
        ...(fault === 'formatter'
          ? { value: 1234.5, format: 'currency' as const, currency: 'USD' }
          : {
              renderer: () => {
                if (broken) throw new Error('Renderer failed');
                return `Rendered at ${new Date().toLocaleTimeString()}`;
              },
            }),
      });
      tooltip.addEventListener('war-error', (event) => {
        const { source, message, count } = (event as CustomEvent).detail;
        log.textContent = `war-error: ${source} - ${message} (${count})`;
      });
      target.append(
        button('Inject fault', () => {
          broken = true;
          if (fault === 'formatter') tooltip.currency = 'not-a-currency';
          tooltip.requestUpdate();
        }),
        button('Retry', async () => {
          broken = false;
          if (fault === 'formatter') tooltip.currency = 'USD';
          const ok = await tooltip.retry();
          log.textContent = ok ? 'Recovered' : 'Still failing';
        }),
      );
    },
  },
  '<button type="button">Report options</button>',
  [['error-state', 'show']],
  "tip.renderer = () => { throw new Error('boom'); };\ntip.addEventListener('war-error', (e) => console.log(e.detail));\nawait tip.retry();",
);
