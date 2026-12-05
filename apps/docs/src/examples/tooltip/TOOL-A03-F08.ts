import { numeric, demo } from '../../lib/tooltip-example.js';
import { contentExample } from '../../lib/tooltip-content-example.js';

export default contentExample({
  featureId: 'TOOL-A03-F08',
  title: 'Dynamic and async content',
  description:
    'Async content exposes a polite loading status, announces errors, supports retry, and caches a successful result per instance.',
  expectedBehavior:
    'Press Load profile. The status updates after the selected delay; a successful result is reused.',
  controls: [numeric('delay', 'Load delay (ms)', 400, 0, 1500)],
  render(target, { delay }) {
    const { button, tip, output } = demo(target);
    const tooltip = tip(button('User profile'), {
      content: 'Load profile details',
      trigger: 'manual',
      cache: true,
    });
    tooltip.show();
    const state = output('Not loaded');
    const load = button('Load profile', async () => {
      await tooltip.loadContent(async (signal) => {
        await new Promise((resolve) => setTimeout(resolve, Number(delay)));
        signal.throwIfAborted();
        return 'Maya Chen · Product designer';
      });
      state.textContent =
        tooltip.shadowRoot?.querySelector('[data-text]')?.textContent ?? '';
    });
    target.append(load);
  },
  source: '<button>User profile</button>',
  attributes: [['content', 'Load profile details']],
  api: [
    {
      kind: 'method',
      name: 'loadContent(loader)',
      type: 'Promise<string>',
      description:
        'Loads content with cancellation, polite loading, recoverable errors, and optional per-instance cache.',
    },
    {
      kind: 'method',
      name: 'retry()',
      type: 'Promise<boolean>',
      description: 'Retries the last failed content loader.',
    },
  ],
});
